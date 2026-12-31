import type { RequestTenant } from '@/lib/tenant-server'

/**
 * An absent count is not a zero. An aggregate over a window stays null until
 * every contributing value is a finite number, so a partial or unreadable
 * window can never be rendered as a healthy total.
 */
export function sumNullableCounts(values: Array<number | null>): number | null {
  if (values.length === 0) return null
  let total = 0
  for (const value of values) {
    if (value === null || !Number.isFinite(value)) return null
    total += value
  }
  return total
}

export type ActivityRow = {
  capability: string
  window_start: string
  asked: number | null
  denied: number | null
  held: number | null
  approved: number | null
  executed: number | null
}

export const ACTIVITY_LIMIT = 200

export function readActivityCounts(supabase: RequestTenant['supabase'], tenantId: string) {
  return supabase
    .from('v_ledger_capability_activity')
    .select('capability,window_start,asked,denied,held,approved,executed')
    .eq('tenant_id', tenantId)
    .order('window_start', { ascending: false })
    .limit(ACTIVITY_LIMIT)
    .returns<ActivityRow[]>()
}

export function summarizeWeeks(rows: ActivityRow[]) {
  const byWeek = new Map<string, ActivityRow[]>()
  for (const row of rows) {
    const bucket = byWeek.get(row.window_start) ?? []
    bucket.push(row)
    byWeek.set(row.window_start, bucket)
  }
  return [...byWeek.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([week, entries]) => ({
    week,
    requests: sumNullableCounts(entries.map(row => row.asked)),
    executed: sumNullableCounts(entries.map(row => row.executed)),
    held: sumNullableCounts(entries.map(row => row.held)),
    refused: sumNullableCounts(entries.map(row => row.denied)),
  }))
}
