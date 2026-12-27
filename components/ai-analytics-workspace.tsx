'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { EmptyState } from '@/components/ui/empty-state'
import type { OverviewActivity } from '@/lib/overview-activity'

type AnalyticsData = {
  refusalReasons: { reason: string; count: number }[]
  kpis: { totalRequests: number | null; totalAgents: number | null; totalExecuted: number | null; totalHeld: number | null; totalRefused: number | null; activeSources: number | null; conversionRate: number | null; holdRate: number | null }
  sources: Array<{ source: string; label: string; evidence: 'credential' | 'declared' | 'unidentified'; agents: number; requests: number; allowed: number; held: number; refused: number; executed: number }>
  capabilities: Array<{ capability: string; access: 'read' | 'write' | null; activityRequests: number | null; requests: number; allowed: number; held: number; refused: number; executed: number | null; conversionRate: number | null }>
  weekly: Array<{ week: string; requests: number | null; agents: number | null; executed: number | null; held: number | null }>
}

function display(value: number | null, suffix = ''): string {
  return value === null ? 'unknown' : `${value}${suffix}`
}

function Metric({ label, value, note, tone = 'blue' }: { label: string; value: string; note: string; tone?: 'blue' | 'green' | 'amber' | 'red' }) {
  return <article className={`overview-metric tone-${tone}`}><span>{label}</span><strong>{value}</strong><small>{note}</small></article>
}

function Heading({ eyebrow, title, note, action }: { eyebrow: string; title: string; note?: string; action?: React.ReactNode }) {
  return <div className="overview-heading"><div><p>{eyebrow}</p><h2>{title}</h2>{note ? <span>{note}</span> : null}</div>{action}</div>
}

function DemandChart({ weeks }: { weeks: AnalyticsData['weekly'] }) {
  const [range, setRange] = useState(8)
  const [metric, setMetric] = useState<'requests' | 'executed' | 'held'>('requests')
  const points = weeks.slice(-range)
  const max = Math.max(1, ...points.map(point => point[metric] ?? 0))
  if (!points.length) return <EmptyState title="No activity yet" body="Weekly totals appear after the first governed request." />
  return <div className="mt-5 space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex flex-wrap gap-1">
        {(['requests', 'executed', 'held'] as const).map(key =>
          <button key={key} type="button" aria-pressed={metric === key}
            className={metric === key ? 'btn btn-sm btn-primary' : 'btn btn-sm'}
            onClick={() => setMetric(key)}>{key === 'executed' ? 'Successful' : key === 'held' ? 'Held' : 'Requests'}</button>)}
      </div>
      <select className="input w-auto text-xs" aria-label="Weeks shown" value={range} onChange={event => setRange(Number(event.target.value))}>
        {[4, 8, 12].map(n => <option key={n} value={n}>Last {n} recorded weeks</option>)}
      </select>
    </div>
    <div className="overflow-x-auto">
      <div className="flex h-48 gap-2" style={{minWidth: points.length * 60}}>
        {points.map(point => <div key={point.week} className="flex min-w-0 flex-1 flex-col items-center gap-1">
          <strong className="text-xs tabular-nums">{display(point[metric])}</strong>
          <div className="flex w-full flex-1 items-end justify-center bg-surface-muted">
            {point[metric] !== null && <span className="w-3/5 rounded-t bg-ap-brand" style={{height: 100 * point[metric] / max + '%'}} />}
          </div>
          <time className="text-[10px] text-bone-dim" dateTime={point.week}>{point.week.slice(5,10)}</time>
        </div>)}
      </div>
    </div>
  </div>
}

function when(value: string | null) {
  if (!value || !Number.isFinite(Date.parse(value))) return 'unknown'
  return new Date(value).toISOString().slice(0, 16).replace('T', ' ') + ' UTC'
}

