import { beforeEach, describe, expect, it, vi } from 'vitest'
import { DELETE, GET, POST } from './route'
import { validateCapabilities } from '@/lib/golive'
import { tierForChange } from '@/lib/publish'

const state = vi.hoisted(() => ({ role: 'owner', dbRole: 'owner', rpc: vi.fn(), from: vi.fn() }))
vi.mock('@/lib/request-guard', () => ({ guardStateChange: () => null }))
vi.mock('@/lib/tenant-server', () => ({
  resolveRequestTenant: () => ({
    active: { status: 'active', tenantId: 'shop', membership: { role: state.role } },
    userId: 'admin-id', supabase: { rpc: () => ({ data: state.dbRole }) },
  }),
}))
vi.mock('@/lib/supabase/admin', () => ({ createAdminClient: () => ({ rpc: state.rpc, from: state.from }) }))

const id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'
const route = { name: 'submitContact', method: 'POST', path: '/contact/api', base: 'https://shop.example' }
const request = (data: object) => new Request('https://console.example/api/backend-tokens', {
  method: 'POST', body: JSON.stringify(data),
})

beforeEach(() => {
  state.role = 'owner'
  state.dbRole = 'owner'
  state.rpc.mockReset().mockResolvedValue({ data: id })
  state.from.mockReset()
})

describe('merchant backend tokens', () => {
  it('displays a fresh token once and scopes the write to the signed-in workspace', async () => {
    const response = await POST(request({ ...route, mode: 'generate', tenant: 'other-shop' }))
    expect(response.status).toBe(201)
    expect(response.headers.get('cache-control')).toContain('no-store')
    const body = await response.json()
    expect(body.token).toMatch(/^ap_backend_[A-Za-z0-9_-]{43}$/)
    expect(state.rpc).toHaveBeenCalledWith('agentport_store_backend_token', expect.objectContaining({
      p_tenant_id: 'shop', p_actor: 'admin-id', p_token: body.token, p_path: route.path, p_base_url: route.base,
    }))
    const select = vi.fn(() => ({ eq: () => ({ order: () => ({ data: [{ id }] }) }) }))
    state.from.mockReturnValue({ select })
    expect(await (await GET()).json()).toEqual({ bindings: [{ id }] })
    expect(select).toHaveBeenCalledWith('id,capability,method,path,base_url,created_at')
  })

  it('never echoes an imported token or a Vault failure', async () => {
    const data = { ...route, mode: 'import', token: 'test_value_only_12345' }
    expect(await (await POST(request(data))).json()).toEqual({ id })
    state.rpc.mockResolvedValue({ error: { message: data.token } })
    expect(await (await POST(request(data))).text()).not.toContain(data.token)
    expect((await POST(request({ ...data, token: data.token + '\r\nX: value' }))).status).toBe(422)
    expect((await POST(request({ ...data, base: 'http://shop.example' }))).status).toBe(422)
  })

  it('checks the current role before any Vault access or revocation', async () => {
    state.dbRole = 'viewer'
    expect((await POST(request({ ...route, mode: 'generate' }))).status).toBe(403)
    expect((await GET()).status).toBe(403)
    const revoke = new Request('https://console.example/api/backend-tokens?id=' + id, { method: 'DELETE' })
    expect((await DELETE(revoke)).status).toBe(403)
    expect(state.rpc).not.toHaveBeenCalled()
    state.dbRole = 'owner'
    state.rpc.mockResolvedValue({ data: true })
    expect(await (await DELETE(revoke)).json()).toEqual({ revoked: true })
    expect(state.rpc).toHaveBeenCalledWith('agentport_revoke_backend_token', { p_tenant_id: 'shop', p_actor: 'admin-id', p_id: id })
  })

  it('rejects public issuance with a backend token and requires review for any binding change', () => {
    const read = { name: 'getOrders', method: 'GET', path: '/orders', dataClass: 'public', backendTokenId: id }
    expect(validateCapabilities({ hidden: {}, extra: [{ ...read, autoIssue: true }] }).ok).toBe(false)
    expect(validateCapabilities({ hidden: {}, extra: [read] }).ok).toBe(true)
    const current = { policy: {}, capabilities: [] }
    const next = { policy: {}, capabilities: [read] }
    expect(tierForChange(current, next, () => 'read')).toBe('typed')
    expect(tierForChange(next, { policy: {}, capabilities: [{ name: read.name }] }, () => 'read')).toBe('typed')
  })
})
