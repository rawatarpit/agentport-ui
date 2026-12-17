/**
 * AgentAnalyticsShowcase — section 6 visual.
 * Wide dashboard preview: primary metric, trend chart, activity breakdown,
 * recent event timeline. Illustrative data, clearly labelled.
 */
export function AgentAnalyticsShowcase() {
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
    <div className="relative rounded-[32px] border border-ap-line bg-ap-bone shadow-card overflow-hidden p-10 sm:p-14">
      <div className="relative z-10">
        <div className="flex items-baseline justify-between mb-6">
          <div>
            <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-ap-text-faint">Visibility and governance</p>
            <h3 className="font-ap-display text-[clamp(2rem,4vw,3rem)] font-semibold leading-tight tracking:[-0.02em] text-ap-ink mb-4">
              See how AI agents interact with your business.
            </h3>
            <p className="ap-body text-lg leading-relaxed text-ap-text-dim max-w-[52ch] mb-8">
              Understand what agents discover, which information they retrieve,
              what actions they request and what happens next.
            </p>
          </div>
          <span className="rounded-full border border-ap-amber/30 bg-ap-amber-soft px-3 py-1 font-ap-mono text-[10px] uppercase tracking-[0.14em] text-ap-amber">
            Illustrative sample
          </span>
        </div>

        {/* Primary metric */}
        <div className="rounded-[20px] border border-ap-line bg-ap-brand-soft p-8 mb-10">
          <div className="flex items-baseline gap-2">
            <span className="font-ap-display text-[48px] font-semibold leading-none tracking:[-0.03em] text-ap-brand-dark tabular-nums">-</span>
            <span className="font-ap-mono text-[14px] font-semibold text-ap-brand-dark">agent interactions</span>
          </div>
          <p className="mt-5 text-[13px] leading-relaxed text-ap-text-dim max-w-[64ch]">
            Metrics report observed activity rows, never inference. Zero installs
            is a fact; zero staleness with no push would be a fabrication. No AI
            traffic or search visibility is measured.
          </p>
        </div>

        <div className="grid gap-8">
          {/* Trend chart */}
          <div className="lg:col-span-2 rounded-[20px] border border-ap-line bg-ap-ink p-6">
            <div className="flex items-baseline justify-between mb-5">
              <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-ap-text-faint">Activity trend</p>
              <span className="font-ap-mono text-[11px] text-ap-text-faint">Last 12 weeks</span>
            </div>
            <div className="rounded-[18px] border border-ap-line bg-ap-bone p-5 h-[200px] flex items-end gap-2">
              {[
                { v: 4 }, { v: 7 }, { v: 5 }, { v: 9 }, { v: 6 },
                { v: 8 }, { v: 10 }, { v: 7 }, { v: 5 }, { v: 9 },
                { v: 6 }, { v: 8 },
              ].map((bar, i) => (
                <div key={i} className="flex-1 flex flex-col items-center justify-end gap-1.5">
                  <div className="w-full rounded-t-[6px] bg-ap-brand" style={{ height: `${bar.v * 9}%` }} />
                  <span className="text-[10px] font-ap-mono text-ap-text-dim">{i % 3 === 0 ? 'wk' : ''}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Activity breakdown */}
          <div className="grid gap-6 sm:grid-cols-4">
            {metrics.map((m) => (
              <div key={m.label} className="rounded-[16px] border border-ap-line p-5">
                <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-ap-text-faint mb-2">{m.label}</p>
                <p className="font-ap-display text-[24px] font-semibold text-ap-ink tabular-nums">{m.value}</p>
              </div>
            ))}
          </div>

          {/* Timeline */}
          <div className="lg:col-span-2 rounded-[20px] border border-ap-line bg-ap-ink p-6">
            <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-ap-text-faint mb-5">Recent activity</p>
            <div className="space-y-3 font-ap-mono text-[12px]">
              {[
                { t: '10:14', a: 'Research agent', act: 'Retrieved service details', s: 'allow', c: 'text-ap-brand' },
                { t: '09:42', a: 'Booking agent', act: 'Requested consultation', s: 'held', c: 'text-ap-amber' },
                { t: '09:10', a: 'Shopping assistant', act: 'Checked availability', s: 'allow', c: 'text-ap-brand' },
                { t: '08:55', a: 'Research agent', act: 'Requested account deletion', s: 'refused', c: 'text-ap-danger' },
              ].map((e) => (
                <div key={e.t} className="flex items-center gap-4 border-b border-ap-line/40 pb-3 last:border-b-0 last:pb-0">
                  <span className="w-[64px] shrink-0 text-[11px] text-ap-text-faint">{e.t}</span>
                  <span className="text-[11px] text-ap-text">{e.a}</span>
                  <span className="text-[11px] text-ap-text-dim">{e.act}</span>
                  <span className={`ml-auto shrink-0 font-ap-mono text-[10px] font-semibold uppercase tracking-[0.1em] ${e.c}`}>{e.s}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <p className="mt-8 border-t border-ap-line bg-ap-ink/5 pt-6 text-[11px] leading-relaxed text-ap-text-faint font-ap-mono">
        Metrics report observed activity rows, never inference. Zero installs is
        a fact; zero staleness with no push would be a fabrication. Sample
        values; not real customer data.
      </p>
    </div>
  )
}
