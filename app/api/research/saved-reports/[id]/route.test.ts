import { beforeEach, describe, expect, it, vi } from 'vitest'
import { NextRequest } from 'next/server'

const m = vi.hoisted(() => ({
  guard: vi.fn(() => null as Response | null),
  deleteSavedReport: vi.fn(async () => ({ ok: true as const, value: { deleted: true } })),
  requiredSavedReportWriteContext: vi.fn(async () => ({
    tenantId: 'tenant-1',
    userId: 'user-1',
    role: 'owner',
  })),
  canWriteSavedReports: vi.fn((role: string | null) => role === 'owner' || role === 'admin'),
}))

vi.mock('@/lib/request-guard', () => ({ guardStateChange: m.guard }))
vi.mock('@/lib/research/saved-reports', () => ({
  deleteSavedReport: m.deleteSavedReport,
  requiredSavedReportWriteContext: m.requiredSavedReportWriteContext,
  canWriteSavedReports: m.canWriteSavedReports,
}))

import { DELETE } from './route'

beforeEach(() => {
  vi.clearAllMocks()
  m.requiredSavedReportWriteContext.mockResolvedValue({
    tenantId: 'tenant-1',
    userId: 'user-1',
    role: 'owner',
  })
  m.canWriteSavedReports.mockImplementation((role: string | null) => role === 'owner' || role === 'admin')
})

describe('saved report item delete boundary', () => {
  it('refuses a viewer with a specific 403 before touching the store', async () => {
    m.requiredSavedReportWriteContext.mockResolvedValueOnce({
      tenantId: 'tenant-1',
      userId: 'user-1',
      role: 'viewer',
    })
    const req = new NextRequest('https://agentport.test/api/research/saved-reports/report-1', {
      method: 'DELETE',
    })
    const res = await DELETE(req, { params: { id: 'report-1' } })

    expect(res.status).toBe(403)
    expect(await res.json()).toEqual({
      status: 'error',
      reason: 'Only workspace owners and admins can save or change saved reports.',
      code: 'saved_report_forbidden',
    })
    expect(m.deleteSavedReport).not.toHaveBeenCalled()
  })

  it('deletes inside the caller tenant without accepting a body tenant', async () => {
    const req = new NextRequest('https://agentport.test/api/research/saved-reports/report-1?tenant_id=tenant-2', {
      method: 'DELETE',
    })
    const res = await DELETE(req, { params: { id: 'report-1' } })

    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ status: 'ok' })
    expect(m.deleteSavedReport).toHaveBeenCalledWith('tenant-1', 'report-1')
  })

  it('returns a uniform not-found when the row is outside the caller tenant', async () => {
    m.deleteSavedReport.mockResolvedValueOnce({ ok: true, value: { deleted: false } })
    const req = new NextRequest('https://agentport.test/api/research/saved-reports/report-1', {
      method: 'DELETE',
    })
    const res = await DELETE(req, { params: { id: 'report-1' } })

    expect(res.status).toBe(404)
    expect(await res.json()).toEqual({ status: 'error', reason: 'No visible report to delete.' })
  })
})
