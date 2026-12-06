import { beforeEach, describe, expect, it, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  canWriteSavedReports,
  deleteSavedReport,
  getSavedReport,
  listSavedReports,
  requiredSavedReportWriteContext,
  rollbackCompatibleSavedReport,
  saveReport,
  savedReportKind,
} from './saved-reports'

type QueryCall = { table: string; operation: string; filters: Array<[string, string]>; insert: boolean }

type MockTenant = {
  userId: string | null
  active:
    | { status: 'active'; tenantId: string; membership: { role: string } }
    | { status: 'selection_required' }
    | { status: 'denied' }
}

const h = vi.hoisted(() => ({
  calls: [] as QueryCall[],
  rows: [] as unknown[],
  inserted: [] as Record<string, unknown>[],
  error: null as { message: string; code?: string } | null,
  tenant: {
    userId: 'user-1',
    active: { status: 'active', tenantId: 'tenant-1', membership: { role: 'owner' } },
  } as MockTenant,
}))

vi.mock('@/lib/supabase/server', () => ({
  createClient: () => ({
    from: (table: string) => {
      const call: QueryCall = { table, operation: '', filters: [], insert: false }
      h.calls.push(call)
      const builder: Record<string, unknown> = {}
      const chain = (operation: string) => () => {
        call.operation = operation
        return builder
      }
      builder.select = chain('select')
      builder.delete = chain('delete')
      builder.order = chain('order')
      builder.eq = (column: string, value: string) => {
        call.filters.push([column, value])
        return builder
      }
      builder.insert = (row: Record<string, unknown>) => {
        call.operation = 'insert'
        call.insert = true
        h.inserted.push(row)
        return builder
      }
      builder.maybeSingle = async () => ({ data: h.rows[0] ?? null, error: h.error })
      builder.single = async () => ({ data: h.rows[0] ?? null, error: h.error })
      builder.then = (resolve: (value: unknown) => unknown) =>
        Promise.resolve({ data: h.rows, error: h.error }).then(resolve)
      return builder
    },
  }),
}))

vi.mock('@/lib/tenant-server', () => ({ resolveRequestTenant: async () => h.tenant }))

const src = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'saved-reports.ts'), 'utf8')

beforeEach(() => {
  h.calls = []
  h.rows = []
  h.inserted = []
  h.error = null
  h.tenant = {
    userId: 'user-1',
    active: { status: 'active', tenantId: 'tenant-1', membership: { role: 'owner' } },
  }
})

