const ITEMS = [
  { title: 'Business profile', note: 'Name, category, locations, and service area.', selected: true },
  { title: 'Products and services', note: 'What the business offers and how it is described.', selected: true },
  { title: 'Business policies', note: 'Hours, booking rules, and service conditions.', selected: true },
  { title: 'Contact information', note: 'Public contact channels and response paths.', selected: true },
  { title: 'Operating information', note: 'Availability windows and service coverage.', selected: true },
  { title: 'Internal records', note: 'Private systems and information not selected for access.', selected: false },
] as const

export function BusinessInformationVisual() {
  return (
    <div className="grid gap-5 rounded-[28px] border border-[#E3E8EF] bg-[#FCFCFD] p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E3E8EF] pb-4">
        <div>
          <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-[#64748B]">Knowledge boundary</p>
          <p className="mt-2 text-[15px] leading-7 text-[#172B50]">Selected information can be made accessible. The rest stays outside.</p>
        </div>
        <div className="rounded-full border border-[#D7E2F6] bg-[#F4F8FF] px-3 py-1.5 font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#3157D5]">
          Controlled selection
        </div>
      </div>

      <div className="grid gap-2">
        <p className="px-1 font-ap-mono text-[10px] uppercase tracking-[0.1em] text-[#64748B]">Selected for agent access</p>
        {ITEMS.filter((item) => item.selected).map((item) => (
          <div
            key={item.title}
            className="grid gap-3 rounded-[18px] border border-[#CFE0D4] bg-white px-4 py-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center"
          >
            <div>
              <p className="text-[15px] font-medium text-[#101827]">{item.title}</p>
              <p className="mt-1 text-[13px] leading-6 text-[#64748B]">{item.note}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#3E8B5A]" aria-hidden="true" />
              <span className="font-ap-mono text-[10px] uppercase tracking-[0.1em] text-[#3E7B58]">Selected for access</span>
            </div>
          </div>
        ))}
      </div>

      <div className="border-t border-dashed border-[#DCE4EE] pt-4">
        <p className="px-1 font-ap-mono text-[10px] uppercase tracking-[0.1em] text-[#8A7B7B]">Outside access</p>
        <div className="mt-2 grid gap-2">
          {ITEMS.filter((item) => !item.selected).map((item) => (
            <div
              key={item.title}
              className="grid gap-3 rounded-[18px] border border-[#E6D8D8] bg-[#FAF7F7] px-4 py-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center"
            >
              <div>
                <p className="text-[15px] font-medium text-[#6B7280]">{item.title}</p>
                <p className="mt-1 text-[13px] leading-6 text-[#8A7B7B]">{item.note}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#C9A3A3]" aria-hidden="true" />
                <span className="font-ap-mono text-[10px] uppercase tracking-[0.1em] text-[#9A7A7A]">Outside access</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
