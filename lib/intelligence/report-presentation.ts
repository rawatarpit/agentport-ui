import type { HostedReport, HostedReportSection, HostedReportValue } from './types'

/**
 * Presentation helpers for the hosted nine-section report.
 *
 * These are deliberately pure and React-free. The renderer must never invent a
 * number, a competitor or a citation, so every view is derived from sanitised
 * report values and every claim keeps the evidence ids it arrived with. Missing
 * evidence is surfaced as missing, never filled in.
 */

export type ValueRecord = Record<string, HostedReportValue>

export const SECTION_TITLES: Record<string, string> = {
  executive_summary: 'Executive summary',
  industry_overview: 'Industry overview',
  market_developments: 'Market developments',
  consumer_behaviour: 'Consumer behaviour',
  ai_adoption: 'AI adoption',
  competitive_landscape: 'Competitive landscape',
  business_positioning: 'Business positioning',
  agentic_commerce: 'Agentic commerce',
  strategic_recommendations: 'Strategic recommendations',
}

const SECTION_ORDER = Object.keys(SECTION_TITLES)

const PLACEHOLDER_PATTERNS = [
  /^No AI interpretation was applied/i,
  /^No public indicator/i,
  /^No source-backed/i,
  /^No attributable/i,
  /^No claim is made/i,
  /^No grounded public/i,
]

export function asRecord(value: unknown): ValueRecord | null {
  return typeof value === 'object' && value !== null && !Array.isArray(value) ? (value as ValueRecord) : null
}

export function readString(record: ValueRecord, keys: string[]): string | null {
  for (const key of keys) {
    const value = record[key]
    if (typeof value === 'string' && value.trim().length > 0) return value.trim()
  }
  return null
}

export function readNumber(record: ValueRecord, keys: string[]): number | null {
  for (const key of keys) {
    const value = record[key]
    if (typeof value === 'number' && Number.isFinite(value)) return value
    if (typeof value === 'string' && value.trim().length > 0) {
      const parsed = Number(value)
      if (Number.isFinite(parsed)) return parsed
    }
  }
  return null
}

export function readStringArray(record: ValueRecord, keys: string[]): string[] {
  for (const key of keys) {
    const value = record[key]
    if (Array.isArray(value)) {
      return value.filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
    }
  }
  return []
}

export function isPlaceholderText(text: string): boolean {
  return PLACEHOLDER_PATTERNS.some((pattern) => pattern.test(text.trim()))
}

