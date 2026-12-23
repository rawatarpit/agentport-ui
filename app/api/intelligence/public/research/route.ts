import 'server-only'

import { NextResponse, type NextRequest } from 'next/server'
import { guardStateChange } from '@/lib/request-guard'
import { hostedErrorResponse, HostedHttpError } from '@/lib/hosted-intelligence/http'
import { clearProspectTokenCookie, readProspectToken, setProspectTokenCookie } from '@/lib/hosted-intelligence/prospect-session'
import { fetchPublicTaxonomy, resolveGeography, resolveIndustryId } from '@/lib/hosted-intelligence/taxonomy'
import { createProspectSession, createProspectReportRequest, createPublicResearchRequest, deleteProspectSession } from '@/lib/hosted-intelligence/job'

export const dynamic = 'force-dynamic'

async function readJson(req: NextRequest): Promise<unknown> {
  try {
    return await req.json()
  } catch {
    return null
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

async function freshProspectToken(): Promise<string | null> {
  const session = await createProspectSession()
  return setProspectTokenCookie(session.token) ? session.token : null
}

export async function POST(req: NextRequest) {
  const limited = guardStateChange(req, 'intelligence:public-research')
  if (limited) return limited

  const body = await readJson(req)
  if (!isRecord(body)) {
    return NextResponse.json({ status: 'error', reason: 'The request was invalid.' }, { status: 400 })
  }

  const refresh = body.refresh === true
  if (body.refresh !== undefined && typeof body.refresh !== 'boolean') {
    return NextResponse.json({ status: 'error', reason: 'The request was invalid.' }, { status: 400 })
  }

  try {
    const taxonomy = await fetchPublicTaxonomy()
    const industryId = resolveIndustryId(taxonomy, body.industryId)
    const geography = resolveGeography(taxonomy, body.geography)
    if (!industryId || !geography) {
      return NextResponse.json({ status: 'error', reason: 'The request was invalid.' }, { status: 400 })
    }

    if (['businessName', 'website', 'subIndustry', 'description'].some((key) => key in body)) {
      const profile = {
        industryId,
        refresh,
        targetGeography: geography,
        businessName: typeof body.businessName === 'string' ? body.businessName.trim() : '',
        website: typeof body.website === 'string' ? body.website.trim() : '',
        subIndustry: typeof body.subIndustry === 'string' ? body.subIndustry.trim() : '',
        country: typeof body.country === 'string' ? body.country.trim() : '',
        description: typeof body.description === 'string' ? body.description.trim() : '',
      }
      if (!profile.businessName || !profile.website || !profile.subIndustry || !profile.country || !profile.description) {
        return NextResponse.json({ status: 'error', reason: 'Complete the business profile before starting research.' }, { status: 400 })
      }

      // The service upserts one profile per prospect. A fresh session prevents
      // a previous brand's completed report from winning the next poll.
      const session = await createProspectSession()
      const created = await createProspectReportRequest({ bearer: session.token, profile })
      if (!setProspectTokenCookie(session.token)) {
        return NextResponse.json({ status: 'error', reason: 'Hosted intelligence is unavailable.' }, { status: 503 })
      }
      return NextResponse.json({ requestId: created.profileId, status: created.status, scope: { industryId, geography } })
    }

    let token = readProspectToken()
    if (!token) {
      token = await freshProspectToken()
      if (!token) {
        return NextResponse.json({ status: 'error', reason: 'Hosted intelligence is unavailable.' }, { status: 503 })
      }
    }

    let created: Awaited<ReturnType<typeof createPublicResearchRequest>>
    try {
      created = await createPublicResearchRequest({ bearer: token, industryId, geography, refresh })
    } catch (err) {
      // A stale cookie is a normal prospect revisit, not a reason to show a
      // false failure. Rotate once, then report the upstream result honestly.
      if (!(err instanceof HostedHttpError && err.status === 401)) throw err
      const staleToken = token
      clearProspectTokenCookie()
      // The upstream session may already be gone. Ignore a delete refusal; the
      // local bearer link must not survive a rotation attempt either way.
      try {
        await deleteProspectSession(staleToken)
      } catch {
        // Honest rotation does not depend on deleting an already-dead session.
      }
      token = await freshProspectToken()
      if (!token) {
        return NextResponse.json({ status: 'error', reason: 'Hosted intelligence is unavailable.' }, { status: 503 })
      }
      try {
        created = await createPublicResearchRequest({ bearer: token, industryId, geography, refresh })
      } catch (retryErr) {
        // A second 401 means the browser must not keep a bearer that the
        // hosted worker has refused twice.
        if (retryErr instanceof HostedHttpError && retryErr.status === 401) clearProspectTokenCookie()
        throw retryErr
      }
    }
    return NextResponse.json({
      requestId: created.requestId,
      status: created.status,
      scope: { industryId, geography, ...(refresh ? { refresh: true } : {}) },
    })
  } catch (err) {
    // Do not clear cookie on generic errors; only clear on explicit unauthorized from upstream handled by caller flows.
    if (err instanceof Error && err.message === 'invalid_taxonomy') {
      return NextResponse.json({ status: 'error', reason: 'Hosted intelligence is unavailable.' }, { status: 503 })
    }
    return hostedErrorResponse(err)
  }
}
