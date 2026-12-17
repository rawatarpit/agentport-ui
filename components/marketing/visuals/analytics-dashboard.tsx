/**
 * AgentPort analytics dashboard visual.
 * Premium software interface with clear hierarchy: primary metric, trend
 * chart, activity breakdown, timeline. Illustrative data, clearly labelled.
 * Metrics report observed activity only; no push means unknown, never zero.
 */
export function AnalyticsDashboard() {
  const metrics = [
    { label: 'Agent interactions', value: '-' },
    { label: 'Information retrieval', value: '-' },
    { label: 'Capability discovery', value: '-' },
    { label: 'Read requests', value: '-' },
    { label: 'Write requests', value: '-' },
    { label: 'Approvals', value: '-' },
    { label: 'Refusals', value: '-' },
    { label: 'Execution outcomes', value: '-' },
  ] as const

  return (
    <div className="rounded-[24px] border border-ap-line bg-ap-bone shadow-card overflow-hidden flex flex-col h-[700px]">
      {/* Dashboard header */}
      <div className="border-b border-ap-line px-7 py-6 bg-ap-ink/5">
        <div className="flex items-center justify-between gap-3 mb-2">
          <span className="font-ap-mono text-[10px] uppercase tracking-[0.14em] text-ap-text-faint">
            agent activity analytics
          </span>
          <span className="rounded-full border border-ap-amber/30 bg-ap-amber-soft px-2.5 py-0.5 font-ap-mono text-[10px] uppercase tracking-[0.14em] text-ap-amber">
            Illustrative sample
          </span>
        </div>
        <h3 className="font-ap-display text-[20px] font-semibold leading-tight tracking-[-0.02em] text-ap-ink">
          Activity overview - last 30 days
        </h3>
        <p className="mt-2 text-[12px] leading-relaxed text-ap-text-dim">
          Observe what agents discover, retrieve, request and where each
          operation ends. Sample values; not actual customer analytics.
        </p>
      </div>

      <div className="flex-1 p-7 sm:p-9 overflow-y-auto">
        {/* Primary metric */}
        <div className="rounded-[18px] border border-ap-line bg-ap-brand-soft p-7 mb-9">
          <div className="flex items-baseline gap-2">
            <span className="font-ap-display text-[40px] font-semibold leading-none tracking-[-0.03em] text-ap-brand-dark tabular-nums">-</span>
            <span className="font-ap-mono text-[13px] font-semibold text-ap-brand-dark">agent interactions</span>
          </div>
          <p className="mt-4 text-[12px] leading-relaxed text-ap-text-dim max-w-[64ch]">
            Agent interactions, information retrieval, capability discovery,
            read requests, write requests, approvals, refusals and execution
            outcomes - observed activity only. Where there is no data, the
            answer is unknown, never a healthy zero.
          </p>
        </div>

        {/* Trend chart */}
        <div className="mb-9">
          <div className="flex items-baseline justify-between mb-4">
            <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-ap-text-faint">Activity trend</p>
            <span className="font-ap-mono text-[11px] text-ap-text-faint">Last 12 weeks</span>
          </div>
          <div className="rounded-[18px] border border-ap-line bg-ap-ink p-6 h-[190px] flex items-end gap-2">
            {[
              { w: 'w-1/12', v: 4 },
              { w: 'w-1/12', v: 7 },
              { w: 'w-1/12', v: 5 },
              { w: 'w-1/12', v: 9 },
              { w: 'w-1/12', v: 6 },
              { w: 'w-1/12', v: 8 },
              { w: 'w-1/12', v: 10 },
              { w: 'w-1/12', v: 7 },
              { w: 'w-1/12', v: 5 },
              { w: 'w-1/12', v: 9 },
              { w: 'w-1/12', v: 6 },
              { w: 'w-1/12', v: 8 },
            ].map((bar, i) => (
              <div key={i} className={bar.w + ' flex flex-col items-center justify-end gap-1.5'}>
                <div className="w-full rounded-t-[6px] bg-ap-brand" style={{ height: `${bar.v * 9}%` }} />
                <span className="text-[10px] font-ap-mono text-ap-text-dim">{i % 3 === 0 ? 'wk' : ''}</span>
              </div>
            ))}
          </div>
          <p className="mt-3 text-[11px] leading-relaxed text-ap-text-dim">
            Trend over the last 12 weeks. Sample values; not a measurement of
            your market. No AI traffic or search visibility is measured.
          </p>
        </div>

        {/* Activity breakdown */}
        <div className="grid gap-4 sm:grid-cols-4 mb-9">
          {metrics.map((m) => (
            <div key={m.label} className="rounded-[16px] border border-ap-line p-5">
              <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-ap-text-faint mb-2">{m.label}</p>
              <p className="font-ap-display text-[22px] font-semibold text-ap-ink tabular-nums">{m.value}</p>
            </div>
          ))}
        </div>

        {/* Timeline */}
        <div className="rounded-[18px] border border-ap-line bg-ap-ink p-6">
          <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-ap-text-faint mb-5">Recent activity</p>
          <div className="space-y-3 font-ap-mono text-[12px]">
            {[
              { t: '10:14', a: 'research agent', act: 'retrieved service details', s: 'allow', c: 'text-ap-brand' },
              { t: '09:42', a: 'booking agent', act: 'requested consultation', s: 'held', c: 'text-ap-amber' },
              { t: '09:10', a: 'shopping assistant', act: 'checked availability', s: 'allow', c: 'text-ap-brand' },
              { t: '08:55', a: 'research agent', act: 'requested account deletion', s: 'refused', c: 'text-ap-danger' },
            ].map((e) => (
              <div key={e.t} className="flex items-center gap-4 border-b border-ap-line/40 pb-3 last:border-b-0 last:pb-0">
                <span className="w-[56px] shrink-0 text-[11px] text-ap-text-faint">{e.t}</span>
                <span className="text-[11px] text-ap-text">{e.a}</span>
                <span className="text-[11px] text-ap-text-dim">{e.act}</span>
                <span className={`ml-auto shrink-0 font-ap-mono text-[10px] font-semibold uppercase tracking-[0.1em] ${e.c}`}>{e.s}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <p className="border-t border-ap-line bg-ap-ink/5 px-7 py-5 text-[11px] leading-relaxed text-ap-text-faint mt-auto">
        Metrics report observed activity rows, never inference. Zero installs is
        a fact; zero staleness with no push would be a fabrication. Sample
        values; not real customer data.
      </p>
    </div>
  )
}
