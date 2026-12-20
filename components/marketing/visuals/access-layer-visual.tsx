import { GatewayMark } from '@/components/marketing/graphics/gateway-mark'

const LEFT = ['Questions', 'Information requests', 'Capability requests']
const RIGHT_INFO = ['Services', 'Pricing', 'Locations', 'Policies']
const RIGHT_CAPS = ['Check availability', 'Request a booking', 'Request a service']
const RULES = ['Allowed', 'Requires confirmation', 'Refused']

export function AccessLayerVisual() {
  return (
    <div className="rounded-[28px] border border-[#DCE4F1] bg-[#F7F8FA] p-5 sm:p-8">
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(280px,0.9fr)_minmax(0,1fr)] xl:items-center">
        <div className="rounded-[22px] border border-[#E3E8EF] bg-white p-6">
          <p className="font-ap-mono text-[11px] uppercase tracking-[0.16em] text-[#64748B]">AI agents</p>
          <p className="mt-3 font-ap-display text-[24px] font-semibold tracking-[-0.02em] text-[#101827]">Requests from outside your business</p>
          <div className="mt-6 space-y-3">
            {LEFT.map((item) => (
              <div key={item} className="flex items-center gap-3 rounded-xl border border-[#EDF1F6] bg-[#F7F8FA] px-4 py-3">
                <span className="h-2 w-2 rounded-full bg-[#3157D5]" aria-hidden="true" />
                <span className="text-[14px] text-[#172B50]">{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative">
          <div className="hidden xl:block absolute left-[-20px] top-1/2 h-px w-5 bg-[#B9C8E6]" aria-hidden="true" />
          <div className="hidden xl:block absolute right-[-20px] top-1/2 h-px w-5 bg-[#B9C8E6]" aria-hidden="true" />
          <div className="rounded-[24px] border border-[#22304A] bg-[#101827] p-6 text-white">
            <div className="flex items-center justify-between gap-4">
              <p className="font-ap-mono text-[11px] uppercase tracking-[0.16em] text-[#9CB4F0]">AgentPort</p>
              <span className="rounded-full border border-white/15 px-3 py-1 text-[10px] uppercase tracking-[0.14em] text-[#CBD5E1]">Gateway</span>
            </div>
            <div className="mt-6 flex justify-center">
              <GatewayMark tone="onNavy" className="h-auto w-[180px]" />
            </div>
            <p className="mt-6 text-center font-ap-display text-[24px] font-semibold tracking-[-0.02em]">Controlled access layer</p>
            <div className="mt-6 border-t border-white/10 pt-5">
              <p className="font-ap-mono text-[10px] uppercase tracking-[0.16em] text-[#94A3B8]">Rules and policies</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {RULES.map((rule) => (
                  <span key={rule} className="rounded-full border border-white/12 bg-white/5 px-3 py-1.5 text-[11px] text-[#E2E8F0]">
                    {rule}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-[22px] border border-[#E3E8EF] bg-white p-6">
          <p className="font-ap-mono text-[11px] uppercase tracking-[0.16em] text-[#64748B]">Your business</p>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-1">
            <div>
              <p className="text-[13px] font-medium text-[#101827]">Business information</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {RIGHT_INFO.map((item) => (
                  <span key={item} className="rounded-full bg-[#F0F4FA] px-3 py-1.5 text-[12px] text-[#172B50]">{item}</span>
                ))}
              </div>
            </div>
            <div>
              <p className="text-[13px] font-medium text-[#101827]">Business capabilities</p>
              <div className="mt-3 space-y-2">
                {RIGHT_CAPS.map((item) => (
                  <div key={item} className="rounded-xl border border-[#EDF1F6] px-3 py-2.5 text-[13px] text-[#172B50]">{item}</div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
