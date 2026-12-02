import 'server-only'

import { NextResponse, type NextRequest } from 'next/server'
import { enforceRateLimit } from '@/lib/request-guard'
import { hostedErrorResponse } from '@/lib/hosted-intelligence/http'
import { fetchPublicTaxonomy } from '@/lib/hosted-intelligence/taxonomy'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  // Anonymous but not free: every call is a hosted Edge Function invocation.
  const limited = enforceRateLimit(req, 'intelligence:public-taxonomy')
  if (limited) return limited
  try {
    const taxonomy = await fetchPublicTaxonomy()
    return NextResponse.json(taxonomy)
  } catch (err) {
    return hostedErrorResponse(err)
  }
}
