import 'server-only'

import { NextResponse, type NextRequest } from 'next/server'
import { enforceRateLimit } from '@/lib/request-guard'
import { hostedErrorResponse } from '@/lib/hosted-intelligence/http'
import { fetchMemberTaxonomy } from '@/lib/hosted-intelligence/taxonomy'
import { memberSupabaseBearer, requireActiveMemberTenant } from '@/lib/hosted-intelligence/member'
import { custodyErrorResponse, hasForbiddenCustodyQueryParam, requireSharedCustodyForTenant } from '@/lib/custody/entitlement'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const limited = enforceRateLimit(req, 'intelligence:member-taxonomy')
  if (limited) return limited
  const auth = await requireActiveMemberTenant()
  if (!auth.ok) return auth.response
  const tenantId = auth.tenant.active.status === 'active' ? auth.tenant.active.tenantId : null
  if (!tenantId) return NextResponse.json({ status: 'error', reason: 'Authentication is required.' }, { status: 401 })
  if (hasForbiddenCustodyQueryParam(req.nextUrl.searchParams)) {
    return NextResponse.json({ status: 'error', reason: 'The request was invalid.' }, { status: 400 })
  }
  const custody = await requireSharedCustodyForTenant(tenantId)
  if (!custody.ok) return custodyErrorResponse(custody)

  const bearer = await memberSupabaseBearer()
  if (!bearer) return NextResponse.json({ status: 'error', reason: 'Authentication is required.' }, { status: 401 })

  try {
    const taxonomy = await fetchMemberTaxonomy(bearer)
    return NextResponse.json(taxonomy)
  } catch (err) {
    return hostedErrorResponse(err)
  }
}
