export const CAPABILITIES = [
  {
    title: 'Check availability.',
    detail: 'Let an agent check open times or availability.',
    kind: 'Action',
  },
  {
    title: 'Request a booking.',
    detail: 'Let an agent send a booking request using your rules.',
    kind: 'Action',
  },
  {
    title: 'Request a service.',
    detail: 'Let an agent start a supported service request.',
    kind: 'Action',
  },
] as const

export function BusinessCapabilitiesVisual() {
  return (
    <div className="rounded-[28px] border border-[#E3E8EF] bg-white p-5 sm:p-6">
      <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="rounded-[22px] border border-[#DCE6F7] bg-[#F8FAFF] p-5">
          <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-[#3157D5]">Read</p>
          <p className="mt-4 text-[20px] font-medium leading-8 text-[#101827]">Get answers from your business.</p>
          <p className="mt-3 text-[14px] leading-7 text-[#64748B]">
            Agents can use the business information you choose to share.
          </p>
          <div className="mt-6 space-y-2" aria-hidden="true">
            <div className="rounded-[10px] bg-white/80 px-3 py-2 text-[12px] text-[#5F7396]">Services and details</div>
            <div className="rounded-[10px] bg-white/80 px-3 py-2 text-[12px] text-[#5F7396]">Hours and policies</div>
            <div className="rounded-[10px] bg-white/80 px-3 py-2 text-[12px] text-[#5F7396]">Contact info</div>
          </div>
        </div>

        <div className="space-y-3">
          <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-[#64748B]">Act</p>
          {CAPABILITIES.map((item) => (
            <div key={item.title} className="rounded-[20px] border border-[#E3E8EF] bg-[#FCFCFD] p-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[16px] font-medium text-[#101827]">{item.title}</p>
                  <p className="mt-2 text-[13px] leading-6 text-[#64748B]">{item.detail}</p>
                </div>
                <span className="rounded-full border border-[#D7E2F6] bg-white px-2.5 py-1 font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#3157D5]">
                  {item.kind}
                </span>
              </div>
            </div>
          ))}
          <div className="flex flex-wrap items-center gap-2 rounded-[14px] border border-[#DCE6F7] bg-[#F8FAFF] px-4 py-3 font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#3157D5]">
            <span>Request</span>
            <span aria-hidden="true">→</span>
            <span>Rule check</span>
            <span aria-hidden="true">→</span>
            <span>Allow / confirm / refuse</span>
          </div>
        </div>
      </div>
    </div>
  )
}
