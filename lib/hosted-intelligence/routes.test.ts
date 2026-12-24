import { beforeEach, describe, expect, it, vi } from 'vitest'
import { NextRequest } from 'next/server'

vi.mock('server-only', () => ({}))

type MockCustodyDecision =
  | {
      ok: true
      code: 'shared_verified'
      checkedAt: string
      entitlement: { verifiedAt: string; expiresAt: string; source: string; reference: string }
    }
  | {
      ok: false
      code: 'custody_entitlement_required' | 'custody_entitlement_unverifiable'
      reason: string
      checkedAt: string
      entitlement?: never
    }

type MockActive =
  | { status: 'active'; tenantId: string; membership: { role: string } }
  | { status: 'denied'; code: 'no_membership' | 'invalid_selection'; memberships: unknown[]; reason?: string }
  | { status: 'selection_required'; memberships: unknown[] }

const h = vi.hoisted(() => ({
  guard: vi.fn((_req: Request, _bucket: string) => null as Response | null),
  readLimit: vi.fn((_req: Request, _bucket: string) => null as Response | null),
  userId: 'user-1' as string | null,
  active: { status: 'active', tenantId: 'tenant-b', membership: { role: 'owner' } } as MockActive,
  bearer: 'supabase-jwt',
  fetchJson: vi.fn(),
  cookie: undefined as string | undefined,
  saveReport: vi.fn(async (): Promise<unknown> => ({ ok: true, value: { id: 'saved-1' } })),
  getSavedReport: vi.fn(async (): Promise<unknown> => ({ ok: true, value: null })),
  custodyCheck: vi.fn(async (_tenantId: string) => null as MockCustodyDecision | null),
  custody: {
    ok: true as boolean,
    code: 'shared_verified' as string,
    checkedAt: '2026-11-30T12:00:00.000Z',
    entitlement: {
      verifiedAt: '2026-11-30T11:00:00.000Z',
      expiresAt: '2026-12-30T11:00:00.000Z',
      source: 'owner_ops',
      reference: 'test-entitlement',
    },
  } as MockCustodyDecision,
}))

vi.mock('@/lib/request-guard', () => ({
  guardStateChange: h.guard,
  enforceRateLimit: h.readLimit,
  RATE_LIMITS: {},
}))
vi.mock('@/lib/tenant-server', () => ({
  resolveRequestTenant: async () => ({
    active: h.active,
    userId: h.userId,
    supabase: { auth: { getSession: async () => ({ data: { session: { access_token: h.bearer } } }) } },
  }),
  tenantRefusalResponse: (refusal: unknown) => {
    const value = refusal as { code?: string; status?: string; reason?: string }
    const code = value.code ?? (value.status === 'selection_required' ? 'selection_required' : value.status === 'denied' ? 'no_membership' : undefined)
    const status = code === 'selection_required' ? 409 : code === 'no_membership' || code === 'invalid_selection' ? 403 : 401
    return Response.json({ status: 'error', reason: value.reason ?? 'refused', code }, { status })
  },
}))
vi.mock('next/headers', () => ({
  cookies: () => ({ get: () => (h.cookie ? { value: h.cookie } : undefined), set: (c: { value: string }) => { h.cookie = c.value } }),
}))
vi.mock('@/lib/cookie-options', () => ({ hardenedCookieOptions: (o: Record<string, unknown> = {}) => o }))
vi.mock('@/lib/research/saved-reports', async () => {
  const actual = await vi.importActual<typeof import('@/lib/research/saved-reports')>('@/lib/research/saved-reports')
  return { ...actual, saveReport: h.saveReport, getSavedReport: h.getSavedReport }
})

vi.mock('@/lib/hosted-intelligence/config', () => ({
  hostedAnonKey: () => 'anon',
  hostedFunctionUrl: (p: string) => `https://supabase.test/functions/v1/${p}`,
  hostedConsoleHmac: () => 'hmac-secret',
  hostedProspectCookieHmac: () => 'hmac-secret',
  hostedConfigError: () => null,
  hostedSupabaseUrl: () => 'https://supabase.test',
}))

// Use real modules where possible; mock fetchJson at http boundary.
vi.mock('@/lib/hosted-intelligence/http', async () => {
  const actual = await vi.importActual<typeof import('./http')>('./http')
  return { ...actual, hostedFetchJson: h.fetchJson }
})

vi.mock('@/lib/custody/entitlement', async () => {
  const actual = await vi.importActual<typeof import('@/lib/custody/entitlement')>('@/lib/custody/entitlement')
  return { ...actual, requireSharedCustodyForTenant: (tenantId: string) => h.custodyCheck(tenantId) }
})

import { POST as publicResearch } from '@/app/api/intelligence/public/research/route'
import { GET as publicJob } from '@/app/api/intelligence/public/job/route'
import { POST as memberResearch } from '@/app/api/intelligence/member/research/route'
import { GET as memberJob } from '@/app/api/intelligence/member/job/route'
import { POST as memberInterpretation } from '@/app/api/intelligence/member/interpretation/route'
import { POST as memberSave } from '@/app/api/intelligence/member/saved-reports/route'
import { POST as memberClaim } from '@/app/api/intelligence/member/saved-reports/claim/route'
import { GET as publicTaxonomy } from '@/app/api/intelligence/public/taxonomy/route'
import { GET as memberTaxonomy } from '@/app/api/intelligence/member/taxonomy/route'
import { DELETE as publicSession } from '@/app/api/intelligence/public/sessions/route'
import { signProspectCookie, readProspectCookieValue } from '@/lib/hosted-intelligence/prospect-session'
import { HostedHttpError } from '@/lib/hosted-intelligence/http'
import { savedReportIdForClaim } from './claim'

const CLAIM_ID = '11111111-1111-4111-8111-111111111111'
const NINE_SECTION_IDS = [
  'executive_summary',
  'industry_overview',
  'market_developments',
  'consumer_behaviour',
  'ai_adoption',
  'competitive_landscape',
  'business_positioning',
  'agentic_commerce',
  'strategic_recommendations',
]

function completedClaimJob(requestId = CLAIM_ID): Record<string, unknown> {
  return {
    request: {
      id: requestId,
      status: 'completed',
      scope: { industryId: 'financial_services', geography: 'india' },
    },
    report: {
      profile: { industry: 'financial_services', companyName: 'Test shop', country: 'india' },
      merchantProfile: { note: 'verbatim upstream text' },
      interpretationNotes: ['verbatim upstream text'],
      industrySections: NINE_SECTION_IDS.map((id) => ({ id, metrics: [] })),
    },
  }
}

