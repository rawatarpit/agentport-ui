import { GatewayMark } from '@/components/marketing/graphics/gateway-mark'

export function HeroGatewayVisual() {
  return (
    <div className="relative overflow-hidden rounded-[28px] border border-[#DCE4F1] bg-[linear-gradient(180deg,#F7F8FA_0%,#EEF2F8_100%)] p-5 sm:p-7">
      <div className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#3157D5]/35 to-transparent" aria-hidden="true" />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:items-center lg:gap-5">
        <div className="rounded-[20px] border border-[#E3E8EF] bg-white p-5">
          <p className="font-ap-mono text-[11px] uppercase tracking-[0.16em] text-[#64748B]">AI agent</p>
          <div className="mt-5 space-y-3">
            <div className="rounded-2xl bg-[#F7F8FA] px-4 py-3 text-[14px] leading-6 text-[#172B50]">
              Find a business that can help with this request.
            </div>
            <div className="ml-auto max-w-[220px] rounded-2xl border border-[#D8E3F8] bg-[#EEF3FF] px-4 py-3 text-[14px] leading-6 text-[#172B50]">
              Can I see services and request a booking?
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center gap-3 lg:flex-col lg:gap-4">
          <span className="hidden h-px w-10 bg-[#B9C8E6] lg:block" aria-hidden="true" />
          <div className="relative flex h-[148px] w-[148px] items-center justify-center rounded-[28px] border border-[#D7E1F2] bg-[#101827]">
            <div className="absolute inset-3 rounded-[22px] border border-white/10" aria-hidden="true" />
            <GatewayMark tone="onNavy" className="relative z-10 h-auto w-[112px]" />
          </div>
          <span className="hidden h-px w-10 bg-[#B9C8E6] lg:block" aria-hidden="true" />
          <div className="flex items-center gap-2 font-ap-mono text-[10px] uppercase tracking-[0.16em] text-[#3157D5] lg:flex-col lg:gap-2">
            <span>Request</span>
            <svg viewBox="0 0 52 10" className="h-2.5 w-14 text-[#3157D5]" aria-hidden="true">
              <path d="M1 5h46m-4-4 4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>Rules</span>
          </div>
        </div>

        <div className="rounded-[20px] border border-[#E3E8EF] bg-white p-5">
          <p className="font-ap-mono text-[11px] uppercase tracking-[0.16em] text-[#64748B]">Your business</p>
          <div className="mt-5 space-y-3">
            {[
              { label: 'Selected information', value: 'Services, pricing, policies' },
              { label: 'Supported capability', value: 'Request a booking' },
              { label: 'Decision rule', value: 'Confirmation required' },
            ].map((row) => (
              <div key={row.label} className="flex items-start justify-between gap-4 border-b border-[#EDF1F6] pb-3 last:border-b-0 last:pb-0">
                <span className="text-[13px] leading-6 text-[#64748B]">{row.label}</span>
                <span className="text-right text-[13px] font-medium leading-6 text-[#172B50]">{row.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#E3E8EF] pt-4 text-[12px] text-[#64748B]">
        <span className="inline-flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-[#3157D5]" aria-hidden="true" />
          Selected access only
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-[#101827]" aria-hidden="true" />
          Rules applied before action
        </span>
      </div>
    </div>
  )
}
