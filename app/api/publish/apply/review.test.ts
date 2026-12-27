import { describe, expect, it, vi } from 'vitest'
import { POST } from './route'

const state = vi.hoisted(() => ({ path: '/api/orders', fail: false, rpc: vi.fn() }))
vi.mock('@/lib/request-guard', () => ({ guardStateChange: () => null }))
vi.mock('@/lib/tenant', () => ({ resolveCallerRole: () => ({ tenantId: 'shop', role: 'owner' }) }))
vi.mock('@/lib/tenant-server', () => ({ readSelectedTenantId: () => 'shop' }))
vi.mock('@/lib/supabase/server', () => ({ createClient: () => ({
  auth: { getUser: async () => ({ data: { user: { email: 'owner@example.org' } } }) },
  rpc: state.rpc,
  from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({
    data: { display_name: 'Shop', website_url: 'https://shop.example' },
  }) }) }) }),
}) }))
vi.mock('@/lib/supabase/admin', () => ({ createAdminClient: () => ({
  from: () => ({ select: () => ({ eq: () => ({ order: () => ({ limit: async () => ({ data: [] }) }) }) }) }),
}) }))
vi.mock('@/lib/durable-store', () => ({ getDraftDb: async (_tenant: string, section: string) => {
  if (state.fail) throw new Error('unavailable')
  if (section === 'setup') return { payload: { ceilingMinor: 25000, hardCeilingMinor: 100000, alwaysAsk: true, forbidRefunds: true } }
  if (section === 'capabilities') return { payload: { hidden: {}, extra: [{ name: 'ordersRead', method: 'GET', kind: 'read', path: state.path }] } }
  return null
} }))

const submit = (body: object) => POST(new Request('https://console.example/api/publish/apply', {
  method: 'POST', body: JSON.stringify(body),
}))

describe('reviewed configuration', () => {
  it('previews without writing and refuses a changed draft, missing approval or unavailable rules', async () => {
    const preview = await (await submit({ preview: true })).json()
    expect(preview.capabilities[0].path).toBe('/api/orders')
    expect((await submit({ confirm: true })).status).toBe(409)
    state.path = '/api/other'
    expect((await submit({ confirm: 'Shop', reviewDigest: preview.reviewDigest })).status).toBe(409)
    state.fail = true
    expect((await submit({ preview: true })).status).toBe(503)
    expect(state.rpc).not.toHaveBeenCalled()
  })

  it('passes the reviewed version to the transaction and reports a concurrent publish', async () => {
    state.fail = false
    state.path = '/api/orders'
    const preview = await (await submit({ preview: true })).json()
    state.rpc.mockResolvedValue({ error: { code: '40001' } })
    const result = await submit({ confirm: 'Shop', reviewDigest: preview.reviewDigest })
    expect(result.status).toBe(409)
    expect(state.rpc).toHaveBeenCalledWith('agentport_apply_tenant_config_reviewed', expect.objectContaining({ p_expected_version: preview.version }))
  })
})