function signValidProspectCookie(): string {
  const signed = signProspectCookie('prospect_0123456789abcdef0123456789abcdef', Date.now(), 'hmac-secret')
  if (!signed) throw new Error('cookie signing failed')
  return signed
}

beforeEach(() => {
  h.guard.mockReset().mockReturnValue(null)
  h.readLimit.mockReset().mockReturnValue(null)
  h.fetchJson.mockReset()
  h.cookie = undefined
  h.userId = 'user-1'
  h.active = { status: 'active', tenantId: 'tenant-b', membership: { role: 'owner' } }
  h.saveReport.mockClear()
  h.getSavedReport.mockReset().mockResolvedValue({ ok: true, value: null })
  h.custodyCheck.mockReset().mockImplementation(async () => h.custody)
  h.custody = {
    ok: true,
    code: 'shared_verified',
    checkedAt: '2026-11-30T12:00:00.000Z',
    entitlement: {
      verifiedAt: '2026-11-30T11:00:00.000Z',
      expiresAt: '2026-12-30T11:00:00.000Z',
      source: 'owner_ops',
      reference: 'test-entitlement',
    },
  } as MockCustodyDecision
})

describe('hosted intelligence routes', () => {
  it('guards mutating routes', async () => {
    h.guard.mockReturnValue(Response.json({ status: 'error' }, { status: 429 }))
    const req = new NextRequest('https://test/api', { method: 'POST', body: JSON.stringify({}) })
    expect((await publicResearch(req)).status).toBe(429)
    expect((await memberResearch(req)).status).toBe(429)
    expect((await memberInterpretation(req)).status).toBe(429)
    expect((await memberSave(req)).status).toBe(429)
    expect((await memberClaim(req)).status).toBe(429)
    expect(h.guard.mock.calls.map(([, bucket]) => bucket)).toContain('intelligence:claim-saved-report')
  })

  it('blocks every member hosted-worker route before an upstream call when custody is absent', async () => {
    h.custody = {
      ok: false,
      code: 'custody_entitlement_required',
      reason: 'Signed-in hosted research is unavailable for this workspace.',
      checkedAt: '2026-11-30T12:00:00.000Z',
    } as MockCustodyDecision
    const postBody = JSON.stringify({ industryId: 'financial_services', geography: 'india' })
    const research = await memberResearch(new NextRequest('https://test/api', { method: 'POST', body: postBody }))
    const interpretation = await memberInterpretation(
      new NextRequest('https://test/api', { method: 'POST', body: JSON.stringify({ requestId: '11111111-1111-4111-8111-111111111111' }) }),
    )
    const job = await memberJob(new NextRequest('https://test/api?id=11111111-1111-4111-8111-111111111111'))
    const taxonomy = await memberTaxonomy(new NextRequest('https://test/api'))
    const save = await memberSave(
      new NextRequest('https://test/api', {
        method: 'POST',
        body: JSON.stringify({
          requestId: '11111111-1111-4111-8111-111111111111',
          profile: { industry: 'Retail' },
        }),
      }),
    )
    for (const res of [research, interpretation, job, taxonomy, save]) {
      expect(res.status).toBe(403)
      const body = (await res.json()) as Record<string, unknown>
      expect(Object.keys(body).sort()).toEqual(['checkedAt', 'code', 'reason', 'status'])
      expect(body.code).toBe('custody_entitlement_required')
      expect(JSON.stringify(body)).not.toContain('tenant-b')
      expect(JSON.stringify(body)).not.toContain('verification_reference')
    }
    expect(h.custodyCheck.mock.calls.map(([tenantId]) => tenantId)).toEqual([
      'tenant-b',
      'tenant-b',
      'tenant-b',
      'tenant-b',
      'tenant-b',
    ])
    expect(h.fetchJson).not.toHaveBeenCalled()
    expect(h.saveReport).not.toHaveBeenCalled()
  })

  it('rejects forged custody claims before the entitlement gate or worker call', async () => {
    const res = await memberResearch(
      new NextRequest('https://test/api', {
        method: 'POST',
        body: JSON.stringify({
          industryId: 'financial_services',
          geography: 'india',
          custodyTier: 'shared',
          plan: 'shared',
          entitlements: { shared: true },
        }),
      }),
    )
    expect(res.status).toBe(400)
    expect(h.custodyCheck).not.toHaveBeenCalled()
    expect(h.fetchJson).not.toHaveBeenCalled()
  })

  it('rejects forged custody query and body claims on every member route', async () => {
    const id = '11111111-1111-4111-8111-111111111111'
    const requests: Array<[string, () => Promise<Response>]> = [
      ['research', () => memberResearch(new NextRequest('https://test/api?tenantId=other', { method: 'POST', body: JSON.stringify({ industryId: 'i', geography: 'g', plan: 'shared' }) }))],
      ['job', () => memberJob(new NextRequest(`https://test/api?id=${id}&custodyTier=shared`))],
      ['taxonomy', () => memberTaxonomy(new NextRequest('https://test/api?entitlements=shared'))],
      ['interpretation', () => memberInterpretation(new NextRequest('https://test/api?verificationSource=owner_ops', { method: 'POST', body: JSON.stringify({ requestId: id, custody_tier: 'shared' }) }))],
      ['save', () => memberSave(new NextRequest('https://test/api?tenant_id=other', { method: 'POST', body: JSON.stringify({ requestId: id, profile: { industry: 'Retail' }, entitlements: { shared: true } }) }))],
    ]
    for (const [name, invoke] of requests) {
      const res = await invoke()
      expect(res.status, name).toBe(400)
    }
    expect(h.custodyCheck).not.toHaveBeenCalled()
    expect(h.fetchJson).not.toHaveBeenCalled()
    expect(h.saveReport).not.toHaveBeenCalled()
  })

  it('propagates an unverifiable custody decision as 503 before any worker call', async () => {
    h.custody = {
      ok: false,
      code: 'custody_entitlement_unverifiable',
      reason: 'Signed-in hosted research is unavailable. The entitlement could not be verified.',
      checkedAt: '2026-11-30T12:00:00.000Z',
    } as MockCustodyDecision
    const id = '11111111-1111-4111-8111-111111111111'
    const responses = await Promise.all([
      memberResearch(new NextRequest('https://test/api', { method: 'POST', body: JSON.stringify({ industryId: 'i', geography: 'g' }) })),
      memberJob(new NextRequest(`https://test/api?id=${id}`)),
      memberTaxonomy(new NextRequest('https://test/api')),
      memberInterpretation(new NextRequest('https://test/api', { method: 'POST', body: JSON.stringify({ requestId: id }) })),
      memberSave(new NextRequest('https://test/api', { method: 'POST', body: JSON.stringify({ requestId: id, profile: { industry: 'Retail' } }) })),
    ])
    for (const res of responses) {
      expect(res.status).toBe(503)
      expect((await res.json()).code).toBe('custody_entitlement_unverifiable')
    }
    expect(h.fetchJson).not.toHaveBeenCalled()
    expect(h.saveReport).not.toHaveBeenCalled()
  })

  it('keeps public research and taxonomy available when member custody is denied', async () => {
    h.custody = {
      ok: false,
      code: 'custody_entitlement_required',
      reason: 'Signed-in hosted research is unavailable for this workspace.',
      checkedAt: '2026-11-30T12:00:00.000Z',
    } as MockCustodyDecision
    h.fetchJson.mockImplementation(async (args: { path: string }) => {
      if (args.path === '/taxonomy') {
        return { taxonomyVersion: '1', industries: [{ id: 'i', label: 'I', researchQuestions: [] }], geographies: [{ id: 'g', label: 'G' }] }
      }
      if (args.path === '/sessions') return { token: 'prospect_0123456789abcdef0123456789abcdef' }
      if (args.path === '/research-requests') return { requestId: '11111111-1111-4111-8111-111111111111', status: 'queued' }
      throw new Error('unexpected')
    })
    const taxonomy = await publicTaxonomy(new NextRequest('https://test/api'))
    const research = await publicResearch(new NextRequest('https://test/api', { method: 'POST', body: JSON.stringify({ industryId: 'i', geography: 'g' }) }))
    expect(taxonomy.status).toBe(200)
    expect(research.status).toBe(200)
    expect(h.custodyCheck).not.toHaveBeenCalled()
    expect(h.fetchJson).toHaveBeenCalled()
  })

  it('meters polling reads', async () => {
    h.readLimit.mockReturnValue(Response.json({ status: 'error' }, { status: 429 }))
    const url = 'https://test/api?id=11111111-1111-4111-8111-111111111111'
    expect((await publicJob(new NextRequest(url))).status).toBe(429)
    expect((await memberJob(new NextRequest(url))).status).toBe(429)
    expect(h.readLimit).toHaveBeenCalledTimes(2)
  })

  it('does not claim hosted revocation when no browser session existed', async () => {
    const res = await publicSession(new NextRequest('https://test/api', { method: 'DELETE' }))
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ status: 'ok', upstream: 'absent' })
    expect(h.cookie).toBeFalsy()
    expect(h.fetchJson).not.toHaveBeenCalled()
  })

  it('confirms hosted revocation only after an upstream delete succeeds', async () => {
    const signed = signProspectCookie('prospect_0123456789abcdef0123456789abcdef', Date.now(), 'hmac-secret')
    if (!signed) throw new Error('cookie signing failed')
    h.cookie = signed
    h.fetchJson.mockResolvedValueOnce({})
    const res = await publicSession(new NextRequest('https://test/api', { method: 'DELETE' }))
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ status: 'ok', upstream: 'confirmed' })
    expect(h.cookie).toBeFalsy()
    expect(h.fetchJson).toHaveBeenCalledWith(
      expect.objectContaining({ path: '/sessions', method: 'DELETE' }),
    )
  })

  it('reports hosted revocation as unconfirmed when upstream is unavailable', async () => {
    const signed = signProspectCookie('prospect_0123456789abcdef0123456789abcdef', Date.now(), 'hmac-secret')
    if (!signed) throw new Error('cookie signing failed')
    h.cookie = signed
    h.fetchJson.mockRejectedValueOnce(new Error('network down'))
    const res = await publicSession(new NextRequest('https://test/api', { method: 'DELETE' }))
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ status: 'ok', upstream: 'unavailable' })
    expect(h.cookie).toBeFalsy()
  })

  it('meters anonymous and member taxonomy reads', async () => {
    h.readLimit.mockReturnValue(Response.json({ status: 'error' }, { status: 429 }))
    const req = new NextRequest('https://test/api')
    expect((await publicTaxonomy(req)).status).toBe(429)
    expect((await memberTaxonomy(req)).status).toBe(429)
    expect(h.readLimit).toHaveBeenCalledTimes(2)
    expect(h.readLimit.mock.calls.map((call) => call[1])).toEqual([
      'intelligence:public-taxonomy',
      'intelligence:member-taxonomy',
    ])
  })

  it('collects a full public profile and binds its conversation report to the requested profile', async () => {
    h.fetchJson.mockResolvedValueOnce({ taxonomyVersion: '1', industries: [{ id: 'i', label: 'I', researchQuestions: [] }], geographies: [{ id: 'g', label: 'G' }] })
      .mockResolvedValueOnce({ token: 'prospect_0123456789abcdef0123456789abcdef' })
      .mockResolvedValueOnce({ profileId: CLAIM_ID, status: 'queued' })
    const body = { industryId: 'i', geography: 'g', country: 'G', businessName: 'Sample', website: 'https://example.org', subIndustry: 'Books', description: 'Paperbacks' }
    const response = await publicResearch(new NextRequest('https://test/api', { method: 'POST', body: JSON.stringify(body) }))
    expect(await response.json()).toMatchObject({ requestId: CLAIM_ID, status: 'queued' })
    expect(h.fetchJson).toHaveBeenCalledWith(expect.objectContaining({ path: '/prospect-reports', body: expect.objectContaining({ targetGeography: 'g', description: 'Paperbacks' }) }))
    const url = 'https://test/api?profile=1&id=' + CLAIM_ID
    h.fetchJson.mockRejectedValueOnce(new HostedHttpError(404, 'report_exhausted', 'Unavailable'))
    expect(await (await publicJob(new NextRequest(url))).json()).toMatchObject({ status: 'exhausted' })
    h.fetchJson.mockResolvedValueOnce({ profile: { id: CLAIM_ID }, report: { profileId: 'other' } })
    expect((await publicJob(new NextRequest(url))).status).toBe(502)
    h.fetchJson.mockResolvedValueOnce({ profile: { id: CLAIM_ID, subIndustry: 'Books', targetGeography: 'g' },
      report: { profileId: CLAIM_ID, sources: [{ sourceUrl: 'https://internal.example' }], sections: [
        { id: 'industry_studies', title: 'Published studies', claims: [{ text: 'Source details' }] },
        { id: 'public_conversations', title: 'Chats', claims: [{ text: 'Observed result', evidenceIds: ['hidden-id'], sourceName: 'WildChat' }] },
        { id: 'industry_demand', title: 'Demand', claims: [{ text: 'Historical sample' }], estimate: {
          value: 1200, lower: 400, upper: 2400, unit: 'prompts_per_day', platform: 'ChatGPT', geography: 'India',
          asOf: '2026-09-30', confidence: 'low', basis: 'September retail prompt anchor and historical category share.', sourceUrl: 'https://internal.example',
        }, platformActivity: [
          { platform: 'ChatGPT', value: 1200, display: '1.2K', unit: 'weekly_users', period: '2026', geography: 'Global', scope: 'All topics', label: 'Weekly users' }, { platform: 'Claude', value: 50, display: '50%', unit: 'agent_request_share', period: '2026', geography: 'Global', scope: 'Cloudflare network', label: 'Share of AI agent requests', sourceUrl: 'https://internal.example' },
          { platform: 'Invalid', value: -1, display: '-1', unit: 'weekly_users', period: '2026', geography: 'Global', scope: 'Invalid', label: 'Invalid' },
        ] },
      ] } })
    const payload = await (await publicJob(new NextRequest(url))).json()
    expect(payload).toMatchObject({ status: 'completed', report: { industry: 'Books', geography: 'g',
      legacySections: [{ id: 'public_conversations', claims: [{ text: 'Observed result' }] }, { id: 'industry_demand' }] } })
    expect(JSON.stringify(payload)).not.toMatch(/internal\.example|hidden-id|WildChat|industry_studies|Source details/)
    expect(payload.report.legacySections[1].estimate).toEqual({ value: 1200, lower: 400, upper: 2400,
      unit: 'prompts_per_day', platform: 'ChatGPT', geography: 'India', asOf: '2026-09-30', confidence: 'low' })
    expect(JSON.stringify(payload)).not.toContain('September retail prompt anchor')
    expect(payload.report.legacySections[1].platformActivity).toEqual([
      { platform: 'ChatGPT', value: 1200, display: '1.2K', unit: 'weekly_users', period: '2026', geography: 'Global', scope: 'All topics', label: 'Weekly users' }, { platform: 'Claude', value: 50, display: '50%', unit: 'agent_request_share', period: '2026', geography: 'Global', scope: 'Cloudflare network', label: 'Share of AI agent requests' },
    ])
  })

  it('does not echo prospect token and sets signed cookie', async () => {
    h.fetchJson.mockImplementation(async (args: { path: string }) => {
      if (args.path === '/taxonomy') return { taxonomyVersion: '1', industries: [{ id: 'i', label: 'I', researchQuestions: [] }], geographies: [{ id: 'g', label: 'G' }] }
      if (args.path === '/sessions') return { token: 'prospect_0123456789abcdef0123456789abcdef', session: { id: 's1' } }
      if (args.path === '/research-requests') return { requestId: '11111111-1111-4111-8111-111111111111', status: 'queued', scope: {} }
      throw new Error('unexpected')
    })
    const req = new NextRequest('https://test/api', { method: 'POST', body: JSON.stringify({ industryId: 'i', geography: 'g' }) })
    const res = await publicResearch(req)
    const body = await res.json()
    expect(body.token).toBeUndefined()
    expect(body.requestId).toBeTruthy()
    expect(h.cookie).toBeTruthy()
    expect(h.cookie).not.toContain('prospect_0123456789abcdef0123456789abcdef')
  })

  it('rotates and deletes a stale prospect bearer once, then succeeds with the new session', async () => {
    const stale = 'prospect_aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa'
    const fresh = 'prospect_bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb'
    const signed = signProspectCookie(stale, Date.now(), 'hmac-secret')
    if (!signed) throw new Error('cookie signing failed')
    h.cookie = signed
    h.fetchJson.mockImplementation(async (args: { path: string; bearer?: string; method?: string }) => {
      if (args.path === '/taxonomy') {
        return {
          taxonomyVersion: '1',
          industries: [{ id: 'i', label: 'I', researchQuestions: [] }],
          geographies: [{ id: 'g', label: 'G' }],
        }
      }
      if (args.path === '/research-requests' && args.bearer === stale) {
        throw new HostedHttpError(401, 'unauthorized', 'Session expired.')
      }
      if (args.path === '/sessions' && args.method === 'DELETE') return {}
      if (args.path === '/sessions' && args.method === 'POST') return { token: fresh }
      if (args.path === '/research-requests' && args.bearer === fresh) {
        return { requestId: '11111111-1111-4111-8111-111111111111', status: 'queued' }
      }
      throw new Error(`unexpected call: ${args.path} ${args.method ?? 'GET'}`)
    })

    const req = new NextRequest('https://test/api', {
      method: 'POST',
      body: JSON.stringify({ industryId: 'i', geography: 'g' }),
    })
    const res = await publicResearch(req)
    expect(res.status).toBe(200)
    expect(readProspectCookieValue(h.cookie)).toBe(fresh)
    const calls = h.fetchJson.mock.calls.map(([args]) => args)
    expect(calls).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ path: '/sessions', method: 'DELETE', bearer: stale }),
        expect.objectContaining({ path: '/research-requests', bearer: fresh }),
      ]),
    )
  })

  it('rejects raw taxonomy ids that were not resolved from the live catalog', async () => {
    h.fetchJson.mockImplementation(async (args: { path: string }) => {
      if (args.path === '/taxonomy') {
        return {
          taxonomyVersion: '1',
          industries: [{ id: 'allowed-industry', label: 'Allowed', researchQuestions: [] }],
          geographies: [{ id: 'india', label: 'India' }],
        }
      }
      throw new Error('unexpected research call')
    })
    const req = new NextRequest('https://test/api', {
      method: 'POST',
      body: JSON.stringify({ industryId: 'raw-id', geography: 'India' }),
    })
    const res = await publicResearch(req)
    expect(res.status).toBe(400)
    expect(h.fetchJson).toHaveBeenCalledTimes(1)
  })

  it('rejects unresolved member taxonomy ids before calling research creation', async () => {
    h.fetchJson.mockImplementation(async (args: { path: string }) => {
      if (args.path === '/taxonomy') {
        return {
          taxonomyVersion: '1',
          industries: [{ id: 'allowed-industry', label: 'Allowed', researchQuestions: [] }],
          geographies: [{ id: 'india', label: 'India' }],
        }
      }
      throw new Error('unexpected research call')
    })
    const req = new NextRequest('https://test/api', {
      method: 'POST',
      body: JSON.stringify({ industryId: 'raw-id', geography: 'India' }),
    })
    const res = await memberResearch(req)
    expect(res.status).toBe(400)
    expect(h.fetchJson).toHaveBeenCalledTimes(1)
  })

  it('persists hosted saves with a rollback-compatible legacy shell', async () => {
    const sections = [
      'executive_summary',
      'industry_overview',
      'market_developments',
      'consumer_behaviour',
      'ai_adoption',
      'competitive_landscape',
      'business_positioning',
      'agentic_commerce',
      'strategic_recommendations',
    ].map((id) => ({ id, metrics: [] }))
    h.fetchJson.mockResolvedValueOnce({
      request: { id: '11111111-1111-4111-8111-111111111111', status: 'completed', tenantId: 'tenant-b', scope: {} },
      report: { industrySections: sections },
    })
    const req = new NextRequest('https://test/api', {
      method: 'POST',
      body: JSON.stringify({
        requestId: '11111111-1111-4111-8111-111111111111',
        profile: { industry: 'Retail' },
      }),
    })
    const res = await memberSave(req)
    const body = await res.json()
    expect({ status: res.status, body }).toEqual({ status: 200, body: { status: 'ok', savedReportId: 'saved-1' } })
    const saveCall = h.saveReport.mock.calls[0] as unknown as [string, { report?: Record<string, unknown> }] | undefined
    const saved = saveCall?.[1] ?? {}
    expect(saved.report?.kind).toBe('hosted-intelligence-report')
    expect(saved.report?.dataMode).toBe('unresearched')
    expect(saved.report?.sections).toEqual([])
    expect(saved.report?.industrySections).toHaveLength(9)
  })

  it('refuses to save a member job body bound to another request id', async () => {
    h.fetchJson.mockResolvedValueOnce({
      request: { id: '22222222-2222-4222-8222-222222222222', status: 'completed', tenantId: 'tenant-b', scope: {} },
      report: {
        kind: 'hosted-intelligence-report',
        industrySections: [
          { id: 'executive_summary', metrics: [] },
          { id: 'industry_overview', metrics: [] },
          { id: 'market_developments', metrics: [] },
          { id: 'consumer_behaviour', metrics: [] },
          { id: 'ai_adoption', metrics: [] },
          { id: 'competitive_landscape', metrics: [] },
          { id: 'business_positioning', metrics: [] },
          { id: 'agentic_commerce', metrics: [] },
          { id: 'strategic_recommendations', metrics: [] },
        ],
      },
    })
    const req = new NextRequest('https://test/api', {
      method: 'POST',
      body: JSON.stringify({
        requestId: '11111111-1111-4111-8111-111111111111',
        profile: { industry: 'Retail' },
      }),
    })
    const res = await memberSave(req)
    expect(res.status).toBe(404)
    expect(h.saveReport).not.toHaveBeenCalled()
  })

  it('maps notes into the deployed interpretation input and does not echo the worker body', async () => {
    // Deployed intelligence-api returns only {tenantJobId,status}; ownership is
    // established before the response by verified JWT membership and RLS.
    h.fetchJson.mockResolvedValueOnce({ tenantJobId: 'tenant-job-1', status: 'queued' })
    const req = new NextRequest('https://test/api', {
      method: 'POST',
      body: JSON.stringify({
        requestId: '11111111-1111-4111-8111-111111111111',
        industryId: 'financial_services',
        geography: 'india',
        notes: 'Our note',
      }),
    })
    const res = await memberInterpretation(req)
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ status: 'ok' })
    const call = h.fetchJson.mock.calls[0]?.[0] as {
      path: string
      body?: {
        requestId?: string
        input?: { merchantProfile?: { industryId?: string; geography?: string; notes?: string[] } }
      }
    }
    expect(call.path).toBe('/tenant-interpretations')
    expect(call.body?.requestId).toBe('11111111-1111-4111-8111-111111111111')
    expect(call.body?.input?.merchantProfile?.industryId).toBe('financial_services')
    expect(call.body?.input?.merchantProfile?.geography).toBe('india')
    expect(call.body?.input?.merchantProfile?.notes).toEqual(['Our note'])
    expect(JSON.stringify(call.body)).not.toContain('verbatim upstream text')
  })

  it('refuses a job body whose request id does not match the URL', async () => {
    const token = 'prospect_0123456789abcdef0123456789abcdef'
    const signed = signProspectCookie(token, Date.now(), 'hmac-secret')
    if (!signed) throw new Error('cookie signing failed')
    h.cookie = signed
    const otherId = '22222222-2222-4222-8222-222222222222'
    const requestedId = '11111111-1111-4111-8111-111111111111'
    h.fetchJson.mockResolvedValueOnce({ request: { id: otherId, status: 'completed', scope: {} }, report: { sections: [] } })
    expect((await publicJob(new NextRequest(`https://test/api?id=${requestedId}`))).status).toBe(502)

    h.fetchJson.mockResolvedValueOnce({
      request: { id: otherId, status: 'completed', tenantId: 'tenant-b', scope: {} },
      report: { sections: [] },
    })
    expect((await memberJob(new NextRequest(`https://test/api?id=${requestedId}`))).status).toBe(502)
  })

  it('maps tenant mismatch to opaque not-found for interpretation', async () => {
    h.fetchJson.mockResolvedValueOnce({ tenantId: 'tenant-a', interpretation: 'foreign' })
    const req = new NextRequest('https://test/api', {
      method: 'POST',
      body: JSON.stringify({ requestId: '11111111-1111-4111-8111-111111111111', notes: 'Our note' }),
    })
    const res = await memberInterpretation(req)
    expect(res.status).toBe(404)
    expect(await res.json()).toEqual({ status: 'error', reason: 'The requested resource was not found.' })
  })

  it('maps tenant mismatch to opaque not-found for member save', async () => {
    h.fetchJson.mockResolvedValueOnce({ request: { id: '11111111-1111-4111-8111-111111111111', status: 'completed', tenantId: 'tenant-a' }, report: { sections: [] } })
    const req = new NextRequest('https://test/api', { method: 'POST', body: JSON.stringify({ requestId: '11111111-1111-4111-8111-111111111111', profile: { industry: 'Retail' } }) })
    const res = await memberSave(req)
    expect(res.status).toBe(404)
    expect(await res.json()).toEqual({ status: 'error', reason: 'The requested resource was not found.' })
  })

  it('refuses a claim from a viewer before custody or the worker', async () => {
    h.active = { status: 'active', tenantId: 'tenant-b', membership: { role: 'viewer' } }
    const res = await memberClaim(
      new NextRequest('https://test/api', { method: 'POST', body: JSON.stringify({ requestId: CLAIM_ID }) }),
    )
    expect(res.status).toBe(403)
    expect((await res.json()).code).toBe('report_claim_forbidden')
    expect(h.custodyCheck).not.toHaveBeenCalled()
    expect(h.fetchJson).not.toHaveBeenCalled()
    expect(h.saveReport).not.toHaveBeenCalled()
  })

  it('refuses a member save from a viewer before custody or the worker', async () => {
    h.active = { status: 'active', tenantId: 'tenant-b', membership: { role: 'viewer' } }
    const res = await memberSave(
      new NextRequest('https://test/api', {
        method: 'POST',
        body: JSON.stringify({
          requestId: '11111111-1111-4111-8111-111111111111',
          profile: { industry: 'Retail' },
        }),
      }),
    )
    expect(res.status).toBe(403)
    expect(await res.json()).toEqual({
      status: 'error',
      reason: 'Only workspace owners and admins can save reports.',
      code: 'saved_report_forbidden',
    })
    expect(h.custodyCheck).not.toHaveBeenCalled()
    expect(h.fetchJson).not.toHaveBeenCalled()
    expect(h.saveReport).not.toHaveBeenCalled()
  })

  it('refuses a claim when shared custody is absent, before the worker', async () => {
    h.custody = {
      ok: false,
      code: 'custody_entitlement_required',
      reason: 'Signed-in hosted research is unavailable for this workspace.',
      checkedAt: '2026-11-30T12:00:00.000Z',
    } as MockCustodyDecision
    const res = await memberClaim(
      new NextRequest('https://test/api', { method: 'POST', body: JSON.stringify({ requestId: CLAIM_ID }) }),
    )
    expect(res.status).toBe(403)
    expect((await res.json()).code).toBe('custody_entitlement_required')
    expect(h.fetchJson).not.toHaveBeenCalled()
    expect(h.saveReport).not.toHaveBeenCalled()
  })

  it('rejects missing, malformed and non-UUID claim bodies before custody or the worker', async () => {
    const malformed = await memberClaim(new NextRequest('https://test/api', { method: 'POST', body: 'not-json' }))
    const missing = await memberClaim(
      new NextRequest('https://test/api', { method: 'POST', body: JSON.stringify({}) }),
    )
    const nullId = await memberClaim(
      new NextRequest('https://test/api', { method: 'POST', body: JSON.stringify({ requestId: null }) }),
    )
    const nonUuid = await memberClaim(
      new NextRequest('https://test/api', { method: 'POST', body: JSON.stringify({ requestId: 'not-a-uuid' }) }),
    )
    for (const res of [malformed, missing, nullId, nonUuid]) {
      expect(res.status).toBe(400)
      expect(await res.json()).toEqual({ status: 'error', reason: 'The request was invalid.' })
    }
    expect(h.custodyCheck).not.toHaveBeenCalled()
    expect(h.fetchJson).not.toHaveBeenCalled()
    expect(h.saveReport).not.toHaveBeenCalled()
  })

  it('refuses missing, expired and tampered prospect sessions before the worker', async () => {
    const body = JSON.stringify({ requestId: CLAIM_ID })
    const missing = await memberClaim(new NextRequest('https://test/api', { method: 'POST', body }))
    expect(missing.status).toBe(401)
    expect(await missing.json()).toEqual({
      status: 'error',
      reason: 'This browser link is missing. Open the report in the browser that created it.',
      code: 'prospect_session_missing',
    })

    h.cookie = signProspectCookie(
      'prospect_0123456789abcdef0123456789abcdef',
      Date.now() - 31 * 60_000,
      'hmac-secret',
    ) ?? undefined
    const expired = await memberClaim(new NextRequest('https://test/api', { method: 'POST', body }))
    expect(expired.status).toBe(401)
    expect(await expired.json()).toEqual({
      status: 'error',
      reason: 'This browser link has expired. Reopen the report in the browser that created it.',
      code: 'prospect_session_expired',
    })
    expect(h.cookie).toBeFalsy()

    const signed = signValidProspectCookie()
    const [payload] = signed.split('.')
    h.cookie = `${payload}.bad`
    const tampered = await memberClaim(new NextRequest('https://test/api', { method: 'POST', body }))
    expect(tampered.status).toBe(401)
    expect(await tampered.json()).toEqual({
      status: 'error',
      reason: 'This browser link is invalid. Open the report in the browser that created it.',
      code: 'prospect_session_invalid',
    })
    expect(h.fetchJson).not.toHaveBeenCalled()
    expect(h.getSavedReport).not.toHaveBeenCalled()
    expect(h.saveReport).not.toHaveBeenCalled()
  })

  it('rejects body or query fields that try to supply ownership', async () => {
    const bodyWithTenant = await memberClaim(
      new NextRequest('https://test/api', {
        method: 'POST',
        body: JSON.stringify({ requestId: CLAIM_ID, tenantId: 'tenant-a' }),
      }),
    )
    expect(bodyWithTenant.status).toBe(400)
    const queryWithTenant = await memberClaim(
      new NextRequest('https://test/api?tenant_id=tenant-a', {
        method: 'POST',
        body: JSON.stringify({ requestId: CLAIM_ID }),
      }),
    )
    expect(queryWithTenant.status).toBe(400)
    expect(h.custodyCheck).not.toHaveBeenCalled()
    expect(h.fetchJson).not.toHaveBeenCalled()
    expect(h.saveReport).not.toHaveBeenCalled()
  })

  it('refuses tenant markers and request-id mismatches without saving', async () => {
    h.cookie = signValidProspectCookie()
    const marked = completedClaimJob()
    marked.request = { ...(marked.request as Record<string, unknown>), tenantId: 'tenant-b' }
    h.fetchJson.mockResolvedValueOnce(marked)
    const markerResponse = await memberClaim(
      new NextRequest('https://test/api', { method: 'POST', body: JSON.stringify({ requestId: CLAIM_ID }) }),
    )
    expect(markerResponse.status).toBe(404)
    expect(await markerResponse.json()).toEqual({
      status: 'error',
      reason: 'The requested resource was not found.',
    })
    expect(h.getSavedReport).not.toHaveBeenCalled()

    h.fetchJson.mockResolvedValueOnce(completedClaimJob('22222222-2222-4222-8222-222222222222'))
    const mismatchResponse = await memberClaim(
      new NextRequest('https://test/api', { method: 'POST', body: JSON.stringify({ requestId: CLAIM_ID }) }),
    )
    expect(mismatchResponse.status).toBe(502)
    expect(await mismatchResponse.json()).toEqual({
      status: 'error',
      reason: 'Hosted intelligence returned a report that does not match this request.',
    })
    expect(h.getSavedReport).not.toHaveBeenCalled()
    expect(h.saveReport).not.toHaveBeenCalled()
  })

  it('refuses a report carrying another tenant marker without saving', async () => {
    h.cookie = signValidProspectCookie()
    const marked = completedClaimJob()
    marked.request = { ...(marked.request as Record<string, unknown>), tenantId: 'tenant-a' }
    h.fetchJson.mockResolvedValueOnce(marked)
    const res = await memberClaim(
      new NextRequest('https://test/api', { method: 'POST', body: JSON.stringify({ requestId: CLAIM_ID }) }),
    )
    expect(res.status).toBe(404)
    expect(await res.json()).toEqual({
      status: 'error',
      reason: 'The requested resource was not found.',
    })
    expect(h.getSavedReport).not.toHaveBeenCalled()
    expect(h.saveReport).not.toHaveBeenCalled()
  })

  it('refuses a report owned by another prospect session without saving or clearing the browser link', async () => {
    const signed = signValidProspectCookie()
    h.cookie = signed
    h.fetchJson.mockRejectedValueOnce(
      new HostedHttpError(404, 'not_found', 'The requested resource was not found.'),
    )
    const res = await memberClaim(
      new NextRequest('https://test/api', { method: 'POST', body: JSON.stringify({ requestId: CLAIM_ID }) }),
    )
    expect(res.status).toBe(404)
    expect(await res.json()).toEqual({
      status: 'error',
      reason: 'The requested resource was not found.',
    })
    expect(h.getSavedReport).not.toHaveBeenCalled()
    expect(h.saveReport).not.toHaveBeenCalled()
    expect(h.cookie).toBe(signed)
  })

  it('refuses an anonymous claim with 401 before custody or the worker', async () => {
    h.userId = null
    h.active = { status: 'denied' as const, code: 'no_membership', memberships: [] }
    const res = await memberClaim(
      new NextRequest('https://test/api', { method: 'POST', body: JSON.stringify({ requestId: CLAIM_ID }) }),
    )
    expect(res.status).toBe(401)
    expect((await res.json()).reason).toBe('Sign in first.')
    expect(h.custodyCheck).not.toHaveBeenCalled()
    expect(h.fetchJson).not.toHaveBeenCalled()
    expect(h.saveReport).not.toHaveBeenCalled()
  })

  it('refuses to save a report that is not completed', async () => {
    h.cookie = signValidProspectCookie()
    h.fetchJson.mockResolvedValueOnce({
      request: { id: CLAIM_ID, status: 'running', scope: { industryId: 'financial_services', geography: 'india' } },
    })
    const res = await memberClaim(
      new NextRequest('https://test/api', { method: 'POST', body: JSON.stringify({ requestId: CLAIM_ID }) }),
    )
    expect(res.status).toBe(409)
    expect(await res.json()).toEqual({
      status: 'error',
      reason: 'This report is not ready to save yet.',
      jobStatus: 'running',
    })
    expect(h.getSavedReport).not.toHaveBeenCalled()
    expect(h.saveReport).not.toHaveBeenCalled()
  })

  it('persists only the server-normalized report and a server-derived profile for an admin', async () => {
    h.active = { status: 'active', tenantId: 'tenant-b', membership: { role: 'admin' } }
    h.cookie = signValidProspectCookie()
    h.fetchJson.mockResolvedValueOnce(completedClaimJob())
    const res = await memberClaim(
      new NextRequest('https://test/api', { method: 'POST', body: JSON.stringify({ requestId: CLAIM_ID }) }),
    )
    const body = (await res.json()) as { status: string; savedReportId: string; alreadySaved: boolean }
    expect(res.status).toBe(200)
    expect(body.status).toBe('ok')
    expect(body.alreadySaved).toBe(false)
    expect(body.savedReportId).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-5[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i)

    const saveCall = h.saveReport.mock.calls[0] as unknown as
      | [string, { id: string; profile: { industry: string; companyName: string | null }; report: { kind: string; dataMode: string } }]
      | undefined
    expect(saveCall?.[0]).toBe('tenant-b')
    expect(saveCall?.[1].id).toBe(body.savedReportId)
    expect(saveCall?.[1].profile.industry).toBe('financial_services')
    expect(saveCall?.[1].profile.companyName).toBe('Test shop')
    expect(saveCall?.[1].report.kind).toBe('hosted-intelligence-report')
    expect(saveCall?.[1].report.dataMode).toBe('unresearched')
    expect(JSON.stringify(saveCall?.[1].report)).not.toContain('merchantProfile')
    expect(JSON.stringify(saveCall?.[1].report)).not.toContain('verbatim upstream text')

    // Custody of a public report is proved by the prospect bearer, never by
    // the signed-in member's token, and the public read must not be scoped to
    // the member tenant.
    expect(h.fetchJson).toHaveBeenCalledTimes(1)
    const jobCall = h.fetchJson.mock.calls[0]?.[0] as {
      service?: string
      path?: string
      bearer?: string
      query?: Record<string, string>
    }
    expect(jobCall).toMatchObject({
      service: 'intelligence-public',
      path: '/research-requests',
      bearer: 'prospect_0123456789abcdef0123456789abcdef',
      query: { id: CLAIM_ID },
    })
    expect(jobCall.query).not.toHaveProperty('tenantId')
    expect(jobCall.query).not.toHaveProperty('tenant_id')
  })

  it('fails closed when the existing-claim read is unavailable', async () => {
    h.cookie = signValidProspectCookie()
    h.fetchJson.mockResolvedValueOnce(completedClaimJob())
    h.getSavedReport.mockResolvedValueOnce({ ok: false, reason: 'database unavailable' })
    const res = await memberClaim(
      new NextRequest('https://test/api', { method: 'POST', body: JSON.stringify({ requestId: CLAIM_ID }) }),
    )
    expect(res.status).toBe(502)
    expect(await res.json()).toEqual({ status: 'error', reason: 'Unable to save the report.' })
    expect(h.saveReport).not.toHaveBeenCalled()
  })

  it('does not report success when a conflict has no readable winner', async () => {
    h.cookie = signValidProspectCookie()
    h.fetchJson.mockResolvedValueOnce(completedClaimJob())
    h.getSavedReport
      .mockResolvedValueOnce({ ok: true, value: null })
      .mockResolvedValueOnce({ ok: true, value: null })
    h.saveReport.mockResolvedValueOnce({ ok: false, reason: 'duplicate', code: '23505' })
    const res = await memberClaim(
      new NextRequest('https://test/api', { method: 'POST', body: JSON.stringify({ requestId: CLAIM_ID }) }),
    )
    expect(res.status).toBe(502)
    expect(await res.json()).toEqual({ status: 'error', reason: 'Unable to save the report.' })
    expect(h.saveReport).toHaveBeenCalledTimes(1)
    expect(h.getSavedReport).toHaveBeenCalledTimes(2)
  })

  it('clears the prospect cookie when the worker rejects the browser session', async () => {
    h.cookie = signValidProspectCookie()
    h.fetchJson.mockRejectedValueOnce(new HostedHttpError(401, 'unauthorized', 'Session expired.'))
    const res = await memberClaim(
      new NextRequest('https://test/api', { method: 'POST', body: JSON.stringify({ requestId: CLAIM_ID }) }),
    )
    expect(res.status).toBe(401)
    expect(await res.json()).toEqual({
      status: 'error',
      reason: 'This browser link is no longer valid. Reopen the report in the browser that created it.',
      code: 'prospect_session_expired',
    })
    expect(h.cookie).toBeFalsy()
    expect(h.getSavedReport).not.toHaveBeenCalled()
    expect(h.saveReport).not.toHaveBeenCalled()
  })

  it('returns an existing claim without writing a duplicate', async () => {
    h.cookie = signValidProspectCookie()
    h.fetchJson.mockResolvedValueOnce(completedClaimJob())
    const savedReportId = savedReportIdForClaim('tenant-b', CLAIM_ID)
    h.getSavedReport.mockResolvedValueOnce({ ok: true, value: { id: savedReportId } })
    const res = await memberClaim(
      new NextRequest('https://test/api', { method: 'POST', body: JSON.stringify({ requestId: CLAIM_ID }) }),
    )
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ status: 'ok', savedReportId, alreadySaved: true })
    expect(h.getSavedReport).toHaveBeenCalledWith('tenant-b', savedReportId)
    expect(h.saveReport).not.toHaveBeenCalled()
  })

  it('turns a concurrent claim conflict into the winning row', async () => {
    h.cookie = signValidProspectCookie()
    h.fetchJson.mockResolvedValueOnce(completedClaimJob())
    const savedReportId = savedReportIdForClaim('tenant-b', CLAIM_ID)
    h.getSavedReport
      .mockResolvedValueOnce({ ok: true, value: null })
      .mockResolvedValueOnce({ ok: true, value: { id: savedReportId } })
    h.saveReport.mockResolvedValueOnce({ ok: false, reason: 'duplicate', code: '23505' })
    const res = await memberClaim(
      new NextRequest('https://test/api', { method: 'POST', body: JSON.stringify({ requestId: CLAIM_ID }) }),
    )
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ status: 'ok', savedReportId, alreadySaved: true })
    expect(h.saveReport).toHaveBeenCalledTimes(1)
    expect(h.getSavedReport).toHaveBeenNthCalledWith(1, 'tenant-b', savedReportId)
    expect(h.getSavedReport).toHaveBeenNthCalledWith(2, 'tenant-b', savedReportId)
  })

  it('reports a persistence failure without inventing a saved report', async () => {
    h.cookie = signValidProspectCookie()
    h.fetchJson.mockResolvedValueOnce(completedClaimJob())
    const savedReportId = savedReportIdForClaim('tenant-b', CLAIM_ID)
    h.saveReport.mockResolvedValueOnce({ ok: false, reason: 'database unavailable' })
    const res = await memberClaim(
      new NextRequest('https://test/api', { method: 'POST', body: JSON.stringify({ requestId: CLAIM_ID }) }),
    )
    expect(res.status).toBe(502)
    expect(await res.json()).toEqual({ status: 'error', reason: 'Unable to save the report.' })
    expect(h.saveReport).toHaveBeenCalledWith(
      'tenant-b',
      expect.objectContaining({ id: savedReportId }),
    )
  })

  it('retries a failed save without duplicating a row that committed before the error', async () => {
    h.cookie = signValidProspectCookie()
    h.fetchJson.mockResolvedValue(completedClaimJob())
    const savedReportId = savedReportIdForClaim('tenant-b', CLAIM_ID)
    h.getSavedReport
      .mockResolvedValueOnce({ ok: true, value: null })
      .mockResolvedValueOnce({ ok: true, value: { id: savedReportId } })
    h.saveReport.mockResolvedValueOnce({ ok: false, reason: 'database unavailable' })

    const first = await memberClaim(
      new NextRequest('https://test/api', { method: 'POST', body: JSON.stringify({ requestId: CLAIM_ID }) }),
    )
    expect(first.status).toBe(502)
    expect(await first.json()).toEqual({ status: 'error', reason: 'Unable to save the report.' })

    const retry = await memberClaim(
      new NextRequest('https://test/api', { method: 'POST', body: JSON.stringify({ requestId: CLAIM_ID }) }),
    )
    expect(retry.status).toBe(200)
    expect(await retry.json()).toEqual({ status: 'ok', savedReportId, alreadySaved: true })
    expect(h.saveReport).toHaveBeenCalledTimes(1)
  })
})