function RecentActivity({ activity }: { activity: OverviewActivity | null }) {
  const [filter, setFilter] = useState('All')
  const [query, setQuery] = useState('')
  if (!activity) return <p role="alert">Recent activity is unavailable. Refresh to try again.</p>
  const matches = activity.rows.filter(row =>
    (filter === 'All' || row.outcome === filter) &&
    [row.capability, row.caller].some(value => value.toLowerCase().includes(query.trim().toLowerCase())))
  return <section className="overview-panel">
    <Heading eyebrow="Recent activity" title="Latest decisions" note="Search the latest 200 ledger entries."
      action={<Link href="/activity" className="overview-link">View activity →</Link>} />
    <div className="my-4 flex flex-wrap gap-2">
      <input aria-label="Search capability or caller" className="input min-w-0 flex-1" placeholder="Search capability or caller"
        value={query} onChange={event => setQuery(event.target.value)} />
      <select aria-label="Filter by outcome" className="input w-auto" value={filter} onChange={event => setFilter(event.target.value)}>
        {['All', 'Successful', 'Allowed', 'Held', 'Expired', 'Refused', 'Failed'].map(item =>
          <option key={item} value={item}>{item === 'All' ? 'All outcomes' : item}</option>)}
      </select>
    </div>
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="text-xs text-bone-dim"><tr>
          <th scope="col">Capability</th><th scope="col">Caller</th><th scope="col">Outcome</th><th scope="col">Recorded</th>
        </tr></thead>
        <tbody>{matches.slice(0, 6).map((row, index) => <tr key={index} className="border-t border-ink-line">
          <td className="break-all py-3 pr-4 font-medium">{row.capability}</td>
          <td className="break-words pr-4">{row.caller}</td>
          <td className="pr-4">{row.review ? <Link className="link" href={row.review}>Review hold</Link> : row.outcome}</td>
          <td className="whitespace-nowrap text-xs text-bone-dim">{when(row.at)}</td>
        </tr>)}</tbody>
      </table>
    </div>
    <p className="mt-3 text-xs text-bone-dim" aria-live="polite">
      {!activity.rows.length ? 'No decisions recorded yet.' : !matches.length ? 'No matching decisions.' : 'Showing ' + Math.min(6, matches.length) + ' of ' + matches.length + ' matches'}
    </p>
  </section>
}

