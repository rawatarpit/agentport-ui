import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('server-only', () => ({}))

const h = vi.hoisted(() => ({
  active: { status: 'active' as const, tenantId: 'tenant-b' },
  bearer: 'supabase-jwt-b',
  fetchJson: vi.fn(),
}))

vi.mock('@/lib/tenant-server', () => ({
  resolveRequestTenant: async () => ({
    active: h.active,
    supabase: { auth: { getSession: async () => ({ data: { session: { access_token: h.bearer } } }) } },
  }),
  tenantRefusalResponse: (refusal: unknown) => Response.json({ status: 'error', refusal }, { status: 403 }),
}))

vi.mock('./http', () => ({
  hostedFetchJson: h.fetchJson,
}))

import {
  createMemberInterpretation,
  createMemberResearchRequest,
  getMemberRawJob,
  getMemberResearchJob,
} from './member'

beforeEach(() => {
  h.fetchJson.mockReset()
  h.active = { status: 'active', tenantId: 'tenant-b' }
})

describe('member hosted intelligence binding', () => {
  it('rejects a foreign marker on create responses', async () => {
    h.fetchJson.mockResolvedValueOnce({
      requestId: '11111111-1111-4111-8111-111111111111',
      status: 'queued',
      tenantId: 'tenant-a',
    })
    await expect(
      createMemberResearchRequest({ bearer: 'jwt', tenantId: 'tenant-b', industryId: 'i', geography: 'g' }),
    ).rejects.toThrow('tenant_mismatch')
  })

  it('sends the session bearer and tenant-scoped query for job, raw job and interpretation reads', async () => {
    h.fetchJson.mockResolvedValueOnce({ request: { id: '11111111-1111-4111-8111-111111111111', status: 'queued' } })
    await getMemberResearchJob({ bearer: 'jwt', tenantId: 'tenant-b', requestId: '11111111-1111-4111-8111-111111111111' })
    expect(h.fetchJson).toHaveBeenLastCalledWith(
      expect.objectContaining({
        path: '/research-requests',
        bearer: 'jwt',
        query: { id: '11111111-1111-4111-8111-111111111111', tenantId: 'tenant-b' },
      }),
    )

    h.fetchJson.mockResolvedValueOnce({ request: { id: '11111111-1111-4111-8111-111111111111', status: 'queued' } })
    await expect(
      getMemberRawJob({ bearer: 'jwt', tenantId: 'tenant-b', requestId: '11111111-1111-4111-8111-111111111111' }),
    ).resolves.toMatchObject({ request: { id: '11111111-1111-4111-8111-111111111111' } })
    expect(h.fetchJson).toHaveBeenLastCalledWith(
      expect.objectContaining({
        path: '/research-requests',
        bearer: 'jwt',
        query: { id: '11111111-1111-4111-8111-111111111111', tenantId: 'tenant-b' },
      }),
    )

    h.fetchJson.mockResolvedValueOnce({ tenantJobId: 'tenant-job-1', status: 'queued' })
    await createMemberInterpretation({
      bearer: 'jwt',
      tenantId: 'tenant-b',
      body: { requestId: '11111111-1111-4111-8111-111111111111', input: {} },
    })
    expect(h.fetchJson).toHaveBeenLastCalledWith(
      expect.objectContaining({
        path: '/tenant-interpretations',
        method: 'POST',
        bearer: 'jwt',
        query: { tenantId: 'tenant-b' },
      }),
    )
  })

  it('ignores client tenantId by forwarding only active tenant and refuses A row on B session as opaque not-found', async () => {
    h.fetchJson.mockResolvedValueOnce({ requestId: '11111111-1111-4111-8111-111111111111', status: 'queued', tenantId: 'tenant-b' })
    await createMemberResearchRequest({ bearer: 'jwt', tenantId: 'tenant-b', industryId: 'ind', geography: 'geo' })
    expect(h.fetchJson).toHaveBeenCalledWith(expect.objectContaining({ query: { tenantId: 'tenant-b' } }))

    h.fetchJson.mockResolvedValueOnce({ request: { id: '11111111-1111-4111-8111-111111111111', status: 'queued', tenantId: 'tenant-a' }, report: null })
    await expect(getMemberResearchJob({ bearer: 'jwt', tenantId: 'tenant-b', requestId: '11111111-1111-4111-8111-111111111111' }))
      .rejects.toThrow('tenant_mismatch')
  })

  it('accepts the deployed markerless create response', async () => {
    h.fetchJson.mockResolvedValueOnce({
      requestId: '11111111-1111-4111-8111-111111111111',
      status: 'queued',
      scope: { industryId: 'i', geography: 'g' },
    })
    await expect(
      createMemberResearchRequest({ bearer: 'jwt', tenantId: 'tenant-b', industryId: 'i', geography: 'g' }),
    ).resolves.toMatchObject({ status: 'queued' })
    expect(h.fetchJson).toHaveBeenCalledWith(
      expect.objectContaining({ query: { tenantId: 'tenant-b' }, bearer: 'jwt' }),
    )
  })

  it('accepts the deployed markerless response while rejecting a foreign marker', async () => {
    // The deployed endpoint proves ownership from JWT membership + RLS before
    // responding and does not echo tenant_id. Do not invent that requirement.
    h.fetchJson.mockResolvedValueOnce({ request: { id: '11111111-1111-4111-8111-111111111111', status: 'queued' } })
    await expect(getMemberResearchJob({ bearer: 'jwt', tenantId: 'tenant-b', requestId: '11111111-1111-4111-8111-111111111111' }))
      .resolves.toMatchObject({ requestId: '11111111-1111-4111-8111-111111111111', status: 'queued' })

    h.fetchJson.mockResolvedValueOnce({
      request: { id: '11111111-1111-4111-8111-111111111111', status: 'queued', tenantId: 'tenant-a' },
    })
    await expect(getMemberResearchJob({ bearer: 'jwt', tenantId: 'tenant-b', requestId: '11111111-1111-4111-8111-111111111111' }))
      .rejects.toThrow('tenant_mismatch')
  })

  it('returns no cross-tenant leak in normalized path (caller maps mismatch to not-found)', async () => {
    h.fetchJson.mockResolvedValueOnce({ request: { id: '11111111-1111-4111-8111-111111111111', status: 'completed', tenantId: 'tenant-a' }, report: { sections: [] } })
    await expect(getMemberResearchJob({ bearer: 'jwt', tenantId: 'tenant-b', requestId: '11111111-1111-4111-8111-111111111111' }))
      .rejects.toThrow('tenant_mismatch')
  })
})
