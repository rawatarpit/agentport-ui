/**
 * AgentPort analytics dashboard visual.
 * A premium analytics preview with clear hierarchy: primary metric, trend
 * chart, activity breakdown, and timeline. Illustrative data, clearly labelled.
 */
export function AnalyticsDashboard() {
  return (
    <div className="ap-panel-strong overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-ink-line px-5 py-4">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ap-text-faint">
            agent activity analytics
          </span>
          <p className="mt-1 text-[11px] text-ap-text-faint">
            Last 30 days · illustrative data
          </p>
        </div>
        <span className="rounded-full border border-amber/30 bg-amber/5 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-amber">
          Illustrative sample
        </span>
      </div>

      <div className="p-5 sm:p-6">
        {/* Primary metric */}
        <div className="rounded-[22px] border border-ink-line bg-ink/5 p-5 mb-6">
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-[40px] font-semibold leading-none tracking-[-0.03em] text-ap-ink tabular-nums">
              —
            </span>
            <span className="font-mono text-[13px] text-ap-text-faint">
              agent interactions
            </span>
          </div>
          <p className="mt-3 text-[12px] leading-relaxed text-ap-text-dim max-w-[64ch]">
            Agent interactions, information retrieval, capability discovery,
            read requests, write requests, approvals, refusals and execution
            outcomes — observed activity only. Where there is no data, the
            answer is unknown, never a healthy zero.
          </p>
        </div>

        {/* Trend chart */}
        <div className="mb-6">
          <p className="label mb-3">Activity trend</p>
          <div className="rounded-[22px] border border-ink-line bg-ink/5 p-5 h-[200px] flex items-end gap-2">
            {[2, 5, 3, 7, 4, 6, 8, 5, 3, 6, 4, 7].map((value, i) => (
              <div
                key={i}
                className="flex-1 flex flex-col items-center justify-end gap-1"
                style={{ flexBasis: `${value * 8}%` }}
              >
                <div className="w-full bg-ap-brand rounded-t-[4px]" />
                <span className="text-[10px] font-mono text-ap-text-faint">{i % 3 === 0 ? 'wk' : ''}</span>
              </div>
            ))}
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-ap-text-dim">
            Trend over the last 12 weeks. Values are illustrative and labelled
            as such; no AI traffic or search visibility is measured.
          </p>
        </div>

        {/* Activity breakdown */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'Information retrieval', value: '—' },
            { label: 'Capability discovery', value: '—' },
            { label: 'Read requests', value: '—' },
            { label: 'Write requests', value: '—' },
            { label: 'Approvals', value: '—' },
            { label: 'Refused requests', value: '—' },
            { label: 'Execution outcomes', value: '—' },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-[20px] border border-ink-line/60 p-4"
            >
              <p className="label mb-1">{item.label}</p>
              <p className="font-mono text-[20px] font-semibold text-ap-ink tabular-nums">
                {item.value}
              </p>
            </div>
          ))}
        </div>
      </div>

      <p className="border-t border-ink-line bg-ink/5 px-5 py-3 text-[11px] leading-relaxed text-ap-text-faint mt-auto">
        Metrics report observed activity rows, never inference. Zero installs
        is a fact; zero staleness with no push would be a fabrication.
      </p>
    </div>
  )
}