describe('saved report reads stay inside the caller tenant', () => {
  it('scopes list, read, save and delete to the caller tenant through the session client', async () => {
    const profile = { industry: 'Retail' } as Parameters<typeof saveReport>[1]['profile']
    h.rows = [{ id: 'report-1' }]
    await listSavedReports('tenant-1')
    await getSavedReport('tenant-1', 'report-1')
    await deleteSavedReport('tenant-1', 'report-1')
    await saveReport('tenant-1', { profile })

    expect(h.calls).toHaveLength(4)
    for (const call of h.calls) expect(call.table).toBe('saved_reports')
    for (const call of h.calls.filter((item) => !item.insert)) {
      expect(call.filters).toContainEqual(['tenant_id', 'tenant-1'])
    }
    expect(h.calls[1]?.filters).toContainEqual(['id', 'report-1'])
    expect(h.calls[2]?.filters).toContainEqual(['id', 'report-1'])
    expect(h.inserted[0]).toMatchObject({ tenant_id: 'tenant-1' })
    expect(src).toContain('createClient()')
    expect(src).toContain(".select('id, tenant_id, profile, report, saved_at, updated_at')")
    expect(src).not.toMatch(/createAdminClient|service_role|SUPABASE_SERVICE_ROLE_KEY|amount|cvv|password|api_key|card_number/)
  })

  it('persists a caller-supplied id so a duplicate claim cannot create a second row', async () => {
    const profile = { industry: 'Retail' } as Parameters<typeof saveReport>[1]['profile']
    h.rows = [{ id: 'claim-row-1' }]
    expect(await saveReport('tenant-1', { profile, id: 'claim-row-1' })).toEqual({
      ok: true,
      value: { id: 'claim-row-1' },
    })
    expect(h.inserted[0]).toMatchObject({ tenant_id: 'tenant-1', id: 'claim-row-1' })
  })

  it('surfaces a unique-violation code so the claim can read the winning row', async () => {
    const profile = { industry: 'Retail' } as Parameters<typeof saveReport>[1]['profile']
    h.error = { message: 'duplicate key value violates unique constraint', code: '23505' }
    expect(await saveReport('tenant-1', { profile, id: 'claim-row-1' })).toEqual({
      ok: false,
      reason: 'Unable to save the report.',
      code: '23505',
    })
  })

  it('classifies report shapes before deciding which renderer may reopen them', () => {
    expect(savedReportKind(null)).toBe('unknown')
    expect(savedReportKind({ kind: 'hosted-intelligence-report' } as never)).toBe('hosted')
    expect(savedReportKind({ dataMode: 'sourced' } as never)).toBe('sourced')
    expect(savedReportKind({ sections: [] } as never)).toBe('unknown')
  })

  it('keeps hosted snapshots renderable by a rollback deploy without inventing figures', () => {
    const hosted = {
      kind: 'hosted-intelligence-report',
      requestId: '11111111-1111-4111-8111-111111111111',
      industry: 'financial_services',
      geography: 'india',
      profileLabel: 'Merchant A',
      generatedAt: null,
      industrySections: [{ id: 'executive_summary', summary: 'Hosted evidence.' }],
      sources: [{ id: 's1', title: 'RBI bulletin' }],
    } as unknown as Parameters<typeof rollbackCompatibleSavedReport>[0]
    const compatible = rollbackCompatibleSavedReport(hosted) as Record<string, unknown>
    expect(savedReportKind(compatible as never)).toBe('hosted')
    expect(compatible.kind).toBe('hosted-intelligence-report')
    expect(compatible.dataMode).toBe('unresearched')
    expect(compatible.industrySections).toEqual(hosted.industrySections)
    expect(compatible.sources).toEqual(hosted.sources)
    expect(compatible.generatedAt).toBeNull()
    expect(compatible.sections).toEqual([])
    expect(compatible.opportunities).toEqual([])
    expect((compatible.profile as Record<string, unknown>).objectives).toEqual([])
    expect(compatible.honestyNote).toContain('cannot display its figures')
  })

  it('reports a zero-row delete as not deleted instead of a success', async () => {
    h.rows = []
    expect(await deleteSavedReport('tenant-1', 'other-tenant-report')).toEqual({
      ok: true,
      value: { deleted: false },
    })
  })

  it('reports a delete failure instead of a success', async () => {
    h.error = { message: 'permission denied' }
    expect((await deleteSavedReport('tenant-1', 'report-1')).ok).toBe(false)
  })

  it('reports a list failure instead of an empty report list', async () => {
    h.error = { message: 'relation does not exist' }
    expect(await listSavedReports('tenant-1')).toEqual({
      ok: false,
      reason: 'Unable to load saved reports.',
    })
  })

  it('distinguishes a row hidden by RLS from a failed read', async () => {
    expect(await getSavedReport('tenant-1', 'other-tenant-report')).toEqual({ ok: true, value: null })
    h.error = { message: 'connection lost' }
    expect((await getSavedReport('tenant-1', 'report-1')).ok).toBe(false)
  })
})

describe('saved report write authorization', () => {
  it('takes tenant, user and role from the session, not the request', async () => {
    h.tenant = {
      userId: 'user-1',
      active: { status: 'active', tenantId: 'tenant-1', membership: { role: 'admin' } },
    }

    expect(await requiredSavedReportWriteContext()).toEqual({
      tenantId: 'tenant-1',
      userId: 'user-1',
      role: 'admin',
    })
    expect(canWriteSavedReports('owner')).toBe(true)
    expect(canWriteSavedReports('admin')).toBe(true)
  })

  it('returns a viewer context but refuses the write', async () => {
    h.tenant = {
      userId: 'user-1',
      active: { status: 'active', tenantId: 'tenant-1', membership: { role: 'viewer' } },
    }

    expect(await requiredSavedReportWriteContext()).toEqual({
      tenantId: 'tenant-1',
      userId: 'user-1',
      role: 'viewer',
    })
    expect(canWriteSavedReports('viewer')).toBe(false)
    expect(canWriteSavedReports(null)).toBe(false)
  })

  it.each(['selection_required', 'denied'] as const)('returns null when the tenant is %s', async (status) => {
    h.tenant = { userId: 'user-1', active: { status } }

    expect(await requiredSavedReportWriteContext()).toBeNull()
  })
})
