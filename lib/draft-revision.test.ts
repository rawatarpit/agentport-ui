import { describe, expect, it, vi } from 'vitest'
import { putDraftDb } from './durable-store'

const from = vi.hoisted(() => vi.fn())
vi.mock('@/lib/supabase/server', () => ({ createClient: () => ({ from }) }))

describe('conditional draft saves', () => {
  it('rejects an outdated scan after another admin changes the same draft', async () => {
    const revision = '2026-01-01T00:00:00.000Z'
    const revoked = { extra: [{ name: 'getOrder', autoIssue: false }] }
    const row = { tenant_id: 'tenant-a', section: 'capabilities', updated_at: revision, payload: revoked }
    const update = (changes: Partial<typeof row>) => {
      const filters: Record<string, string> = {}
      const query = {
        eq(column: string, value: string) {
          filters[column] = value
          return query
        },
        select: () => query,
        maybeSingle() {
          const matches = Object.entries(filters).every(([key, value]) => row[key as keyof typeof row] === value)
          if (!matches) return { data: null, error: null }
          Object.assign(row, changes)
          return { data: { updated_at: row.updated_at }, error: null }
        },
      }
      return query
    }
    from.mockReturnValue({ update })
    const saved = await putDraftDb('tenant-a', 'capabilities', revoked, revision)
    expect(saved).toEqual({ updatedAt: row.updated_at })
    expect(row.updated_at).not.toBe(revision)
    const stale = { extra: [{ name: 'getOrder', autoIssue: true }] }
    expect(await putDraftDb('tenant-a', 'capabilities', stale, revision)).toBe('conflict')
    expect(row.payload).toEqual(revoked)
    expect(await putDraftDb('tenant-b', 'capabilities', stale, row.updated_at)).toBe('conflict')
    expect(await putDraftDb('tenant-a', 'onboarding', stale, row.updated_at)).toBe('conflict')
  })

  it('treats a concurrent first save as a conflict', async () => {
    const insert = vi.fn(() => ({
      select: () => ({ maybeSingle: () => ({ data: null, error: { code: '23505' } }) }),
    }))
    from.mockReturnValue({ insert })
    expect(await putDraftDb('tenant-a', 'onboarding', {}, null)).toBe('conflict')
    expect(insert).toHaveBeenCalledWith(expect.objectContaining({ tenant_id: 'tenant-a', section: 'onboarding' }))
  })
})
