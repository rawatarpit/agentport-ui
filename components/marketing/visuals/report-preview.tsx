/**
 * AgentPort Industry Intelligence report preview.
 * Explicitly illustrative sample data. No invented metrics presented as real.
 */
export function ReportPreview() {
  return (
    <div className="ap-panel-strong overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-ink-line px-5 py-4">
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ap-text-faint">
          industry intelligence report
        </span>
        <span className="rounded-full border border-amber/30 bg-amber/5 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-amber">
          Illustrative sample
        </span>
      </div>

      <div className="grid gap-5 p-5 sm:p-6 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'AI adoption',           value: '-', hint: 'sourced, dated' },
          { label: 'AI penetration',           value: '-', hint: 'sourced, dated' },
          { label: 'Discoverability',           value: '-', hint: 'public evidence' },
          { label: 'Confidence',           value: '-', hint: 'per finding' },
        ].map((item) => (
          <div key={item.label} className="border border-ink-line/60 rounded-[22px] p-4">
            <p className="label">{item.label}</p>
            <p className="mt-1 font-mono text-[20px] font-semibold text-ap-ink tabular-nums">
              {item.value}
            </p>
            <p className="mt-1 text-[11px] text-ap-text-faint">{item.hint}</p>
          </div>
        ))}
      </div>

      <div className="border-t border-ink-line px-5 py-4">
        <p className="label">Evidence lenses</p>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2 font-mono text-[12px]">
          {[
            'AI ecosystem',
            'Consumer behaviour',
            'Market signals',
            'Geographic intelligence',
            'Business implications',
          ].map((lens) => (
            <li key={lens} className="rounded-[16px] border border-ink-line/60 bg-ink/5 px-3 py-2 text-ap-text-dim">
              {lens}
            </li>
          ))}
        </ul>
      </div>

      <p className="border-t border-ink-line bg-ink/5 px-5 py-3 text-[11px] leading-relaxed text-ap-text-faint">
        A sourced preview built from public providers and your stated answers. Figures carry their source;
        anything without evidence stays unknown. Not a live report about your company; no AI traffic or
        search visibility is measured here.
      </p>
    </div>
  )
}
