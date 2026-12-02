import 'server-only'

import { NextResponse, type NextRequest } from 'next/server'
import { guardStateChange } from '@/lib/request-guard'
import { hostedErrorResponse, HostedHttpError } from '@/lib/hosted-intelligence/http'
import { clearProspectTokenCookie, readProspectToken } from '@/lib/hosted-intelligence/prospect-session'
import { deleteProspectSession } from '@/lib/hosted-intelligence/job'

export const dynamic = 'force-dynamic'

export async function DELETE(req: NextRequest) {
  const limited = guardStateChange(req, 'intelligence:public-session')
  if (limited) return limited

  const token = readProspectToken()
  if (!token) {
    clearProspectTokenCookie()
    // No cookie means there was no hosted session to revoke. Do not let the
    // browser upgrade "nothing to do" into "revocation confirmed".
    return NextResponse.json({ status: 'ok', upstream: 'absent' })
  }

  try {
    await deleteProspectSession(token)
    clearProspectTokenCookie()
    return NextResponse.json({ status: 'ok', upstream: 'confirmed' })
  } catch (err) {
    // Revoke intent must clear local cookie even if upstream is stale/unavailable.
    clearProspectTokenCookie()
    if (err instanceof HostedHttpError && (err.status === 401 || err.status === 404)) {
      return NextResponse.json({ status: 'ok', upstream: 'confirmed' })
    }
    return NextResponse.json({ status: 'ok', upstream: 'unavailable' })
  }
}
