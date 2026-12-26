'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { EmptyState } from '@/components/ui/empty-state'

type AnalyticsData = {
  kpis: { totalRequests: number | null; totalAgents: number | null; totalExecuted: number | null; totalHeld: number | null; totalRefused: number | null; activeSources: number | null; conversionRate: number | null; holdRate: number | null }
  sources: Array<{ source: string; label: string; evidence: 'credential' | 'declared' | 'unidentified'; agents: number; requests: number; allowed: number; held: number; refused: number; executed: number }>
  capabilities: Array<{ capability: string; access: 'read' | 'write' | null; requests: number; allowed: number; held: number; refused: number; executed: number | null; conversionRate: number | null }>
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
  if (!weeks.length) return <EmptyState title="No demand yet" body="Agent requests will appear here after the first governed call reaches your workspace." />
  const points = weeks.slice().reverse()
  const max = Math.max(1, ...points.map((point) => point.requests ?? 0))
  const width = 720
  const height = 230
  const x = (index: number) => (index / Math.max(1, points.length - 1)) * width
  const y = (count: number | null) => height - ((count ?? 0) / max) * 170 - 24
  const line = points.map((point, index) => `${x(index)},${y(point.requests)}`).join(' ')
  return <div className="overview-chart"><svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Agent requests over time"><line x1="0" y1="45" x2={width} y2="45" /><line x1="0" y1="112" x2={width} y2="112" /><line x1="0" y1="198" x2={width} y2="198" /><polyline points={line} /><path d={`M ${line} L ${width} 198 L 0 198 Z`} />{points.map((point, index) => <circle key={point.week} cx={x(index)} cy={y(point.requests)} r="4" />)}</svg><div className="overview-chart-labels">{points.map((point) => <span key={point.week}>{point.week.slice(5)}</span>)}</div></div>
}

export function AIAnalyticsWorkspace() {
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
  const topCapability = useMemo(() => data?.capabilities[0], [data])
  const allowed = data && data.kpis.totalRequests !== null && data.kpis.totalHeld !== null && data.kpis.totalRefused !== null
    ? data.kpis.totalRequests - data.kpis.totalHeld - data.kpis.totalRefused
    : null

  if (loading) return <div className="overview-loading"><span />Loading workspace signal <i /></div>
  if (failed || !data) return <EmptyState title="Overview unavailable" body="The analytics projection could not be read. No numbers are inferred when the source is unavailable." action={<Link className="btn btn-primary" href="/">Try again</Link>} />

  return <div className="overview-workspace">
    <header className="overview-hero">
      <div><p className="overview-eyebrow">Workspace overview</p><h1>Know how agents experience your business.</h1><p>One place to see demand, outcomes, and the next change worth making.</p></div>
      <div className="overview-hero-actions"><span className="overview-live"><i /> Live projection</span><Link href="/go-live" className="btn btn-primary">Launch workspace</Link></div>
    </header>

    <section className="overview-metrics" aria-label="AI analytics summary">
      <Metric label="Agent requests" value={display(data.kpis.totalRequests)} note="All governed demand" />
      <Metric label="Caller identities" value={display(data.kpis.totalAgents)} note="Distinct recorded IDs" tone="blue" />
      <Metric label="Executed" value={display(data.kpis.totalExecuted)} note="Successful actions" tone="green" />
      <Metric label="Conversion" value={display(data.kpis.conversionRate, '%')} note="Requests to outcomes" tone="green" />
      <Metric label="Held" value={display(data.kpis.totalHeld)} note="Waiting for approval" tone="amber" />
      <Metric label="Refused" value={display(data.kpis.totalRefused)} note="Stopped by policy" tone="red" />
    </section>

    <section className="overview-grid overview-grid-primary">
      <article className="overview-panel overview-chart-panel"><Heading eyebrow="Demand" title="Agent requests over time" note="A simple read on whether your AI surface is becoming useful." /><DemandChart weeks={data.weekly} /></article>
      <article className="overview-panel"><Heading eyebrow="Decision health" title="What happened to demand" note="Every request ends in a visible outcome." /><div className="overview-outcomes"><div><span>Allowed</span><b>{display(allowed)}</b><i className="green" /></div><div><span>Held</span><b>{display(data.kpis.totalHeld)}</b><i className="amber" /></div><div><span>Refused</span><b>{display(data.kpis.totalRefused)}</b><i className="red" /></div></div><Link href="/activity" className="overview-link">Review activity →</Link></article>
    </section>

    <section className="overview-panel"><Heading eyebrow="Agent sources" title="Who made requests" note="Recorded caller labels and their provenance. A label does not prove the AI platform." action={<Link href="/activity" className="overview-link">Open activity →</Link>} /><div className="overview-source-list">{data.sources.length ? data.sources.slice(0, 5).map((source) => <div className="overview-source-row" key={source.source}><div><b>{source.label}</b><span>{source.evidence === 'credential' ? 'Issued credential' : source.evidence === 'declared' ? 'Caller declared' : 'Identity unverified'} · {source.agents} {source.agents === 1 ? 'identity' : 'identities'} · {source.requests} {source.requests === 1 ? 'request' : 'requests'}</span></div><div className="overview-bar"><i style={{ width: `${Math.round((source.requests / maxSourceRequests) * 100)}%` }} /></div><strong>{source.requests}</strong></div>) : <EmptyState title="No sources yet" body="Caller attribution will appear after governed requests are recorded." />}</div></section>

    <section className="overview-grid overview-grid-secondary">
      <article className="overview-panel"><Heading eyebrow="Capabilities" title="What agents need most" note="Prioritise the surface with the strongest demand signal." /><div className="overview-capability-list">{data.capabilities.slice(0, 5).map((capability) => <div key={capability.capability}><div><b>{capability.capability}</b><span>{capability.access ?? 'unknown'} · {capability.requests} requests</span></div><strong>{display(capability.conversionRate, '%')}</strong></div>)}{!data.capabilities.length ? <EmptyState title="No capability demand yet" body="Capability performance will appear after the first governed request." /> : null}</div><Link href="/capabilities" className="overview-link">Manage capabilities →</Link></article>
      <article className="overview-panel overview-next"><Heading eyebrow="Next best move" title="Improve the highest-signal gap" />{topCapability ? <p><b>{topCapability.capability}</b> is currently your highest-demand capability. Review its rules and conversion before adding more surface area.</p> : <p>Connect your business capabilities to start learning what agents need from you.</p>}<Link href={topCapability ? '/capabilities' : '/setup'} className="btn btn-primary">{topCapability ? 'Review capability' : 'Configure business'}</Link><Link href="/go-live" className="overview-link">View launch status →</Link></article>
    </section>

    <footer className="overview-footer"><span>Tenant-scoped AI analytics</span><span>Unknown data stays unknown</span><span>Latest available window</span></footer>
  </div>
}
