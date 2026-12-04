'use client'

import type { HostedReport, HostedReportSection, HostedReportValue } from '@/lib/intelligence/types'

type ValueRecord = Record<string, HostedReportValue>

const SECTION_TITLES: Record<string, string> = {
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

function isRecord(value: unknown): value is ValueRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function given(value: string | null | undefined): string {
  return value && value.trim().length > 0 ? value : 'Not provided'
}

/** Prettify opaque scope ids; labels with spaces are left verbatim. */
function scopeLabel(value: string | null | undefined): string | null {
  if (!value) return null
  const trimmed = value.trim()
  if (!/^[a-z0-9][a-z0-9_-]*$/i.test(trimmed)) return trimmed
  return trimmed
    .replace(/[_-]+/g, ' ')
    .split(' ')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

function stringField(record: ValueRecord, keys: string[]): string | null {
  for (const key of keys) {
    const value = record[key]
    if (typeof value === 'string' && value.trim().length > 0) return value
  }
  return null
}

function safeHref(value: HostedReportValue | undefined): string | null {
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  return /^https?:\/\//i.test(trimmed) ? trimmed : null
}

function sourceLabel(source: ValueRecord): string {
  return given(
    stringField(source, ['label', 'title', 'name', 'publisher', 'sourceName']) ??
      stringField(source, ['sourceUrl', 'url', 'href', 'link']),
  )
}

function sourceProvenance(source: ValueRecord): string {
  return given(
    stringField(source, ['provenance', 'verificationStatus', 'epistemicClass', 'sourceClass']),
  )
}

function scalarText(value: HostedReportValue): string {
  if (value === null) return 'unknown'
  if (typeof value === 'string') return value.trim().length > 0 ? value : 'unknown'
  if (typeof value === 'number') return Number.isFinite(value) ? String(value) : 'unknown'
  if (typeof value === 'boolean') return value ? 'yes' : 'no'
  if (Array.isArray(value)) return value.length === 0 ? 'none' : `${value.length} item${value.length === 1 ? '' : 's'}`
  const entries = Object.entries(value)
  if (entries.length === 0) return 'unknown'
  return entries
    .map(([key, child]) => `${key}: ${scalarText(child)}`)
    .join(' · ')
}

const SECTION_CLAIM_KEYS = ['recommendations', 'implications', 'signals', 'notes', 'bullets', 'items'] as const

function MetricTable({ value }: { value: HostedReportValue }) {
  if (!Array.isArray(value) || value.length === 0) return null
  const metrics = value.filter(isRecord)
  if (metrics.length === 0) return null
  return (
    <div className="overflow-x-auto rounded-xl border border-ink-line">
      <table className="w-full min-w-[520px] border-collapse text-left text-[12px]">
        <thead>
          <tr className="font-mono text-[10px] uppercase tracking-[0.1em] text-bone-faint">
            <th className="px-3 py-2">Metric</th>
            <th className="px-3 py-2">Value</th>
            <th className="px-3 py-2">Unit</th>
            <th className="px-3 py-2">Provenance</th>
            <th className="px-3 py-2">Source</th>
          </tr>
        </thead>
        <tbody>
          {metrics.map((metric, index) => {
            const sourceIds = metric.sourceIds ?? metric.source_ids ?? metric.sourceId ?? metric.source_id ?? metric.source
            const sourceText = Array.isArray(sourceIds)
              ? sourceIds.map(scalarText).join(', ')
              : typeof sourceIds === 'string'
                ? sourceIds
                : given(stringField(metric, ['sourceId', 'source_id', 'source']))
            return (
            <tr key={stringField(metric, ['id', 'key']) ?? `metric-${index}`} className="border-t border-ink-line">
              <td className="px-3 py-2 text-bone">{given(stringField(metric, ['label', 'name', 'title', 'metric']))}</td>
              <td className="px-3 py-2 font-mono text-bone">
                {metric.latestValue !== undefined ? scalarText(metric.latestValue) : metric.value === null || metric.value === undefined ? 'unknown' : scalarText(metric.value)}
              </td>
              <td className="px-3 py-2 text-bone-dim">{given(stringField(metric, ['unit', 'units']))}</td>
              <td className="px-3 py-2 text-bone-dim">{given(stringField(metric, ['provenance', 'epistemicClass', 'verificationStatus']))}</td>
              <td className="px-3 py-2 text-bone-dim">{sourceText}</td>
            </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

function ReportTableView({ value }: { value: HostedReportValue }) {
  if (!isRecord(value)) return null
  const columns = Array.isArray(value.columns) ? value.columns.filter((c): c is string => typeof c === 'string') : []
  const rows = Array.isArray(value.rows) ? value.rows.filter(Array.isArray) : []
  if (columns.length === 0 || rows.length === 0) return null
  return (
    <div className="overflow-x-auto rounded-xl border border-ink-line">
      <p className="px-3 pt-3 font-mono text-[10px] uppercase tracking-[0.1em] text-bone-faint">{given(stringField(value, ['title']))}</p>
      <table className="w-full min-w-[520px] border-collapse text-left text-[12px]">
        <thead>
          <tr className="font-mono text-[10px] uppercase tracking-[0.1em] text-bone-faint">
            {columns.map((col, i) => <th key={i} className="px-3 py-2">{col}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-t border-ink-line">
              {columns.map((_, j) => <td key={j} className="px-3 py-2 text-bone-dim">{scalarText((row as HostedReportValue[])[j] ?? null)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function SourceRows({ value }: { value: HostedReportValue }) {
  if (!Array.isArray(value) || value.length === 0) return null
  const sources = value.map((item) => (isRecord(item) ? item : { label: scalarText(item) }))
  return (
    <ul className="space-y-2">
      {sources.map((source, index) => {
        const label = sourceLabel(source)
        const href = safeHref(source.url ?? source.href ?? source.link ?? source.sourceUrl)
        const publishedAt = given(stringField(source, ['publishedAt', 'published_at', 'dataPeriod', 'data_period', 'collectedAt', 'collected_at']))
        return (
          <li key={stringField(source, ['id', 'sourceId']) ?? `source-${index}`} className="rounded-xl border border-ink-line bg-ink/30 p-3">
            <p className="text-[12px] text-bone">{href ? <a href={href} className="link" target="_blank" rel="noreferrer">{label}</a> : label}</p>
            <p className="mt-1 font-mono text-[10px] text-bone-faint">
              {publishedAt} · provenance {sourceProvenance(source)}
            </p>
          </li>
        )
      })}
    </ul>
  )
}

function ClaimList({ value, heading }: { value: HostedReportValue; heading: string }) {
  if (!Array.isArray(value) || value.length === 0) return null
  return (
    <div className="space-y-2">
      <p className="label">{heading}</p>
      <ul className="space-y-2">
        {value.slice(0, 100).map((item, index) => {
          if (isRecord(item)) {
            const claim = given(stringField(item, ['claim', 'text', 'summary', 'label', 'title', 'detail', 'rationale']))
            const provenance = stringField(item, ['provenance', 'epistemicClass', 'verificationStatus']) ?? 'unknown'
            const sourceIds = item.sourceIds ?? item.source_ids ?? item.evidenceIds ?? item.evidence_ids
            const ids = Array.isArray(sourceIds)
              ? sourceIds.map(scalarText).join(', ')
              : typeof sourceIds === 'string'
                ? sourceIds
                : 'not provided'
            const caveat = stringField(item, ['caveat', 'note', 'limitation'])
            return (
              <li key={stringField(item, ['id']) ?? `${heading}-${index}`} className="border-t border-ink-line pt-2 text-[12px] leading-relaxed text-bone-dim">
                {claim}
                {caveat ? <span className="mt-1 block text-[11px] text-bone-faint">{caveat}</span> : null}
                <span className="mt-1 block font-mono text-[10px] text-bone-faint">
                  provenance {provenance} · sources {ids}
                </span>
              </li>
            )
          }
          return (
            <li key={`${heading}-${index}`} className="border-t border-ink-line pt-2 text-[12px] leading-relaxed text-bone-dim">
              {scalarText(item)}
              <span className="mt-1 block font-mono text-[10px] text-bone-faint">
                provenance unknown · sources not provided
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function SectionView({ section }: { section: HostedReportSection }) {
  const title = given(stringField(section, ['title', 'heading', 'name']) ?? SECTION_TITLES[section.id] ?? null)
  const summary = stringField(section, ['summary', 'overview', 'body', 'text', 'description'])
  const claims = Array.isArray(section.claims) ? section.claims : []
  const tables = Array.isArray(section.tables) ? section.tables : []

  return (
    <section id={`hosted-section-${section.id}`} className="space-y-4 border-t border-ink-line pt-8">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-display text-[22px] leading-tight text-bone">{title}</h2>
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-bone-faint">{section.id}</span>
      </div>
      {summary ? <p className="prose-bone max-w-[80ch]">{summary}</p> : null}
      <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-bone-faint">
        provenance {stringField(section, ['provenance', 'epistemicClass', 'verificationStatus']) ?? 'unknown'}
      </p>
      {tables.map((table, i) => <ReportTableView key={i} value={table} />)}
      <ClaimList value={claims.length > 0 ? claims : (section.findings ?? [])} heading={claims.length > 0 ? 'Claims' : 'Findings'} />
      <MetricTable value={section.metrics ?? []} />
      <ClaimList value={section.evidence ?? []} heading="Evidence" />
      <ClaimList value={section.observations ?? []} heading="Observations" />
      <ClaimList value={section.indicators ?? []} heading="Indicators" />
      <ClaimList value={section.interpretations ?? []} heading="Interpretations" />
      <ClaimList value={section.limitations ?? []} heading="Limitations" />
      {SECTION_CLAIM_KEYS.map((key) => (
        <ClaimList key={key} value={section[key] ?? []} heading={key.replaceAll('_', ' ')} />
      ))}
      <SourceRows value={section.sources ?? []} />
    </section>
  )
}

function QualityView({ quality, interpretationMode }: { quality: HostedReportValue | null; interpretationMode?: string | null }) {
  if (!quality || !isRecord(quality)) return null
  const passed = quality.passed
  const checks = Array.isArray(quality.checks) ? quality.checks.filter(isRecord) : []
  return (
    <section className="space-y-3 rounded-xl border border-ink-line bg-ink/30 p-4">
      <p className="label">Quality and provenance</p>
      <p className="text-[12px] text-bone-dim">
        Quality gate: <span className="font-mono text-bone">{passed === true ? 'passed' : passed === false ? 'failed' : 'unknown'}</span>
        {interpretationMode ? <> · Interpretation: <span className="font-mono text-bone">{interpretationMode}</span></> : null}
      </p>
      {checks.length > 0 ? (
        <ul className="space-y-1">
          {checks.map((check, i) => (
            <li key={String(check.id ?? i)} className="font-mono text-[10px] text-bone-faint">
              {check.passed === true ? 'PASS' : check.passed === false ? 'FAIL' : 'UNKNOWN'} · {given(stringField(check, ['id', 'detail']))}
              {stringField(check, ['detail']) && stringField(check, ['id']) ? ` — ${stringField(check, ['detail'])}` : ''}
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  )
}

export function HostedReportView({ report }: { report: HostedReport }) {
  const sections = report.industrySections ?? report.legacySections ?? []
  const generatedAt = report.generatedAt ? given(report.generatedAt) : 'unknown'
  const interpretationMode = report.interpretationMode ?? (Array.isArray(report.interpretations) && isRecord(report.interpretations[0]) ? stringField(report.interpretations[0] as ValueRecord, ['mode']) : null)

  return (
    <div className="space-y-10">
      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className="h-px w-8 bg-amber/70" aria-hidden="true" />
          <p className="label">Hosted industry research</p>
        </div>
        <h1 className="font-display text-[clamp(2rem,4vw,3rem)] leading-[1.05] tracking-[-0.02em] text-bone">
          {given(scopeLabel(report.industry ?? report.profileLabel))}
        </h1>
        <p className="max-w-[80ch] text-[13px] leading-relaxed text-bone-dim">
          {report.sources.length === 0
            ? 'The hosted worker returned no sources. Claims below stay unverified; nothing is filled in with a plausible number.'
            : 'Research assembled by the hosted AgentPort worker. Claims keep the provenance returned by that worker; a missing signal stays unknown.'}
        </p>
        <p className="max-w-[80ch] text-[13px] leading-relaxed text-bone-dim">
          This is research only. It does not enable, publish, approve, or execute a capability. The hosted brief is
          scoped by the selected taxonomy category and geography; other form wording stays request context, not
          evidence. Installation is a separate decision.
        </p>
        <p className="max-w-[80ch] font-mono text-[10.5px] leading-relaxed text-bone-faint">
          Provenance labels are supplied by the hosted research worker, not by governor ledger proof. A hosted label
          never promotes a claim to verified here; missing provenance renders as unknown.
        </p>
        <dl className="grid gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-ink-line bg-ink/30 p-3">
            <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-bone-faint">Geography</dt>
            <dd className="mt-1 text-[12px] text-bone">{given(scopeLabel(report.geography))}</dd>
          </div>
          <div className="rounded-xl border border-ink-line bg-ink/30 p-3">
            <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-bone-faint">Generated</dt>
            <dd className="mt-1 font-mono text-[12px] text-bone">{generatedAt}</dd>
          </div>
          <div className="rounded-xl border border-ink-line bg-ink/30 p-3">
            <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-bone-faint">Taxonomy</dt>
            <dd className="mt-1 font-mono text-[12px] text-bone">{given(report.taxonomyVersion)}</dd>
          </div>
          <div className="rounded-xl border border-ink-line bg-ink/30 p-3">
            <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-bone-faint">Interpretation</dt>
            <dd className="mt-1 font-mono text-[12px] text-bone">{given(interpretationMode)}</dd>
          </div>
        </dl>
      </header>

      <QualityView quality={report.quality} interpretationMode={interpretationMode} />

      <div className="space-y-4">
        <SourceRows value={report.sources} />
        <ClaimList value={report.evidence} heading="Evidence" />
        <ClaimList value={report.observations} heading="Observations" />
        <ClaimList value={report.indicators} heading="Indicators" />
        <ClaimList value={report.interpretations} heading="Interpretations" />
        <ClaimList value={report.limitations} heading="Limitations" />
        <SourceRows value={report.sourceInventory} />
      </div>

      {sections.length > 0 ? (
        <div className="space-y-4">
          {sections.map((section) => (
            <SectionView key={section.id} section={section} />
          ))}
        </div>
      ) : (
        <div className="panel p-8 text-center">
          <p className="text-bone-dim">The hosted report returned no sections.</p>
        </div>
      )}
    </div>
  )
}
