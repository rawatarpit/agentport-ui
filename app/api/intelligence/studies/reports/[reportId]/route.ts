import { NextResponse, type NextRequest } from 'next/server'
import { requireStudiesActor } from '@/lib/studies/actor'
import { studiesErrorResponse, studiesFetch } from '@/lib/studies/client'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest, ctx: { params: { reportId: string } }) {
  const auth = await requireStudiesActor()
  if (!auth.ok) return auth.response

  const kind = req.nextUrl.searchParams.get('kind') ?? undefined
  if (kind !== undefined && kind !== 'json' && kind !== 'html' && kind !== 'pdf') {
    return NextResponse.json({ status: 'error', reason: 'The request was invalid.', code: 'invalid_request' }, { status: 400 })
  }

  try {
    const result = await studiesFetch<unknown>({
      path: `/api/studies/reports/${encodeURIComponent(ctx.params.reportId)}`,
      method: 'GET',
      actor: auth.actor,
      query: kind ? { kind } : undefined,
    })
    return NextResponse.json(result)
  } catch (err) {
    return studiesErrorResponse(err)
  }
}
