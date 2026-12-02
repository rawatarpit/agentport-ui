import { describe, expect, it, vi } from 'vitest'
vi.mock('server-only', () => ({}))

import { normalizeHostedCompletedReport } from './hosted-report'

const SECTION_IDS = [
  'executive_summary',
  'industry_overview',
  'market_developments',
  'consumer_behaviour',
  'ai_adoption',
  'competitive_landscape',
  'business_positioning',
  'agentic_commerce',
  'strategic_recommendations',
] as const

const NINE_SECTIONS = [
  { id: 'executive_summary', metrics: [{ label: 'A', value: null, provenance: 'unknown' }] },
  { id: 'industry_overview', metrics: [] },
  { id: 'market_developments', metrics: [] },
  { id: 'consumer_behaviour', metrics: [] },
  { id: 'ai_adoption', metrics: [] },
  { id: 'competitive_landscape', metrics: [] },
  { id: 'business_positioning', metrics: [] },
  { id: 'agentic_commerce', metrics: [] },
  { id: 'strategic_recommendations', metrics: [] },
]

function completed(sections: unknown[]): unknown {
  return {
    request: { id: '11111111-1111-4111-8111-111111111111', status: 'completed' },
    report: { industrySections: sections },
  }
}

describe('hosted report adapter', () => {
  it('accepts nine-section industrySections shape and preserves null metrics', () => {
    const out = normalizeHostedCompletedReport(completed(NINE_SECTIONS))
    expect(out?.status).toBe('completed')
    expect(out?.report.kind).toBe('hosted-intelligence-report')
    expect(out?.report.industrySections?.map((section) => section.id)).toEqual([...SECTION_IDS])
    const firstSection = out?.report.industrySections?.[0] as
      | { metrics?: Array<{ value: number | null; provenance: string }> }
      | undefined
    expect(firstSection?.metrics?.[0]).toMatchObject({ value: null, provenance: 'unknown' })
  })

  it('preserves hosted sources, evidence, and nested observations', () => {
    const raw = {
      request: {
        id: '11111111-1111-4111-8111-111111111111',
        status: 'completed',
        scope: { industryId: 'financial_services', geography: 'india' },
      },
      report: {
        industrySections: NINE_SECTIONS,
        generated_at: '2026-11-29T10:00:00.000Z',
        taxonomyVersion: '2026-11-26',
        sources: [{ id: 's1', title: 'RBI bulletin', url: 'https://example.test/rbi', provenance: 'reported' }],
        evidence: [{ claimId: 'c1', sourceIds: ['s1'], strength: 'direct' }],
        observations: [{ text: 'Observation', provenance: 'derived' }],
        source_inventory: [{ id: 's1', kind: 'primary' }],
      },
    }
    const out = normalizeHostedCompletedReport(raw)
    expect(out?.report.sources).toHaveLength(1)
    expect(out?.report.evidence).toHaveLength(1)
    expect(out?.report.observations).toHaveLength(1)
    expect(out?.report.sourceInventory).toHaveLength(1)
    expect(out?.report.industry).toBe('financial_services')
    expect(out?.report.geography).toBe('india')
    expect(out?.report.generatedAt).toBe('2026-11-29T10:00:00.000Z')
    expect(out?.report.taxonomyVersion).toBe('2026-11-26')
  })

  it('rejects forged/invalid metric values and invented verified provenance', () => {
    const forged = {
      request: { id: '11111111-1111-4111-8111-111111111111', status: 'completed' },
      report: { sections: [{ id: 'executive', metrics: [{ label: 'X', value: '0', provenance: 'verified' }] }] },
    }
    expect(normalizeHostedCompletedReport(forged)).toBeNull()
    const verified = {
      request: { id: '11111111-1111-4111-8111-111111111111', status: 'completed' },
      report: {
        industrySections: [
          { ...NINE_SECTIONS[0], metrics: [{ label: 'X', value: 1, provenance: 'verified' }] },
          ...NINE_SECTIONS.slice(1),
        ],
      },
    }
    const out = normalizeHostedCompletedReport(verified)
    const firstSection = out?.report.industrySections?.[0] as
      | { metrics?: Array<{ provenance: string }> }
      | undefined
    expect(firstSection?.metrics?.[0].provenance).toBe('unknown')
  })

  it('drops echoed interpretation notes before a report is persisted', () => {
    const raw = {
      request: { id: '11111111-1111-4111-8111-111111111111', status: 'completed' },
      report: {
        industrySections: NINE_SECTIONS,
        merchantProfile: { notes: ['CONFIDENTIAL TENANT NOTE'] },
        observations: [{ text: 'Observation', nested: { merchantProfile: { notes: ['ANOTHER NOTE'] } } }],
      },
    }
    const out = normalizeHostedCompletedReport(raw)
    expect(out).not.toBeNull()
    const serialized = JSON.stringify(out)
    expect(serialized).not.toContain('CONFIDENTIAL TENANT NOTE')
    expect(serialized).not.toContain('ANOTHER NOTE')
    expect(serialized).not.toContain('merchantProfile')
    expect(out?.report.observations[0]).toMatchObject({ text: 'Observation' })
  })

  it('normalises provenance nested in sources, evidence and observations', () => {
    const raw = {
      request: { id: '11111111-1111-4111-8111-111111111111', status: 'completed' },
      report: {
        industrySections: NINE_SECTIONS,
        sources: [{ id: 's1', provenance: 'verified', details: { provenance: 'verified' } }],
        evidence: [{ claim: 'x', provenance: 'verified', detail: { provenance: 'verified' } }],
        observations: [{ text: 'x', provenance: 'verified', nested: [{ provenance: 'verified' }] }],
      },
    }
    const out = normalizeHostedCompletedReport(raw)
    const source = (out?.report.sources[0] ?? {}) as Record<string, unknown>
    const evidence = (out?.report.evidence[0] ?? {}) as Record<string, unknown>
    const observation = (out?.report.observations[0] ?? {}) as Record<string, unknown>
    expect(source.provenance).toBe('unknown')
    expect((source.details as Record<string, unknown>).provenance).toBe('unknown')
    expect(evidence.provenance).toBe('unknown')
    expect((evidence.detail as Record<string, unknown>).provenance).toBe('unknown')
    expect(observation.provenance).toBe('unknown')
    expect(((observation.nested as unknown[])[0] as Record<string, unknown>).provenance).toBe('unknown')
  })

  it('enforces the exact nine-section industry shape', () => {
    const eight = NINE_SECTIONS.slice(0, 8)
    const ten = [...NINE_SECTIONS, { id: 'extra_section', metrics: [] }]
    const foreign = NINE_SECTIONS.map((section, index) =>
      index === 0 ? { id: 'unexpected_section', metrics: [] } : section,
    )
    const duplicates = [...NINE_SECTIONS.slice(0, 8), NINE_SECTIONS[0]]

    expect(normalizeHostedCompletedReport(completed(eight))).toBeNull()
    expect(normalizeHostedCompletedReport(completed(ten))).toBeNull()
    expect(normalizeHostedCompletedReport(completed(foreign))).toBeNull()
    expect(normalizeHostedCompletedReport(completed(duplicates))).toBeNull()
  })

  it('rejects future timestamps and drops unknown nested payload fields', () => {
    const out = normalizeHostedCompletedReport({
      request: {
        id: '11111111-1111-4111-8111-111111111111',
        status: 'completed',
        generatedAt: new Date(Date.now() + 86_400_000).toISOString(),
      },
      report: {
        industrySections: NINE_SECTIONS,
        observations: [{ text: 'x', internalTrace: 'do-not-persist' }],
      },
    })
    expect(out?.report.generatedAt).toBeNull()
    expect(out?.report.observations[0]).not.toHaveProperty('internalTrace')
  })

  it('drops unknown section fields and does not persist a metadata catch-all', () => {
    const sections = NINE_SECTIONS.map((section, index) =>
      index === 0 ? { ...section, debugNote: 'do-not-render' } : section,
    )
    const out = normalizeHostedCompletedReport({
      request: { id: '11111111-1111-4111-8111-111111111111', status: 'completed' },
      report: { industrySections: sections, debugFlag: 'do-not-persist' },
    })
    expect(out?.report.industrySections?.[0]).not.toHaveProperty('debugNote')
    expect(Object.keys(out?.report ?? {})).not.toContain('metadata')
    expect(Object.keys(out?.report ?? {})).not.toContain('debugFlag')
  })

  it('never treats queued/claimed/running as completed', () => {
    for (const status of ['queued', 'claimed', 'running']) {
      expect(normalizeHostedCompletedReport({ request: { id: '11111111-1111-4111-8111-111111111111', status }, report: { sections: [] } })).toBeNull()
    }
  })
})
