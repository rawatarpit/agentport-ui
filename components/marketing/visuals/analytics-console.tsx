/**
 * Analytics console: what a merchant can read back from their own rows.
 *
 * Every metric renders as unknown until a row exists. There is no fabricated
 * trend, no invented count, and no claim about AI traffic or search visibility.
 */
export function AnalyticsConsole() {
  const metrics = [
    'Information retrieval',
    'Capability discovery',
    'Read requests',
    'Write requests',
    'Approvals',
    'Refusals',
    'Execution outcomes',
  ] as const

  return (
    <div className="overflow-hidden rounded-[20px] border border-ap-line bg-ap-bone shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ap-line px-5 py-4 sm:px-7">
        <div>
          <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-ap-text-faint">
            Activity view
          </p>
          <p className="mt-1 font-ap-display text-[16px] font-medium text-ap-ink">Observed rows only</p>
        </div>
        <span className="rounded-full border border-ap-amber/30 bg-ap-amber-soft px-3 py-1 font-ap-mono text-[10px] uppercase tracking-[0.12em] text-ap-amber">
          Illustrative sample
        </span>
      </div>

      <div className="grid gap-3 p-5 sm:grid-cols-2 sm:p-7 lg:grid-cols-4">
        {metrics.map((metric) => (
          <div key={metric} className="rounded-[14px] border border-ap-line p-4">
            <p className="font-ap-mono text-[10px] uppercase tracking-[0.12em] text-ap-text-faint">{metric}</p>
            <p className="mt-2 font-ap-display text-[26px] font-medium leading-none text-ap-text-faint">-</p>
            <p className="mt-2 font-ap-mono text-[10px] uppercase tracking-[0.1em] text-ap-text-faint">
              No rows yet
            </p>
          </div>
        ))}
      </div>

      <div className="border-t border-ap-line px-5 py-5 sm:px-7">
        <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-ap-text-faint">
          Recent activity
        </p>
        <ul className="mt-4 space-y-3">
          {[
            { type: 'Information retrieval', decision: 'Allowed', tone: 'brand' },
            { type: 'Capability discovery', decision: 'Allowed', tone: 'brand' },
            { type: 'Write request', decision: 'Confirmation required', tone: 'amber' },
            { type: 'Refused capability', decision: 'Refused', tone: 'danger' },
          ].map((row) => (
            <li
              key={row.type}
              className="flex flex-wrap items-center justify-between gap-2 border-b border-ap-line/60 pb-3 last:border-b-0 last:pb-0"
            >
              <span className="text-[13px] text-ap-text">{row.type}</span>
              <span
                className={`rounded-full border px-2.5 py-1 font-ap-mono text-[10px] uppercase tracking-[0.1em] ${
                  row.tone === 'brand'
                    ? 'border-ap-brand-line/40 bg-ap-brand-soft text-ap-brand-dark'
                    : row.tone === 'amber'
                      ? 'border-ap-amber/30 bg-ap-amber-soft text-ap-amber'
                      : 'border-ap-danger/30 bg-ap-danger-soft text-ap-danger'
                }`}
              >
                {row.decision}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <p className="border-t border-ap-line bg-ap-ink/5 px-5 py-5 text-[12px] leading-relaxed text-ap-text-faint sm:px-7">
        Metrics report observed activity rows, never inference. No AI traffic or search visibility is
        measured. With no push, the answer is unknown, not zero.
      </p>
    </div>
  )
}
