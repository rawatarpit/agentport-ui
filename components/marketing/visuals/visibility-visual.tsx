const EVENTS = [
  { label: 'Information access', detail: 'A selected service description was returned.', state: 'Observed' },
  { label: 'Capability request', detail: 'An availability check was requested.', state: 'Observed' },
  { label: 'Policy decision', detail: 'The request required confirmation.', state: 'Recorded' },
  { label: 'Execution attempt', detail: 'The supported action was attempted.', state: 'Recorded' },
  { label: 'Outcome', detail: 'The result was recorded separately.', state: 'Recorded' },
] as const

export function VisibilityVisual() {
  return (
    <div className="rounded-[28px] border border-[#DCE4F0] bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E3E8EF] pb-4">
        <div>
          <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-[#64748B]">Observed activity</p>
          <p className="mt-2 max-w-[560px] text-[14px] leading-7 text-[#64748B]">
            Records show what was observed. Unknown stays unknown.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="rounded-full border border-[#E3E8EF] bg-[#F8FAFC] px-3 py-1.5 font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#64748B]">
            Recorded outcomes
          </span>
          <span className="rounded-full border border-[#D7E2F6] bg-[#F4F8FF] px-3 py-1.5 font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#3157D5]">
            Record types
          </span>
        </div>
      </div>

      <div className="mt-5 overflow-hidden rounded-[20px] border border-[#E8EDF4]">
        <div className="hidden grid-cols-[180px_minmax(0,1fr)_120px] gap-4 border-b border-[#E8EDF4] bg-[#F8FAFC] px-4 py-3 font-ap-mono text-[10px] uppercase tracking-[0.1em] text-[#64748B] sm:grid">
          <span>Event</span>
          <span>Record</span>
          <span>Status</span>
        </div>
        <div className="divide-y divide-[#E8EDF4] bg-[#FCFCFD]">
          {EVENTS.map((event) => (
            <div key={event.label} className="grid gap-2 px-4 py-4 sm:grid-cols-[180px_minmax(0,1fr)_120px] sm:items-center sm:gap-4">
              <p className="text-[14px] font-medium text-[#101827]">{event.label}</p>
              <p className="text-[13px] leading-6 text-[#64748B]">{event.detail}</p>
              <span className="justify-self-start rounded-full bg-[#F3F6FA] px-2.5 py-1 font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#64748B]">
                {event.state}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[12px] leading-6 text-[#64748B]">
        <p>This illustration shows record types, not live customer activity or measured totals.</p>
        <p className="text-[#5F6F86]">Approval is not execution.</p>
      </div>
    </div>
  )
}
