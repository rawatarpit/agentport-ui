import 'server-only'

import { resolveRequestTenant, tenantRefusalResponse } from '@/lib/tenant-server'
import type { StudyActor } from './client'

type StudiesActorResult =
  | { ok: true; actor: StudyActor; tenant: Awaited<ReturnType<typeof resolveRequestTenant>> }
  | { ok: false; response: Response }

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function hasPrototypeKey(value: unknown): boolean {
  if (Array.isArray(value)) return value.some(hasPrototypeKey)
  if (!isRecord(value)) return false
  for (const [key, child] of Object.entries(value)) {
    if (key === '__proto__' || key === 'constructor' || key === 'prototype') return true
    if (hasPrototypeKey(child)) return true
  }
  return false
}

function mapRole(role: unknown): StudyActor['role'] {
  if (role === 'owner' || role === 'admin' || role === 'editor' || role === 'viewer') return role
  return 'viewer'
}

export function assertNoPrototypeKeys(value: unknown): Response | null {
  if (!hasPrototypeKey(value)) return null
  return Response.json({ status: 'error', reason: 'The request was invalid.', code: 'invalid_request' }, { status: 400 })
}

export async function requireStudiesActor(): Promise<StudiesActorResult> {
  const tenant = await resolveRequestTenant()
  if (!tenant.userId) {
    return {
      ok: false,
      response: tenantRefusalResponse({
        code: 'signed_out',
        reason: 'Sign in first.',
        memberships: [],
      }),
    }
  }
  if (tenant.active.status !== 'active') {
    return { ok: false, response: tenantRefusalResponse(tenant.active) }
  }

  return {
    ok: true,
    tenant,
    actor: {
      userId: tenant.userId,
      tenantId: tenant.active.tenantId,
      role: mapRole(tenant.active.membership.role),
    },
  }
}
