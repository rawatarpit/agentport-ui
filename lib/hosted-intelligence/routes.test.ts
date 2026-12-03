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

const h = vi.hoisted(() => ({
  guard: vi.fn((_req: Request, _bucket: string) => null as Response | null),
  readLimit: vi.fn((_req: Request, _bucket: string) => null as Response | null),
  active: { status: 'active' as const, tenantId: 'tenant-b' },
  bearer: 'supabase-jwt',
  fetchJson: vi.fn(),
  cookie: undefined as string | undefined,
  saveReport: vi.fn(async () => ({ ok: true, value: { id: 'saved-1' } })),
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
    userId: 'user-1',
    supabase: { auth: { getSession: async () => ({ data: { session: { access_token: h.bearer } } }) } },
  }),
  tenantRefusalResponse: (refusal: unknown) => Response.json({ status: 'error', refusal }, { status: 403 }),
}))
vi.mock('next/headers', () => ({
  cookies: () => ({ get: () => (h.cookie ? { value: h.cookie } : undefined), set: (c: { value: string }) => { h.cookie = c.value } }),
}))
vi.mock('@/lib/cookie-options', () => ({ hardenedCookieOptions: (o: Record<string, unknown> = {}) => o }))
vi.mock('@/lib/research/saved-reports', async () => {
  const actual = await vi.importActual<typeof import('@/lib/research/saved-reports')>('@/lib/research/saved-reports')
  return { ...actual, saveReport: h.saveReport }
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
import { GET as publicTaxonomy } from '@/app/api/intelligence/public/taxonomy/route'
import { GET as memberTaxonomy } from '@/app/api/intelligence/member/taxonomy/route'
import { DELETE as publicSession } from '@/app/api/intelligence/public/sessions/route'
import { signProspectCookie, readProspectCookieValue } from '@/lib/hosted-intelligence/prospect-session'
import { HostedHttpError } from '@/lib/hosted-intelligence/http'

beforeEach(() => {
  h.guard.mockReset().mockReturnValue(null)
  h.readLimit.mockReset().mockReturnValue(null)
  h.fetchJson.mockReset()
  h.cookie = undefined
  h.active = { status: 'active', tenantId: 'tenant-b' }
  h.saveReport.mockClear()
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
})
