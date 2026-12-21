import { GatewayMark } from '@/components/marketing/graphics/gateway-mark'

function Pill({ children, muted = false }: { children: React.ReactNode; muted?: boolean }) {
  return (
    <span className={`inline-flex items-center rounded-full border px-3 py-2 text-[13px] ${muted ? 'border-[#E3E8EF] bg-white text-[#64748B]' : 'border-[#D7E2F6] bg-white text-[#172B50]'}`}>
      {children}
    </span>
  )
}

export function DiscoveryShiftVisual() {
  return (
    <div className="grid gap-5">
      <div className="rounded-[26px] border border-[#E3E8EF] bg-[#F7F8FA] p-6">
        <div className="flex items-center justify-between gap-4">
          <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-[#64748B]">Before</p>
          <span className="text-[12px] text-[#94A3B8]">People search and click</span>
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Pill muted>Customer</Pill>
          <span className="text-[#94A3B8]" aria-hidden="true">→</span>
          <div className="rounded-[16px] border border-[#E3E8EF] bg-white px-4 py-3">
            <p className="font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#94A3B8]">Website</p>
            <p className="mt-1 text-[13px] text-[#64748B]">Pages, menus, forms</p>
          </div>
          <span className="text-[#94A3B8]" aria-hidden="true">→</span>
          <Pill muted>Finds info manually</Pill>
        </div>
        <div className="mt-5 grid grid-cols-3 gap-2 opacity-70" aria-hidden="true">
          {['Home page', 'Services page', 'Contact form'].map((t) => (
            <div key={t} className="rounded-[10px] border border-[#E7EBF0] bg-white px-3 py-2 text-[11px] text-[#94A3B8]">{t}</div>
          ))}
        </div>
      </div>

      <div className="relative overflow-hidden rounded-[26px] border border-[#C9D7F3] bg-white p-6">
        <div className="absolute right-5 top-5 opacity-[0.07]" aria-hidden="true">
          <GatewayMark className="h-28 w-28" />
        </div>
        <div className="flex items-center justify-between gap-4">
          <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-[#3157D5]">Now</p>
          <span className="rounded-full bg-[#EDF3FF] px-2.5 py-1 font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#3157D5]">People ask AI agents</span>
        </div>
        <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_auto_1fr_auto_1fr] lg:items-center">
          <div className="rounded-[16px] border border-[#E3E8EF] bg-[#F8FAFC] p-4">
            <p className="text-[14px] font-medium text-[#101827]">Customer</p>
            <p className="mt-2 text-[13px] leading-6 text-[#64748B]">Asks an AI agent for help.</p>
          </div>
          <div className="hidden h-px bg-gradient-to-r from-[#CBD5E1] to-[#AFC2EE] lg:block" aria-hidden="true" />
          <div className="rounded-[16px] border border-[#D8E2F3] bg-[#F8FAFF] p-4">
            <p className="text-[14px] font-medium text-[#101827]">AI agent</p>
            <p className="mt-2 text-[13px] leading-6 text-[#64748B]">Looks for a clear, usable source.</p>
          </div>
          <div className="hidden h-px bg-[#3157D5] lg:block" aria-hidden="true" />
          <div className="rounded-[18px] border border-[#3157D5]/25 bg-[#101827] p-4 text-white">
            <div className="flex items-center gap-3">
              <GatewayMark tone="onNavy" className="h-10 w-10" />
              <div>
                <p className="text-[14px] font-medium">AgentPort</p>
                <p className="text-[12px] text-[#B9C9EB]">Your business access point</p>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2 text-[12px] text-[#D7E2F7]">
              <div className="rounded-[10px] border border-white/10 bg-white/5 px-3 py-2">Business info</div>
              <div className="rounded-[10px] border border-white/10 bg-white/5 px-3 py-2">Actions</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
