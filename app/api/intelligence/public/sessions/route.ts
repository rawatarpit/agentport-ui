import 'server-only'

import { NextResponse, type NextRequest } from 'next/server'
import { guardStateChange } from '@/lib/request-guard'
import { hostedErrorResponse, HostedHttpError } from '@/lib/hosted-intelligence/http'
import { clearProspectTokenCookie, readProspectToken, setProspectTokenCookie } from '@/lib/hosted-intelligence/prospect-session'
import { createProspectSession, deleteProspectSession } from '@/lib/hosted-intelligence/job'

export const dynamic = 'force-dynamic'

async function freshProspectToken(): Promise<string | null> {
  const session = await createProspectSession()
  return setProspectTokenCookie(session.token) ? session.token : null
}

export async function POST(req: NextRequest) {
  const limited = guardStateChange(req, 'intelligence:public-session')
  if (limited) return limited

  let token = readProspectToken()
  if (!token) {
    token = await freshProspectToken()
    if (!token) {
      return NextResponse.json({ status: 'error', reason: 'Hosted intelligence is unavailable.' }, { status: 503 })
    }
  }

  return NextResponse.json({ token, session: { id: readProspectToken() ? 'session' : '' } }, { status: 201 })
}

export async function DELETE(req: NextRequest) {
  const limited = guardStateChange(req, 'intelligence:public-session')
  if (limited) return limited

  const token = readProspectToken()
  if (!token) {
    clearProspectTokenCookie()
    return NextResponse.json({ status: 'ok', upstream: 'absent' })
  }

  try {
    await deleteProspectSession(token)
    clearProspectTokenCookie()
    return NextResponse.json({ status: 'ok', upstream: 'confirmed' })
  } catch (err) {
    clearProspectTokenCookie()
    if (err instanceof HostedHttpError && (err.status === 401 || err.status === 404)) {
      return NextResponse.json({ status: 'ok', upstream: 'confirmed' })
    }
    return NextResponse.json({ status: 'ok', upstream: 'unavailable' })
  }
}
