const CAPABILITIES = [
  {
    name: 'Check availability.',
    detail: 'Let an agent ask for open times or available options.',
    type: 'Read',
    rule: 'Allowed with rules',
  },
  {
    name: 'Request a booking.',
    detail: 'Let an agent submit a booking request for a person.',
    type: 'Action',
    rule: 'Confirmation required',
  },
  {
    name: 'Request a service.',
    detail: 'Let an agent request a service or callback.',
    type: 'Action',
    rule: 'Confirmation required',
  },
]

export function BusinessCapabilitiesVisual() {
  return (
    <div className="rounded-[24px] border border-[#DCE4F1] bg-white p-6 sm:p-7">
      <div className="flex items-center justify-between gap-4 border-b border-[#E3E8EF] pb-5">
        <div>
          <p className="font-ap-mono text-[11px] uppercase tracking-[0.16em] text-[#64748B]">Capability catalogue</p>
          <p className="mt-2 text-[14px] text-[#64748B]">Supported actions, clearly defined.</p>
        </div>
        <span className="rounded-full border border-[#E3E8EF] bg-[#F7F8FA] px-3 py-1 text-[11px] text-[#64748B]">No unrestricted access</span>
      </div>
      <div className="mt-5 space-y-3">
        {CAPABILITIES.map((item) => (
          <div key={item.name} className="rounded-[18px] border border-[#E3E8EF] bg-[#FBFCFE] p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-[16px] font-medium text-[#101827]">{item.name}</p>
                <p className="mt-1 text-[13px] leading-6 text-[#64748B]">{item.detail}</p>
              </div>
              <span className={`rounded-full px-3 py-1 text-[11px] font-medium ${item.type === 'Read' ? 'bg-[#EEF3FF] text-[#3157D5]' : 'bg-[#F2F4F8] text-[#172B50]'}`}>
                {item.type}
              </span>
            </div>
            <div className="mt-4 flex items-center gap-2 text-[12px] text-[#64748B]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#3157D5]" aria-hidden="true" />
              <span>{item.rule}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
