import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

vi.mock('server-only', () => ({}))

const TENANT = '11111111-1111-4111-8111-111111111111'
const ROOT = dirname(dirname(dirname(fileURLToPath(import.meta.url))))

const h = vi.hoisted(() => ({
  rows: [] as unknown[],
  error: null as { message: string } | null,
  tables: [] as string[],
  filters: [] as Array<[string, unknown]>,
  columns: '',
}))

vi.mock('@/lib/supabase/server', () => ({
  createClient: () => ({
    from: (table: string) => {
      h.tables.push(table)
      const builder: Record<string, unknown> = {}
      builder.select = (columns: string) => {
        h.columns = columns
        return builder
      }
      builder.eq = (column: string, value: unknown) => {
        h.filters.push([column, value])
        return builder
      }
      builder.limit = async () => ({ data: h.rows, error: h.error })
      return builder
    },
  }),
}))

import {
  custodyErrorResponse,
  hasForbiddenCustodyClaim,
  hasForbiddenCustodyQueryParam,
  requireSharedCustodyForTenant,
} from './entitlement'

const HOUR = 60 * 60 * 1000
const DAY = 24 * HOUR

function at(offsetMs: number): string {
  return new Date(Date.now() + offsetMs).toISOString()
}

function entitlement(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    tenant_id: TENANT,
    custody_tier: 'shared',
    state: 'active',
    effective_from: at(-DAY),
    expires_at: at(DAY),
    verified_at: at(-HOUR),
    verification_source: 'owner_ops',
    verification_reference: 'ops-verified',
    revoked_at: null,
    updated_at: at(-HOUR),
    ...overrides,
  }
}

beforeEach(() => {
  h.rows = []
  h.error = null
  h.tables = []
  h.filters = []
  h.columns = ''
})

afterEach(() => {
  vi.useRealTimers()
})

