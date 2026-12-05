import 'server-only'

import { resolveRequestTenant, tenantRefusalResponse } from '@/lib/tenant-server'
import { hostedFetchJson } from './http'
import { normalizeCreateResearchResponse, normalizePublicJobResponse, isUuid } from './job'
import type { HostedCreateResearchResponse, NormalizedJobStatus } from './types'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export async function requireActiveMemberTenant() {
  const tenant = await resolveRequestTenant()
  if (!tenant.userId) {
    return {
      ok: false as const,
      response: tenantRefusalResponse({
        code: 'signed_out',
        reason: 'Sign in first.',
        memberships: [],
      }),
    }
  }
  if (tenant.active.status !== 'active') {
    return { ok: false as const, response: tenantRefusalResponse(tenant.active) }
  }
  return { ok: true as const, tenant }
}

export async function memberSupabaseBearer(): Promise<string | null> {
  const tenant = await resolveRequestTenant()
  if (tenant.active.status !== 'active') return null
  const { data } = await tenant.supabase.auth.getSession()
  return data.session?.access_token ?? null
}

function rowTenantId(value: unknown): string | null {
  if (!isRecord(value)) return null
  const direct = value.tenantId ?? value.tenant_id
  return typeof direct === 'string' && direct.length > 0 ? direct : null
}

export function tenantIdsInValue(value: unknown, found: string[] = []): string[] {
  if (Array.isArray(value)) {
    for (const item of value) tenantIdsInValue(item, found)
    return found
  }
  if (!isRecord(value)) return found
  const own = rowTenantId(value)
  if (own) found.push(own)
  for (const child of Object.values(value)) tenantIdsInValue(child, found)
  return found
}

/**
 * The deployed intelligence-api derives membership from the verified Supabase
 * JWT and scopes every RLS read/write before responding. Its create/job
 * responses intentionally omit tenant_id, so absence is not a failure here.
 * We still reject any marker that contradicts the caller: that is a defensive
 * check, not a second trust path.
 */
function assertTenantOwnership(value: unknown, tenantId: string): void {
  const found = tenantIdsInValue(value)
  if (found.some((id) => id !== tenantId)) {
    throw new Error('tenant_mismatch')
  }
}

export async function createMemberResearchRequest(args: {
  bearer: string
  tenantId: string
  industryId: string
  geography: string
  refresh?: boolean
}): Promise<HostedCreateResearchResponse> {
  const raw = await hostedFetchJson<unknown>({
    service: 'intelligence-api',
    path: '/research-requests',
    method: 'POST',
    bearer: args.bearer,
    query: { tenantId: args.tenantId },
    body: {
      industryId: args.industryId,
      geography: args.geography,
      ...(args.refresh === true ? { refresh: true } : {}),
    },
  })
  assertTenantOwnership(raw, args.tenantId)
  const normalized = normalizeCreateResearchResponse(raw)
  if (!normalized) throw new Error('invalid_research_response')
  return normalized
}

export async function getMemberResearchJob(args: {
  bearer: string
  tenantId: string
  requestId: string
}): Promise<NormalizedJobStatus> {
  const raw = await hostedFetchJson<unknown>({
    service: 'intelligence-api',
    path: '/research-requests',
    bearer: args.bearer,
    query: { id: args.requestId, tenantId: args.tenantId },
  })
  assertTenantOwnership(raw, args.tenantId)
  const normalized = normalizePublicJobResponse(raw)
  if (!normalized) throw new Error('invalid_job_response')
  return normalized
}

export async function getMemberRawJob(args: {
  bearer: string
  tenantId: string
  requestId: string
}): Promise<unknown> {
  const raw = await hostedFetchJson<unknown>({
    service: 'intelligence-api',
    path: '/research-requests',
    bearer: args.bearer,
    query: { id: args.requestId, tenantId: args.tenantId },
  })
  assertTenantOwnership(raw, args.tenantId)
  return raw
}

export async function createMemberInterpretation(args: {
  bearer: string
  tenantId: string
  body: Record<string, unknown>
}): Promise<unknown> {
  const raw = await hostedFetchJson<unknown>({
    service: 'intelligence-api',
    path: '/tenant-interpretations',
    method: 'POST',
    bearer: args.bearer,
    query: { tenantId: args.tenantId },
    body: args.body,
  })
  assertTenantOwnership(raw, args.tenantId)
  return raw
}

export function isRequestId(value: unknown): value is string {
  return isUuid(value)
}