export function AIAnalyticsWorkspace({ canManage, activity, lastPush }: {
  canManage: boolean
  activity: OverviewActivity | null
  lastPush: string | null
}) {
  const [data, setData] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let alive = true
    fetch('/api/marketing/analytics', { cache: 'no-store' })
      .then((response) => { if (!response.ok) throw new Error('analytics unavailable'); return response.json() as Promise<AnalyticsData> })
      .then((body) => { if (alive) setData(body) })
      .catch(() => { if (alive) setFailed(true) })
      .finally(() => { if (alive) setLoading(false) })
    return () => { alive = false }
  }, [])

  const maxSourceRequests = Math.max(1, ...(data?.sources ?? []).map((source) => source.requests))
  const allowed = data && data.kpis.totalRequests !== null && data.kpis.totalHeld !== null && data.kpis.totalRefused !== null
    ? data.kpis.totalRequests - data.kpis.totalHeld - data.kpis.totalRefused
    : null

  const review = activity?.rows.find(row => row.review)

  return <div className="overview-workspace">
    <header className="overview-hero">
      <div><h1>Overview</h1><p>Last push · {when(lastPush)}</p></div>
      <div className="overview-hero-actions">
        {canManage && <>
          <Link href="/business" className="btn">+ Add information</Link>
          <Link href="/storage?add=1" className="btn">+ Add storage</Link>
          <Link href="/capabilities?add=api#add-capability" className="btn btn-primary">+ Add capability</Link>
        </>}</div>
    </header>

    <section className="overview-attention">
      <div>
        <strong>{!activity?.rows.length ? 'Approval status unknown' : activity.pending > 0
          ? activity.pending + (activity.pending === 1 ? ' request to review' : ' requests to review')
          : 'No open holds in recent activity'}</strong>
        <span>Based on the latest 200 ledger entries</span>
      </div>
      <Link href={review?.review ?? '/approvals'} className="btn btn-sm">{review ? 'Review request' : 'View approvals'}</Link>
    </section>
    {loading ? <div className="overview-loading">Loading analytics…</div> : failed || !data
      ? <p role="alert">Analytics unavailable. Refresh to try again.</p> : <>
    <section className="overview-metrics" aria-label="AI analytics summary">
      <Metric label="Agent requests" value={display(data.kpis.totalRequests)} note="All governed demand" />
      <Metric label="Caller IDs" value={display(data.kpis.totalAgents)} note="Distinct recorded IDs" tone="blue" />
      <Metric label="Executed" value={display(data.kpis.totalExecuted)} note="Successful actions" tone="green" />
      <Metric label="Conversion" value={display(data.kpis.conversionRate, '%')} note="Requests to outcomes" tone="green" />
      <Metric label="Held" value={display(data.kpis.totalHeld)} note="Recorded holds" tone="amber" />
      <Metric label="Refused" value={display(data.kpis.totalRefused)} note="Stopped by policy" tone="red" />
    </section>

    <section className="overview-grid overview-grid-primary">
      <article className="overview-panel overview-chart-panel"><Heading eyebrow="Demand" title="Agent requests over time" note="Weekly totals for the selected metric." /><DemandChart weeks={data.weekly} /></article>
      <article className="overview-panel">
        <Heading eyebrow="Decisions" title="What happened to requests" />
        <div className="overview-outcomes">
          {[
            { label: 'Allowed', value: allowed, color: '#3E8B5A' },
            { label: 'Held for approval', value: data.kpis.totalHeld, color: '#C98A2A' },
            { label: 'Refused', value: data.kpis.totalRefused, color: '#C05A4A' },
          ].map(({label, value, color}) => {
            const total = data.kpis.totalRequests
            const share = value !== null && total && value >= 0 && value <= total ? Math.round(value / total * 100) : null
            return <div key={label}><span>{label}</span><b>{display(value)}{share !== null && ' · ' + share + '%'}</b>
              {share !== null && <div className="overview-bar col-span-2"><i style={{width: share + '%', background: color}} /></div>}
            </div>
          })}
        </div>
        <Link href="/approvals" className="overview-link">Review approvals →</Link>
      </article>
    </section>

    <section className="overview-panel"><Heading eyebrow="Agent sources" title="Who made requests" note="Recorded caller labels and their provenance. A label does not prove the AI platform." action={<Link href="/activity" className="overview-link">Open activity →</Link>} /><div className="overview-source-list">{data.sources.length ? data.sources.map((source) => <div className="overview-source-row" key={source.source}><div><b>{source.label}</b><span>{source.evidence === 'credential' ? 'Issued credential' : source.evidence === 'declared' ? 'Caller declared' : 'Identity unverified'} · {source.agents} recorded {source.agents === 1 ? 'ID' : 'IDs'} · {source.requests} {source.requests === 1 ? 'request' : 'requests'}</span></div><div className="overview-bar"><i style={{ width: `${Math.round((source.requests / maxSourceRequests) * 100)}%` }} /></div><strong>{source.requests}</strong></div>) : <EmptyState title="No sources yet" body="Caller attribution will appear after governed requests are recorded." />}</div></section>

    <section className="overview-grid overview-grid-secondary">
      <article className="overview-panel">
        <Heading eyebrow="Capability performance" title="Requests by capability" action={<Link href="/capabilities" className="overview-link">Manage →</Link>} />
        <div className="overview-capability-list">
          {data.capabilities.map(cap => <div key={cap.capability}>
            <div className="min-w-0 break-words"><b>{cap.capability}</b><span>{cap.access ?? 'Unknown'} · {display(cap.activityRequests)} requests · {display(cap.executed)} successful</span>
              <span>Recent sample · {cap.held} held · {cap.refused} refused</span></div>
            <strong>{display(cap.conversionRate, '%')}</strong>
          </div>)}
          {!data.capabilities.length && <p>No capability requests yet.</p>}
        </div>
      </article>
      <article className="overview-panel">
        <Heading eyebrow="Policy" title="Rules behind holds and refusals" note="Counts from the latest 1,000 recorded requests." />
        <div className="overview-capability-list">
          {data.refusalReasons.map(rule => <div key={rule.reason}><b className="break-all">{rule.reason}</b><strong>{rule.count}</strong></div>)}
          {!data.refusalReasons.length && <p>No holds or refusals in this sample.</p>}
        </div>
        <Link href="/activity" className="overview-link">Inspect requests →</Link>
      </article>
    </section>
    <footer className="overview-footer"><span>Activity totals cover up to 200 weekly capability records</span><span>Caller and rule counts cover up to 1,000 requests</span></footer>
    </>}
    <RecentActivity activity={activity} />
  </div>
}
