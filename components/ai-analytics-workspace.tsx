'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { EmptyState } from '@/components/ui/empty-state'

type AnalyticsData = {
  kpis: {
    totalRequests: number | null
    totalAgents: number | null
    totalExecuted: number | null
    totalHeld: number | null
    totalRefused: number | null
    activeSources: number | null
    conversionRate: number | null
    holdRate: number | null
  }
  sources: Array<{ source: string; label: string; agents: number; requests: number; allowed: number; held: number; refused: number; executed: number }>
  capabilities: Array<{ capability: string; access: 'read' | 'write' | null; requests: number; allowed: number; held: number; refused: number; executed: number | null; conversionRate: number | null }>
  weekly: Array<{ week: string; requests: number | null; agents: number | null; executed: number | null; held: number | null }>
  funnel: Array<{ step: string; label: string; count: number | null; conversionRate: number | null }>
  refusalReasons: Array<{ reason: string; count: number }>
  agents: Array<{ key: string; label: string; source: string; assurance: string; requests: number; allowed: number; held: number; refused: number; executed: number; capabilities: string[]; lastSeen: string | null }>
}

type Tab = 'overview' | 'acquisition' | 'capabilities' | 'outcomes' | 'agents'

const TABS: Array<{ id: Tab; label: string }> = [
  { id: 'overview', label: 'Overview' },
  { id: 'acquisition', label: 'Acquisition' },
  { id: 'capabilities', label: 'Capabilities' },
  { id: 'outcomes', label: 'Outcomes' },
  { id: 'agents', label: 'Agents' },
]

function value(value: number | null, suffix = ''): string {
  return value === null ? 'unknown' : `${value}${suffix}`
}

function Kpi({ label, metric, note, tone = 'neutral' }: { label: string; metric: string; note: string; tone?: 'neutral' | 'blue' | 'green' | 'amber' | 'red' }) {
  return <div className={`ai-ga-kpi tone-${tone}`}><p>{label}</p><strong>{metric}</strong><span>{note}</span></div>
}

function SectionHeading({ eyebrow, title, note, action }: { eyebrow: string; title: string; note?: string; action?: React.ReactNode }) {
  return <div className="ai-ga-heading"><div><p>{eyebrow}</p><h2>{title}</h2>{note ? <span>{note}</span> : null}</div>{action}</div>
}

function TrendChart({ weeks }: { weeks: AnalyticsData['weekly'] }) {
  if (!weeks.length) return <EmptyState title="No time series yet" body="Agent activity will appear here after the first governed requests arrive." />
  const points = weeks.slice().reverse()
  const max = Math.max(1, ...points.map((p) => p.requests ?? 0))
  const width = 720
  const height = 220
  const x = (index: number) => (index / Math.max(1, points.length - 1)) * width
  const y = (n: number | null) => height - ((n ?? 0) / max) * 170 - 20
  const line = points.map((p, index) => `${x(index)},${y(p.requests)}`).join(' ')
  return <div className="ai-ga-chart-wrap"><svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="AI agent request trend"><line x1="0" y1="40" x2={width} y2="40" /><line x1="0" y1="105" x2={width} y2="105" /><line x1="0" y1="190" x2={width} y2="190" /><polyline points={line} /><path d={`M ${line} L ${width} 190 L 0 190 Z`} /><g>{points.map((p, index) => <circle key={p.week} cx={x(index)} cy={y(p.requests)} r="4" />)}</g></svg><div className="ai-ga-chart-labels">{points.map((p) => <span key={p.week}>{p.week.slice(5)}</span>)}</div></div>
}

