import { NextResponse, type NextRequest } from 'next/server'
import { guardStateChange } from '@/lib/request-guard'
import { assertNoPrototypeKeys, requireStudiesActor } from '@/lib/studies/actor'
import { studiesErrorResponse, studiesFetch } from '@/lib/studies/client'

export const dynamic = 'force-dynamic'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function readString(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value.trim() : null
}

export async function POST(req: NextRequest) {
  const limited = guardStateChange(req, 'intelligence:studies:create')
  if (limited) return limited

  const auth = await requireStudiesActor()
  if (!auth.ok) return auth.response
  if (auth.actor.role !== 'owner' && auth.actor.role !== 'admin' && auth.actor.role !== 'editor') {
    return NextResponse.json({ status: 'error', reason: 'You do not have access to this resource.', code: 'forbidden' }, { status: 403 })
  }

  let body: unknown
  try { body = await req.json() } catch { body = null }
  const bad = assertNoPrototypeKeys(body)
  if (bad) return bad
  if (!isRecord(body)) {
    return NextResponse.json({ status: 'error', reason: 'The request was invalid.', code: 'invalid_request' }, { status: 400 })
  }

  const title = readString(body.title)
  const scope = readString(body.scope)
  const objectives = readString(body.objectives)
  if (!title || !scope || !objectives) {
    return NextResponse.json({ status: 'error', reason: 'The request was invalid.', code: 'invalid_request' }, { status: 400 })
  }

  try {
    const result = await studiesFetch<unknown>({
      path: '/api/studies/studies',
      method: 'POST',
      actor: auth.actor,
      body: { title, scope, objectives },
    })
    return NextResponse.json(result)
  } catch (err) {
    return studiesErrorResponse(err)
  }
}
