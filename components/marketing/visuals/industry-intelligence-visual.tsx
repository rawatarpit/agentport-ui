export function IndustryIntelligenceVisual() {
  return (
    <div className="rounded-[24px] border border-[#DCE4F1] bg-white p-6 sm:p-7">
      <div className="flex items-start justify-between gap-4 border-b border-[#E3E8EF] pb-5">
        <div>
          <p className="font-ap-mono text-[11px] uppercase tracking-[0.16em] text-[#64748B]">Research brief</p>
          <h3 className="mt-3 font-ap-display text-[28px] font-semibold tracking-[-0.03em] text-[#101827]">Industry Intelligence Report</h3>
          <p className="mt-2 text-[14px] leading-6 text-[#64748B]">Built from public sources and the context you provide.</p>
        </div>
        <span className="rounded-full bg-[#F7F8FA] px-3 py-1 text-[11px] text-[#64748B]">Evidence based</span>
      </div>

      <div className="mt-5 space-y-0">
        {[
          { label: 'Market context', status: 'Sourced' },
          { label: 'Customer behaviour signals', status: 'Sourced' },
          { label: 'Competitive patterns', status: 'Sourced' },
          { label: 'Opportunity areas', status: 'Assessed' },
          { label: 'Unknowns and gaps', status: 'Marked unknown' },
        ].map((row) => (
          <div key={row.label} className="flex items-center justify-between gap-4 border-b border-[#EDF1F6] py-4 last:border-b-0 last:pb-0">
            <div className="flex items-center gap-3">
              <span className="font-ap-mono text-[10px] text-[#3157D5]">0{['Market context', 'Customer behaviour signals', 'Competitive patterns', 'Opportunity areas', 'Unknowns and gaps'].indexOf(row.label) + 1}</span>
              <span className="text-[14px] text-[#172B50]">{row.label}</span>
            </div>
            <span className="text-[11px] uppercase tracking-[0.12em] text-[#64748B]">{row.status}</span>
          </div>
        ))}
      </div>

      <div className="mt-6 rounded-[16px] border border-[#E3E8EF] bg-[#F7F8FA] p-4">
        <p className="text-[13px] leading-6 text-[#64748B]">
          <span className="font-medium text-[#172B50]">Boundary:</span> No invented metrics. Missing evidence stays unknown.
        </p>
      </div>
    </div>
  )
}
