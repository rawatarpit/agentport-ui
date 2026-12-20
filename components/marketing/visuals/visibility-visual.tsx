const EVENTS = [
  { label: 'Information access', detail: 'A selected service description was returned.', state: 'Observed' },
  { label: 'Capability request', detail: 'An availability check was requested.', state: 'Observed' },
  { label: 'Policy decision', detail: 'The request required confirmation.', state: 'Recorded' },
  { label: 'Execution attempt', detail: 'The supported action was attempted.', state: 'Recorded' },
  { label: 'Outcome', detail: 'The result was recorded separately.', state: 'Recorded' },
] as const

export function VisibilityVisual() {
  return (
    <div className="rounded-[28px] border border-[#E3E8EF] bg-white p-5 sm:p-6">
      <div className="flex items-center justify-between gap-4 border-b border-[#E3E8EF] pb-4">
        <div>
          <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-[#64748B]">Observed activity</p>
          <p className="mt-2 text-[14px] leading-7 text-[#64748B]">Records show what was observed. Unknown stays unknown.</p>
        </div>
        <span className="rounded-full border border-[#E3E8EF] bg-[#F8FAFC] px-3 py-1.5 font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#64748B]">No sample metrics</span>
      </div>
      <div className="mt-5 space-y-3">
        {EVENTS.map((event) => (
          <div key={event.label} className="grid gap-3 rounded-[18px] border border-[#E8EDF4] bg-[#FCFCFD] px-4 py-4 sm:grid-cols-[180px_minmax(0,1fr)_auto] sm:items-center">
            <p className="text-[14px] font-medium text-[#101827]">{event.label}</p>
            <p className="text-[13px] leading-6 text-[#64748B]">{event.detail}</p>
            <span className="justify-self-start rounded-full bg-[#F3F6FA] px-2.5 py-1 font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#64748B]">{event.state}</span>
          </div>
        ))}
      </div>
      <p className="mt-4 text-[12px] leading-6 text-[#64748B]">
        This illustration shows record types, not live customer activity or measured totals.
      </p>
    </div>
  )
}
