import type { HostedReport, HostedReportValue } from './types'

type ValueRecord = Record<string, HostedReportValue>

export type PublicationStatus = 'complete' | 'partial' | 'insufficient_evidence' | 'unpublished' | 'unknown'

export const PUBLICATION_STATUS_LABELS: Record<PublicationStatus, string> = {
  complete: 'Complete',
  partial: 'Partial',
  insufficient_evidence: 'Insufficient evidence',
  unpublished: 'Unpublished',
  unknown: 'Status unknown',
}

export type QualityCheckView = { id: string; passed: boolean; severity: string | null; detail: string | null }

function isRecord(value: unknown): value is ValueRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function asStatus(value: unknown): PublicationStatus | null {
  return value === 'complete' || value === 'partial' || value === 'insufficient_evidence' || value === 'unpublished'
    ? value
    : null
}

/**
 * Publication status comes from the hosted governor's derived assessment, never
 * from the legacy `quality.passed` gate. The legacy gate can pass structurally
 * while the report is only partial (e.g. a deterministic fallback), so trusting
 * it would overstate the brief. Absent an assessment the status is unknown.
 */
export function publicationStatus(report: HostedReport): PublicationStatus {
  const qa = report.qualityAssessment
  if (isRecord(qa)) {
    const outcome = asStatus(qa.publicationOutcome)
    if (!outcome) return 'unknown'
    // Historical assessments predate the ai_interpretation check and were stored
    // as `complete`. The console may receive them raw, so apply the same
    // conservative upgrade the SDK read path applies: a complete claim without a
    // passing interpretation check is displayed as partial.
    if (outcome === 'complete') {
      const hasInterpretationCheck = qualityChecks(report).some((entry) => entry.id === 'ai_interpretation')
      if (!hasInterpretationCheck || aiInterpretationState(report).failed) return 'partial'
    }
    return outcome
  }
  return 'unknown'
}

export function qualityChecks(report: HostedReport): QualityCheckView[] {
  const qa = report.qualityAssessment
  if (!isRecord(qa) || !Array.isArray(qa.checks)) return []
  const out: QualityCheckView[] = []
  for (const raw of qa.checks) {
    if (!isRecord(raw)) continue
    const id = typeof raw.id === 'string' ? raw.id : null
    if (!id) continue
    out.push({
      id,
      passed: raw.passed === true,
      severity: typeof raw.severity === 'string' ? raw.severity : null,
      detail: typeof raw.detail === 'string' ? raw.detail : null,
    })
  }
  return out
}

/** Whether the AI interpretation actually ran, independent of the legacy gate. */
export function aiInterpretationState(report: HostedReport): { failed: boolean; mode: string | null } {
  const check = qualityChecks(report).find((entry) => entry.id === 'ai_interpretation')
  const mode = report.interpretationMode ?? null
  // A fallback/none mode is failed even if a stored check claims otherwise.
  const failed = mode === 'deterministic_fallback' || mode === 'none' || (check ? !check.passed : false)
  return { failed, mode }
}
