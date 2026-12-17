import { describe, expect, it } from 'vitest'

import {
  aiInterpretationState,
  publicationStatus,
  qualityChecks,
  PUBLICATION_STATUS_LABELS,
} from './publication'
import type { HostedReport, HostedReportValue } from './types'

function report(overrides: Partial<HostedReport> = {}): HostedReport {
  return {
    kind: 'hosted-intelligence-report',
    requestId: '11111111-1111-4111-8111-111111111111',
    generatedAt: null,
    taxonomyVersion: null,
    profile: null,
    profileLabel: null,
    industry: 'technology_saas',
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
    qualityAssessment: null,
    sourceInventory: [],
    ...overrides,
  }
}

function check(id: string, passed: boolean, severity: string) {
  return { id, dimension: 'intelligence', severity, passed, detail: `${id} detail` }
}

function assessment(outcome: string, checks: HostedReportValue[]): HostedReportValue {
  return {
    schemaVersion: 2,
    publicationOutcome: outcome,
    intelligenceQuality: { state: outcome === 'complete' ? 'sufficient' : 'partial' },
    checks,
  }
}

describe('hosted publication status', () => {
  it('reads the derived outcome, not the legacy pass flag', () => {
    const complete = report({
      quality: { passed: true },
      qualityAssessment: assessment('complete', [check('ai_interpretation', true, 'major')]),
    })
    expect(publicationStatus(complete)).toBe('complete')
    expect(PUBLICATION_STATUS_LABELS.complete).toBe('Complete')
  })

  it('a structurally-passing legacy gate never overstates a partial report', () => {
    const partial = report({
      quality: { passed: true },
      qualityAssessment: assessment('partial', [check('ai_interpretation', false, 'major')]),
    })
    expect(publicationStatus(partial)).toBe('partial')
  })

  it('downgrades a historical complete that lacks the interpretation check', () => {
    const historical = report({
      qualityAssessment: {
        schemaVersion: 2,
        publicationOutcome: 'complete',
        checks: [{ id: 'nine_sections', passed: true, severity: 'blocking', detail: 'ok' }],
      },
      interpretationMode: 'deterministic_fallback',
    })
    expect(publicationStatus(historical)).toBe('partial')
  })

  it('is unknown without an assessment, never complete', () => {
    const legacy = report({ quality: { passed: true }, interpretationMode: 'nvidia' })
    expect(publicationStatus(legacy)).toBe('unknown')
  })

  it('treats a missing or failed interpretation check as a fallback', () => {
    const fallback = report({
      interpretationMode: 'deterministic_fallback',
      qualityAssessment: assessment('partial', [check('ai_interpretation', false, 'major')]),
    })
    expect(aiInterpretationState(fallback)).toEqual({ failed: true, mode: 'deterministic_fallback' })

    const nvidia = report({
      interpretationMode: 'nvidia',
      qualityAssessment: assessment('complete', [check('ai_interpretation', true, 'major')]),
    })
    expect(aiInterpretationState(nvidia)).toEqual({ failed: false, mode: 'nvidia' })

    const noAssessment = report({ interpretationMode: 'none' })
    expect(aiInterpretationState(noAssessment)).toEqual({ failed: true, mode: 'none' })
  })

  it('parses the check list defensively', () => {
    const parsed = report({
      qualityAssessment: assessment('partial', [
        check('ai_interpretation', false, 'major'),
        { id: 'data_quality', passed: true, severity: 'blocking' },
        { not: 'a check' },
      ]),
    })
    expect(qualityChecks(parsed)).toEqual([
      { id: 'ai_interpretation', passed: false, severity: 'major', detail: 'ai_interpretation detail' },
      { id: 'data_quality', passed: true, severity: 'blocking', detail: null },
    ])
  })
})
