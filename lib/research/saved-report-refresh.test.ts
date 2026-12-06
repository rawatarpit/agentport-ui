import { describe, expect, it, vi } from 'vitest'
import { NextRequest } from 'next/server'

const m = vi.hoisted(() => ({
  guard: vi.fn(() => null),
  getSavedReport: vi.fn(),
  saveReport: vi.fn(),
  buildSourcedReport: vi.fn(),
  trackServerEvent: vi.fn(),
  requiredSavedReportWriteContext: vi.fn(async () => ({
    tenantId: 'tenant-b',
    userId: 'user-1',
    role: 'owner',
  })),
  canWriteSavedReports: vi.fn((role: string | null) => role === 'owner' || role === 'admin'),
}))

vi.mock('@/lib/request-guard', () => ({ guardStateChange: m.guard }))
vi.mock('@/lib/research/saved-reports', () => ({
  getSavedReport: m.getSavedReport,
  saveReport: m.saveReport,
  requiredSavedReportWriteContext: m.requiredSavedReportWriteContext,
  canWriteSavedReports: m.canWriteSavedReports,
}))
vi.mock('@/lib/intelligence/research-report', () => ({ buildSourcedReport: m.buildSourcedReport }))
vi.mock('@/lib/funnel-events-server', () => ({ trackServerEvent: m.trackServerEvent }))

import { POST as refreshSavedReport } from '@/app/api/research/saved-reports/[id]/refresh/route'

describe('saved report refresh boundary', () => {
  it('refuses a viewer before reading or writing a snapshot', async () => {
    m.requiredSavedReportWriteContext.mockResolvedValueOnce({
      tenantId: 'tenant-b',
      userId: 'user-1',
      role: 'viewer',
    })
    m.getSavedReport.mockClear()
    m.saveReport.mockClear()
    m.buildSourcedReport.mockClear()
    m.trackServerEvent.mockClear()

    const req = new NextRequest('https://test/api', { method: 'POST' })
    const res = await refreshSavedReport(req, { params: { id: 'saved-1' } })

    expect(res.status).toBe(403)
    expect(await res.json()).toEqual({
      status: 'error',
      reason: 'Only workspace owners and admins can save or change saved reports.',
      code: 'saved_report_forbidden',
    })
    expect(m.getSavedReport).not.toHaveBeenCalled()
    expect(m.buildSourcedReport).not.toHaveBeenCalled()
    expect(m.saveReport).not.toHaveBeenCalled()
    expect(m.trackServerEvent).not.toHaveBeenCalled()
  })

  it.each(['hosted', 'unknown'] as const)('refuses to regenerate a %s snapshot', async (kind) => {
    m.guard.mockClear()
    m.getSavedReport.mockReset().mockResolvedValue({
      ok: true,
      value: { id: 'saved-1', kind, profile: { industry: 'Retail' }, report: { sections: [] } },
    })
    m.saveReport.mockClear()
    m.buildSourcedReport.mockClear()
    m.trackServerEvent.mockClear()

    const req = new NextRequest('https://test/api', { method: 'POST' })
    const res = await refreshSavedReport(req, { params: { id: 'saved-1' } })

    expect(res.status).toBe(400)
    expect(await res.json()).toEqual({
      status: 'error',
      reason: 'This snapshot type cannot be refreshed from public providers.',
    })
    expect(m.buildSourcedReport).not.toHaveBeenCalled()
    expect(m.saveReport).not.toHaveBeenCalled()
    expect(m.trackServerEvent).not.toHaveBeenCalled()
  })
})
