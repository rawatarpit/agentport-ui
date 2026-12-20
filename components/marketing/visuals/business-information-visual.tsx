const ITEMS = [
  { name: 'Services', detail: 'What you offer and who it is for', selected: true },
  { name: 'Pricing', detail: 'Plans, ranges, or pricing rules you choose to share', selected: true },
  { name: 'Locations', detail: 'Where you operate and serve customers', selected: true },
  { name: 'Hours', detail: 'Opening times and availability windows', selected: true },
  { name: 'Policies', detail: 'Returns, cancellations, terms, and service rules', selected: true },
  { name: 'FAQ', detail: 'Common questions and clear answers', selected: true },
]

export function BusinessInformationVisual() {
  return (
    <div className="rounded-[24px] border border-[#DCE4F1] bg-white p-6 sm:p-7">
      <div className="flex items-center justify-between gap-4 border-b border-[#E3E8EF] pb-5">
        <div>
          <p className="font-ap-mono text-[11px] uppercase tracking-[0.16em] text-[#64748B]">Information sources</p>
          <p className="mt-2 text-[14px] text-[#64748B]">Select what compatible AI agents can access.</p>
        </div>
        <span className="rounded-full bg-[#EEF3FF] px-3 py-1 text-[11px] font-medium text-[#3157D5]">Selected by you</span>
      </div>
      <div className="mt-5 space-y-3">
        {ITEMS.map((item) => (
          <div key={item.name} className="flex items-start gap-4 rounded-[16px] border border-[#E3E8EF] bg-[#FBFCFE] px-4 py-4">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-[6px] border border-[#3157D5] bg-[#3157D5] text-white">
              <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden="true">
                <path d="M3 8.2 6.4 11.5 13 4.8" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <p className="text-[15px] font-medium text-[#101827]">{item.name}</p>
                <span className="text-[11px] uppercase tracking-[0.12em] text-[#64748B]">Available</span>
              </div>
              <p className="mt-1 text-[13px] leading-6 text-[#64748B]">{item.detail}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
