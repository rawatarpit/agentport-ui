import 'server-only'

import type { HostedReport, HostedReportSection, HostedReportValue } from '@/lib/intelligence/types'
import { isUuid, normalizeStatus } from '../job'

export type HostedNormalizedReport = {
  requestId: string
  status: 'completed'
  report: HostedReport
}

type UnknownRecord = Record<string, unknown>

const INDUSTRY_SECTION_IDS = new Set([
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

/**
 * A hosted payload is data, not UI schema. Unknown keys are dropped here,
 * before persistence, so a future debug field cannot become a merchant-visible
 * claim merely because the renderer iterates over object keys.
 */
const SECTION_ALLOWED_KEYS = new Set([
  'id',
  'title',
  'heading',
  'name',
  'summary',
  'overview',
  'body',
  'text',
  'description',
  'provenance',
  'metrics',
  'sources',
  'findings',
  'evidence',
  'observations',
  'indicators',
  'interpretations',
  'limitations',
  'recommendations',
  'implications',
  'signals',
  'notes',
  'bullets',
  'items',
  'claims',
  'estimate',
  'platformActivity',
  'tables',
])

/**
 * Nested claims and source objects are data too. Keep a fixed vocabulary so a
 * future upstream debug field cannot be persisted or rendered by accident.
 */
const PAYLOAD_ALLOWED_KEYS = new Set([
  ...SECTION_ALLOWED_KEYS,
  'id',
  'key',
  'label',
  'title',
  'name',
  'url',
  'href',
  'link',
  'publishedAt',
  'published_at',
  'dataPeriod',
  'data_period',
  'collectedAt',
  'collected_at',
  'geography',
  'industry',
  'kind',
  'confidence',
  'lower',
  'upper',
  'asOf',
  'basis',
  'platform',
  'display',
  'scope',
  'sourceId',
  'source_ids',
  'sourceName',
  'sourceUrl',
  'sourceClass',
  'verificationStatus',
  'epistemicClass',
  'publisher',
  'licence',
  'methodology',
  'sampleSize',
  'denominator',
  'claim',
  'claimId',
  'claim_id',
  'claimType',
  'claim_type',
  'claimText',
  'claim_text',
  'text',
  'value',
  'unit',
  'units',
  'period',
  'reportingPeriod',
  'reporting_period',
  'supportingPassage',
  'supporting_passage',
  'evidenceRole',
  'evidence_role',
  'evidenceRefs',
  'evidence_refs',
  'calculationInputs',
  'calculation_inputs',
  'calculationMethod',
  'calculation_method',
  'supportingClaimIds',
  'supporting_claim_ids',
  'legacyUngrounded',
  'legacy_ungrounded',
  'observationId',
  'observation_id',
  'note',
  'strength',
  'details',
  'detail',
  'nested',
  'objectives',
  'companyName',
  'company_name',
  'country',
  'metric',
  'metricName',
  'metricValue',
  'segment',
  'latestValue',
  'latestPeriod',
  'previousValue',
  'previousPeriod',
  'delta',
  'deltaPercent',
  'cagrPercent',
  'series',
  'observationIds',
  'evidenceIds',
  'comparability',
  'conflicts',
  'columns',
  'rows',
  'passed',
  'checkedAt',
  'checked_at',
  'checks',
  // Quality assessment fields the console renders. Without these the adapter
  // strips `publicationOutcome`, and every report displays "status unknown".
  'schemaVersion',
  'schema_version',
  'assessmentVersion',
  'assessment_version',
  'assessedAt',
  'assessed_at',
  'executionState',
  'execution_state',
  'dataQuality',
  'data_quality',
  'intelligenceQuality',
  'intelligence_quality',
  'publicationOutcome',
  'publication_outcome',
  'substantiveSectionCount',
  'substantive_section_count',
  'severity',
  'dimension',
  'classification',
  'model',
  'mode',
  'interpretationMode',
  'interpretation_mode',
  'promptTokens',
  'completionTokens',
  'totalTokens',
  'durationMs',
  'findingIds',
  'indicatorIds',
  'sourceIds',
  'sectionId',
  'state',
  'status',
  'caveat',
  'indicatorId',
  'retrievedAt',
  'retrieved_at',
  'observationCount',
  'failureCode',
  'limitation',
])

/**
 * Interpretation notes are tenant-authored input, not report evidence. If a
 * future worker echoes `merchantProfile`, drop the echo before persistence so
 * the saved snapshot cannot contradict the UI's "not in the report" promise.
 */
const PAYLOAD_DENIED_KEYS = new Set(['merchantProfile', 'interpretationNotes'])

const MAX_DEPTH = 8
const MAX_ITEMS = 200
const MAX_STRING_LENGTH = 20_000

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function asString(value: unknown): string | null {
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : null
}

function normalizeProvenance(value: unknown): string {
  if (
    value === 'reported' ||
    value === 'derived' ||
    value === 'interpretation' ||
    value === 'forecast' ||
    value === 'illustrative' ||
    value === 'unknown'
  ) {
    return value
  }
  // Hosted worker uses epistemic/verification vocab; map to UI-safe labels.
  if (
    value === 'verified_fact' ||
    value === 'directly_observed' ||
    value === 'officially_documented' ||
    value === 'cross_checked'
  ) {
    return 'reported'
  }
  if (value === 'source_reported_claim' || value === 'source_reported' || value === 'research_supported') {
    return 'reported'
  }
  if (
    value === 'derived_observation' ||
    value === 'calculated_finding' ||
    value === 'estimated' ||
    value === 'hypothesis'
  ) {
    return 'derived'
  }
  if (value === 'conflicted') return 'unknown'
  // A hosted payload cannot promote a claim to verified. Only the governor's
  // ledger proof can do that, and this adapter never reads that ledger.
  return 'unknown'
}

function sanitizeValue(value: unknown, key: string | null = null, depth = 0): HostedReportValue | undefined {
  if (key === 'provenance') return normalizeProvenance(value)
  if (value === null) return null
  if (typeof value === 'string') return value.slice(0, MAX_STRING_LENGTH)
  if (typeof value === 'number') return Number.isFinite(value) ? value : undefined
  if (typeof value === 'boolean') return value
  if (depth >= MAX_DEPTH) return undefined
  if (Array.isArray(value)) {
    return value
      .slice(0, MAX_ITEMS)
      .map((item) => sanitizeValue(item, null, depth + 1))
      .filter((item): item is HostedReportValue => item !== undefined)
  }
  if (!isRecord(value)) return undefined
  const out: Record<string, HostedReportValue> = {}
  for (const [childKey, child] of Object.entries(value)) {
    if (childKey === '__proto__' || childKey === 'constructor' || childKey === 'prototype') continue
    if (PAYLOAD_DENIED_KEYS.has(childKey)) continue
    if (!PAYLOAD_ALLOWED_KEYS.has(childKey)) continue
    const clean = sanitizeValue(child, childKey, depth + 1)
    if (clean !== undefined) out[childKey] = clean
  }
  return out
}

function sanitizeArray(value: unknown): HostedReportValue[] {
  if (!Array.isArray(value)) return []
  return value
    .map((item) => sanitizeValue(item))
    .filter((item): item is HostedReportValue => item !== undefined)
}

function firstString(record: UnknownRecord, keys: string[]): string | null {
  for (const key of keys) {
    const value = asString(record[key])
    if (value) return value
  }
  return null
}

function scopeString(request: UnknownRecord, keys: string[]): string | null {
  const scope = isRecord(request.scope) ? request.scope : null
  if (!scope) return null
  return firstString(scope, keys)
}

function normalizeTimestamp(value: unknown): string | null {
  const raw = asString(value)
  if (!raw) return null
  const parsed = Date.parse(raw)
  // A future timestamp is not freshness; it is an unusable claim.
  if (!Number.isFinite(parsed) || parsed > Date.now() + 5 * 60_000) return null
  return new Date(parsed).toISOString()
}

function extractSections(report: UnknownRecord): unknown[] | null {
  if (Array.isArray(report.industrySections)) return report.industrySections
  if (Array.isArray(report.industry_sections)) return report.industry_sections
  if (Array.isArray(report.sections)) return report.sections
  return null
}

function hasInvalidMetricValue(value: unknown, depth = 0): boolean {
  if (depth >= MAX_DEPTH) return false
  if (Array.isArray(value)) return value.some((item) => hasInvalidMetricValue(item, depth + 1))
  if (!isRecord(value)) return false
  for (const [key, child] of Object.entries(value)) {
    if (key === 'metrics' && Array.isArray(child)) {
      const invalid = child.some((metric) => {
        if (!isRecord(metric) || !('value' in metric)) return false
        const metricValue = metric.value
        return metricValue !== null && (typeof metricValue !== 'number' || !Number.isFinite(metricValue))
      })
      if (invalid) return true
    }
    if (hasInvalidMetricValue(child, depth + 1)) return true
  }
  return false
}

function projectSection(clean: Record<string, HostedReportValue>): HostedReportSection | null {
  const id = asString(clean.id)
  if (!id) return null
  const projected: Record<string, HostedReportValue> = { id }
  for (const [key, value] of Object.entries(clean)) {
    if (SECTION_ALLOWED_KEYS.has(key)) projected[key] = value
  }
  return projected as HostedReportSection
}

function sanitizeSections(value: unknown): HostedReportSection[] | null {
  if (!Array.isArray(value)) return null
  const sections: HostedReportSection[] = []
  for (const item of value) {
    if (hasInvalidMetricValue(item)) return null
    const clean = sanitizeValue(item, null, 1)
    if (!isRecord(clean)) return null
    const section = projectSection(clean)
    if (!section) return null
    sections.push(section)
  }
  return sections
}

function isNineSectionIndustryShape(sections: HostedReportSection[]): boolean {
  const ids = sections.map((section) => section.id)
  return (
    ids.length === 9 &&
    new Set(ids).size === 9 &&
    ids.every((id) => INDUSTRY_SECTION_IDS.has(id))
  )
}

export function normalizeHostedCompletedReport(raw: unknown): HostedNormalizedReport | null {
  if (!isRecord(raw)) return null
  const request = isRecord(raw.request) ? raw.request : null
  const requestId = request && isUuid(request.id) ? request.id : isUuid(raw.requestId) ? raw.requestId : null
  const status = normalizeStatus(request?.status ?? raw.status)
  if (!requestId || status !== 'completed') return null
  const report = isRecord(raw.report) ? raw.report : null
  if (!report) return null

  const sectionsRaw = extractSections(report)
  if (!sectionsRaw) return null
  const sections = sanitizeSections(sectionsRaw)
  if (!sections || sections.length === 0) return null

  const hasIndustry = Array.isArray(report.industrySections) || Array.isArray(report.industry_sections)
  const hasLegacy = !hasIndustry && Array.isArray(report.sections)
  const industrySections = hasIndustry ? sections : null
  const legacySections = hasLegacy ? sections : null
  if (hasIndustry && (!industrySections || !isNineSectionIndustryShape(industrySections))) return null
  if (!hasIndustry && !hasLegacy) return null

  const sources = sanitizeArray(report.sources)
  const evidence = sanitizeArray(report.evidence)
  const observations = sanitizeArray(report.observations)
  const indicators = sanitizeArray(report.indicators)
  const interpretationsRaw = report.interpretations ?? report.interpretation
  const interpretations = Array.isArray(interpretationsRaw)
    ? sanitizeArray(interpretationsRaw)
    : isRecord(interpretationsRaw)
      ? [sanitizeValue(interpretationsRaw, null, 1)].filter((v): v is HostedReportValue => v !== undefined)
      : []
  const limitations = sanitizeArray(report.limitations)
  const sourceInventory = sanitizeArray(report.sourceInventory ?? report.source_inventory)
  const profile = sanitizeValue(report.profile, null, 1) ?? null
  const coverage = sanitizeValue(report.coverage ?? report.coverageEntries ?? report.coverage_entries, null, 1) ?? null
  const quality = sanitizeValue(report.quality, null, 1) ?? null
  const qualityAssessment = sanitizeValue(report.qualityAssessment ?? report.quality_assessment, null, 1) ?? null
  const generatedAt = normalizeTimestamp(
    firstString(report, ['generatedAt', 'generated_at', 'generatedAtUtc', 'generated_at_utc', 'createdAt', 'created_at']) ??
      (request ? firstString(request, ['generatedAt', 'generated_at', 'createdAt', 'created_at']) : null),
  )
  const taxonomyVersion =
    firstString(report, ['taxonomyVersion', 'taxonomy_version']) ??
    (request ? firstString(request, ['taxonomyVersion', 'taxonomy_version']) : null)

  const profileValue = isRecord(profile) ? profile : null
  const profileLabel =
    firstString(report, ['profileLabel', 'profile_label', 'companyName', 'company_name']) ??
    (profileValue ? firstString(profileValue, ['companyName', 'company_name', 'label']) : null)
  const industry =
    firstString(report, ['industry', 'industryId', 'industry_id']) ??
    (request ? scopeString(request, ['industryId', 'industry_id', 'industry']) : null) ??
    (profileValue ? firstString(profileValue, ['industry', 'industryId', 'industry_id']) : null)
  const geography =
    firstString(report, ['geography', 'geographyId', 'geography_id']) ??
    (request ? scopeString(request, ['geography', 'geographyId', 'geography_id']) : null) ??
    (profileValue ? firstString(profileValue, ['geography', 'country', 'geographyId']) : null)

  const interpretationMode =
    firstString(report, ['interpretationMode', 'interpretation_mode']) ??
    (isRecord(interpretationsRaw) ? firstString(interpretationsRaw, ['mode']) : null)

  const reportOut: HostedReport = {
    kind: 'hosted-intelligence-report',
    requestId,
    generatedAt,
    taxonomyVersion,
    profile,
    profileLabel,
    industry,
    geography,
    industrySections,
    legacySections,
    sources,
    evidence,
    observations,
    indicators,
    interpretations,
    limitations,
    coverage,
    quality,
    qualityAssessment,
    sourceInventory,
    interpretationMode,
  }

  return { requestId, status: 'completed', report: reportOut }
}