export function AIAnalyticsWorkspace() {
  const [data, setData] = useState<AnalyticsData | null>(null)
  const [tab, setTab] = useState<Tab>('overview')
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

  const topCapability = useMemo(() => data?.capabilities[0], [data])
  const maxSourceRequests = Math.max(1, ...(data?.sources ?? []).map((source) => source.requests))

  if (loading) return <div className="ai-ga-loading"><span />Reading AI activity <i /></div>
  if (failed || !data) return <EmptyState title="Analytics unavailable" body="The analytics projection could not be read. No numbers are inferred when the source is unavailable." action={<Link className="btn btn-primary" href="/marketing-analytics">Try again</Link>} />

  const overview = tab === 'overview'
  return <div className="ai-ga-workspace">
    <header className="ai-ga-header">
      <div><p className="ai-ga-overline">AI Analytics / Workspace</p><h1>Understand your agent economy.</h1><p>Measure discovery, demand, governed actions, and outcomes from every AI agent reaching your business.</p></div>
      <div className="ai-ga-header-actions"><span className="ai-ga-live"><i /> Live data</span><Link href="/setup" className="btn">Configure access</Link><Link href="/go-live" className="btn btn-primary">Go live</Link></div>
    </header>

    <nav className="ai-ga-tabs" aria-label="Analytics views">{TABS.map((item) => <button type="button" key={item.id} className={tab === item.id ? 'is-active' : ''} onClick={() => setTab(item.id)}>{item.label}</button>)}<span className="ai-ga-range">Latest available window</span></nav>

    <section className="ai-ga-kpis">
      <Kpi label="Agent requests" metric={value(data.kpis.totalRequests)} note="Governed requests received" tone="blue" />
      <Kpi label="Active agents" metric={value(data.kpis.totalAgents)} note="Distinct agent identities" />
      <Kpi label="Executed" metric={value(data.kpis.totalExecuted)} note="Successful actions" tone="green" />
      <Kpi label="Conversion" metric={value(data.kpis.conversionRate, '%')} note="Executed ÷ requested" tone="green" />
      <Kpi label="Held" metric={value(data.kpis.totalHeld)} note="Waiting on approval" tone="amber" />
      <Kpi label="Refused" metric={value(data.kpis.totalRefused)} note="Blocked before execution" tone="red" />
    </section>

    {overview || tab === 'outcomes' ? <section className="ai-ga-grid ai-ga-grid-main"><article className="ai-ga-panel ai-ga-chart-panel"><SectionHeading eyebrow="Demand trend" title="Agent requests over time" note="Missing windows are not treated as zero." /><TrendChart weeks={data.weekly} /></article><article className="ai-ga-panel"><SectionHeading eyebrow="Decision mix" title="What happened to requests" /><div className="ai-ga-outcome-list"><div><span>Allowed</span><b>{value(data.kpis.totalRequests !== null && data.kpis.totalRefused !== null && data.kpis.totalHeld !== null ? data.kpis.totalRequests - data.kpis.totalRefused - data.kpis.totalHeld : null)}</b><i className="green" /></div><div><span>Held</span><b>{value(data.kpis.totalHeld)}</b><i className="amber" /></div><div><span>Refused</span><b>{value(data.kpis.totalRefused)}</b><i className="red" /></div></div><Link href="/activity" className="ai-ga-inline-link">Inspect activity →</Link></article></section> : null}

    {overview || tab === 'acquisition' ? <section className="ai-ga-panel"><SectionHeading eyebrow="Acquisition" title="Where agent demand comes from" note="Origin buckets are inferred from opaque agent identifiers." /><div className="ai-ga-source-list">{data.sources.length ? data.sources.map((source) => <div className="ai-ga-source-row" key={source.source}><div><b>{source.label}</b><span>{source.agents} agents · {source.requests} requests</span></div><div className="ai-ga-bar"><i style={{ width: `${Math.round((source.requests / maxSourceRequests) * 100)}%` }} /></div><strong>{source.requests}</strong></div>) : <EmptyState title="No agent sources yet" body="Source attribution will appear after agent requests are recorded." />}</div></section> : null}

    {overview || tab === 'capabilities' ? <section className="ai-ga-panel"><SectionHeading eyebrow="Capability performance" title="What agents ask your business to do" note="A capability is useful when demand and successful outcomes move together." action={<Link href="/setup" className="ai-ga-inline-link">Manage capabilities →</Link>} /><div className="ai-ga-table-wrap"><table className="ai-ga-table"><thead><tr><th>Capability</th><th>Access</th><th>Requests</th><th>Allowed</th><th>Held</th><th>Refused</th><th>Executed</th><th>Conversion</th></tr></thead><tbody>{data.capabilities.map((capability) => <tr key={capability.capability}><td><b>{capability.capability}</b></td><td><span className={`ai-ga-access ${capability.access}`}>{capability.access ?? 'unknown'}</span></td><td>{capability.requests}</td><td className="green-text">{capability.allowed}</td><td className="amber-text">{capability.held}</td><td className="red-text">{capability.refused}</td><td className="green-text">{capability.executed ?? 'unknown'}</td><td>{value(capability.conversionRate, '%')}</td></tr>)}</tbody></table></div>{!data.capabilities.length ? <EmptyState title="No capability demand yet" body="Capability performance will appear after the first governed request." /> : null}</section> : null}

    {overview || tab === 'agents' ? <section className="ai-ga-grid ai-ga-grid-bottom"><article className="ai-ga-panel"><SectionHeading eyebrow="Agent intelligence" title="Who is asking" note="Identity and source labels retain their provenance." /><div className="ai-ga-agent-list">{data.agents.slice(0, 6).map((agent) => <div className="ai-ga-agent-row" key={agent.key}><span className="ai-ga-agent-mark">A</span><div><b>{agent.label || 'Unidentified agent'}</b><span>{agent.source} · {agent.assurance}</span></div><strong>{agent.requests}<small> requests</small></strong></div>)}</div>{!data.agents.length ? <EmptyState title="No agents seen yet" body="Agent detail will appear after traffic reaches the governor." /> : null}</article><article className="ai-ga-panel ai-ga-next"><SectionHeading eyebrow="Next action" title="Improve the highest-signal gap" /><p>{topCapability ? `${topCapability.capability} is currently the highest-demand capability. Review its rules and outcome rate before adding more surface area.` : 'Connect your business capabilities to start learning what agents need.'}</p><Link href={topCapability ? '/capabilities' : '/setup'} className="btn btn-primary">{topCapability ? 'Review capability' : 'Configure business'}</Link><Link href="/insights" className="ai-ga-inline-link">Open insights →</Link></article></section> : null}

    {tab === 'outcomes' ? <section className="ai-ga-panel"><SectionHeading eyebrow="Friction" title="Why requests stop" note="Top refusal and hold reasons recorded by the governor." /><div className="ai-ga-reasons">{data.refusalReasons.map((reason) => <div key={reason.reason}><span>{reason.reason}</span><strong>{reason.count}</strong></div>)}</div></section> : null}

    <footer className="ai-ga-footer"><span>AI Analytics is built from tenant-scoped Supabase projections.</span><span>Unknown data stays unknown.</span></footer>
  </div>
}
