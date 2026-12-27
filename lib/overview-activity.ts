import type { LedgerEntry } from '@/lib/contracts'
import { holdsFromRows } from '@/lib/ledger-view'
import { safeAgentLabel } from '@/lib/safe-display'

export function overviewActivity(rows: LedgerEntry[], now = Date.now()) {
  const holds = holdsFromRows(rows, now)
  const pending = holds.filter(row => !row.expiredHold)
  const expired = new Set(holds.filter(row => row.expiredHold).map(row => row.requestId))
  const pendingIds = new Set(pending.map(row => row.requestId))
  return {
    pending: pending.length,
    rows: rows.map(row => ({
      at: row.at,
      capability: row.capability,
      caller: row.agentId.startsWith('public:') || row.agentLabel === 'public-read' ? 'Unidentified public caller'
        : row.agentLabelSource === 'credential' || row.agentLabelSource === 'declared'
          ? safeAgentLabel(row.agentLabel) ?? 'Unidentified caller' : 'Unidentified caller',
      outcome: row.decision === 'deny' ? 'Refused' : row.decision === 'require_approval'
        ? expired.has(row.requestId) ? 'Expired' : 'Held'
        : row.result === 'ok' ? 'Successful' : row.result === 'error' ? 'Failed' : 'Allowed',
      review: row.decision === 'require_approval' && pendingIds.has(row.requestId)
        ? '/approvals/confirm/' + encodeURIComponent(row.requestId) : null,
    })),
  }
}

export type OverviewActivity = ReturnType<typeof overviewActivity>
