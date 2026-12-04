import 'server-only'

import { createHash } from 'node:crypto'
import {
  cleanList,
  parseResearchProfile,
  type HostedReport,
  type HostedReportValue,
  type ResearchProfile,
} from '@/lib/intelligence/types'

function isRecord(value: HostedReportValue | null): value is { [key: string]: HostedReportValue } {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function stringValue(value: HostedReportValue | undefined): string | null {
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : null
}

/**
 * A claim is a copy into the caller's tenant, not a transfer. The row id is
 * derived from the tenant and the public request so the primary key is the
 * idempotency boundary: a second tab, a retry, or a double click writes one
 * row, never two. The browser never supplies this id.
 */
export function savedReportIdForClaim(tenantId: string, requestId: string): string {
  const digest = createHash('sha256')
    .update(`agentport-intelligence-claim:${tenantId}:${requestId}`)
    .digest()
  const bytes = Buffer.from(digest.subarray(0, 16))
  bytes[6] = (bytes[6] & 0x0f) | 0x50
  bytes[8] = (bytes[8] & 0x3f) | 0x80
  const hex = bytes.toString('hex')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}

/**
 * Rebuild the profile from the server-normalized report. A client-supplied
 * profile would let the caller relabel a report it did not generate, so this
 * is the only profile the claim path persists.
 */
export function profileFromHostedReport(report: HostedReport): ResearchProfile | null {
  const source = isRecord(report.profile) ? report.profile : {}
  const objectives = source.objectives
  const profile = parseResearchProfile({
    ...source,
    industry: stringValue(source.industry) ?? report.industry ?? '',
    geography: stringValue(source.geography) ?? report.geography,
    country: stringValue(source.country) ?? report.geography,
    companyName: stringValue(source.companyName) ?? report.profileLabel,
    objectives: Array.isArray(objectives) ? objectives : cleanList(objectives),
  })
  return profile && profile.industry.length > 0 ? profile : null
}
