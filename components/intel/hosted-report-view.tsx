'use client'

import type { HostedReport } from '@/lib/intelligence/types'
import {
  aiInterpretationState,
  publicationStatus,
  qualityChecks,
  PUBLICATION_STATUS_LABELS,
  type PublicationStatus,
} from '@/lib/intelligence/publication'
import {
  chartSeries,
  competitorViews,
  evidenceHref,
  evidenceIndex,
  freshnessSummary,
  indicatorSeries,
  recommendationViews,
  resolveClaim,
  sectionViews,
  type ClaimView,
  type EvidenceIndex,
  type EvidenceView,
  type FreshnessSummary,
  type IndicatorSeries,
  type ResolvedClaim,
  type SectionView,
} from '@/lib/intelligence/report-presentation'

const numberFormat = new Intl.NumberFormat('en', { maximumFractionDigits: 2 })

function formatNumber(value: number): string {
  return numberFormat.format(value)
}

function formatSigned(value: number): string {
  const rounded = Math.round(value * 10) / 10
  return `${rounded > 0 ? '+' : ''}${rounded}`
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

function shortDate(value: string | null): string | null {
  if (!value) return null
  const parsed = Date.parse(value)
  if (!Number.isFinite(parsed)) return null
  return new Date(parsed).toISOString().slice(0, 10)
}

const EPISTEMIC_LABELS: Record<string, string> = {
  calculated_finding: 'Calculated from public data',
  source_reported_claim: 'Source-reported',
  officially_documented: 'Official source',
  interpretation: 'AI interpretation',
  derived_observation: 'Strategic inference',
  unknown: 'Unknown',
}

function epistemicLabel(value: string | null): string | null {
  if (!value) return null
  return EPISTEMIC_LABELS[value] ?? value.replaceAll('_', ' ')
}

function claimTone(claim: ClaimView): string {
  if (claim.epistemicClass === 'calculated_finding') return 'border-verdant/30 text-verdant'
  if (claim.epistemicClass === 'derived_observation' || claim.epistemicClass === 'interpretation') {
    return 'border-amber/30 text-amber'
  }
  return 'border-ink-line text-bone-faint'
}

function EvidenceRefs({ claim, evidence }: { claim: ClaimView; evidence: EvidenceIndex }) {
  const resolved = resolveClaim(claim, evidence)
  if (claim.evidenceIds.length === 0) {
    return <p className="mt-2 font-mono text-[9.5px] uppercase tracking-[0.08em] text-bone-faint">No evidence reference attached</p>
  }
  return (
    <div className="mt-2 flex flex-wrap items-center gap-1.5">
      {resolved.evidence.map((item) => (
        <a
          key={item.id}
          href={evidenceHref(item.id)}
          className="rounded-full border border-ink-line px-2 py-0.5 font-mono text-[9.5px] text-bone-dim hover:border-bone-faint hover:text-bone"
        >
          {item.label.length > 44 ? `${item.label.slice(0, 44)}…` : item.label}
        </a>
      ))}
      {resolved.missingEvidenceIds.map((id) => (
        <span
          key={id}
          className="rounded-full border border-dashed border-amber/40 px-2 py-0.5 font-mono text-[9.5px] text-amber"
          title={id}
        >
          evidence unavailable
        </span>
      ))}
    </div>
  )
}

function ClaimBlock({ claim, evidence, tone = 'default' }: { claim: ClaimView; evidence: EvidenceIndex; tone?: 'default' | 'lead' }) {
  const label = epistemicLabel(claim.epistemicClass)
  const confidence = claim.confidence !== null ? Math.round(claim.confidence * 100) : null
  return (
    <div className={tone === 'lead' ? 'space-y-2' : 'space-y-1.5'}>
      <p
        className={
          tone === 'lead'
            ? 'max-w-[74ch] text-[15px] leading-relaxed text-bone'
            : 'max-w-[76ch] text-[13px] leading-relaxed text-bone-dim'
        }
      >
        {claim.text}
      </p>
      <div className="flex flex-wrap items-center gap-2 font-mono text-[9.5px] uppercase tracking-[0.08em]">
        {label ? <span className={`rounded-full border px-2 py-0.5 ${claimTone(claim)}`}>{label}</span> : null}
        {confidence !== null ? <span className="text-bone-faint">confidence {confidence}%</span> : null}
        {claim.indicatorId ? <span className="text-bone-faint">indicator-linked</span> : null}
      </div>
      <EvidenceRefs claim={claim} evidence={evidence} />
      {claim.caveat ? <p className="max-w-[76ch] text-[11px] leading-relaxed text-bone-faint">{claim.caveat}</p> : null}
    </div>
  )
}

function PlaceholderNote({ count }: { count: number }) {
  if (count === 0) return null
  return (
    <p className="mt-3 font-mono text-[9.5px] uppercase tracking-[0.08em] text-bone-faint">
      {count} system placeholder{count === 1 ? '' : 's'} omitted — not presented as research
    </p>
  )
}

function SectionCard({ view, evidence }: { view: SectionView; evidence: EvidenceIndex }) {
  return (
    <section id={`hosted-section-${view.id}`} className="min-w-0 rounded-2xl border border-ink-line bg-ink/20 p-5">
      <h3 className="font-display text-[18px] leading-tight text-bone">{view.title}</h3>
      {view.summary ? <p className="mt-2 max-w-[76ch] text-[13px] leading-relaxed text-bone-dim">{view.summary}</p> : null}
      {view.substantiveClaims.length > 0 ? (
        <ul className="mt-3 space-y-4 border-t border-ink-line pt-3">
          {view.substantiveClaims.map((claim) => (
            <li key={claim.id}>
              <ClaimBlock claim={claim} evidence={evidence} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 border-t border-ink-line pt-3 text-[12.5px] leading-relaxed text-bone-faint">
          No source-backed analysis was produced for this section. The system did not fill the gap with an estimate.
        </p>
      )}
      <PlaceholderNote count={view.placeholderCount} />
    </section>
  )
}

function Metric({ label, value, tone = 'default' }: { label: string; value: string; tone?: 'default' | 'warn' }) {
  return (
    <div className="min-w-0 rounded-xl border border-ink-line bg-ink/20 px-3 py-2">
      <p className="font-mono text-[9px] uppercase tracking-[0.1em] text-bone-faint">{label}</p>
      <p className={`mt-0.5 font-display text-[18px] leading-none ${tone === 'warn' ? 'text-amber' : 'text-bone'}`}>{value}</p>
    </div>
  )
}

function StatCard({ series }: { series: IndicatorSeries }) {
  const change =
    series.cagrPercent !== null
      ? `${formatSigned(series.cagrPercent)}% CAGR`
      : series.deltaPercent !== null
        ? `${formatSigned(series.deltaPercent)}% vs prior`
        : null
  const sourceContext = series.sourceLabels.slice(0, 2).join(' · ')
  return (
    <div className="min-w-0 rounded-2xl border border-ink-line bg-ink/30 p-4">
      <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-bone-faint">{series.label}</p>
      <p className="mt-2 break-words font-display text-[30px] leading-none text-bone">
        {series.latestValue === null ? 'unknown' : formatNumber(series.latestValue)}
        {series.latestValue !== null && series.unit ? (
          <span className="ml-1 align-baseline font-mono text-[12px] text-bone-faint">{series.unit}</span>
        ) : null}
      </p>
      <div className="mt-2 flex flex-wrap items-center gap-2 font-mono text-[10.5px]">
        {change ? <span className="text-bone-dim">{change}</span> : null}
        {series.period ? <span className="text-bone-faint">{series.period}</span> : null}
        {!change && !series.period ? <span className="text-bone-faint">no comparison reported</span> : null}
      </div>
      {sourceContext ? <p className="mt-2 break-words font-mono text-[9px] uppercase tracking-[0.06em] text-bone-faint">Source: {sourceContext}</p> : null}
    </div>
  )
}

function ChartCard({ series }: { series: IndicatorSeries }) {
  const values = series.points.map((point) => point.value)
  if (values.length < 2) return null
  const max = Math.max(...values, 0) || 1
  const min = Math.min(...values, 0)
  const span = max - min || 1
  const label = `${series.label} trend${series.unit ? ` in ${series.unit}` : ''} across ${values.length} periods`
  return (
    <div className="min-w-0 rounded-2xl border border-ink-line bg-ink/30 p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-bone-faint">{series.label}</p>
        <p className="font-mono text-[10.5px] text-bone">
          {series.latestValue === null ? 'unknown' : formatNumber(series.latestValue)}
          {series.unit ? ` ${series.unit}` : ''}
        </p>
      </div>
      <div className="mt-3 flex h-24 items-end gap-1.5" role="img" aria-label={label}>
        {series.points.map((point, index) => {
          const height = Math.max(6, ((point.value - min) / span) * 100)
          return (
            <div key={`${point.label}-${index}`} className="flex min-w-0 flex-1 flex-col items-center justify-end gap-1">
              <span
                className="w-full rounded-t bg-verdant/80"
                style={{ height: `${height}%` }}
                title={`${point.label}: ${formatNumber(point.value)}${series.unit ? ` ${series.unit}` : ''}`}
              />
              <span className="truncate font-mono text-[9px] text-bone-faint">{point.label}</span>
            </div>
          )
        })}
      </div>
      <details className="mt-3 border-t border-ink-line pt-2">
        <summary className="cursor-pointer list-none font-mono text-[9.5px] uppercase tracking-[0.08em] text-bone-faint">
          View values · {series.points.length} periods
        </summary>
        <table className="mt-2 w-full text-left font-mono text-[10.5px] text-bone-dim">
          <caption className="sr-only">{series.label} values</caption>
          <thead>
            <tr className="text-bone-faint">
              <th scope="col" className="py-1 pr-3 font-normal">Period</th>
              <th scope="col" className="py-1 font-normal">Value{series.unit ? ` (${series.unit})` : ''}</th>
            </tr>
          </thead>
          <tbody>
            {series.points.map((point, index) => (
              <tr key={`${point.label}-row-${index}`} className="border-t border-ink-line/60">
                <td className="py-1 pr-3">{point.label}</td>
                <td className="py-1">{formatNumber(point.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
      {series.sourceLabels.length > 0 ? (
        <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.06em] text-bone-faint">
          Source: {series.sourceLabels.slice(0, 3).join(' · ')}
        </p>
      ) : null}
    </div>
  )
}

const STATUS_META: Record<PublicationStatus, { label: string; className: string }> = {
  complete: { label: PUBLICATION_STATUS_LABELS.complete, className: 'border-verdant/40 text-verdant' },
  partial: { label: PUBLICATION_STATUS_LABELS.partial, className: 'border-amber/40 text-amber' },
  insufficient_evidence: {
    label: PUBLICATION_STATUS_LABELS.insufficient_evidence,
    className: 'border-amber/40 text-amber',
  },
  unpublished: { label: PUBLICATION_STATUS_LABELS.unpublished, className: 'border-rose-400/40 text-rose-300' },
  unknown: { label: PUBLICATION_STATUS_LABELS.unknown, className: 'border-ink-line text-bone-faint' },
}

function QualityBadge({ report }: { report: HostedReport }) {
  const status = publicationStatus(report)
  const meta = STATUS_META[status]
  const ai = aiInterpretationState(report)
  return (
    <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.1em]">
      <span className={`rounded-full border px-2.5 py-1 ${meta.className}`}>Publication {meta.label}</span>
      {ai.mode ? (
        <span
          className={`rounded-full border px-2.5 py-1 ${
            ai.failed ? 'border-amber/40 text-amber' : 'border-ink-line text-bone-faint'
          }`}
        >
          AI {ai.failed ? 'fallback' : ai.mode === 'nvidia' ? 'interpreted' : ai.mode}
        </span>
      ) : null}
    </div>
  )
}

function DegradedBanner({ report }: { report: HostedReport }) {
  const status = publicationStatus(report)
  if (status === 'complete') return null
  const ai = aiInterpretationState(report)
  const message =
    ai.failed && (ai.mode === 'deterministic_fallback' || ai.mode === 'none')
      ? 'The AI interpretation did not run for this brief. The sections below are calculated from public indicators only, so this is published as partial — not a complete research report.'
      : status === 'insufficient_evidence'
        ? 'Too little public evidence was collected to support a decision-grade brief. It is labelled insufficient evidence rather than padded with assumptions.'
        : status === 'unpublished'
          ? 'This brief did not pass the publication gate and should not be relied on.'
          : status === 'unknown'
            ? 'Publication status could not be verified from a quality assessment. Treat this brief as unverified, not complete.'
            : 'This brief is partial. One or more quality checks did not pass; the limitations below say which.'
  return (
    <div role="status" className="rounded-2xl border border-amber/40 bg-amber/5 p-4">
      <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-amber">
        Publication {STATUS_META[status].label}
      </p>
      <p className="mt-1.5 max-w-[80ch] text-[12.5px] leading-relaxed text-bone-dim">{message}</p>
    </div>
  )
}

function CompetitiveTable({ rows, evidence }: { rows: ResolvedClaim[]; evidence: EvidenceIndex }) {
  return (
    <section id="hosted-competitive" aria-labelledby="hosted-competitive-heading" className="space-y-3">
      <div>
        <h2 id="hosted-competitive-heading" className="font-display text-[20px] leading-tight text-bone">
          Competitive landscape
        </h2>
        <p className="mt-1 max-w-[80ch] text-[12px] leading-relaxed text-bone-faint">
          Only named, source-attributed observations appear here. The system does not infer competitors, market share
          or funding.
        </p>
      </div>
      {rows.length > 0 ? (
        <div className="overflow-x-auto rounded-2xl border border-ink-line bg-ink/20">
          <table className="w-full min-w-[640px] text-left text-[12.5px] text-bone-dim">
            <caption className="sr-only">Competitive observations with evidence</caption>
            <thead>
              <tr className="border-b border-ink-line font-mono text-[9.5px] uppercase tracking-[0.08em] text-bone-faint">
                <th scope="col" className="px-4 py-3 font-normal">Observation</th>
                <th scope="col" className="px-4 py-3 font-normal">Evidence</th>
                <th scope="col" className="px-4 py-3 font-normal">Confidence</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.claim.id} className="border-b border-ink-line/60 last:border-0 align-top">
                  <td className="px-4 py-3">
                    {epistemicLabel(row.claim.epistemicClass) ? (
                      <span className={`mb-1 inline-block rounded-full border px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.06em] ${claimTone(row.claim)}`}>
                        {epistemicLabel(row.claim.epistemicClass)}
                      </span>
                    ) : null}
                    <p className="max-w-[46ch] leading-relaxed">{row.claim.text}</p>
                    {row.claim.caveat ? <p className="mt-1 text-[10.5px] text-bone-faint">{row.claim.caveat}</p> : null}
                  </td>
                  <td className="px-4 py-3">
                    <EvidenceRefs claim={row.claim} evidence={evidence} />
                  </td>
                  <td className="px-4 py-3 font-mono text-[10.5px] text-bone-faint">
                    {row.claim.confidence === null ? 'not reported' : `${Math.round(row.claim.confidence * 100)}%`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="min-w-0 rounded-2xl border border-ink-line bg-ink/20 p-5">
          <p className="text-[12.5px] leading-relaxed text-bone-dim">
            No named-competitor evidence was collected. The brief does not invent companies or rankings to fill this
            section.
          </p>
        </div>
      )}
    </section>
  )
}

function isHypothesis(claim: ClaimView): boolean {
  if (claim.epistemicClass === 'derived_observation' || claim.epistemicClass === 'interpretation') return true
  return Boolean(claim.caveat && /interpretation|inference|hypothesis/i.test(claim.caveat))
}

function RecommendationList({
  rows,
  view,
  evidence,
}: {
  rows: ReturnType<typeof recommendationViews>
  view: SectionView | undefined
  evidence: EvidenceIndex
}) {
  const otherClaims = view
    ? view.substantiveClaims.filter((claim) => !rows.some((row) => row.claim.id === claim.id))
    : []
  return (
    <section id="hosted-recommendations" aria-labelledby="hosted-recommendations-heading" className="space-y-3">
      <div>
        <h2 id="hosted-recommendations-heading" className="font-display text-[20px] leading-tight text-bone">
          Strategic recommendations
        </h2>
        <p className="mt-1 max-w-[80ch] text-[12px] leading-relaxed text-bone-faint">
          Each recommendation is a strategic inference linked to evidence. It is not a source-reported fact.
        </p>
      </div>
      {rows.length > 0 ? (
        <ol className="space-y-3">
          {rows.map((row) => (
            <li key={row.claim.id} className="min-w-0 rounded-2xl border border-ink-line bg-ink/20 p-5">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-6 w-6 flex-none items-center justify-center rounded-full border border-amber/40 font-mono text-[10px] text-amber">
                  {row.index}
                </span>
                <div className="min-w-0 flex-1">
                  <span className="rounded-full border border-amber/30 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.08em] text-amber">
                    Strategic inference
                  </span>
                  <p className="mt-2 max-w-[76ch] text-[13.5px] leading-relaxed text-bone">{row.claim.text}</p>
                  <EvidenceRefs claim={row.claim} evidence={evidence} />
                  {row.claim.caveat ? (
                    <p className="mt-2 max-w-[76ch] text-[11px] leading-relaxed text-bone-faint">{row.claim.caveat}</p>
                  ) : null}
                </div>
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <div className="min-w-0 rounded-2xl border border-ink-line bg-ink/20 p-5">
          <p className="text-[12.5px] leading-relaxed text-bone-dim">
            No evidence-linked recommendation was produced. A recommendation is withheld rather than invented.
          </p>
        </div>
      )}
      {otherClaims.length > 0 ? (
        <details className="min-w-0 rounded-2xl border border-ink-line bg-ink/20">
          <summary className="cursor-pointer list-none px-4 py-3 font-mono text-[10px] uppercase tracking-[0.08em] text-bone-faint">
            Other observations in this section ({otherClaims.length}) · these are not recommendations
          </summary>
          <ul className="space-y-4 border-t border-ink-line px-4 py-4">
            {otherClaims.map((claim) => (
              <li key={claim.id}>
                <ClaimBlock claim={claim} evidence={evidence} />
              </li>
            ))}
          </ul>
        </details>
      ) : null}
    </section>
  )
}

function AgenticOpportunities({ view, evidence }: { view: SectionView | undefined; evidence: EvidenceIndex }) {
  return (
    <section id="hosted-agentic" aria-labelledby="hosted-agentic-heading" className="space-y-3">
      <div>
        <h2 id="hosted-agentic-heading" className="font-display text-[20px] leading-tight text-bone">
          Agentic commerce opportunities
        </h2>
        <p className="mt-1 max-w-[80ch] text-[12px] leading-relaxed text-bone-faint">
          These are hypotheses to validate against the evidence. No public data proves agentic-commerce readiness.
        </p>
      </div>
      {view && view.substantiveClaims.length > 0 ? (
        <div className="grid gap-3 md:grid-cols-2">
          {view.substantiveClaims.map((claim) => (
            <div key={claim.id} className="min-w-0 rounded-2xl border border-ink-line bg-ink/20 p-4">
              <span
                className={`rounded-full border px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.08em] ${
                  isHypothesis(claim) ? 'border-amber/30 text-amber' : 'border-ink-line text-bone-faint'
                }`}
              >
                {isHypothesis(claim) ? 'Hypothesis to validate' : 'Evidence-linked observation'}
              </span>
              <p className="mt-2 text-[13px] leading-relaxed text-bone-dim">{claim.text}</p>
              <EvidenceRefs claim={claim} evidence={evidence} />
              {claim.caveat ? <p className="mt-2 text-[11px] leading-relaxed text-bone-faint">{claim.caveat}</p> : null}
            </div>
          ))}
        </div>
      ) : (
        <div className="min-w-0 rounded-2xl border border-ink-line bg-ink/20 p-5">
          <p className="text-[12.5px] leading-relaxed text-bone-dim">
            No evidence-backed agentic-commerce opportunity was identified for this scope. The section is left empty
            rather than filled with a generic claim.
          </p>
        </div>
      )}
    </section>
  )
}

function FreshnessChips({ summary }: { summary: FreshnessSummary }) {
  return (
    <div className="flex flex-wrap items-center gap-2 font-mono text-[9.5px] uppercase tracking-[0.08em]">
      <span className="rounded-full border border-ink-line px-2 py-0.5 text-bone-faint">
        {summary.dated} dated · {summary.undated} undated
      </span>
      {summary.stale > 0 ? (
        <span className="rounded-full border border-amber/40 px-2 py-0.5 text-amber">{summary.stale} older than three years</span>
      ) : null}
      {summary.newest ? <span className="rounded-full border border-ink-line px-2 py-0.5 text-bone-faint">newest {shortDate(summary.newest)}</span> : null}
      {summary.oldest ? <span className="rounded-full border border-ink-line px-2 py-0.5 text-bone-faint">oldest {shortDate(summary.oldest)}</span> : null}
    </div>
  )
}

function EvidenceExplorer({ evidence, freshness }: { evidence: EvidenceIndex; freshness: FreshnessSummary }) {
  return (
    <section id="hosted-evidence" aria-labelledby="hosted-evidence-heading" className="space-y-3">
      <div>
        <h2 id="hosted-evidence-heading" className="font-display text-[20px] leading-tight text-bone">
          Evidence &amp; sources
        </h2>
        <p className="mt-1 max-w-[80ch] text-[12px] leading-relaxed text-bone-faint">
          Every claim above links here. Source text is shown as collected; freshness is disclosed rather than assumed.
        </p>
      </div>
      <FreshnessChips summary={freshness} />
      {evidence.list.length > 0 ? (
        <ol className="space-y-2">
          {evidence.list.map((item) => (
            <EvidenceItem key={item.id} item={item} />
          ))}
        </ol>
      ) : (
        <div className="min-w-0 rounded-2xl border border-ink-line bg-ink/20 p-5">
          <p className="text-[12.5px] leading-relaxed text-bone-dim">
            No source records were returned with this brief. Claims without evidence are labelled as such above.
          </p>
        </div>
      )}
    </section>
  )
}

function EvidenceItem({ item }: { item: EvidenceView }) {
  const published = shortDate(item.publishedAt)
  const collected = shortDate(item.collectedAt)
  return (
    <li id={`hosted-evidence-${item.id}`} className="min-w-0 scroll-mt-24 rounded-2xl border border-ink-line bg-ink/20 p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          {item.href ? (
            <a href={item.href} className="link text-[13px] font-medium" target="_blank" rel="noreferrer">
              {item.label}
            </a>
          ) : (
            <p className="text-[13px] font-medium text-bone">{item.label}</p>
          )}
          <p className="mt-0.5 font-mono text-[9.5px] uppercase tracking-[0.06em] text-bone-faint">
            {[item.publisher, item.verification?.replaceAll('_', ' '), item.sourceClass?.replaceAll('_', ' ')]
              .filter((value): value is string => Boolean(value))
              .join(' · ') || 'source details not reported'}
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5 font-mono text-[9px] uppercase tracking-[0.06em]">
          <span className={`rounded-full border px-2 py-0.5 ${published ? 'border-ink-line text-bone-faint' : 'border-amber/40 text-amber'}`}>
            {published ? `published ${published}` : 'publication date not disclosed'}
          </span>
          {collected ? <span className="rounded-full border border-ink-line px-2 py-0.5 text-bone-faint">collected {collected}</span> : null}
        </div>
      </div>
      {item.excerpt ? (
        <p className="mt-2 max-w-[80ch] text-[12px] leading-relaxed text-bone-dim">{item.excerpt}</p>
      ) : (
        <p className="mt-2 font-mono text-[9.5px] uppercase tracking-[0.06em] text-bone-faint">No extracted excerpt stored</p>
      )}
    </li>
  )
}

function QualityPanel({ report, freshness }: { report: HostedReport; freshness: FreshnessSummary }) {
  const checks = qualityChecks(report)
  const limitations = report.limitations.flatMap((item) => (typeof item === 'string' ? [item] : []))
  if (checks.length === 0 && limitations.length === 0) return null
  const failed = checks.filter((check) => !check.passed)
  return (
    <section id="hosted-quality" aria-labelledby="hosted-quality-heading">
      <details className="rounded-2xl border border-ink-line bg-ink/20">
        <summary className="cursor-pointer list-none px-4 py-3 font-mono text-[10.5px] uppercase tracking-[0.1em] text-bone-faint">
          Quality, method &amp; freshness · {checks.length - failed.length}/{checks.length} checks passed · show details
        </summary>
        <div className="space-y-4 border-t border-ink-line px-4 py-4">
          <div>
            <h2 id="hosted-quality-heading" className="font-mono text-[10px] uppercase tracking-[0.1em] text-bone-faint">
              Source freshness
            </h2>
            <div className="mt-2">
              <FreshnessChips summary={freshness} />
            </div>
          </div>
          {failed.length > 0 ? (
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-amber">Failed checks</p>
              <ul className="mt-2 space-y-1.5">
                {failed.map((check) => (
                  <li key={check.id} className="text-[12px] leading-relaxed text-bone-dim">
                    <span className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-bone-faint">
                      {check.severity ?? 'check'} ·{' '}
                    </span>
                    {check.id.replaceAll('_', ' ')}
                    {check.detail ? <span className="text-bone-faint"> — {check.detail}</span> : null}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {limitations.length > 0 ? (
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-bone-faint">Limitations</p>
              <ul className="mt-2 space-y-1.5">
                {limitations.slice(0, 12).map((item, index) => (
                  <li key={`limitation-${index}`} className="text-[12px] leading-relaxed text-bone-dim">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          <p className="font-mono text-[10px] leading-relaxed text-bone-faint">
            Assessed by Agent Port&apos;s hosted governor. A report is never marked complete unless both data quality and
            AI interpretation pass.
          </p>
        </div>
      </details>
    </section>
  )
}

type TocItem = { id: string; label: string }

function TableOfContents({ items }: { items: TocItem[] }) {
  if (items.length === 0) return null
  return (
    <nav aria-label="Report sections" className="space-y-2">
      <p className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-bone-faint">On this page</p>
      <ul className="space-y-1.5">
        {items.map((item) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              className="block truncate font-mono text-[10.5px] uppercase tracking-[0.06em] text-bone-faint hover:text-bone"
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export function HostedReportView({ report }: { report: HostedReport }) {
  const evidence = evidenceIndex(report)
  const views = sectionViews(report)
  const byId = new Map(views.map((view) => [view.id, view]))
  const series = indicatorSeries(report, evidence)
  const charts = chartSeries(series)
  const headline = series.filter((item) => item.latestValue !== null || item.points.length > 0).slice(0, 6)
  const recommendations = recommendationViews(report, evidence)
  const competitors = competitorViews(report, evidence)
  const freshness = freshnessSummary(report, evidence)
  const isNineSection = report.industrySections?.length === 9
  const executive = byId.get('executive_summary')
  const agentic = byId.get('agentic_commerce')
  const analysisSections = isNineSection
    ? ['industry_overview', 'market_developments', 'consumer_behaviour', 'ai_adoption', 'business_positioning']
        .map((id) => byId.get(id))
        .filter((view): view is SectionView => Boolean(view))
    : views.filter(
        (view) => !['executive_summary', 'competitive_landscape', 'agentic_commerce', 'strategic_recommendations'].includes(view.id),
      )
  const substantiveSectionCount = views.filter((view) => view.hasSubstance).length
  const generatedAt = report.generatedAt ? given(report.generatedAt) : 'unknown'

  const toc: TocItem[] = []
  if (headline.length > 0 || charts.length > 0) toc.push({ id: 'hosted-at-a-glance', label: 'At a glance' })
  if (executive?.hasSubstance) toc.push({ id: 'hosted-executive-summary', label: 'Executive summary' })
  if (charts.length > 0) toc.push({ id: 'hosted-analytics', label: 'Market analytics' })
  if (analysisSections.length > 0) toc.push({ id: isNineSection ? 'hosted-industry' : 'hosted-brief', label: 'Industry analysis' })
  if (isNineSection) toc.push({ id: 'hosted-competitive', label: 'Competitors' })
  if (isNineSection) toc.push({ id: 'hosted-agentic', label: 'Agentic commerce' })
  if (isNineSection) toc.push({ id: 'hosted-recommendations', label: 'Recommendations' })
  toc.push({ id: 'hosted-evidence', label: 'Evidence & sources' })
  toc.push({ id: 'hosted-quality', label: 'Quality & method' })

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
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Metric label="Sections with substance" value={`${substantiveSectionCount}/${views.length}`} />
          <Metric label="Indicators" value={String(series.length)} />
          <Metric label="Evidence records" value={String(evidence.list.length)} />
          <Metric
            label="Undated sources"
            value={String(freshness.undated)}
            tone={freshness.undated > 0 ? 'warn' : 'default'}
          />
        </div>
      </header>

      <DegradedBanner report={report} />

      <div className="lg:hidden">
        <details className="rounded-2xl border border-ink-line bg-ink/20 px-4 py-3">
          <summary className="cursor-pointer list-none font-mono text-[10px] uppercase tracking-[0.1em] text-bone-faint">
            On this page · {toc.length} sections
          </summary>
          <div className="mt-3">
            <TableOfContents items={toc} />
          </div>
        </details>
      </div>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,200px)_minmax(0,1fr)]">
        <aside className="hidden lg:block">
          <div className="sticky top-24">
            <TableOfContents items={toc} />
          </div>
        </aside>

        <div className="min-w-0 space-y-10">
          <section id="hosted-at-a-glance" aria-labelledby="hosted-at-a-glance-heading" className="space-y-3">
            <h2 id="hosted-at-a-glance-heading" className="font-display text-[20px] leading-tight text-bone">
              At a glance
            </h2>
            {headline.length > 0 ? (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {headline.map((item) => (
                  <StatCard key={item.id} series={item} />
                ))}
              </div>
            ) : (
              <div className="min-w-0 rounded-2xl border border-ink-line bg-ink/20 p-5">
                <p className="text-[13px] leading-relaxed text-bone-dim">
                  No grounded public numbers were returned for this scope. The brief below states what is known without
                  inventing a figure.
                </p>
              </div>
            )}
          </section>

          {executive?.hasSubstance ? (
            <section id="hosted-executive-summary" aria-labelledby="hosted-executive-summary-heading">
              <div className="rounded-3xl border border-ink-line bg-ink/30 p-6">
                <p className="label">Executive summary</p>
                <h2 id="hosted-executive-summary-heading" className="sr-only">
                  Executive summary
                </h2>
                {executive.summary ? (
                  <p className="mt-3 max-w-[76ch] text-[16px] leading-relaxed text-bone">{executive.summary}</p>
                ) : null}
                <div className="mt-3 space-y-4">
                  {executive.substantiveClaims
                    .filter((claim) => claim.text !== executive.summary)
                    .map((claim) => (
                      <ClaimBlock key={claim.id} claim={claim} evidence={evidence} tone="lead" />
                    ))}
                </div>
                <PlaceholderNote count={executive.placeholderCount} />
              </div>
            </section>
          ) : null}

          {charts.length > 0 ? (
            <section id="hosted-analytics" aria-labelledby="hosted-analytics-heading" className="space-y-3">
              <div>
                <h2 id="hosted-analytics-heading" className="font-display text-[20px] leading-tight text-bone">
                  Market analytics
                </h2>
                <p className="mt-1 max-w-[80ch] text-[12px] leading-relaxed text-bone-faint">
                  Charts appear only where at least two labelled values exist. Every value is also listed with its
                  period and source context.
                </p>
              </div>
              <div className="grid gap-3 lg:grid-cols-2">
                {charts.slice(0, 6).map((item) => (
                  <ChartCard key={`chart-${item.id}`} series={item} />
                ))}
              </div>
            </section>
          ) : null}

          {analysisSections.length > 0 ? (
            <section
              id={isNineSection ? 'hosted-industry' : 'hosted-brief'}
              aria-labelledby="hosted-industry-heading"
              className="space-y-3"
            >
              <h2 id="hosted-industry-heading" className="font-display text-[20px] leading-tight text-bone">
                {isNineSection ? 'Industry analysis' : 'The brief'}
              </h2>
              <div className="grid gap-3 lg:grid-cols-2">
                {analysisSections.map((view) => (
                  <SectionCard key={view.id} view={view} evidence={evidence} />
                ))}
              </div>
            </section>
          ) : null}

          {isNineSection ? <CompetitiveTable rows={competitors} evidence={evidence} /> : null}
          {isNineSection ? <AgenticOpportunities view={agentic} evidence={evidence} /> : null}
          {isNineSection ? <RecommendationList rows={recommendations} view={byId.get('strategic_recommendations')} evidence={evidence} /> : null}

          <EvidenceExplorer evidence={evidence} freshness={freshness} />

          <QualityPanel report={report} freshness={freshness} />

          <p className="max-w-[80ch] font-mono text-[10.5px] leading-relaxed text-bone-faint">
            Research only. This brief does not enable, approve, publish or execute a capability. Numbers are calculated
            from allowlisted public sources; a missing signal stays unknown rather than estimated. Strategic
            recommendations are inferences from the cited evidence, not source-reported facts.
          </p>
        </div>
      </div>
    </div>
  )
}
