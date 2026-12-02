import 'server-only'

import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

/**
 * Custody is decided by a backend-owned entitlement row, never by browser
 * state. This helper reads the RLS-protected projection with the caller's
 * session client: no service role, no client-supplied tenant or tier.
 */
export type CustodyDecision =
  | {
      ok: true
      code: 'shared_verified'
      checkedAt: string
      entitlement: {
        verifiedAt: string
        expiresAt: string
        source: string
        reference: string
      }
    }
  | {
      ok: false
      code: 'custody_entitlement_required' | 'custody_entitlement_unverifiable'
      reason: string
      checkedAt: string
    }

const VERIFICATION_SOURCES = new Set(['billing_webhook', 'owner_ops'])
const FORBIDDEN_CUSTODY_KEYS = new Set([
  'tenantId',
  'tenant_id',
  'custodyTier',
  'custody_tier',
  'plan',
  'entitlements',
  'verificationSource',
  'verification_source',
  'verificationReference',
  'verification_reference',
])

const ENTITLEMENT_COLUMNS = [
  'tenant_id',
  'custody_tier',
  'state',
  'effective_from',
  'expires_at',
  'verified_at',
  'verification_source',
  'verification_reference',
  'revoked_at',
  'updated_at',
] as const

function required(checkedAt: string): CustodyDecision {
  return {
    ok: false,
    code: 'custody_entitlement_required',
    reason: 'Signed-in hosted research is unavailable for this workspace.',
    checkedAt,
  }
}

function unverifiable(checkedAt: string): CustodyDecision {
  return {
    ok: false,
    code: 'custody_entitlement_unverifiable',
    reason: 'Signed-in hosted research is unavailable. The entitlement could not be verified.',
    checkedAt,
  }
}

function parseTimestamp(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const parsed = Date.parse(value)
  if (!Number.isFinite(parsed)) return null
  return new Date(parsed).toISOString()
}

function nonBlank(value: unknown): string | null {
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : null
}

export function hasForbiddenCustodyClaim(value: unknown, depth = 0): boolean {
  if (depth > 8 || value === null || typeof value !== 'object') return false
  if (Array.isArray(value)) return value.some((item) => hasForbiddenCustodyClaim(item, depth + 1))
  for (const [key, child] of Object.entries(value as Record<string, unknown>)) {
    if (FORBIDDEN_CUSTODY_KEYS.has(key)) return true
    if (hasForbiddenCustodyClaim(child, depth + 1)) return true
  }
  return false
}

export function hasForbiddenCustodyQueryParam(params: URLSearchParams): boolean {
  for (const key of params.keys()) {
    if (FORBIDDEN_CUSTODY_KEYS.has(key)) return true
  }
  return false
}

export async function requireSharedCustodyForTenant(tenantId: string): Promise<CustodyDecision> {
  const checkedAt = new Date().toISOString()
  if (!tenantId || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(tenantId)) {
    return unverifiable(checkedAt)
  }

  const db = createClient()
  const { data, error } = await db
    .from('v_tenant_custody_entitlement')
    .select(ENTITLEMENT_COLUMNS.join(', '))
    .eq('tenant_id', tenantId)
    .limit(2)
  if (error || !Array.isArray(data)) return unverifiable(checkedAt)
  if (data.length === 0) return required(checkedAt)
  if (data.length !== 1) return unverifiable(checkedAt)

  const row = data[0] as unknown as Record<string, unknown>
  if (row.tenant_id !== tenantId) return unverifiable(checkedAt)

  const state = row.state
  const tier = row.custody_tier
  const revokedAt = row.revoked_at === null ? null : parseTimestamp(row.revoked_at)
  if (row.revoked_at !== null && revokedAt === null) return unverifiable(checkedAt)
  if (state !== 'active' || tier !== 'shared' || revokedAt !== null) return required(checkedAt)

  const effectiveFrom = parseTimestamp(row.effective_from)
  const expiresAt = parseTimestamp(row.expires_at)
  const verifiedAt = parseTimestamp(row.verified_at)
  const updatedAt = parseTimestamp(row.updated_at)
  if (!effectiveFrom || !expiresAt || !verifiedAt || !updatedAt) return unverifiable(checkedAt)

  const now = Date.parse(checkedAt)
  if (Date.parse(effectiveFrom) > now || Date.parse(expiresAt) <= now) return required(checkedAt)
  if (Date.parse(verifiedAt) > now || Date.parse(updatedAt) > now + 5 * 60_000) return unverifiable(checkedAt)

  const source = nonBlank(row.verification_source)
  const reference = nonBlank(row.verification_reference)
  if (!source || !VERIFICATION_SOURCES.has(source) || !reference) return unverifiable(checkedAt)

  return {
    ok: true,
    code: 'shared_verified',
    checkedAt,
    entitlement: { verifiedAt, expiresAt, source, reference },
  }
}

export function custodyErrorResponse(decision: Extract<CustodyDecision, { ok: false }>): NextResponse {
  return NextResponse.json(
    { status: 'error', reason: decision.reason, code: decision.code, checkedAt: decision.checkedAt },
    { status: decision.code === 'custody_entitlement_required' ? 403 : 503 },
  )
}
