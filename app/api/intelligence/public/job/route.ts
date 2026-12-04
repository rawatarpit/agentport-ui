import 'server-only'

import { NextResponse, type NextRequest } from 'next/server'
import { enforceRateLimit } from '@/lib/request-guard'
import { hostedErrorResponse, HostedHttpError } from '@/lib/hosted-intelligence/http'
import { clearProspectTokenCookie, readProspectToken } from '@/lib/hosted-intelligence/prospect-session'
import { getPublicResearchJob, isUuid } from '@/lib/hosted-intelligence/job'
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
  } catch (err) {
    if (err instanceof HostedHttpError && err.status === 401) {
      clearProspectTokenCookie()
    }
    return hostedErrorResponse(err)
  }
}