function prettify(value: string): string {
  return value
    .replace(/[_-]+/g, ' ')
    .split(' ')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

export type ClaimView = {
  id: string
  sectionId: string
  text: string
  epistemicClass: string | null
  confidence: number | null
  caveat: string | null
  indicatorId: string | null
  evidenceIds: string[]
  isPlaceholder: boolean
}

export type EvidenceView = {
  id: string
  label: string
  href: string | null
  publisher: string | null
  publishedAt: string | null
  collectedAt: string | null
  verification: string | null
  sourceClass: string | null
  excerpt: string | null
}

export type EvidenceIndex = {
  list: EvidenceView[]
  byId: Map<string, EvidenceView>
}

export type SectionView = {
  id: string
  title: string
  summary: string | null
  claims: ClaimView[]
  substantiveClaims: ClaimView[]
  placeholderCount: number
  hasSubstance: boolean
}

export type IndicatorPoint = { label: string; value: number }

export type IndicatorSeries = {
  id: string
  label: string
  unit: string | null
  period: string | null
  latestValue: number | null
  deltaPercent: number | null
  cagrPercent: number | null
  points: IndicatorPoint[]
  sourceIds: string[]
  sourceLabels: string[]
}

export type ResolvedClaim = {
  claim: ClaimView
  evidence: EvidenceView[]
  missingEvidenceIds: string[]
}

export type RecommendationView = ResolvedClaim & { index: number }

export type FreshnessSummary = {
  total: number
  dated: number
  undated: number
  stale: number
  oldest: string | null
  newest: string | null
}

const STALE_SOURCE_AGE_MS = 3 * 365 * 24 * 60 * 60 * 1000
const MAX_EXCERPT_LENGTH = 600

function safeHref(value: string | null): string | null {
  return value && /^https?:\/\//i.test(value) ? value : null
}

function boundedExcerpt(value: string | null): string | null {
  if (!value) return null
  const text = value.replace(/\s+/g, ' ').trim()
  if (text.length === 0) return null
  return text.length > MAX_EXCERPT_LENGTH ? `${text.slice(0, MAX_EXCERPT_LENGTH).trimEnd()}…` : text
}

function evidenceFromRecord(record: ValueRecord): EvidenceView | null {
  const id =
    readString(record, ['id', 'evidenceId', 'evidence_id', 'sourceId', 'source_id']) ??
    null
  if (!id) return null
  const label =
    readString(record, ['title', 'label', 'name', 'sourceName', 'source_name', 'publisher']) ??
    readString(record, ['sourceUrl', 'source_url', 'url']) ??
    'Source'
  return {
    id,
    label,
    href: safeHref(readString(record, ['sourceUrl', 'source_url', 'url', 'href', 'link'])),
    publisher: readString(record, ['publisher', 'sourceName', 'source_name']),
    publishedAt: readString(record, ['publishedAt', 'published_at']),
    collectedAt: readString(record, ['collectedAt', 'collected_at', 'retrievedAt', 'retrieved_at']),
    verification: readString(record, ['verificationStatus', 'verification_status', 'epistemicClass', 'epistemic_class']),
    sourceClass: readString(record, ['sourceClass', 'source_class']),
    excerpt: boundedExcerpt(readString(record, ['text', 'excerpt', 'snippet', 'content'])),
  }
}

/**
 * Evidence is preferred over the flat source list because it carries the
 * extracted text. The two are merged so a claim referencing either resolves,
 * and duplicate ids keep the richer first entry.
 */
export function evidenceIndex(report: HostedReport): EvidenceIndex {
  const byId = new Map<string, EvidenceView>()
  const ordered: EvidenceView[] = []
  const raw: HostedReportValue[] = report.evidence.length > 0 ? report.evidence : report.sources
  raw.forEach((item) => {
    const record = asRecord(item)
    if (!record) return
    const view = evidenceFromRecord(record)
    if (!view) return
    const existing = byId.get(view.id)
    if (!existing) {
      byId.set(view.id, view)
      ordered.push(view)
      return
    }
    // Merge missing display fields from a later duplicate (e.g. the flat
    // source list has a publisher while the evidence row does not).
    existing.publisher ??= view.publisher
    existing.publishedAt ??= view.publishedAt
    existing.collectedAt ??= view.collectedAt
    existing.verification ??= view.verification
    existing.sourceClass ??= view.sourceClass
    existing.excerpt ??= view.excerpt
    existing.href ??= view.href
  })
  return { list: ordered, byId }
}

function claimFromValue(value: HostedReportValue, sectionId: string, index: number): ClaimView | null {
  if (typeof value === 'string') {
    const text = value.trim()
    if (!text) return null
    return {
      id: `${sectionId}-claim-${index}`,
      sectionId,
      text,
      epistemicClass: null,
      confidence: null,
      caveat: null,
      indicatorId: null,
      evidenceIds: [],
      isPlaceholder: isPlaceholderText(text),
    }
  }
  const record = asRecord(value)
  if (!record) return null
  const text = readString(record, ['text', 'claim', 'summary', 'label', 'title'])
  if (!text) return null
  return {
    id: readString(record, ['id', 'claimId', 'claim_id']) ?? `${sectionId}-claim-${index}`,
    sectionId,
    text,
    epistemicClass: readString(record, ['epistemicClass', 'epistemic_class']),
    confidence: readNumber(record, ['confidence']),
    caveat: readString(record, ['caveat', 'limitation']),
    indicatorId: readString(record, ['indicatorId', 'indicator_id']),
    evidenceIds: readStringArray(record, ['evidenceIds', 'evidence_ids']),
    isPlaceholder: isPlaceholderText(text),
  }
}

export function claimViews(section: HostedReportSection): ClaimView[] {
  const raw = section.claims
  if (!Array.isArray(raw)) return []
  return raw
    .map((item, index) => claimFromValue(item, section.id, index))
    .filter((item): item is ClaimView => item !== null)
}

function sectionTitle(section: HostedReportSection): string {
  return (
    readString(section, ['title', 'heading', 'name']) ??
    SECTION_TITLES[section.id] ??
    prettify(section.id)
  )
}

function sectionSummary(section: HostedReportSection): string | null {
  return readString(section, ['summary', 'overview', 'body', 'text', 'description'])
}

export function sectionViews(report: HostedReport): SectionView[] {
  const sections = report.industrySections ?? report.legacySections ?? []
  const rank = (id: string) => {
    const index = SECTION_ORDER.indexOf(id)
    return index === -1 ? SECTION_ORDER.length : index
  }
  return [...sections]
    .sort((a, b) => rank(a.id) - rank(b.id))
    .map((section) => {
      const claims = claimViews(section)
      const substantiveClaims = claims.filter((claim) => !claim.isPlaceholder)
      return {
        id: section.id,
        title: sectionTitle(section),
        summary: sectionSummary(section),
        claims,
        substantiveClaims,
        placeholderCount: claims.length - substantiveClaims.length,
        hasSubstance: substantiveClaims.length > 0,
      }
    })
}

function pointsFromRecord(record: ValueRecord): IndicatorPoint[] {
  const raw = record.series
  if (!Array.isArray(raw)) return []
  const points: IndicatorPoint[] = []
  for (const item of raw) {
    const point = asRecord(item)
    if (!point) continue
    const label = readString(point, ['period', 'label', 'name'])
    const value = readNumber(point, ['value'])
    if (!label || value === null) continue
    points.push({ label, value })
  }
  return points.slice(-12)
}

export function indicatorSeries(report: HostedReport, evidence: EvidenceIndex): IndicatorSeries[] {
  const out: IndicatorSeries[] = []
  report.indicators.forEach((raw, index) => {
    const record = asRecord(raw)
    if (!record) return
    const sourceIds = readStringArray(record, ['sourceIds', 'source_ids'])
    const sourceLabels = sourceIds.map((id) => evidence.byId.get(id)?.label ?? id)
    out.push({
      id: readString(record, ['id', 'metric']) ?? `indicator-${index}`,
      label: (readString(record, ['title', 'label', 'name', 'metric']) ?? `Indicator ${index + 1}`).replaceAll('_', ' '),
      unit: readString(record, ['unit']),
      period: readString(record, ['latestPeriod', 'latest_period', 'period']),
      latestValue: readNumber(record, ['latestValue', 'latest_value', 'value']),
      deltaPercent: readNumber(record, ['deltaPercent', 'delta_percent']),
      cagrPercent: readNumber(record, ['cagrPercent', 'cagr_percent']),
      points: pointsFromRecord(record),
      sourceIds,
      sourceLabels,
    })
  })
  return out
}

/** A chart is only offered when at least two real, labelled values exist. */
export function chartSeries(series: IndicatorSeries[]): IndicatorSeries[] {
  return series.filter((item) => item.points.length >= 2)
}

export function resolveClaim(claim: ClaimView, evidence: EvidenceIndex): ResolvedClaim {
  const resolved: EvidenceView[] = []
  const missingEvidenceIds: string[] = []
  for (const id of claim.evidenceIds) {
    const found = evidence.byId.get(id)
    if (found) resolved.push(found)
    else missingEvidenceIds.push(id)
  }
  return { claim, evidence: resolved, missingEvidenceIds }
}

export function competitorViews(report: HostedReport, evidence: EvidenceIndex): ResolvedClaim[] {
  const section = sectionViews(report).find((item) => item.id === 'competitive_landscape')
  if (!section) return []
  return section.substantiveClaims.map((claim) => resolveClaim(claim, evidence))
}

function isRecommendation(claim: ClaimView): boolean {
  if (claim.epistemicClass === 'derived_observation') return true
  if (claim.epistemicClass === 'interpretation') return true
  if (claim.caveat && /interpretation|inference|hypothesis/i.test(claim.caveat)) return true
  return false
}

export function recommendationViews(report: HostedReport, evidence: EvidenceIndex): RecommendationView[] {
  const section = sectionViews(report).find((item) => item.id === 'strategic_recommendations')
  if (!section) return []
  return section.substantiveClaims
    .filter(isRecommendation)
    .map((claim, index) => ({ ...resolveClaim(claim, evidence), index: index + 1 }))
}

function parseDate(value: string | null): number | null {
  if (!value) return null
  const parsed = Date.parse(value)
  return Number.isFinite(parsed) ? parsed : null
}

export function freshnessSummary(report: HostedReport, evidence: EvidenceIndex): FreshnessSummary {
  const reference = parseDate(report.generatedAt) ?? Date.now()
  let dated = 0
  let undated = 0
  let stale = 0
  let oldest: number | null = null
  let newest: number | null = null
  for (const item of evidence.list) {
    const published = parseDate(item.publishedAt)
    if (published === null) {
      undated += 1
      continue
    }
    dated += 1
    if (published < reference - STALE_SOURCE_AGE_MS) stale += 1
    oldest = oldest === null ? published : Math.min(oldest, published)
    newest = newest === null ? published : Math.max(newest, published)
  }
  return {
    total: evidence.list.length,
    dated,
    undated,
    stale,
    oldest: oldest === null ? null : new Date(oldest).toISOString(),
    newest: newest === null ? null : new Date(newest).toISOString(),
  }
}

export function evidenceHref(id: string): string {
  return `#hosted-evidence-${id}`
}
