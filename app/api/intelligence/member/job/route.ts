import 'server-only'

import { NextResponse, type NextRequest } from 'next/server'
import { enforceRateLimit } from '@/lib/request-guard'
import { hostedErrorResponse } from '@/lib/hosted-intelligence/http'
import { getMemberResearchJob, memberSupabaseBearer, requireActiveMemberTenant } from '@/lib/hosted-intelligence/member'
import { isUuid } from '@/lib/hosted-intelligence/job'
import { normalizeHostedCompletedReport } from '@/lib/hosted-intelligence/adapters/hosted-report'
import { custodyErrorResponse, hasForbiddenCustodyQueryParam, requireSharedCustodyForTenant } from '@/lib/custody/entitlement'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const limited = enforceRateLimit(req, 'intelligence:member-job')
  if (limited) return limited
  const auth = await requireActiveMemberTenant()
  if (!auth.ok) return auth.response
  const tenantId = auth.tenant.active.status === "active" ? auth.tenant.active.tenantId : null
  if (!tenantId) return NextResponse.json({ status: "error", reason: "Authentication is required." }, { status: 401 })
  if (hasForbiddenCustodyQueryParam(req.nextUrl.searchParams)) {
    return NextResponse.json({ status: 'error', reason: 'The request was invalid.' }, { status: 400 })
  }
  const custody = await requireSharedCustodyForTenant(tenantId)
  if (!custody.ok) return custodyErrorResponse(custody)

  const bearer = await memberSupabaseBearer()
  if (!bearer) return NextResponse.json({ status: 'error', reason: 'Authentication is required.' }, { status: 401 })

  const id = req.nextUrl.searchParams.get('id')
  if (!isUuid(id)) return NextResponse.json({ status: 'error', reason: 'The request was invalid.' }, { status: 400 })

  try {
    const job = await getMemberResearchJob({ bearer, tenantId: tenantId, requestId: id })
    if (job.requestId !== id) {
      return NextResponse.json({ status: 'error', reason: 'Hosted intelligence is unavailable.' }, { status: 502 })
    }
    if (job.status !== 'completed') {
      return NextResponse.json({ requestId: job.requestId, status: job.status })
    }
    const normalized = normalizeHostedCompletedReport({ request: { id: job.requestId, status: 'completed', scope: job.scope }, report: job.report })
    if (!normalized) return NextResponse.json({ status: 'error', reason: 'Hosted intelligence is unavailable.' }, { status: 503 })
    return NextResponse.json({ requestId: normalized.requestId, status: 'completed', report: normalized.report })
  } catch (err) {
    if (err instanceof Error && err.message === 'tenant_mismatch') {
      return NextResponse.json({ status: 'error', reason: 'The requested resource was not found.' }, { status: 404 })
    }
    return hostedErrorResponse(err)
  }
}
