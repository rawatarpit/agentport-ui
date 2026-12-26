import { beforeEach, describe, expect, it, vi } from 'vitest'
import { POST } from './route'

const mocks = vi.hoisted(() => ({
  guard: vi.fn(), resolve: vi.fn(), select: vi.fn(), rpc: vi.fn(),
}))
vi.mock('@/lib/request-guard', () => ({ guardStateChange: mocks.guard }))
vi.mock('@/lib/tenant-server', () => ({
  resolveRequestTenant: mocks.resolve, writeSelectedTenantId: mocks.select,
}))

function submit(body: unknown) {
  return POST(new Request('https://example.org/api/workspace/create', {
    method: 'POST', body: JSON.stringify(body),
  }))
}

describe('first workspace', () => {
  const tenantId = '11111111-1111-4111-8111-111111111111'
  const details = { businessName: ' Example ' }
  beforeEach(() => {
    vi.resetAllMocks()
    mocks.resolve.mockResolvedValue({ userId: 'caller', memberships: [], supabase: { rpc: mocks.rpc } })
    mocks.rpc.mockResolvedValue({ data: tenantId, error: null })
  })

  it('checks the origin before reading the session', async () => {
    mocks.guard.mockReturnValue(new Response(null, { status: 403 }))
    expect((await submit(details)).status).toBe(403)
    expect(mocks.resolve).not.toHaveBeenCalled()
  })

  it('refuses signed-out callers, existing members and supplied identity fields', async () => {
    mocks.resolve.mockResolvedValueOnce({ userId: null })
      .mockResolvedValueOnce({ userId: 'caller', memberships: [{ role: 'member' }] })
    expect((await submit(details)).status).toBe(401)
    expect((await submit(details)).status).toBe(409)
    expect((await submit({ ...details, userId: 'other' })).status).toBe(400)
    expect((await submit(null)).status).toBe(400)
    expect(mocks.rpc).not.toHaveBeenCalled()
  })

  it('selects only the workspace created for this session', async () => {
    expect((await submit(details)).status).toBe(201)
    expect(mocks.rpc).toHaveBeenCalledWith('agentport_create_first_workspace', { p_name: 'Example' })
    expect(mocks.select).toHaveBeenCalledWith(tenantId)
  })

  it('leaves selection alone if another tab created the workspace or verification failed', async () => {
    mocks.rpc.mockResolvedValueOnce({ error: { code: '23505' } })
      .mockResolvedValueOnce({ error: { code: '42501' } })
      .mockResolvedValueOnce({ error: { code: '22023' } })
    expect((await submit(details)).status).toBe(409)
    expect((await submit(details)).status).toBe(403)
    expect((await submit(details)).status).toBe(400)
    expect(mocks.select).not.toHaveBeenCalled()
  })
})
