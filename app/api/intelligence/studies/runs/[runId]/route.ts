import { NextResponse, type NextRequest } from 'next/server'
import { requireStudiesActor } from '@/lib/studies/actor'
import { studiesErrorResponse, studiesFetch } from '@/lib/studies/client'

export const dynamic = 'force-dynamic'

export async function GET(_req: NextRequest, ctx: { params: { runId: string } }) {
  const auth = await requireStudiesActor()
  if (!auth.ok) return auth.response
  try {
    const result = await studiesFetch<unknown>({
      path: `/api/studies/runs/${encodeURIComponent(ctx.params.runId)}/progress`,
      method: 'GET',
      actor: auth.actor,
    })
    return NextResponse.json(result)
  } catch (err) {
    return studiesErrorResponse(err)
  }
}
