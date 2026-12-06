/**
 * Durable, tenant-scoped saved research reports.
 *
 * Reads and writes go through the session client, so RLS scopes every row to
 * the caller's own tenant. The table is optional until the migration is
 * applied; callers should treat a missing table as an honest save failure,
 * never as a silent success.
 */

import { createClient } from '@/lib/supabase/server'
import { canManageWorkspace } from '@/lib/tenant'
import { resolveRequestTenant } from '@/lib/tenant-server'
import {
  emptyProfile,
  isHostedReport,
  type HostedReport,
  type ResearchProfile,
  type ResearchReport,
} from '@/lib/intelligence/types'

export type SavedReportValue = ResearchReport | HostedReport
export type SavedReportKind = 'hosted' | 'sourced' | 'unknown'

export type SavedReportRow = {
  id: string
  tenantId: string
  profile: ResearchProfile
  report: SavedReportValue | null
  kind: SavedReportKind
  savedAt: string
  updatedAt: string
}

/** A saved row's shape is a fact about the row, not a claim about liveness. */
export function savedReportKind(report: SavedReportValue | null): SavedReportKind {
  if (isHostedReport(report)) return 'hosted'
  if (report && typeof report === 'object' && 'dataMode' in report) return 'sourced'
  return 'unknown'
}

/**
 * Keep a hosted snapshot renderable by a rollback deploy. The old renderer
 * cannot interpret hosted sections, so give it an explicitly unresearched
 * legacy shell with no figures. The hosted body still drives the current
 * renderer because `isHostedReport` checks `kind` first.
 */
export function rollbackCompatibleSavedReport(report: HostedReport): SavedReportValue {
  const industry = typeof report.industry === 'string' ? report.industry : ''
  const geography = typeof report.geography === 'string' ? report.geography : null
  const profile: ResearchProfile = {
    ...emptyProfile(),
    industry,
    country: geography,
    geography,
    companyName: typeof report.profileLabel === 'string' ? report.profileLabel : null,
  }
  const compatible: Record<string, unknown> = {
    ...report,
    profile,
    dataMode: 'unresearched',
    honestyNote:
      'This snapshot was saved by a newer hosted research surface. This renderer cannot display its figures, so none are shown.',
    generatedAt: report.generatedAt,
    sections: [],
    opportunities: [],
    workflows: [],
    rankingMethod: {
      weights: { demand: 0, impact: 0, feasibility: 0, timing: 0, evidence: 0 },
      scale: 'not available',
      caveat: 'The hosted evidence in this snapshot is not rendered by this version of the console.',
    },
  }
  return compatible as SavedReportValue
}

export type SavedReportsResult<T> =
  | { ok: true; value: T }
  | { ok: false; reason: string; code?: string }

function rowToSavedReport(row: unknown): SavedReportRow | null {
  const r = row as {
    id?: string | null
    tenant_id?: string | null
    profile?: unknown
    report?: unknown
    saved_at?: string | null
    updated_at?: string | null
  }
  if (!r.id || !r.tenant_id || !r.profile || !r.saved_at) return null
  const report = (r.report as SavedReportValue) ?? null
  return {
    id: r.id,
    tenantId: r.tenant_id,
    profile: r.profile as ResearchProfile,
    report,
    kind: savedReportKind(report),
    savedAt: r.saved_at,
    updatedAt: r.updated_at ?? r.saved_at,
  }
}

export async function listSavedReports(
  tenantId: string,
): Promise<SavedReportsResult<SavedReportRow[]>> {
  const db = createClient()
  const { data, error } = await db
    .from('saved_reports')
    .select('id, tenant_id, profile, report, saved_at, updated_at')
    .eq('tenant_id', tenantId)
    .order('saved_at', { ascending: false })
  if (error || !Array.isArray(data)) return { ok: false, reason: 'Unable to load saved reports.' }
  return {
    ok: true,
    value: (data as unknown[]).map(rowToSavedReport).filter((row): row is SavedReportRow => row !== null),
  }
}

export async function getSavedReport(
  tenantId: string,
  id: string,
): Promise<SavedReportsResult<SavedReportRow | null>> {
  const db = createClient()
  const { data, error } = await db
    .from('saved_reports')
    .select('id, tenant_id, profile, report, saved_at, updated_at')
    .eq('tenant_id', tenantId)
    .eq('id', id)
    .maybeSingle()
  if (error) return { ok: false, reason: 'Unable to load the saved report.' }
  if (!data) return { ok: true, value: null }
  return { ok: true, value: rowToSavedReport(data) }
}

export async function saveReport(
  tenantId: string,
  input: { profile: ResearchProfile; report?: SavedReportValue | null; id?: string },
): Promise<SavedReportsResult<{ id: string }>> {
  const db = createClient()
  const { data, error } = await db
    .from('saved_reports')
    .insert({
      tenant_id: tenantId,
      profile: input.profile,
      report: input.report ?? null,
      ...(input.id ? { id: input.id } : {}),
    })
    .select('id')
    .single()
  if (error || !data) {
    return {
      ok: false,
      reason: 'Unable to save the report.',
      ...(error?.code ? { code: error.code } : {}),
    }
  }
  return { ok: true, value: { id: (data as { id: string }).id } }
}

export async function deleteSavedReport(
  tenantId: string,
  id: string,
): Promise<SavedReportsResult<{ deleted: boolean }>> {
  const db = createClient()
  const { data, error } = await db
    .from('saved_reports')
    .delete()
    .eq('tenant_id', tenantId)
    .eq('id', id)
    .select('id')
  if (error) return { ok: false, reason: 'Unable to delete the report.' }
  return { ok: true, value: { deleted: Array.isArray(data) && data.length > 0 } }
}

export type SavedReportWriteContext = {
  tenantId: string
  userId: string | null
  role: string
}

/**
 * Keep the route refusal in step with the RLS write policy. The database is
 * still the authority; this check exists so a viewer gets a specific 403
 * instead of an opaque 502 after the insert is rejected.
 */
export function canWriteSavedReports(role: string | null): boolean {
  return canManageWorkspace(role)
}

/** Resolve the selected tenant and membership role from the session, never the body. */
export async function requiredSavedReportWriteContext(): Promise<SavedReportWriteContext | null> {
  const tenant = await resolveRequestTenant()
  if (tenant.active.status !== 'active') return null
  return {
    tenantId: tenant.active.tenantId,
    userId: tenant.userId,
    role: tenant.active.membership.role,
  }
}

export async function requiredTenantId(): Promise<string | null> {
  const tenant = await resolveRequestTenant()
  return tenant.active.status === 'active' ? tenant.active.tenantId : null
}
