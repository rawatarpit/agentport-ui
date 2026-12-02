import 'server-only'

import { NextResponse, type NextRequest } from 'next/server'
import { guardStateChange } from '@/lib/request-guard'
import { hostedErrorResponse } from '@/lib/hosted-intelligence/http'
import { createMemberInterpretation, memberSupabaseBearer, requireActiveMemberTenant } from '@/lib/hosted-intelligence/member'
import { isUuid } from '@/lib/hosted-intelligence/job'
import { custodyErrorResponse, hasForbiddenCustodyClaim, hasForbiddenCustodyQueryParam, requireSharedCustodyForTenant } from '@/lib/custody/entitlement'

export const dynamic = 'force-dynamic'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export async function POST(req: NextRequest) {
  const limited = guardStateChange(req, 'intelligence:member-interpretation')
  if (limited) return limited

  const auth = await requireActiveMemberTenant()
  if (!auth.ok) return auth.response
  const tenantId = auth.tenant.active.status === "active" ? auth.tenant.active.tenantId : null
  if (!tenantId) return NextResponse.json({ status: "error", reason: "Authentication is required." }, { status: 401 })

  let body: unknown
  try { body = await req.json() } catch { body = null }
  if (!isRecord(body) || hasForbiddenCustodyClaim(body) || hasForbiddenCustodyQueryParam(req.nextUrl.searchParams)) {
    return NextResponse.json({ status: 'error', reason: 'The request was invalid.' }, { status: 400 })
  }
  const custody = await requireSharedCustodyForTenant(tenantId)
  if (!custody.ok) return custodyErrorResponse(custody)

  const bearer = await memberSupabaseBearer()
  if (!bearer) return NextResponse.json({ status: 'error', reason: 'Authentication is required.' }, { status: 401 })

  // The deployed worker accepts requestId + input.merchantProfile.notes; it
  // ignores top-level notes/reportId. Build that shape here from narrow values
  // only, so no client-authored report body can reach the tenant job.
  const requestId = isUuid(body.requestId) ? body.requestId : null
  if (!requestId) {
    return NextResponse.json({ status: 'error', reason: 'The request was invalid.' }, { status: 400 })
  }

  const merchantProfile: Record<string, unknown> = {}
  if (typeof body.industryId === 'string' && body.industryId.trim()) {
    merchantProfile.industryId = body.industryId.trim().slice(0, 80)
  }
  if (typeof body.geography === 'string' && body.geography.trim()) {
    merchantProfile.geography = body.geography.trim().slice(0, 80)
  }
  if (typeof body.notes === 'string' && body.notes.trim()) {
    merchantProfile.notes = [body.notes.trim().slice(0, 500)]
  }

  const payload: Record<string, unknown> = { requestId }
  if (Object.keys(merchantProfile).length > 0) payload.input = { merchantProfile }

  try {
    await createMemberInterpretation({
      bearer,
      tenantId: tenantId,
      body: payload,
    })
    // The hosted worker's interpretation body is deliberately not echoed. The
    // browser only needs to know the bounded note was accepted for this request.
    return NextResponse.json({ status: 'ok' })
  } catch (err) {
    if (err instanceof Error && err.message === 'tenant_mismatch') {
      return NextResponse.json({ status: 'error', reason: 'The requested resource was not found.' }, { status: 404 })
    }
    return hostedErrorResponse(err)
  }
}
