import 'server-only'

import { NextResponse, type NextRequest } from 'next/server'
import { guardStateChange } from '@/lib/request-guard'
import { hostedErrorResponse } from '@/lib/hosted-intelligence/http'
import { fetchMemberTaxonomy, resolveGeography, resolveIndustryId } from '@/lib/hosted-intelligence/taxonomy'
import { createMemberResearchRequest, memberSupabaseBearer, requireActiveMemberTenant } from '@/lib/hosted-intelligence/member'
import { custodyErrorResponse, hasForbiddenCustodyClaim, hasForbiddenCustodyQueryParam, requireSharedCustodyForTenant } from '@/lib/custody/entitlement'

export const dynamic = 'force-dynamic'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

async function readJson(req: NextRequest): Promise<unknown> {
  try { return await req.json() } catch { return null }
}

export async function POST(req: NextRequest) {
  const limited = guardStateChange(req, 'intelligence:member-research')
  if (limited) return limited

  const auth = await requireActiveMemberTenant()
  if (!auth.ok) return auth.response
  const tenantId = auth.tenant.active.status === "active" ? auth.tenant.active.tenantId : null
  if (!tenantId) return NextResponse.json({ status: "error", reason: "Authentication is required." }, { status: 401 })

  const body = await readJson(req)
  if (
    !isRecord(body) ||
    hasForbiddenCustodyClaim(body) ||
    hasForbiddenCustodyQueryParam(req.nextUrl.searchParams) ||
    (body.refresh !== undefined && typeof body.refresh !== 'boolean')
  ) {
    return NextResponse.json({ status: 'error', reason: 'The request was invalid.' }, { status: 400 })
  }
  const custody = await requireSharedCustodyForTenant(tenantId)
  if (!custody.ok) return custodyErrorResponse(custody)

  const bearer = await memberSupabaseBearer()
  if (!bearer) return NextResponse.json({ status: 'error', reason: 'Authentication is required.' }, { status: 401 })
  const refresh = body.refresh === true

  try {
    const taxonomy = await fetchMemberTaxonomy(bearer)
    const industryId = resolveIndustryId(taxonomy, body.industryId)
    const geography = resolveGeography(taxonomy, body.geography)
    if (!industryId || !geography) {
      return NextResponse.json({ status: 'error', reason: 'The request was invalid.' }, { status: 400 })
    }
    const created = await createMemberResearchRequest({
      bearer,
      tenantId: tenantId,
      industryId,
      geography,
      refresh,
    })
    return NextResponse.json({ requestId: created.requestId, status: created.status, scope: { industryId, geography, ...(refresh ? { refresh: true } : {}) } })
  } catch (err) {
    if (err instanceof Error && err.message === 'tenant_mismatch') {
      return NextResponse.json({ status: 'error', reason: 'The requested resource was not found.' }, { status: 404 })
    }
    return hostedErrorResponse(err)
  }
}
