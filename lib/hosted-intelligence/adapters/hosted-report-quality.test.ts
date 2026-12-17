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
]

function rawReport(): Record<string, unknown> {
  return {
    industry_sections: SECTION_IDS.map((id) => ({ id, title: id, claims: [] })),
    quality_assessment: {
      schemaVersion: 2,
      assessmentVersion: '2026.12.1',
      assessedAt: '2026-12-08T00:00:00.000Z',
      executionState: 'completed',
      dataQuality: { state: 'passed', passed: true },
      intelligenceQuality: { state: 'partial', passed: false },
      publicationOutcome: 'partial',
      substantiveSectionCount: 0,
      checks: [{
        id: 'ai_interpretation',
        dimension: 'intelligence',
        severity: 'major',
        passed: false,
        detail: 'a complete report must include AI interpretation',
        classification: 'deterministic_fallback',
      }],
      limitations: ['AI interpretation failed.'],
      debug: 'must not reach the client',
    },
  }
}

function request() {
  return { request: { id: '11111111-1111-4111-8111-111111111111', status: 'completed' } }
}

describe('hosted report adapter quality assessment', () => {
  it('preserves the derived publication outcome and check metadata', () => {
    const normalized = normalizeHostedCompletedReport({ ...request(), report: rawReport() })
    expect(normalized).not.toBeNull()
    const assessment = normalized?.report.qualityAssessment as Record<string, unknown>
    expect(assessment.publicationOutcome).toBe('partial')
    expect(assessment.schemaVersion).toBe(2)
    expect(assessment.assessmentVersion).toBe('2026.12.1')
    const checks = assessment.checks as Array<Record<string, unknown>>
    expect(checks[0]).toMatchObject({
      id: 'ai_interpretation',
      severity: 'major',
      dimension: 'intelligence',
      passed: false,
      classification: 'deterministic_fallback',
    })
  })

  it('still drops unknown quality fields before they reach the renderer', () => {
    const normalized = normalizeHostedCompletedReport({ ...request(), report: rawReport() })
    const assessment = normalized?.report.qualityAssessment as Record<string, unknown>
    expect(assessment).not.toHaveProperty('debug')
  })
})
