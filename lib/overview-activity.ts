import type { LedgerEntry } from '@/lib/contracts'
import { holdsFromRows } from '@/lib/ledger-view'
import { safeAgentLabel } from '@/lib/safe-display'

export const LEDGER_WINDOW = 200
export const outcomes = ['Successful', 'Allowed', 'Held', 'Expired', 'Refused', 'Failed'] as const

export function decisionTime(value: string | null) {
  if (!value || !Number.isFinite(Date.parse(value))) return 'Unknown'
  return new Date(value).toISOString().slice(0, 16).replace('T', ' ') + ' UTC'
}

export function overviewActivity(rows: LedgerEntry[], now = Date.now()) {
  const holds = holdsFromRows(rows, now)
  const pending = holds.filter(row => !row.expiredHold)
  const expired = new Set(holds.filter(row => row.expiredHold).map(row => row.requestId))
  const pendingIds = new Set(pending.map(row => row.requestId))
  return {
    pending: pending.length,
    rows: rows.map(row => {
      const publicCaller = row.agentId.startsWith('public:') || row.agentLabel === 'public-read'
      const source = publicCaller ? 'Unidentified' : row.agentLabelSource === 'credential'
        ? 'Issued credential' : row.agentLabelSource === 'declared' ? 'Caller declared' : 'Unidentified'
      const caller = publicCaller ? 'Unidentified public caller' : source === 'Unidentified'
        ? 'Unidentified caller' : safeAgentLabel(row.agentLabel) ?? 'Unidentified caller'
      const outcome = row.decision === 'deny' ? 'Refused' : row.decision === 'require_approval'
        ? expired.has(row.requestId) ? 'Expired' : 'Held'
        : row.result === 'ok' ? 'Successful' : row.result === 'error' ? 'Failed' : 'Allowed'
      return {
        at: row.at,
        capability: row.capability,
        caller,
        source,
        outcome,
        rule: row.rule,
        reason: row.reason,
        access: row.access,
        configHash: row.configHash,
        review: row.decision === 'require_approval' && pendingIds.has(row.requestId)
          ? '/approvals/confirm/' + encodeURIComponent(row.requestId) : null,
      }
    }),
  }
}

export type OverviewActivity = ReturnType<typeof overviewActivity>

export function filterActivity(activity: OverviewActivity, filters: {
  review: boolean
  query: string
  outcome: string
  date: string
}) {
  const query = filters.query.trim().toLowerCase()
  return activity.rows.filter(row =>
    (!filters.review || row.review !== null) &&
    (!filters.outcome || row.outcome === filters.outcome) &&
    (!filters.date || decisionTime(row.at).startsWith(filters.date)) &&
    [row.capability, row.caller, row.rule, row.reason].some(value => value?.toLowerCase().includes(query))
  )
}
