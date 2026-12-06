import { describe, expect, it } from 'vitest'
import type { ActiveTenant, MembershipRow } from '@/lib/tenant'
import { savedReportAccess } from './saved-report-access'

const membership: MembershipRow = {
  tenant_id: 'tenant-a',
  role: 'owner',
  created_at: '2026-01-01T00:00:00.000Z',
}

function active(role: string): ActiveTenant {
  return {
    status: 'active',
    tenantId: 'tenant-a',
    membership: { ...membership, role },
  }
}

describe('saved report UI access', () => {
  it('allows owners and admins to write', () => {
    expect(savedReportAccess(active('owner'))).toEqual({
      state: 'active',
      canWrite: true,
      explanation: null,
    })
    expect(savedReportAccess(active('admin'))).toEqual({
      state: 'active',
      canWrite: true,
      explanation: null,
    })
  })

  it('keeps viewers read-only without hiding the reports', () => {
    const access = savedReportAccess(active('viewer'))
    expect(access.state).toBe('active')
    expect(access.canWrite).toBe(false)
    expect(access.explanation).toContain('Viewers can open saved reports')
  })

  it('treats a missing workspace selection as non-writable', () => {
    const access = savedReportAccess({ status: 'selection_required', memberships: [membership] })
    expect(access.state).toBe('missing_workspace')
    expect(access.canWrite).toBe(false)
    expect(access.explanation).toContain('Choose a workspace')
  })

  it('treats an invalid selected workspace as a stale session', () => {
    const access = savedReportAccess({
      status: 'denied',
      code: 'invalid_selection',
      memberships: [membership],
    })
    expect(access.state).toBe('stale_session')
    expect(access.canWrite).toBe(false)
    expect(access.explanation).toContain('no longer one your login belongs to')
  })

  it('treats no membership as a missing workspace', () => {
    const access = savedReportAccess({ status: 'denied', code: 'no_membership', memberships: [] })
    expect(access.state).toBe('missing_workspace')
    expect(access.canWrite).toBe(false)
    expect(access.explanation).toContain('No workspace is linked')
  })

  it('fails closed for a null tenant context', () => {
    expect(savedReportAccess(null)).toEqual({
      state: 'missing_workspace',
      canWrite: false,
      explanation: 'Choose a workspace before saving or changing saved reports.',
    })
  })

  it('does not promote an unknown role', () => {
    expect(savedReportAccess(active('OWNER')).canWrite).toBe(false)
    expect(savedReportAccess(active('member')).canWrite).toBe(false)
  })
})
