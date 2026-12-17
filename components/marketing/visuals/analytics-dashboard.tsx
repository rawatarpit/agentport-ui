/**
 * AgentPort analytics dashboard visual.
 * Illustrative data, clearly labelled. Metrics report observed activity only;
 * where there is no data, the answer is unknown, never a healthy zero.
 */
export function AnalyticsDashboard() {
  const metrics = [
    { label: 'Agent interactions', value: '-', hint: 'observed' },
    { label: 'Information retrieval', value: '-', hint: 'observed' },
    { label: 'Capability discovery', value: '-', hint: 'observed' },
    { label: 'Read requests', value: '-', hint: 'observed' },
    { label: 'Write requests', value: '-', hint: 'observed' },
    { label: 'Approvals', value: '-', hint: 'observed' },
    { label: 'Refused requests', value: '-', hint: 'observed' },
    { label: 'Execution outcomes', value: '-', hint: 'observed' },
  ]

  return (
    <div className="ap-panel-strong overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-ink-line px-5 py-4">
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ap-text-faint">
          agent activity analytics
        </span>
        <span className="rounded-full border border-amber/30 bg-amber/5 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-amber">
          Illustrative sample
        </span>
      </div>

      <div className="grid gap-4 p-5 sm:p-6 sm:grid-cols-4 lg:grid-cols-8">
        {metrics.map((m) => (
          <div key={m.label} className="rounded-[22px] border border-ink-line/60 p-4">
            <p className="label">{m.label}</p>
            <p className="mt-1 font-mono text-[20px] font-semibold text-ap-ink tabular-nums">
              {m.value}
            </p>
            <p className="mt-1 text-[11px] text-ap-text-faint">{m.hint}</p>
          </div>
        ))}
      </div>

      <p className="border-t border-ink-line bg-ink/5 px-5 py-3 text-[11px] leading-relaxed text-ap-text-faint mt-4">
        Agent interactions, retrieval, discovery, read and write requests,
        approvals, refusals and outcomes, read from your own rows. No push means
        unknown, never zero. No AI traffic or search visibility is measured here.
      </p>
    </div>
  )
}
