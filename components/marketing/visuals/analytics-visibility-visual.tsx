const ROWS = [
  { label: 'Information requests', value: 'Observed count', note: 'Recorded when requests are received.' },
  { label: 'Capability requests', value: 'Observed count', note: 'Tracked by capability and outcome.' },
  { label: 'Policy decisions', value: 'Allowed / confirmation / refused', note: 'Decision recorded before execution.' },
  { label: 'Execution outcomes', value: 'Recorded separately', note: 'Approval is not the same as success.' },
]

export function AnalyticsVisibilityVisual() {
  return (
    <div className="rounded-[24px] border border-[#DCE4F1] bg-white p-6 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E3E8EF] pb-5">
        <div>
          <p className="font-ap-mono text-[11px] uppercase tracking-[0.16em] text-[#64748B]">Activity record</p>
          <p className="mt-2 text-[14px] text-[#64748B]">Observed interactions, not assumptions.</p>
        </div>
        <div className="rounded-full border border-[#E3E8EF] bg-[#F7F8FA] px-3 py-1 text-[11px] text-[#64748B]">
          Unknown when no data is received
        </div>
      </div>

      <div className="mt-5 space-y-3">
        {ROWS.map((row) => (
          <div key={row.label} className="grid gap-3 rounded-[16px] border border-[#E3E8EF] bg-[#FBFCFE] px-4 py-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] sm:items-center">
            <div>
              <p className="text-[15px] font-medium text-[#101827]">{row.label}</p>
              <p className="mt-1 text-[13px] leading-6 text-[#64748B]">{row.note}</p>
            </div>
            <div className="flex items-center justify-between gap-4 rounded-[12px] bg-white px-4 py-3 sm:justify-end">
              <span className="text-[13px] text-[#172B50]">{row.value}</span>
              <span className="font-ap-mono text-[10px] uppercase tracking-[0.14em] text-[#94A3B8]">Recorded</span>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-5 grid gap-3 border-t border-[#E3E8EF] pt-5 sm:grid-cols-3">
        {['No invented activity', 'No guessed totals', 'Unknown stays unknown'].map((item) => (
          <div key={item} className="rounded-[14px] bg-[#F7F8FA] px-4 py-3 text-[12px] leading-6 text-[#64748B]">
            {item}
          </div>
        ))}
      </div>
    </div>
  )
}
