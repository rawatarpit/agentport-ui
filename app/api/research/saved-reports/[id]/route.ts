import { NextResponse, type NextRequest } from 'next/server'
import { guardStateChange } from '@/lib/request-guard'
import {
  canWriteSavedReports,
  deleteSavedReport,
  requiredSavedReportWriteContext,
} from '@/lib/research/saved-reports'

export const dynamic = 'force-dynamic'

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const limited = guardStateChange(req, 'research:saved-reports:write')
  if (limited) return limited

  const caller = await requiredSavedReportWriteContext()
  if (!caller) return NextResponse.json({ error: 'No active workspace selected.' }, { status: 403 })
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

  const id = params.id
  if (!id) return NextResponse.json({ error: 'id is required.' }, { status: 400 })

  const deleted = await deleteSavedReport(caller.tenantId, id)
  if (!deleted.ok) return NextResponse.json({ status: 'error', reason: 'Unable to delete the report.' }, { status: 502 })
  if (!deleted.value.deleted) return NextResponse.json({ status: 'error', reason: 'No visible report to delete.' }, { status: 404 })
  return NextResponse.json({ status: 'ok' })
}
