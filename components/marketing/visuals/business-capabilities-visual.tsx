export const CAPABILITIES = [
  {
    title: 'Check availability.',
    detail: 'An agent can request available times or capacity through a supported capability.',
    kind: 'Request',
  },
  {
    title: 'Request a booking.',
    detail: 'An agent can submit a booking request that follows the rules you define.',
    kind: 'Request',
  },
  {
    title: 'Request a service.',
    detail: 'An agent can ask to start a supported service process without broad system access.',
    kind: 'Request',
  },
] as const

export function BusinessCapabilitiesVisual() {
  return (
    <div className="rounded-[28px] border border-[#E3E8EF] bg-white p-5 sm:p-6">
      <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="rounded-[22px] border border-[#DCE6F7] bg-[#F8FAFF] p-5">
          <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-[#3157D5]">Information retrieval</p>
          <p className="mt-4 text-[18px] font-medium leading-8 text-[#101827]">Read selected facts.</p>
          <p className="mt-3 text-[14px] leading-7 text-[#64748B]">
            The agent receives business information the business has chosen to make accessible.
          </p>
          <div className="mt-6 space-y-2" aria-hidden="true">
            <div className="h-2 rounded-full bg-[#DCE8FB]" />
            <div className="h-2 w-4/5 rounded-full bg-[#E8EEF9]" />
            <div className="h-2 w-2/3 rounded-full bg-[#EEF2F8]" />
          </div>
        </div>

        <div className="space-y-3">
          <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-[#64748B]">Action requests</p>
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
            <span>Policy check</span>
            <span aria-hidden="true">→</span>
            <span>Allowed / confirm / refuse</span>
          </div>
          <p className="pt-2 text-[12px] leading-6 text-[#64748B]">
            Capabilities depend on what the business exposes and the rules it sets.
          </p>
        </div>
      </div>
    </div>
  )
}
