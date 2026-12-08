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
    if (typeof value === 'string' && value.trim().length > 0) return value.trim()
  }
  return null
}

function numberField(record: ValueRecord, keys: string[]): number | null {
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

const numberFormat = new Intl.NumberFormat('en', { maximumFractionDigits: 2 })

function formatNumber(value: number): string {
  return numberFormat.format(value)
}

function formatSigned(value: number): string {
  const rounded = Math.round(value * 10) / 10
  return `${rounded > 0 ? '+' : ''}${rounded}`
}

function safeHref(value: HostedReportValue | undefined): string | null {
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  return /^https?:\/\//i.test(trimmed) ? trimmed : null
}

function sourceLabel(source: ValueRecord): string {
  return (
    stringField(source, ['label', 'title', 'name', 'publisher', 'sourceName']) ??
    stringField(source, ['sourceUrl', 'url', 'href', 'link']) ??
    'Source'
  )
}

type TrendPoint = { label: string; value: number | null }

type Stat = {
  key: string
  label: string
  value: number | null
  unit: string | null
  period: string | null
  change: string | null
  direction: 'up' | 'down' | 'flat' | 'unknown'
  trend: TrendPoint[]
}

function trendFrom(record: ValueRecord): TrendPoint[] {
  const raw = record.series
  if (!Array.isArray(raw)) return []
  return raw
    .filter(isRecord)
    .map((point) => ({
      label: stringField(point, ['period', 'label', 'name']) ?? '',
      value: numberField(point, ['value']),
    }))
    .filter((point) => point.label.length > 0)
    .slice(-12)
}

/** One indicator = one headline number. Charts only appear when a series exists. */
function statFromIndicator(record: ValueRecord, index: number): Stat {
  const label =
    stringField(record, ['title', 'label', 'name', 'metric']) ?? `Indicator ${index + 1}`
  const value = numberField(record, ['latestValue', 'value'])
  const unit = stringField(record, ['unit'])
  const period = stringField(record, ['latestPeriod', 'period'])

  const cagr = numberField(record, ['cagrPercent'])
  const delta = numberField(record, ['deltaPercent'])
  let change: string | null = null
  let direction: Stat['direction'] = 'unknown'
  if (cagr !== null) {
    change = `${formatSigned(cagr)}% CAGR`
    direction = cagr > 0 ? 'up' : cagr < 0 ? 'down' : 'flat'
  } else if (delta !== null) {
    change = `${formatSigned(delta)}% vs prior`
    direction = delta > 0 ? 'up' : delta < 0 ? 'down' : 'flat'
  } else if (value !== null) {
    direction = 'flat'
  }

  return {
    key: stringField(record, ['id', 'metric']) ?? `indicator-${index}`,
    label: label.replaceAll('_', ' '),
    value,
    unit,
    period,
    change,
    direction,
    trend: trendFrom(record),
  }
}

function indicatorStats(report: HostedReport): Stat[] {
  const stats: Stat[] = []
  for (const raw of report.indicators) {
    if (!isRecord(raw)) continue
    const stat = statFromIndicator(raw, stats.length)
    if (stat.value === null && stat.trend.length === 0) continue
    stats.push(stat)
  }
  return stats
}

function directionTone(direction: Stat['direction']): string {
  if (direction === 'up') return 'text-verdant'
  if (direction === 'down') return 'text-amber'
  return 'text-bone-faint'
}

function StatCard({ stat }: { stat: Stat }) {
  return (
    <div className="rounded-2xl border border-ink-line bg-ink/30 p-4">
      <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-bone-faint">{stat.label}</p>
      <p className="mt-2 font-display text-[30px] leading-none text-bone">
        {stat.value === null ? 'unknown' : formatNumber(stat.value)}
        {stat.value !== null && stat.unit ? (
          <span className="ml-1 align-baseline font-mono text-[12px] text-bone-faint">{stat.unit}</span>
        ) : null}
      </p>
      <div className="mt-2 flex items-center gap-2 font-mono text-[10.5px]">
        {stat.change ? <span className={directionTone(stat.direction)}>{stat.change}</span> : null}
        {stat.period ? <span className="text-bone-faint">{stat.period}</span> : null}
        {!stat.change && !stat.period ? <span className="text-bone-faint">no comparison reported</span> : null}
      </div>
    </div>
  )
}

function TrendBars({ stat }: { stat: Stat }) {
  const known = stat.trend.flatMap((point) => (point.value === null ? [] : [point.value]))
  if (known.length < 2) return null
  const max = Math.max(...known, 0) || 1
  const min = Math.min(...known, 0)
  const span = max - min || 1

  return (
    <div className="rounded-2xl border border-ink-line bg-ink/30 p-4">
      <div className="flex items-baseline justify-between gap-3">
        <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-bone-faint">{stat.label}</p>
        <p className="font-mono text-[10.5px] text-bone">
          {stat.value === null ? 'unknown' : formatNumber(stat.value)}
          {stat.unit ? ` ${stat.unit}` : ''}
        </p>
      </div>
      <div className="mt-3 flex h-24 items-end gap-1.5" role="img" aria-label={`${stat.label} trend`}>
        {stat.trend.map((point, index) => {
          const height = point.value === null ? 6 : Math.max(6, ((point.value - min) / span) * 100)
          return (
            <div key={`${point.label}-${index}`} className="flex min-w-0 flex-1 flex-col items-center justify-end gap-1">
              <span
                className={`w-full rounded-t ${
                  point.value === null ? 'border border-dashed border-ink-line bg-transparent' : 'bg-verdant/80'
                }`}
                style={{ height: `${height}%` }}
              />
              <span className="truncate font-mono text-[9px] text-bone-faint">{point.label}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function claimsOf(section: HostedReportSection): string[] {
  const raw = section.claims
  if (!Array.isArray(raw)) return []
  const out: string[] = []
  for (const item of raw) {
    if (isRecord(item)) {
      const text = stringField(item, ['text', 'claim', 'summary', 'label', 'title'])
      if (text) out.push(text)
    } else if (typeof item === 'string' && item.trim().length > 0) {
      out.push(item.trim())
    }
    if (out.length >= 3) break
  }
  return out
}

function SectionCard({ section }: { section: HostedReportSection }) {
  const title = stringField(section, ['title', 'heading', 'name']) ?? SECTION_TITLES[section.id] ?? scopeLabel(section.id) ?? section.id
  const summary = stringField(section, ['summary', 'overview', 'body', 'text', 'description'])
  const claims = claimsOf(section)
  const body = summary ?? claims[0] ?? null
  const extras = claims.slice(summary ? 0 : 1, 3)

  return (
    <section id={`hosted-section-${section.id}`} className="rounded-2xl border border-ink-line bg-ink/20 p-5">
      <h2 className="font-display text-[18px] leading-tight text-bone">{given(title)}</h2>
      {body ? <p className="mt-2 max-w-[70ch] text-[13px] leading-relaxed text-bone-dim">{body}</p> : null}
      {extras.length > 0 ? (
        <ul className="mt-3 space-y-2 border-t border-ink-line pt-3">
          {extras.map((claim, index) => (
            <li key={`${section.id}-claim-${index}`} className="text-[12.5px] leading-relaxed text-bone-dim">
              {claim}
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  )
}

function SourcesDisclosure({ report }: { report: HostedReport }) {
  const raw = report.sources.length > 0 ? report.sources : report.sourceInventory
  const sources = raw.filter(isRecord)
  if (sources.length === 0) return null

  return (
    <details className="rounded-2xl border border-ink-line bg-ink/20">
      <summary className="cursor-pointer list-none px-4 py-3 font-mono text-[10.5px] uppercase tracking-[0.1em] text-bone-faint">
        {sources.length} source{sources.length === 1 ? '' : 's'} · show details
      </summary>
      <ul className="grid gap-1.5 border-t border-ink-line px-4 py-3 sm:grid-cols-2">
        {sources.slice(0, 24).map((source, index) => {
          const label = sourceLabel(source)
          const href = safeHref(source.sourceUrl ?? source.url ?? source.href ?? source.link)
          return (
            <li key={stringField(source, ['id', 'sourceId']) ?? `source-${index}`} className="truncate text-[11px] text-bone-dim">
              {href ? (
                <a href={href} className="link" target="_blank" rel="noreferrer">
                  {label}
                </a>
              ) : (
                label
              )}
            </li>
          )
        })}
      </ul>
    </details>
  )
}

function QualityBadge({ report }: { report: HostedReport }) {
  const quality = report.quality
  const passed = isRecord(quality) ? quality.passed : null
  const mode = report.interpretationMode ?? null
  return (
    <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.1em]">
      <span
        className={`rounded-full border px-2.5 py-1 ${
          passed === true
            ? 'border-verdant/40 text-verdant'
            : passed === false
              ? 'border-amber/40 text-amber'
              : 'border-ink-line text-bone-faint'
        }`}
      >
        Quality {passed === true ? 'passed' : passed === false ? 'failed' : 'unknown'}
      </span>
      {mode ? <span className="rounded-full border border-ink-line px-2.5 py-1 text-bone-faint">{mode}</span> : null}
    </div>
  )
}

export function HostedReportView({ report }: { report: HostedReport }) {
  const sections = report.industrySections ?? report.legacySections ?? []
  const stats = indicatorStats(report)
  const trendStats = stats.filter((stat) => stat.trend.filter((point) => point.value !== null).length >= 2).slice(0, 4)
  const headline = stats.slice(0, 6)
  const generatedAt = report.generatedAt ? given(report.generatedAt) : 'unknown'

  return (
    <div className="space-y-8">
      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className="h-px w-8 bg-amber/70" aria-hidden="true" />
          <p className="label">Hosted industry research</p>
        </div>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-[clamp(2rem,4vw,3rem)] leading-[1.05] tracking-[-0.02em] text-bone">
              {given(scopeLabel(report.industry ?? report.profileLabel))}
            </h1>
            <p className="mt-2 text-[13px] leading-relaxed text-bone-dim">
              {given(scopeLabel(report.geography))} · generated {generatedAt}
            </p>
          </div>
          <QualityBadge report={report} />
        </div>
      </header>

      {headline.length > 0 ? (
        <section aria-labelledby="at-a-glance" className="space-y-3">
          <h2 id="at-a-glance" className="font-display text-[20px] leading-tight text-bone">
            At a glance
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {headline.map((stat) => (
              <StatCard key={stat.key} stat={stat} />
            ))}
          </div>
          {trendStats.length > 0 ? (
            <div className="grid gap-3 lg:grid-cols-2">
              {trendStats.map((stat) => (
                <TrendBars key={`trend-${stat.key}`} stat={stat} />
              ))}
            </div>
          ) : null}
        </section>
      ) : (
        <section className="rounded-2xl border border-ink-line bg-ink/20 p-5">
          <p className="text-[13px] leading-relaxed text-bone-dim">
            No grounded public numbers were returned for this scope. The brief below states what is known without
            inventing a figure.
          </p>
        </section>
      )}

      {sections.length > 0 ? (
        <section aria-labelledby="brief-heading" className="space-y-3">
          <h2 id="brief-heading" className="font-display text-[20px] leading-tight text-bone">
            The brief
          </h2>
          <div className="grid gap-3 lg:grid-cols-2">
            {sections.map((section) => (
              <SectionCard key={section.id} section={section} />
            ))}
          </div>
        </section>
      ) : null}

      <SourcesDisclosure report={report} />

      <p className="max-w-[80ch] font-mono text-[10.5px] leading-relaxed text-bone-faint">
        Research only. This brief does not enable, approve, publish or execute a capability. Numbers are calculated
        from allowlisted public sources; a missing signal stays unknown rather than estimated.
      </p>
    </div>
  )
}
