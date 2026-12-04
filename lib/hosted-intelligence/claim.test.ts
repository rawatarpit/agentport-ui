import { describe, expect, it, vi } from 'vitest'

vi.mock('server-only', () => ({}))

import { profileFromHostedReport, savedReportIdForClaim } from './claim'
import type { HostedReport } from '@/lib/intelligence/types'

function report(overrides: Partial<HostedReport> = {}): HostedReport {
  return {
    kind: 'hosted-intelligence-report',
    requestId: '11111111-1111-4111-8111-111111111111',
    generatedAt: null,
    taxonomyVersion: null,
    profile: { industry: 'financial_services', companyName: 'Test shop', country: 'india', objectives: 'grow,retain' },
    profileLabel: null,
    industry: 'financial_services',
    geography: 'india',
    industrySections: [],
    legacySections: null,
    sources: [],
    evidence: [],
    observations: [],
    indicators: [],
    interpretations: [],
    limitations: [],
    coverage: null,
    quality: null,
    sourceInventory: [],
    ...overrides,
  }
}

describe('intelligence claim helpers', () => {
  it('derives a stable UUID-shaped row id from tenant and public request', () => {
    const first = savedReportIdForClaim('tenant-a', '11111111-1111-4111-8111-111111111111')
    const retry = savedReportIdForClaim('tenant-a', '11111111-1111-4111-8111-111111111111')
    const otherTenant = savedReportIdForClaim('tenant-b', '11111111-1111-4111-8111-111111111111')
    expect(first).toBe(retry)
    expect(first).not.toBe(otherTenant)
    expect(first).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-5[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/)
  })

  it('builds the saved profile only from the normalized report', () => {
    const profile = profileFromHostedReport(report())
    expect(profile).toMatchObject({
      industry: 'financial_services',
      companyName: 'Test shop',
      country: 'india',
      objectives: ['grow', 'retain'],
    })
  })

  it('falls back to the report industry and label when the profile block omits them', () => {
    const profile = profileFromHostedReport(
      report({ profile: null, industry: 'retail', profileLabel: 'Corner shop', geography: 'india' }),
    )
    expect(profile).toMatchObject({ industry: 'retail', companyName: 'Corner shop', country: 'india' })
  })

  it('refuses to save a report with no industry', () => {
    expect(profileFromHostedReport(report({ profile: null, industry: null, geography: null }))).toBeNull()
  })
})
