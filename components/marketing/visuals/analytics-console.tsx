import { Reveal } from '@/components/marketing/reveal'

/**
 * Analytics console: merchant-facing view of observed agent activity.
 *
 * Demonstration data only. Unknown/no-row states are never shown as zero.
 */
export function AnalyticsConsole() {
  const summary = [
    { label: 'Interactions', value: '12' },
    { label: 'Information retrieval', value: '7' },
    { label: 'Capability discovery', value: '3' },
    { label: 'Approvals and refusals', value: '2' },
  ] as const

  const chart = [
    { label: 'Mon', h: 22 },
    { label: 'Tue', h: 38 },
    { label: 'Wed', h: 28 },
    { label: 'Thu', h: 52 },
    { label: 'Fri', h: 44 },
    { label: 'Sat', h: 18 },
    { label: 'Sun', h: 34 },
  ] as const

  const breakdown = [
    { label: 'Read and write requests', value: '9 / 3' },
    { label: 'Approvals and refusals', value: '1 / 1' },
    { label: 'Execution attempts', value: '1' },
    { label: 'Execution outcomes', value: 'Unknown' },
  ] as const

  const events = [
    { type: 'Information retrieval', detail: 'Services page', status: 'Allowed' },
    { type: 'Capability discovery', detail: 'Consultation request', status: 'Allowed' },
    { type: 'Write request', detail: 'Consultation request', status: 'Requires confirmation' },
    { type: 'Refusal', detail: 'Account changes', status: 'Refused' },
  ] as const

  return (
    <Reveal delay={0} direction="up">
      <div className="overflow-hidden rounded-[14px] border border-ap-ink-soft bg-ap-ink text-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4 sm:px-7">
          <div>
            <p className="font-ap-mono text-[10px] uppercase tracking-[0.14em] text-white/55">Analytics console</p>
            <p className="mt-1 font-ap-display text-[18px] font-medium text-white">Agent activity overview</p>
          </div>
          <span className="rounded-[7px] border border-white/15 bg-white/5 px-2.5 py-1 font-ap-mono text-[9px] uppercase tracking-[0.12em] text-white/70">
            Demonstration data
          </span>
        </div>

        <div className="grid gap-px border-b border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
          {summary.map((item) => (
            <div key={item.label} className="bg-ap-ink px-5 py-4">
              <p className="font-ap-mono text-[9px] uppercase tracking-[0.12em] text-white/50">{item.label}</p>
              <p className="mt-2 font-ap-display text-[28px] font-medium leading-none text-white">{item.value}</p>
            </div>
          ))}
        </div>

        <div className="grid gap-6 p-5 sm:p-7 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
          <div className="min-w-0">
            <div className="flex items-center justify-between gap-3">
              <p className="font-ap-mono text-[10px] uppercase tracking-[0.14em] text-white/55">Activity chart</p>
              <p className="font-ap-mono text-[9px] uppercase tracking-[0.1em] text-white/40">Demonstration data</p>
            </div>
            <div className="mt-5 flex h-44 items-end gap-2 sm:gap-3">
              {chart.map((bar, i) => (
                <div key={bar.label} className="flex min-w-0 flex-1 flex-col items-center gap-2">
                  <div className="flex h-32 w-full items-end rounded-[6px] bg-white/5 px-1 pt-1">
                    <Reveal
                      variant="bar"
                      delay={70 + i * 70}
                      className="w-full rounded-[4px] bg-ap-brand"
                    >
                      <div style={{ height: `${bar.h}px` }} className="w-full" aria-hidden="true" />
                    </Reveal>
                  </div>
                  <span className="font-ap-mono text-[9px] uppercase tracking-[0.08em] text-white/40">{bar.label}</span>
                </div>
              ))}
            </div>
            <p className="mt-4 text-[11px] leading-relaxed text-white/45">
              Chart values are demonstration data. No live traffic or performance percentages are shown.
            </p>
          </div>

          <div className="min-w-0 rounded-[12px] border border-white/10 bg-white/[0.03] p-4">
            <p className="font-ap-mono text-[10px] uppercase tracking-[0.14em] text-white/55">Request-status breakdown</p>
            <dl className="mt-4 space-y-3">
              {breakdown.map((row) => (
                <div key={row.label} className="flex items-baseline justify-between gap-3 border-b border-white/8 pb-3 last:border-b-0 last:pb-0">
                  <dt className="text-[12px] text-white/65">{row.label}</dt>
                  <dd className={`font-ap-mono text-[11px] ${row.value === 'Unknown' ? 'text-white/45' : 'text-white'}`}>{row.value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-[11px] leading-relaxed text-white/45">Unknown means no observed row is available. No rows yet is never shown as zero.</p>
          </div>
        </div>

        <div className="border-t border-white/10 px-5 py-5 sm:px-7">
          <div className="flex items-center justify-between gap-3">
            <p className="font-ap-mono text-[10px] uppercase tracking-[0.14em] text-white/55">Recent events</p>
            <p className="font-ap-mono text-[9px] uppercase tracking-[0.1em] text-white/40">Demonstration data</p>
          </div>
          <ul className="mt-4 divide-y divide-white/8">
            {events.map((row) => (
              <li key={`${row.type}-${row.detail}`} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="text-[13px] text-white">{row.type}</p>
                  <p className="mt-0.5 text-[11px] text-white/45">{row.detail}</p>
                </div>
                <span className={`rounded-[7px] border px-2.5 py-1 font-ap-mono text-[9px] uppercase tracking-[0.08em] ${
                  row.status === 'Allowed'
                    ? 'border-ap-brand-line/40 bg-ap-brand-soft/20 text-[#AFC2FF]'
                    : row.status === 'Refused'
                      ? 'border-white/15 bg-white/5 text-white/60'
                      : 'border-ap-amber/30 bg-ap-amber-soft/10 text-[#F3C98A]'
                }`}>
                  {row.status}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[11px] leading-relaxed text-white/45">
            Observed rows only. No push means unknown, not zero. No AI traffic or search visibility is measured.
          </p>
        </div>
      </div>
    </Reveal>
  )
}
