'use client'

import Link from 'next/link'
import { useState } from 'react'
import { DecisionList } from '@/components/decision-list'
import { useRouter } from 'next/navigation'
import { ACTIVITY_LIMIT, summarizeWeeks, sumNullableCounts, type ActivityRow } from '@/lib/analytics-counts'
import { decisionTime, LEDGER_WINDOW, type OverviewActivity } from '@/lib/overview-activity'
import { compareAppliedAndServed, servedProofFromCheckResult, type AppliedProof, type ServedProof } from '@/lib/proof-state'
import type { CheckResult } from '@/components/discovery-check'
import type { GoLiveStepId } from '@/lib/go-live-state'

const steps: Record<GoLiveStepId, string> = {
  site: 'Set website address',
  capabilities: 'Map capabilities',
  rules: 'Set rules',
  github: 'Continue installation',
  'pull-request': 'Review installation',
  publish: 'Review and publish',
  verify: 'Verify discovery',
}

const metrics = {
  requests: 'Requests',
  executed: 'Successful actions',
  held: 'Requests held',
  refused: 'Refused',
}

function display(value: number | null) {
  return value === null ? 'Unknown' : value.toLocaleString('en-US')
}

function WeeklyActivity({ counts }: { counts: ActivityRow[] }) {
  const [range, setRange] = useState(8)
  const [metric, setMetric] = useState<keyof typeof metrics>('requests')
  const weeks = summarizeWeeks(counts).slice(-range)
  const first = weeks[0].week
  const last = weeks[weeks.length - 1].week
  const total = (key: keyof typeof metrics) => sumNullableCounts(weeks.map(week => week[key]))
  const requests = total('requests')
  const executed = total('executed')
  const rate = requests !== null && requests > 0 && executed !== null && executed <= requests
    ? Math.round(100 * executed / requests) + '% of requests' : 'Success rate unknown'
  const max = Math.max(1, ...weeks.map(week => week[metric] ?? 0))
  const byCapability = new Map<string, (number | null)[]>()
  for (const row of counts) {
    if (row.window_start < first) continue
    const values = byCapability.get(row.capability) ?? []
    values.push(row.asked)
    byCapability.set(row.capability, values)
  }
  const ranked = [...byCapability].map(([name, values]) => ({ name, count: sumNullableCounts(values) }))
    .sort((a, b) => (b.count ?? -1) - (a.count ?? -1))
  const incomplete = ranked.some(item => item.count === null)
  const largest = ranked[0]?.count

  return (
    <section className="space-y-4" aria-label="Weekly activity">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-sm text-bone-dim">
          <p>{weeks.length} recorded {weeks.length === 1 ? 'week' : 'weeks'} · Weeks starting {first.slice(0, 10)}{first !== last && ' – ' + last.slice(0, 10)}</p>
          {counts.length === ACTIVITY_LIMIT && first === counts[counts.length - 1].window_start &&
            <p>Limited to {ACTIVITY_LIMIT} capability records. The earliest week may be partial.</p>}
        </div>
        <select aria-label="Reporting period" className="input w-auto max-w-full" value={range}
          onChange={event => setRange(Number(event.target.value))}>
          {[4, 8, 12].map(n => <option key={n} value={n}>Last {n} recorded weeks</option>)}
        </select>
      </div>
      <div className="overview-metrics" aria-label="Activity summary">
        {([
          ['Requests', requests, 'Recorded demand'],
          ['Successful actions', executed, rate],
          ['Requests held', total('held'), 'Includes past holds'],
          ['Refused', total('refused'), 'Blocked by policy'],
        ] as const).map(([label, value, note]) => (
          <article key={label} className="overview-metric">
            <span>{label}</span><strong>{display(value)}</strong><small>{note}</small>
          </article>
        ))}
      </div>
      <div className="overview-grid overview-grid-primary">
        <article className="overview-panel">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2>Weekly activity</h2>
            <select className="input w-auto max-w-full" aria-label="Chart metric" value={metric}
              onChange={event => setMetric(event.target.value as keyof typeof metrics)}>
              {Object.entries(metrics).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
            </select>
          </div>
          <div className="mt-5 overflow-x-auto" tabIndex={0} role="region" aria-label="Weekly totals">
            <div className="flex h-44 gap-2" style={{ minWidth: weeks.length * 62 }}>
              {weeks.map(week => (
                <div key={week.week} className="flex min-w-0 flex-1 flex-col items-center gap-2">
                  <strong className="text-xs tabular-nums">{display(week[metric])}</strong>
                  <div className="flex w-full flex-1 items-end justify-center border-b border-ink-line bg-surface-muted/40">
                    {week[metric] !== null && <span className="w-3/5 rounded-t bg-[#5479de]" style={{ height: 100 * week[metric] / max + '%' }} />}
                  </div>
                  <time className="text-[11px] text-bone-dim" dateTime={week.week}>{week.week.slice(5, 10)}</time>
                </div>
              ))}
            </div>
          </div>
        </article>
        <article className="overview-panel">
          <h2>{incomplete ? 'Requests by capability' : 'Most requested capabilities'}</h2>
          <ul className="mt-3 divide-y divide-ink-line">
            {ranked.slice(0, 5).map(item => (
              <li key={item.name} className="py-3 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <Link className="break-all hover:text-ring hover:underline" href={'/activity?q=' + encodeURIComponent(item.name)}>{item.name}</Link>
                  <strong className="tabular-nums">{display(item.count)}</strong>
                </div>
                {item.count !== null && largest != null && largest > 0 && (
                  <div aria-hidden="true" className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#edf1fa]">
                    <div className="h-full rounded-full bg-[#7f9ee8]" style={{ width: 100 * item.count / largest + '%' }} />
                  </div>
                )}
              </li>
            ))}
          </ul>
          {incomplete && <p className="text-xs text-bone-dim">Some request counts are unknown.</p>}
          <Link href="/capabilities" className="overview-link">View capabilities →</Link>
        </article>
      </div>
    </section>
  )
}

function VersionCheck({ tenantId, applied, lastPush }: { tenantId: string; applied: AppliedProof; lastPush: string | null }) {
  const [served, setServed] = useState<ServedProof>({ status: 'unchecked' })
  const [checked, setChecked] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const comparison = compareAppliedAndServed(applied, served)
  async function check() {
    setBusy(true)
    setServed({ status: 'unchecked' })
    try {
      const response = await fetch('/api/discovery/check', { cache: 'no-store' })
      if (!response.ok) throw new Error('Check failed')
      const result: CheckResult = await response.json()
      setServed(servedProofFromCheckResult(result, tenantId))
    } catch {
      setServed({ status: 'error', reason: 'Could not check the served version. Try again.', httpStatus: null })
    } finally {
      setChecked(new Date().toISOString())
      setBusy(false)
    }
  }
  return (
    <section className="overview-panel">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2>Site status</h2>
        <Link href="/proof" className="overview-link">View evidence →</Link>
      </div>
      <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-3">
        <div><dt>Applied version</dt><dd>{applied.state === 'live' ? 'v' + applied.version : applied.state === 'none' ? 'Not applied' : 'Unknown'}</dd></div>
        <div><dt>Served version</dt><dd className="break-all">{served.status === 'ok' && served.version ? served.version : 'Unknown'}</dd></div>
        <div><dt>Last push</dt><dd>{decisionTime(lastPush)}</dd></div>
      </dl>
      {applied.state === 'live' && (
        <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-ink-line pt-4">
          <button type="button" className="btn btn-sm" disabled={busy} onClick={check}>{busy ? 'Checking…' : 'Check served version'}</button>
          <p role="status" className={comparison.kind === 'different' ? 'text-sm font-medium text-rust' : 'text-sm text-bone-dim'}>
            {busy ? 'Checking the published manifest…' : checked ? decisionTime(checked) + ' · ' + comparison.reason : 'Check what the worker is serving now.'}
          </p>
          {comparison.kind === 'different' && <Link href="/proof#served-manifest" className="overview-link">Investigate mismatch →</Link>}
        </div>
      )}
    </section>
  )
}

export function AIAnalyticsWorkspace({ tenantId, canManage, activity, lastPush, counts, applied, nextStep }: {
  tenantId: string
  canManage: boolean
  activity: OverviewActivity | null
  lastPush: string | null
  counts: ActivityRow[] | null
  applied: AppliedProof
  nextStep: GoLiveStepId | null
}) {
  const router = useRouter()
  const pending = activity?.pending ?? 0
  const setup = applied.state === 'none' && nextStep && canManage
  return (
    <div className="overview-workspace">
      <header className="overview-hero">
        <h1>Overview</h1>
        {canManage && applied.state === 'live' && <Link href="/go-live#publish" className="btn btn-sm">Review changes</Link>}
      </header>
      {pending > 0 ? (
        <section className="overview-attention overview-review">
          <div>
            <strong>{pending} {pending === 1 ? 'request needs' : 'requests need'} review</strong>
            <span>Latest {LEDGER_WINDOW} ledger entries · Decide in your merchant environment</span>
          </div>
          <Link href="/activity?view=review" className="btn btn-primary">Review held requests</Link>
        </section>
      ) : setup ? (
        <section className="overview-attention">
          <div>
            <strong>{nextStep === 'site' ? 'Start with your website' : 'Continue setup'}</strong>
            <span>{nextStep === 'site' ? 'Enter the public address agents will call.'
              : nextStep === 'github' ? 'Connect GitHub or use the manual installer in Publish.'
              : 'Review and publish your draft before checking what the worker serves.'}</span>
          </div>
          <Link href={'/go-live#' + nextStep} className="btn btn-primary">{steps[nextStep]}</Link>
        </section>
      ) : null}
      {(!activity || !counts || applied.state === 'unknown' || (applied.state === 'none' && !nextStep)) && (
        <section className="overview-attention" role="alert">
          <div>
            <strong>Some workspace information is unavailable</strong>
            {!activity && <p className="text-sm">Recent decisions and approval status are unknown.</p>}
            {!counts && <p className="text-sm">Weekly activity is unknown.</p>}
            {applied.state === 'unknown' && <p className="text-sm">The applied configuration is unknown.</p>}
            {applied.state === 'none' && !nextStep && <p className="text-sm">The next setup step is unknown.</p>}
          </div>
          <button type="button" className="btn" onClick={() => router.refresh()}>Retry</button>
        </section>
      )}
      {counts?.length ? <WeeklyActivity counts={counts} /> : counts && (
        <section className="overview-panel">
          <h2>Weekly activity is unknown</h2>
          <p className="mt-1 text-sm text-bone-dim">Totals will appear when the first weekly records arrive.</p>
        </section>
      )}
      {activity?.rows.length ? (
        <section className="overview-panel">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2>Recent decisions</h2>
            <Link href="/activity" className="overview-link">View activity →</Link>
          </div>
          <div className="mt-2"><DecisionList rows={activity.rows.slice(0, 5)} /></div>
        </section>
      ) : activity && <p className="text-sm text-bone-dim">Approval status is unknown until the first decisions arrive.</p>}
      <VersionCheck tenantId={tenantId} applied={applied} lastPush={lastPush} />
    </div>
  )
}
