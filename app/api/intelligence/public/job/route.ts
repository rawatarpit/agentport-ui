import 'server-only'

import { NextResponse, type NextRequest } from 'next/server'
import { enforceRateLimit } from '@/lib/request-guard'
import { hostedErrorResponse, HostedHttpError } from '@/lib/hosted-intelligence/http'
import { clearProspectTokenCookie, readProspectToken } from '@/lib/hosted-intelligence/prospect-session'
import { getProspectReport, getPublicResearchJob, isUuid, normalizeStatus } from '@/lib/hosted-intelligence/job'
import { normalizeHostedCompletedReport } from '@/lib/hosted-intelligence/adapters/hosted-report'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  // GET is not state-changing, but it fans out to the hosted worker. Meter it
  // without imposing a same-origin mutation guard.
  const limited = enforceRateLimit(req, 'intelligence:public-job')
  if (limited) return limited
  const id = req.nextUrl.searchParams.get('id')
  if (!isUuid(id)) {
    return NextResponse.json({ status: 'error', reason: 'The request was invalid.' }, { status: 400 })
  }
  const token = readProspectToken()
  if (!token) {
    return NextResponse.json({ status: 'error', reason: 'Authentication is required.' }, { status: 401 })
  }

  try {
    if (req.nextUrl.searchParams.get('profile') !== '1') {
      const job = await getPublicResearchJob({ bearer: token, requestId: id })
      // A worker body for a different request must never be stamped with this
      // URL's id. The adapter cannot repair that misattribution after the fact.
      if (job.requestId !== id) {
        return NextResponse.json({ status: 'error', reason: 'Hosted intelligence is unavailable.' }, { status: 502 })
      }
      if (job.status !== 'completed') {
        return NextResponse.json({ requestId: job.requestId, status: job.status })
      }
      // job.report came from normalized public response; validate/normalize completed shape strictly.
      const normalized = normalizeHostedCompletedReport({ request: { id: job.requestId, status: 'completed', scope: job.scope }, report: job.report })
      if (!normalized) {
        return NextResponse.json({ status: 'error', reason: 'Hosted intelligence is unavailable.' }, { status: 503 })
      }
      return NextResponse.json({ requestId: normalized.requestId, status: 'completed', report: normalized.report })
    }
    let raw: unknown
    try {
      raw = await getProspectReport({ bearer: token, profileId: id })
    } catch (err) {
      // Older deployed Edge Functions return report_not_ready as 404; the
      // assessment worker is still running, so keep the browser poll active.
      if (err instanceof HostedHttpError && err.status === 404 && err.code === 'report_exhausted') {
        return NextResponse.json({ requestId: id, status: 'exhausted' })
      }
      if (err instanceof HostedHttpError && err.status === 404 && err.code === 'report_not_ready') {
        return NextResponse.json({ requestId: id, status: 'running' })
      }
      throw err
    }
    if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
      return NextResponse.json({ status: 'error', reason: 'Hosted intelligence is unavailable.' }, { status: 502 })
    }
    const payload = raw as Record<string, unknown>
    const profile = payload.profile as Record<string, unknown> | undefined
    const report = payload.report as Record<string, unknown> | undefined
    if (profile?.id !== id || (report && (report.profileId ?? report.profile_id) !== id)) {
      return NextResponse.json({ status: 'error', reason: 'Hosted intelligence is unavailable.' }, { status: 502 })
    }
    const status = normalizeStatus(payload.status ?? (payload.report ? 'completed' : undefined))
    if (!status) return NextResponse.json({ status: 'error', reason: 'Hosted intelligence is unavailable.' }, { status: 502 })
    if (status !== 'completed') return NextResponse.json({ requestId: id, status })
    const normalized = normalizeHostedCompletedReport({
      requestId: id,
      status: 'completed',
      report: {
        ...report,
        profileLabel: profile.businessName ?? profile.business_name,
        industry: profile.subIndustry ?? profile.sub_industry,
        geography: profile.targetGeography ?? profile.target_geography,
      },
    })
    if (!normalized) {
      return NextResponse.json({ status: 'error', reason: 'Hosted intelligence is unavailable.' }, { status: 503 })
    }
    return NextResponse.json({ requestId: normalized.requestId, status: 'completed', report: normalized.report })
  } catch (err) {
    if (err instanceof HostedHttpError && err.status === 401) {
      clearProspectTokenCookie()
    }
    return hostedErrorResponse(err)
  }
}