describe('shared custody entitlement', () => {
  it('authorises only an active, verified, unexpired shared row for the active tenant', async () => {
    h.rows = [entitlement()]
    const decision = await requireSharedCustodyForTenant(TENANT)
    expect(decision.ok).toBe(true)
    expect(h.tables).toEqual(['v_tenant_custody_entitlement'])
    expect(h.filters).toEqual([['tenant_id', TENANT]])
    expect(h.columns).toContain('revoked_at')
    expect(h.columns).not.toContain('authorized_by')
  })

  it('treats the effective boundary as live and the expiry boundary as closed', async () => {
    const boundary = Date.parse('2026-11-30T12:00:00.000Z')
    vi.useFakeTimers()
    vi.setSystemTime(boundary)
    const valid = new Date(boundary).toISOString()
    const later = new Date(boundary + DAY).toISOString()
    const verified = new Date(boundary - HOUR).toISOString()

    h.rows = [entitlement({ effective_from: valid, expires_at: later, verified_at: verified, updated_at: verified })]
    expect((await requireSharedCustodyForTenant(TENANT)).ok).toBe(true)

    h.rows = [entitlement({ effective_from: verified, expires_at: valid, verified_at: verified, updated_at: verified })]
    const expired = await requireSharedCustodyForTenant(TENANT)
    expect(expired.ok).toBe(false)
    if (!expired.ok) expect(expired.code).toBe('custody_entitlement_required')
  })

  it('fails closed for missing, expired, enterprise, revoked, suspended and pending rows', async () => {
    const refused = [
      entitlement({ state: 'active', custody_tier: 'enterprise' }),
      entitlement({ state: 'active', expires_at: at(-HOUR) }),
      entitlement({ state: 'active', effective_from: at(DAY) }),
      entitlement({ state: 'revoked', revoked_at: at(-HOUR) }),
      entitlement({ state: 'suspended' }),
      entitlement({ state: 'pending_verification' }),
    ]
    for (const row of refused) {
      h.rows = [row]
      const decision = await requireSharedCustodyForTenant(TENANT)
      expect(decision.ok).toBe(false)
      if (!decision.ok) expect(decision.code).toBe('custody_entitlement_required')
    }
  })

  it('fails unverifiable for contradictory, malformed or duplicated rows', async () => {
    const badRows = [
      [entitlement(), entitlement({ verification_reference: 'ops-second' })],
      [entitlement({ tenant_id: '22222222-2222-4222-8222-222222222222' })],
      [entitlement({ verified_at: null })],
      [entitlement({ verification_source: 'client' })],
      [entitlement({ verification_reference: '   ' })],
      [entitlement({ expires_at: 'not-a-date' })],
    ]
    for (const rows of badRows) {
      h.rows = rows
      const decision = await requireSharedCustodyForTenant(TENANT)
      expect(decision.ok).toBe(false)
      if (!decision.ok) expect(decision.code).toBe('custody_entitlement_unverifiable')
    }
    h.rows = []
    h.error = { message: 'connection lost' }
    const errored = await requireSharedCustodyForTenant(TENANT)
    expect(errored.ok).toBe(false)
    if (!errored.ok) expect(errored.code).toBe('custody_entitlement_unverifiable')
  })

  it('refuses forged body and query custody claims without consulting a tier from them', () => {
    expect(hasForbiddenCustodyClaim({ custodyTier: 'shared' })).toBe(true)
    expect(hasForbiddenCustodyClaim({ nested: { plan: 'shared' } })).toBe(true)
    expect(hasForbiddenCustodyClaim({ industryId: 'financial_services' })).toBe(false)
    expect(hasForbiddenCustodyQueryParam(new URLSearchParams('tenantId=other'))).toBe(true)
    expect(hasForbiddenCustodyQueryParam(new URLSearchParams('id=11111111-1111-4111-8111-111111111111'))).toBe(false)
  })

  it('maps refusal codes to stable status codes without leaking row details', async () => {
    const missing = custodyErrorResponse({
      ok: false,
      code: 'custody_entitlement_required',
      reason: 'Signed-in hosted research is unavailable for this workspace.',
      checkedAt: '2026-11-30T12:00:00.000Z',
    })
    expect(missing.status).toBe(403)
    expect(await missing.json()).toEqual({
      status: 'error',
      reason: 'Signed-in hosted research is unavailable for this workspace.',
      code: 'custody_entitlement_required',
      checkedAt: '2026-11-30T12:00:00.000Z',
    })
    const unverifiable = custodyErrorResponse({
      ok: false,
      code: 'custody_entitlement_unverifiable',
      reason: 'Signed-in hosted research is unavailable. The entitlement could not be verified.',
      checkedAt: '2026-11-30T12:00:00.000Z',
    })
    expect(unverifiable.status).toBe(503)
    const serialized = JSON.stringify(await unverifiable.json())
    for (const forbidden of [
      TENANT,
      'ops-verified',
      'authorized_by',
      'amount',
      '@example.test',
    ]) {
      expect(serialized, forbidden).not.toContain(forbidden)
    }
  })

  it('renders the denied Insights state without the hosted research form', () => {
    const page = readFileSync(join(ROOT, 'app/(app)/insights/page.tsx'), 'utf8')
    expect(page).toContain('const custody = await requireSharedCustodyForTenant')
    expect(page).toContain('{custody.ok ? (')
    expect(page).toContain('Signed-in hosted research is unavailable')
    expect(page).toContain('{custody.code} · checked {custody.checkedAt}')
  })

  it('keeps public research routes free of tenant custody reads', () => {
    for (const file of [
      'app/api/intelligence/public/research/route.ts',
      'app/api/intelligence/public/job/route.ts',
      'app/api/intelligence/public/taxonomy/route.ts',
      'app/api/intelligence/public/sessions/route.ts',
    ]) {
      const src = readFileSync(join(ROOT, file), 'utf8')
      expect(src, file).not.toContain('custody/entitlement')
      expect(src, file).not.toContain('resolveRequestTenant')
      expect(src, file).not.toContain('requireSharedCustodyForTenant')
    }
  })

  it('keeps saved-report reads and refresh free of tenant custody gates', () => {
    for (const file of [
      'app/api/research/saved-reports/route.ts',
      'app/api/research/saved-reports/[id]/route.ts',
      'app/api/research/saved-reports/[id]/refresh/route.ts',
    ]) {
      const src = readFileSync(join(ROOT, file), 'utf8')
      expect(src, file).not.toContain('custody/entitlement')
      expect(src, file).not.toContain('requireSharedCustodyForTenant')
    }
  })

  it('keeps the custody reader server-only and free of service-role reads', () => {
    const src = readFileSync(join(ROOT, 'lib/custody/entitlement.ts'), 'utf8')
    expect(src).toContain("import 'server-only'")
    expect(src).toContain('createClient()')
    expect(src).toContain("'verification_reference'")
    expect(src).not.toMatch(/createAdminClient|service_role|SUPABASE_SERVICE_ROLE_KEY/)
    expect(src).not.toMatch(/amount|cvv|password|api_key|card_number|email|phone/)
  })
})
