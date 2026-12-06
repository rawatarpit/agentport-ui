import 'server-only'

import { NextResponse, type NextRequest } from 'next/server'
import { guardStateChange } from '@/lib/request-guard'
import { hostedErrorResponse, HostedHttpError } from '@/lib/hosted-intelligence/http'
import { getPublicRawJob, isUuid, normalizePublicJobResponse } from '@/lib/hosted-intelligence/job'
import { requireActiveMemberTenant, tenantIdsInValue } from '@/lib/hosted-intelligence/member'
import {
  clearProspectTokenCookie,
  readProspectTokenState,
  type ProspectCookieState,
} from '@/lib/hosted-intelligence/prospect-session'
import { normalizeHostedCompletedReport } from '@/lib/hosted-intelligence/adapters/hosted-report'
import { profileFromHostedReport, savedReportIdForClaim } from '@/lib/hosted-intelligence/claim'
import { canWriteSavedReports, getSavedReport, rollbackCompatibleSavedReport, saveReport } from '@/lib/research/saved-reports'
import { trackServerEvent } from '@/lib/funnel-events-server'
import {
  custodyErrorResponse,
  hasForbiddenCustodyClaim,
  hasForbiddenCustodyQueryParam,
  requireSharedCustodyForTenant,
} from '@/lib/custody/entitlement'

export const dynamic = 'force-dynamic'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/**
 * A public report is owned by the prospect session that created it, not by a
 * tenant. "Saving" it is therefore a server-side copy into the caller's active
 * workspace: the browser sends only a request id, and every ownership input
 * (tenant, role, custody, prospect session) is read from the server. The
 * public worker is never asked to transfer or adopt the request.
 */
function prospectRefusal(state: Exclude<ProspectCookieState, { status: 'valid' }>): NextResponse {
  if (state.status === 'expired' || state.status === 'invalid') {
    clearProspectTokenCookie()
  }
  const reason =
    state.status === 'expired'
      ? 'This browser link has expired. Reopen the report in the browser that created it.'
      : state.status === 'missing'
        ? 'This browser link is missing. Open the report in the browser that created it.'
        : 'This browser link is invalid. Open the report in the browser that created it.'
  return NextResponse.json(
    { status: 'error', reason, code: `prospect_session_${state.status}` },
    { status: 401 },
  )
}

export async function POST(req: NextRequest) {
  const limited = guardStateChange(req, 'intelligence:claim-saved-report')
  if (limited) return limited

  const auth = await requireActiveMemberTenant()
  if (!auth.ok) return auth.response
  const active = auth.tenant.active
  if (active.status !== 'active') {
    return NextResponse.json({ status: 'error', reason: 'Authentication is required.' }, { status: 401 })
  }
  const tenantId = active.tenantId
  const role = active.membership.role
  if (!canWriteSavedReports(role)) {
    return NextResponse.json(
      { status: 'error', reason: 'Only workspace owners and admins can save reports.', code: 'report_claim_forbidden' },
      { status: 403 },
    )
  }

  let rawBody: unknown
  try {
    rawBody = await req.json()
  } catch {
    rawBody = null
  }
  if (
    !isRecord(rawBody) ||
    Object.keys(rawBody).length !== 1 ||
    !('requestId' in rawBody) ||
    hasForbiddenCustodyClaim(rawBody) ||
    hasForbiddenCustodyQueryParam(req.nextUrl.searchParams)
  ) {
    return NextResponse.json({ status: 'error', reason: 'The request was invalid.' }, { status: 400 })
  }
  const requestId = isUuid(rawBody.requestId) ? rawBody.requestId : null
  if (!requestId) {
    return NextResponse.json({ status: 'error', reason: 'The request was invalid.' }, { status: 400 })
  }

  const custody = await requireSharedCustodyForTenant(tenantId)
  if (!custody.ok) return custodyErrorResponse(custody)

  const prospect = readProspectTokenState()
  if (prospect.status !== 'valid') return prospectRefusal(prospect)

  try {
    const raw = await getPublicRawJob({ bearer: prospect.token, requestId })
    // The public contract carries no tenant id. A marker here means the worker
    // echoed a scope this console did not establish, so refuse to persist it.
    if (tenantIdsInValue(raw).length > 0) {
      return NextResponse.json({ status: 'error', reason: 'The requested resource was not found.' }, { status: 404 })
    }

    const job = normalizePublicJobResponse(raw)
    if (!job || job.requestId !== requestId) {
      return NextResponse.json(
        { status: 'error', reason: 'Hosted intelligence returned a report that does not match this request.' },
        { status: 502 },
      )
    }
    if (job.status !== 'completed') {
      return NextResponse.json(
        { status: 'error', reason: 'This report is not ready to save yet.', jobStatus: job.status },
        { status: 409 },
      )
    }

    const normalized = normalizeHostedCompletedReport({
      request: { id: job.requestId, status: 'completed', scope: job.scope },
      report: job.report,
    })
    if (!normalized) {
      return NextResponse.json({ status: 'error', reason: 'Hosted intelligence is unavailable.' }, { status: 502 })
    }

    const profile = profileFromHostedReport(normalized.report)
    if (!profile) {
      return NextResponse.json(
        { status: 'error', reason: 'The report does not carry a saveable profile.' },
        { status: 502 },
      )
    }

    const savedReportId = savedReportIdForClaim(tenantId, requestId)
    const existing = await getSavedReport(tenantId, savedReportId)
    if (!existing.ok) {
      return NextResponse.json({ status: 'error', reason: 'Unable to save the report.' }, { status: 502 })
    }
    if (existing.value) {
      return NextResponse.json({ status: 'ok', savedReportId, alreadySaved: true })
    }

    const saved = await saveReport(tenantId, {
      id: savedReportId,
      profile,
      report: rollbackCompatibleSavedReport(normalized.report),
    })
    if (!saved.ok) {
      // Two tabs can pass the read above together. The deterministic primary
      // key turns the loser into a conflict; read the winner instead of
      // reporting a failure or writing a second copy.
      if (saved.code === '23505') {
        const winner = await getSavedReport(tenantId, savedReportId)
        if (winner.ok && winner.value) {
          return NextResponse.json({ status: 'ok', savedReportId, alreadySaved: true })
        }
      }
      return NextResponse.json({ status: 'error', reason: 'Unable to save the report.' }, { status: 502 })
    }

    await trackServerEvent({
      event_type: 'report_saved',
      user_id: auth.tenant.userId,
      tenant_id: tenantId,
      source_route: '/api/intelligence/member/saved-reports/claim',
      event_id: `report-claimed:${tenantId}:${requestId}`,
    })

    return NextResponse.json({ status: 'ok', savedReportId, alreadySaved: false })
  } catch (err) {
    if (err instanceof HostedHttpError && err.status === 401) {
      clearProspectTokenCookie()
      return NextResponse.json(
        {
          status: 'error',
          reason: 'This browser link is no longer valid. Reopen the report in the browser that created it.',
          code: 'prospect_session_expired',
        },
        { status: 401 },
      )
    }
    return hostedErrorResponse(err)
  }
}
