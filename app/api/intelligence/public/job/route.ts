import 'server-only'

import { NextResponse, type NextRequest } from 'next/server'
import { enforceRateLimit } from '@/lib/request-guard'
import { hostedErrorResponse, HostedHttpError } from '@/lib/hosted-intelligence/http'
import { clearProspectTokenCookie, readProspectToken } from '@/lib/hosted-intelligence/prospect-session'
import { getProspectReport, getPublicResearchJob, isUuid, normalizeStatus } from '@/lib/hosted-intelligence/job'
import { normalizeHostedCompletedReport } from '@/lib/hosted-intelligence/adapters/hosted-report'

export const dynamic = 'force-dynamic'

// Historical profile rows can still contain private evidence metadata.
function briefText(value: unknown) {
  if (typeof value !== 'string' || /https?:\/\/|OpenAI|Common Crawl|Wikimedia|Google Trends|Hugging Face/i.test(value)) return ''
  return value.replace(/WildChat(?:-1M)?/gi, 'the chat sample')
    .replace(/ChatGPT/gi, 'AI').replace(/NVIDIA model/gi, 'language model')
}

function briefEstimate(value: unknown) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return undefined
  const data = value as Record<string, unknown>
  const { value: point, lower, upper, unit, platform, geography, asOf, confidence } = data
  if (typeof point !== 'number' || typeof lower !== 'number' || typeof upper !== 'number'
    || !Number.isFinite(point) || !Number.isFinite(lower) || !Number.isFinite(upper)
    || lower < 0 || lower > point || point > upper || unit !== 'prompts_per_day'
    || !['low', 'medium', 'high'].includes(String(confidence))
    || typeof asOf !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(asOf)) return undefined
  const cleanPlatform = platform === 'ChatGPT' ? 'ChatGPT' : briefText(platform)
  const cleanGeography = briefText(geography)
  if (!cleanPlatform || !cleanGeography) return undefined
  return { value: point, lower, upper, unit, platform: cleanPlatform, geography: cleanGeography,
    asOf, confidence }
}

function briefPlatformActivity(value: unknown) {
  if (!Array.isArray(value)) return undefined
  const units = new Set(['weekly_users', 'weekly_prompts', 'monthly_users', 'agent_request_share'])
  const records = value.slice(0, 12).flatMap((item: unknown) => {
    if (!item || typeof item !== 'object' || Array.isArray(item)) return []
    const data = item as Record<string, unknown>
    const platform = data.platform === 'ChatGPT' ? 'ChatGPT' : briefText(data.platform)
    const display = briefText(data.display)
    const geography = briefText(data.geography)
    const scope = briefText(data.scope)
    const label = briefText(data.label)
    const period = briefText(data.period)
    if (!platform || !display || !geography || !scope || !label || !period
      || [platform, display, geography, scope, label, period].some((entry) => entry.length > 180)
      || typeof data.unit !== 'string' || !units.has(data.unit)
      || typeof data.value !== 'number' || !Number.isFinite(data.value) || data.value < 0) return []
    return [{ platform, display, geography, scope, label, period, unit: data.unit, value: data.value }]
  })
  return records.length ? records : undefined
}

function briefSections(value: unknown) {
  if (!Array.isArray(value)) return []
  return value.flatMap((section: unknown) => {
    if (!section || typeof section !== 'object' || !('id' in section) || typeof section.id !== 'string'
      || section.id === 'industry_studies' || !('claims' in section) || !Array.isArray(section.claims)) return []
    const claims = section.claims.flatMap((claim: unknown) => {
      const text = briefText(claim && typeof claim === 'object' && 'text' in claim ? claim.text : null)
      return text ? [{ text }] : []
    })
    const title = briefText('title' in section ? section.title : null)
    const estimate = section.id === 'industry_demand' && 'estimate' in section
      ? briefEstimate(section.estimate) : undefined
    const platformActivity = section.id === 'industry_demand' && 'platformActivity' in section
      ? briefPlatformActivity(section.platformActivity) : undefined
    return title && (claims.length || estimate || platformActivity) ? [{ id: section.id, title, claims,
      ...(estimate ? { estimate } : {}), ...(platformActivity ? { platformActivity } : {}) }] : []
  })
}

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
    if (req.nextUrl.searchParams.get('profile') !== '1') {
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
    }
    let raw: unknown
    try {
      raw = await getProspectReport({ bearer: token, profileId: id })
    } catch (err) {
      // Older deployed Edge Functions return report_not_ready as 404; the
      // assessment worker is still running, so keep the browser poll active.
      if (err instanceof HostedHttpError && err.status === 404 && err.code === 'report_exhausted') {
        return NextResponse.json({ requestId: id, status: 'exhausted' })
      }
      if (err instanceof HostedHttpError && err.status === 404 && err.code === 'report_not_ready') {
        return NextResponse.json({ requestId: id, status: 'running' })
      }
      throw err
    }
    if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
      return NextResponse.json({ status: 'error', reason: 'Hosted intelligence is unavailable.' }, { status: 502 })
    }
    const payload = raw as Record<string, unknown>
    const profile = payload.profile as Record<string, unknown> | undefined
    const report = payload.report as Record<string, unknown> | undefined
    if (profile?.id !== id || (report && (report.profileId ?? report.profile_id) !== id)) {
      return NextResponse.json({ status: 'error', reason: 'Hosted intelligence is unavailable.' }, { status: 502 })
    }
    const status = normalizeStatus(payload.status ?? (payload.report ? 'completed' : undefined))
    if (!status) return NextResponse.json({ status: 'error', reason: 'Hosted intelligence is unavailable.' }, { status: 502 })
    if (status !== 'completed') return NextResponse.json({ requestId: id, status })
    const normalized = normalizeHostedCompletedReport({
      requestId: id,
      status: 'completed',
      report: {
        sections: briefSections(report?.sections),
        limitations: Array.isArray(report?.limitations) ? report.limitations.map(briefText).filter(Boolean) : [],
        createdAt: report?.createdAt ?? report?.created_at,
        profileLabel: profile.businessName ?? profile.business_name,
        industry: profile.subIndustry ?? profile.sub_industry,
        geography: profile.targetGeography ?? profile.target_geography,
      },
    })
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
