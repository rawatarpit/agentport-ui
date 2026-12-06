import 'server-only'

import { NextResponse, type NextRequest } from 'next/server'
import { guardStateChange } from '@/lib/request-guard'
import { hostedErrorResponse } from '@/lib/hosted-intelligence/http'
import { getMemberRawJob, memberSupabaseBearer, requireActiveMemberTenant } from '@/lib/hosted-intelligence/member'
import { isUuid } from '@/lib/hosted-intelligence/job'
import { normalizeHostedCompletedReport } from '@/lib/hosted-intelligence/adapters/hosted-report'
import { canWriteSavedReports, rollbackCompatibleSavedReport, saveReport } from '@/lib/research/saved-reports'
import { parseResearchProfile } from '@/lib/intelligence/types'
import { custodyErrorResponse, hasForbiddenCustodyClaim, hasForbiddenCustodyQueryParam, requireSharedCustodyForTenant } from '@/lib/custody/entitlement'

export const dynamic = 'force-dynamic'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export async function POST(req: NextRequest) {
  const limited = guardStateChange(req, 'intelligence:member-saved-report')
  if (limited) return limited

  const auth = await requireActiveMemberTenant()
  if (!auth.ok) return auth.response
  const activeTenant = auth.tenant.active
  const tenantId = activeTenant.status === 'active' ? activeTenant.tenantId : null
  if (!tenantId || activeTenant.status !== 'active') {
    return NextResponse.json({ status: "error", reason: "Authentication is required." }, { status: 401 })
  }
  if (!canWriteSavedReports(activeTenant.membership.role)) {
    return NextResponse.json(
      {
        status: 'error',
        reason: 'Only workspace owners and admins can save reports.',
        code: 'saved_report_forbidden',
      },
      { status: 403 },
    )
  }

  let body: unknown
  try { body = await req.json() } catch { body = null }
  if (!isRecord(body) || hasForbiddenCustodyClaim(body) || hasForbiddenCustodyQueryParam(req.nextUrl.searchParams)) {
    return NextResponse.json({ status: 'error', reason: 'The request was invalid.' }, { status: 400 })
  }
  const custody = await requireSharedCustodyForTenant(tenantId)
  if (!custody.ok) return custodyErrorResponse(custody)

  const bearer = await memberSupabaseBearer()
  if (!bearer) return NextResponse.json({ status: 'error', reason: 'Authentication is required.' }, { status: 401 })

  const requestId = isUuid(body.requestId) ? body.requestId : null
  const profile = parseResearchProfile(body.profile)
  if (!requestId || !profile) {
    return NextResponse.json({ status: 'error', reason: 'The request was invalid.' }, { status: 400 })
  }

  try {
    const raw = await getMemberRawJob({ bearer, tenantId: tenantId, requestId })
    const normalized = normalizeHostedCompletedReport(raw)
    if (!normalized || normalized.requestId !== requestId) {
      return NextResponse.json({ status: 'error', reason: 'The requested resource was not found.' }, { status: 404 })
    }
    // Save server-normalized report only; never accept client report body.
    const saved = await saveReport(tenantId, {
      profile,
      report: rollbackCompatibleSavedReport(normalized.report),
    })
    if (!saved.ok) return NextResponse.json({ status: 'error', reason: 'Unable to save the report.' }, { status: 502 })
    return NextResponse.json({ status: 'ok', savedReportId: saved.value.id })
  } catch (err) {
    if (err instanceof Error && err.message === 'tenant_mismatch') {
      return NextResponse.json({ status: 'error', reason: 'The requested resource was not found.' }, { status: 404 })
    }
    return hostedErrorResponse(err)
  }
}
