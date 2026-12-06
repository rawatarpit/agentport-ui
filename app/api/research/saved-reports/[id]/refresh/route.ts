import { NextResponse, type NextRequest } from 'next/server'
import { guardStateChange } from '@/lib/request-guard'
import {
  canWriteSavedReports,
  getSavedReport,
  requiredSavedReportWriteContext,
  saveReport,
} from '@/lib/research/saved-reports'
import { buildSourcedReport } from '@/lib/intelligence/research-report'
import { trackServerEvent } from '@/lib/funnel-events-server'

export const dynamic = 'force-dynamic'

/**
 * Refresh a saved report: regenerate from the stored profile and save a new
 * snapshot, preserving the previous one. The old row is never overwritten or
 * deleted, so the merchant can reopen the original at any time.
 */
export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  const limited = guardStateChange(req, 'research:saved-reports:write')
  if (limited) return limited

  const caller = await requiredSavedReportWriteContext()
  if (!caller) {
    return NextResponse.json({ error: 'No active workspace selected.' }, { status: 403 })
  }
  if (!canWriteSavedReports(caller.role)) {
    return NextResponse.json(
      {
        status: 'error',
        reason: 'Only workspace owners and admins can save or change saved reports.',
        code: 'saved_report_forbidden',
      },
      { status: 403 },
    )
  }

  const row = await getSavedReport(caller.tenantId, params.id)
  if (!row.ok) {
    return NextResponse.json({ status: 'error', reason: 'Unable to load saved reports.' }, { status: 502 })
  }
  if (!row.value) {
    return NextResponse.json({ status: 'error', reason: 'Saved report not found.' }, { status: 404 })
  }
  // Only a known public-provider snapshot can be regenerated from public
  // providers. Hosted and unrecognised shapes must never be silently converted.
  if (row.value.kind !== 'sourced') {
    return NextResponse.json(
      { status: 'error', reason: 'This snapshot type cannot be refreshed from public providers.' },
      { status: 400 },
    )
  }

  const regenerated = await buildSourcedReport(row.value.profile)

  const saved = await saveReport(caller.tenantId, {
    profile: row.value.profile,
    report: regenerated,
  })
  if (!saved.ok) {
    return NextResponse.json({ status: 'error', reason: 'Unable to save the refreshed report.' }, { status: 502 })
  }

  // Track the refresh only after a successful save.
  await trackServerEvent({
    event_type: 'report_refreshed',
    user_id: caller.userId,
    tenant_id: caller.tenantId,
    source_route: '/api/research/saved-reports/%5Bid%5D/refresh',
  })

  return NextResponse.json({ status: 'ok', savedReportId: saved.value.id })
}
