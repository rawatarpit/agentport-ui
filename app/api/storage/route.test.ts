import { beforeEach, describe, expect, it, vi } from 'vitest'
import { POST } from './route'

const state = vi.hoisted(() => ({
  rows: [] as { id: string; provider: string; location: string; bucket: string; object_path: string }[],
  save: vi.fn(),
  verify: vi.fn(),
  role: 'owner',
}))

vi.mock('@/lib/request-guard', () => ({ guardStateChange: () => null }))
vi.mock('@/lib/tenant-server', () => ({
  resolveRequestTenant: async () => ({
    userId: 'owner',
    active: { status: 'active', tenantId: 'shop', membership: { role: state.role } },
    supabase: {
      rpc: async () => ({ data: state.role }),
      from: () => ({ select: () => ({ eq: () => ({ data: state.rows }) }) }),
    },
  }),
}))
vi.mock('@/lib/supabase/admin', () => ({
  createAdminClient: () => ({
    rpc: (_name: string, source: Record<string, string>) => ({
      select: () => ({
        single: async () => {
          const row = {
            id: '0000000' + (state.rows.length + 1) + '-0000-4000-8000-000000000001',
            provider: source.source_provider, location: source.source_location,
            bucket: source.source_bucket, object_path: source.source_path,
          }
          state.rows.push(row)
          return { data: row }
        },
      }),
    }),
  }),
}))
vi.mock('@/lib/durable-store', () => ({
  getDraftDb: async () => ({
    payload: { hidden: {}, extra: [{ name: 'stock', path: '/stock', method: 'GET', kind: 'read' }] },
    updatedAt: '2026-12-01T00:00:00Z',
  }),
  putDraftDb: state.save,
}))
vi.mock('@/lib/storage-source', async importOriginal => ({
  ...await importOriginal<typeof import('@/lib/storage-source')>(),
  verifyObject: state.verify,
}))

const bucket = 'https://abcdefghijklmnopqrst.supabase.co/storage/v1/object/public/docs/'
function submit(links: string[], tenantId = 'shop') {
  return POST(new Request('https://example.org/api/storage', {
    method: 'POST', body: JSON.stringify({ links, tenantId }),
  }))
}

describe('public document registration', () => {
  beforeEach(() => {
    state.rows = []
    state.role = 'owner'
    state.save.mockReset().mockResolvedValue({ updatedAt: '2026-12-02T00:00:00Z' })
    state.verify.mockReset().mockResolvedValue(true)
  })

  it('stages multiple documents from one bucket without losing the existing draft', async () => {
    const links = [bucket + 'returns.md', bucket + 'shipping.txt']
    expect(await (await submit(links)).json()).toEqual({ added: 2, failed: [] })
    expect(state.save).toHaveBeenCalledWith('shop', 'capabilities', {
      hidden: {},
      extra: [
        expect.objectContaining({ name: 'stock' }),
        expect.objectContaining({ name: 'doc_returns_00000001', autoIssue: true }),
        expect.objectContaining({ name: 'doc_shipping_00000002', autoIssue: true }),
      ],
    }, '2026-12-01T00:00:00Z')
    await submit(links)
    expect(state.rows).toHaveLength(2)
  })

  it('refuses private links, a changed workspace and viewers before contacting storage', async () => {
    expect((await submit([bucket + 'returns.md?token=secret'])).status).toBe(400)
    expect((await submit([bucket + 'returns.md'], 'other')).status).toBe(409)
    state.role = 'viewer'
    expect((await submit([bucket + 'returns.md'])).status).toBe(403)
    expect(state.verify).not.toHaveBeenCalled()
  })

  it('reports failed links and preserves a registration for retry after a draft conflict', async () => {
    state.verify.mockResolvedValueOnce(false)
    expect(await (await submit([bucket + 'missing.md', bucket + 'shipping.txt'])).json()).toEqual({ added: 1, failed: [1] })
    state.save.mockResolvedValueOnce('conflict')
    expect((await submit([bucket + 'shipping.txt'])).status).toBe(409)
    expect(state.rows).toHaveLength(1)
    expect((await submit([bucket + 'shipping.txt'])).status).toBe(200)
    expect(state.rows).toHaveLength(1)
  })
})
