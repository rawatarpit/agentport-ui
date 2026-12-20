import { GatewayMark } from '@/components/marketing/graphics/gateway-mark'

export function DiscoveryShiftVisual() {
  return (
    <div className="grid gap-6">
      <div className="rounded-[24px] border border-[#E3E8EF] bg-[#F7F8FA] p-6">
        <div className="flex items-center justify-between gap-4">
          <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-[#64748B]">Traditional model</p>
          <span className="text-[12px] text-[#94A3B8]">Manual browsing</span>
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-3 text-[14px] text-[#64748B]">
          <span className="rounded-full border border-[#E3E8EF] bg-white px-4 py-2">Person</span>
          <span className="h-px w-8 bg-[#CBD5E1]" aria-hidden="true" />
          <span className="rounded-[14px] border border-[#E3E8EF] bg-white px-4 py-3">
            <span className="block font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#94A3B8]">Website</span>
            <span className="mt-1 block text-[13px] text-[#64748B]">Pages, menus, forms</span>
          </span>
          <span className="h-px w-8 bg-[#CBD5E1]" aria-hidden="true" />
          <span className="rounded-full border border-[#E3E8EF] bg-white px-4 py-2">Business information</span>
        </div>
        <p className="mt-5 text-[13px] leading-6 text-[#94A3B8]">Useful for people. Harder for agents to use reliably.</p>
      </div>

      <div className="relative overflow-hidden rounded-[24px] border border-[#C9D7F3] bg-white p-6">
        <div className="absolute -right-4 -top-4 h-24 w-24 rounded-full border border-[#3157D5]/10" aria-hidden="true" />
        <div className="absolute right-6 top-6 opacity-[0.08]" aria-hidden="true">
          <GatewayMark className="h-28 w-28" />
        </div>
        <div className="flex items-center justify-between gap-4">
          <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-[#3157D5]">Emerging model</p>
          <span className="rounded-full bg-[#EDF3FF] px-2.5 py-1 font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#3157D5]">
            Agent-mediated access
          </span>
        </div>
        <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_auto_1fr_auto_1fr] lg:items-center">
          <div className="rounded-[16px] border border-[#E3E8EF] bg-[#F8FAFC] p-4">
            <p className="text-[14px] font-medium text-[#101827]">Person</p>
            <p className="mt-2 text-[13px] leading-6 text-[#64748B]">Asks a question or requests an action.</p>
          </div>
          <div className="hidden h-px bg-gradient-to-r from-[#CBD5E1] to-[#AFC2EE] lg:block" aria-hidden="true" />
          <div className="rounded-[16px] border border-[#D8E2F3] bg-[#F8FAFF] p-4">
            <p className="text-[14px] font-medium text-[#101827]">AI agent</p>
            <p className="mt-2 text-[13px] leading-6 text-[#64748B]">Looks for a structured, controlled source.</p>
          </div>
          <div className="hidden h-px bg-[#3157D5] lg:block" aria-hidden="true" />
          <div className="rounded-[18px] border border-[#3157D5]/25 bg-[#101827] p-4 text-white">
            <div className="flex items-center gap-3">
              <GatewayMark tone="onNavy" className="h-10 w-10" />
              <div>
                <p className="text-[14px] font-medium">AgentPort</p>
                <p className="text-[12px] text-[#B9C9EB]">Controlled access point</p>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2 text-[12px] text-[#D7E2F7]">
              <div className="rounded-[10px] border border-white/10 bg-white/5 px-3 py-2">Business information</div>
              <div className="rounded-[10px] border border-white/10 bg-white/5 px-3 py-2">Supported capabilities</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
