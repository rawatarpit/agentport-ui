import { describe, expect, it } from 'vitest'

import {
  chartSeries,
  competitorViews,
  evidenceIndex,
  freshnessSummary,
  indicatorSeries,
  recommendationViews,
  resolveClaim,
  sectionViews,
  type ClaimView,
} from './report-presentation'
import type { HostedReport, HostedReportSection, HostedReportValue } from './types'

function report(overrides: Partial<HostedReport> = {}): HostedReport {
  return {
    kind: 'hosted-intelligence-report',
    requestId: '11111111-1111-4111-8111-111111111111',
    generatedAt: '2026-12-08T00:00:00.000Z',
    taxonomyVersion: '2026.12',
    profile: null,
    profileLabel: null,
    industry: 'technology_saas',
    geography: 'india',
    industrySections: null,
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

function section(id: string, claims: HostedReportValue[], summary?: string): HostedReportSection {
  return summary ? { id, title: id, summary, claims } : { id, title: id, claims }
}

function claim(
  text: string,
  overrides: Partial<{ epistemicClass: string; evidenceIds: string[]; caveat: string }> = {},
): HostedReportValue {
  return {
    id: `claim-${text.slice(0, 8)}`,
    text,
    epistemicClass: overrides.epistemicClass ?? 'source_reported_claim',
    evidenceIds: overrides.evidenceIds ?? [],
    caveat: overrides.caveat ?? null,
    confidence: 0.7,
  }
}

function fixture(): HostedReport {
  const sections = [
    section('executive_summary', [
      claim('Demand is growing in the served market.', { evidenceIds: ['ev_a'] }),
      'No AI interpretation was applied to this section.',
    ]),
    section('industry_overview', [claim('The value chain is fragmented.', { evidenceIds: ['ev_a'] })]),
    section('market_developments', [claim('Recent policy changed distribution.', { evidenceIds: ['ev_a'] })]),
    section('consumer_behaviour', [claim('Buyers compare options online.', { evidenceIds: ['ev_a'] })]),
    section('ai_adoption', ['No AI interpretation was applied to this section.']),
    section('competitive_landscape', [
      claim('A named operator discloses a premium tier.', { evidenceIds: ['ev_a'] }),
    ]),
    section('business_positioning', [claim('Differentiation depends on service depth.', { evidenceIds: ['ev_a'] })]),
    section('agentic_commerce', [claim('Agent-mediated purchasing remains a hypothesis.', { evidenceIds: ['ev_a'] })]),
    section('strategic_recommendations', [
      claim('Invest in the demand segment only after validating the local dataset.', {
        epistemicClass: 'derived_observation',
        evidenceIds: ['ev_a'],
        caveat: 'Bounded interpretation; verify before acting.',
      }),
      'No AI interpretation was applied to this section.',
    ]),
  ]
  return report({
    industrySections: sections,
    evidence: [
      {
        id: 'ev_a',
        title: 'Tourism survey',
        sourceUrl: 'https://example.test/survey',
        publisher: 'Ministry of Tourism',
        publishedAt: '2026-01-01',
        collectedAt: '2026-12-01',
        verificationStatus: 'source_reported',
        text: 'Arrivals and capacity both increased, according to the annual survey.',
      },
      {
        id: 'ev_stale',
        title: 'Old background note',
        sourceUrl: 'https://example.test/old',
        publisher: 'Archive',
        publishedAt: '2019-01-01',
        collectedAt: '2026-12-01',
        text: 'Historical context only.',
      },
      {
        id: 'ev_undated',
        title: 'Undated brief',
        sourceUrl: 'https://example.test/undated',
        text: 'Uploaded without a publication date.',
      },
    ],
    indicators: [
      {
        id: 'ind_series',
        title: 'Visitor arrivals',
        unit: 'arrivals',
        latestPeriod: '2026',
        latestValue: 130,
        series: [
          { period: '2024', value: 100 },
          { period: '2025', value: 120 },
          { period: '2026', value: 130 },
        ],
        sourceIds: ['ev_a'],
      },
      {
        id: 'ind_single',
        title: 'Single point',
        unit: 'units',
        latestValue: 10,
        series: [{ period: '2026', value: 10 }],
        sourceIds: [],
      },
    ],
  })
}

describe('sectionViews', () => {
  it('keeps the canonical nine-section order and separates placeholders', () => {
    const views = sectionViews(fixture())
    expect(views.map((view) => view.id)).toEqual([
      'executive_summary',
      'industry_overview',
      'market_developments',
      'consumer_behaviour',
      'ai_adoption',
      'competitive_landscape',
      'business_positioning',
      'agentic_commerce',
      'strategic_recommendations',
    ])
    const executive = views[0]
    expect(executive?.substantiveClaims).toHaveLength(1)
    expect(executive?.placeholderCount).toBe(1)
    expect(executive?.hasSubstance).toBe(true)
    const ai = views.find((view) => view.id === 'ai_adoption')
    expect(ai?.hasSubstance).toBe(false)
    expect(ai?.placeholderCount).toBe(1)
  })

  it('does not turn an empty section into a claim', () => {
    const empty = sectionViews(report({ industrySections: [section('agentic_commerce', [])] }))
    expect(empty[0]?.claims).toHaveLength(0)
    expect(empty[0]?.hasSubstance).toBe(false)
  })
})

describe('evidenceIndex and resolveClaim', () => {
  it('resolves evidence by id and reports missing references rather than inventing them', () => {
    const index = evidenceIndex(fixture())
    expect(index.list).toHaveLength(3)
    const claimView: ClaimView = {
      id: 'c1',
      sectionId: 'executive_summary',
      text: 'A claim',
      epistemicClass: 'source_reported_claim',
      confidence: 0.7,
      caveat: null,
      indicatorId: null,
      evidenceIds: ['ev_a', 'ev_missing'],
      isPlaceholder: false,
    }
    const resolved = resolveClaim(claimView, index)
    expect(resolved.evidence.map((item) => item.id)).toEqual(['ev_a'])
    expect(resolved.missingEvidenceIds).toEqual(['ev_missing'])
  })

  it('merges duplicate evidence ids without dropping display metadata', () => {
    const index = evidenceIndex(
      report({
        evidence: [
          { id: 'ev_dup', title: 'First', text: 'First text.' },
          { id: 'ev_dup', publisher: 'Later publisher', publishedAt: '2026-02-01' },
        ],
      }),
    )
    expect(index.list).toHaveLength(1)
    expect(index.list[0]?.publisher).toBe('Later publisher')
    expect(index.list[0]?.publishedAt).toBe('2026-02-01')
  })

  it('falls back to the flat source list when evidence is absent', () => {
    const index = evidenceIndex(
      report({
        sources: [{ sourceId: 'src_1', sourceName: 'World Bank', sourceUrl: 'https://example.test/wb' }],
      }),
    )
    expect(index.byId.get('src_1')?.label).toBe('World Bank')
  })
})

describe('indicator charts', () => {
  it('offers a chart only when a series has at least two real points', () => {
    const evidence = evidenceIndex(fixture())
    const series = indicatorSeries(fixture(), evidence)
    expect(series).toHaveLength(2)
    const charts = chartSeries(series)
    expect(charts).toHaveLength(1)
    expect(charts[0]?.id).toBe('ind_series')
    expect(charts[0]?.points).toEqual([
      { label: '2024', value: 100 },
      { label: '2025', value: 120 },
      { label: '2026', value: 130 },
    ])
    expect(charts[0]?.sourceLabels).toEqual(['Tourism survey'])
  })

  it('drops points without a label or finite value', () => {
    const evidence = evidenceIndex(fixture())
    const series = indicatorSeries(
      report({
        indicators: [{
          id: 'ind_gaps',
          title: 'Gappy',
          series: [
            { period: '2024', value: 100 },
            { period: '', value: 110 },
            { period: '2026', value: null },
            { period: '2027', value: 130 },
          ],
        }],
      }),
      evidence,
    )
    expect(series[0]?.points).toEqual([
      { label: '2024', value: 100 },
      { label: '2027', value: 130 },
    ])
  })
})

describe('recommendations and competitors', () => {
  it('returns only evidence-linked recommendations and excludes placeholders', () => {
    const evidence = evidenceIndex(fixture())
    const recommendations = recommendationViews(fixture(), evidence)
    expect(recommendations).toHaveLength(1)
    expect(recommendations[0]?.claim.epistemicClass).toBe('derived_observation')
    expect(recommendations[0]?.evidence.map((item) => item.id)).toEqual(['ev_a'])
    expect(recommendations[0]?.index).toBe(1)
  })

  it('takes competitor observations only from the competitive landscape', () => {
    const evidence = evidenceIndex(fixture())
    const competitors = competitorViews(fixture(), evidence)
    expect(competitors).toHaveLength(1)
    expect(competitors[0]?.claim.sectionId).toBe('competitive_landscape')
    expect(competitors[0]?.claim.text).toContain('named operator')
  })
})

describe('freshnessSummary', () => {
  it('counts dated, undated and stale sources against the report date', () => {
    const summary = freshnessSummary(fixture(), evidenceIndex(fixture()))
    expect(summary.total).toBe(3)
    expect(summary.dated).toBe(2)
    expect(summary.undated).toBe(1)
    expect(summary.stale).toBe(1)
    expect(summary.oldest).toBe('2019-01-01T00:00:00.000Z')
    expect(summary.newest).toBe('2026-01-01T00:00:00.000Z')
  })
})
