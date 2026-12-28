import { beforeEach, describe, expect, it, vi } from 'vitest'
import { POST } from './route'

const state = vi.hoisted(() => ({ role: 'owner', upstream: vi.fn() }))
vi.mock('@/lib/request-guard', () => ({ guardStateChange: () => null }))
vi.mock('@/lib/tenant-server', () => ({
  resolveRequestTenant: () => ({
    active: { status: 'active', tenantId: 'shop', membership: { role: state.role } }, userId: 'member',
    supabase: { rpc: () => ({ data: state.role }), auth: { getSession: () => ({ data: { session: { access_token: 'session' } } }) } },
  }),
}))
vi.mock('@/lib/supabase/admin', () => ({
  createAdminClient: () => ({
    from: () => ({
      select: () => ({
        eq: () => ({
          maybeSingle: () => ({ data: { active_config_version: 3, status: 'active' } }),
          eq: () => ({ single: () => ({ data: { capabilities: [
            { name: 'getDocs', kind: 'read', method: 'GET', autoIssue: true, dataClass: 'public' },
            { name: 'sendContact', kind: 'write', method: 'POST', requiresApproval: true },
          ] } }) }),
        }),
      }),
    }),
  }),
}))

const issue = { tenantId: 'shop', action: 'issue', name: 'getDocs', version: 3, label: 'Test connector', days: 1 }
const post = (body: object) => POST(new Request('https://console.example/api/agent-access', {
  method: 'POST', body: JSON.stringify(body),
}))

beforeEach(() => {
  state.role = 'owner'
  state.upstream.mockReset()
  vi.stubGlobal('fetch', state.upstream)
  vi.stubEnv('SUPABASE_URL', 'https://db.example')
  vi.stubEnv('AGENTPORT_WORKER_URL', 'https://governor.example')
})

describe('agent credentials', () => {
  it('uses only the active business and the selected capability', async () => {
    state.upstream.mockResolvedValue(Response.json({ ok: true, tenantId: 'shop', credentialId: 'grant', secret: 'example' }))
    const result = await post({ ...issue, scopes: ['*'] })
    expect(result.status).toBe(201)
    expect(result.headers.get('cache-control')).toContain('no-store')
    expect(JSON.parse(state.upstream.mock.calls[0][1].body)).toEqual({
      tenantId: 'shop', action: 'issue', scopes: ['capability:getDocs'], expiresInDays: 1, agentLabel: 'Test connector',
      integrationRef: 'agentport.dashboard.v.3',
    })
  })
  it('rejects stale or unlisted capabilities and viewer requests before issuing a grant', async () => {
    expect((await post({ ...issue, version: 2 })).status).toBe(409)
    expect((await post({ ...issue, tenantId: 'other' })).status).toBe(409)
    expect((await post({ ...issue, name: 'unknown' })).status).toBe(409)
    state.role = 'viewer'
    expect((await post(issue)).status).toBe(403)
    expect(state.upstream).not.toHaveBeenCalled()
  })
  it('revokes a grant without exposing the credential', async () => {
    const id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'
    state.upstream.mockResolvedValue(Response.json({ ok: true, revoked: true, credentialId: id }))
    expect(await (await post({ tenantId: 'shop', action: 'revoke', id })).json()).toEqual({ revoked: true })
    expect(JSON.parse(state.upstream.mock.calls[0][1].body)).toEqual({ action: 'revoke', tenantId: 'shop', credentialId: id })
  })
})
