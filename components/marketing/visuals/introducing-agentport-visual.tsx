import { GatewayMark } from '@/components/marketing/graphics/gateway-mark'

function Connector() {
  return (
    <div className="hidden items-center justify-center lg:flex" aria-hidden="true">
      <div className="h-px w-full max-w-[96px] bg-gradient-to-r from-transparent via-[#7FA0EA] to-[#3157D5]" />
      <div className="ml-2 h-2 w-2 rounded-full bg-[#3157D5]" />
    </div>
  )
}

export function IntroducingAgentPortVisual() {
  return (
    <div className="overflow-hidden rounded-[30px] border border-[#22304A] bg-[#101827]">
      <div className="border-b border-[#22304A] px-5 py-4 sm:px-7">
        <div className="flex flex-wrap items-center gap-3 font-ap-mono text-[10px] uppercase tracking-[0.12em] text-[#9CB4F0]">
          <span className="rounded-full border border-[#2A3A5C] bg-[#17243D] px-3 py-1.5">Agents ask</span>
          <span aria-hidden="true" className="text-[#4B6FB8]">→</span>
          <span className="rounded-full border border-[#3157D5]/40 bg-[#17243D] px-3 py-1.5 text-[#D7E4FF]">AgentPort controls</span>
          <span aria-hidden="true" className="text-[#4B6FB8]">→</span>
          <span className="rounded-full border border-[#2A3A5C] bg-[#17243D] px-3 py-1.5">Business responds</span>
        </div>
      </div>

      <div className="grid gap-6 px-5 py-7 sm:px-7 lg:grid-cols-[1fr_auto_1.15fr_auto_1fr] lg:items-center lg:gap-4 lg:py-9">
        <div className="rounded-[22px] border border-[#2A3A5C] bg-[#141D30] p-5">
          <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-[#9CB4F0]">Compatible AI agents</p>
          <div className="mt-5 space-y-3">
            {['A question from a person', 'A request interpreted by an agent', 'A structured access need'].map((item) => (
              <div key={item} className="rounded-[14px] border border-[#2A3A5C] bg-[#101827] px-4 py-3 text-[14px] leading-6 text-[#D7E2F7]">
                {item}
              </div>
            ))}
          </div>
        </div>

        <Connector />

        <div className="relative rounded-[26px] border border-[#4B6FB8] bg-[linear-gradient(180deg,#182744_0%,#121B2F_100%)] p-7 text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-[24px] border border-[#3C5A96] bg-[#101827]">
            <GatewayMark tone="onNavy" className="h-14 w-14" />
          </div>
          <p className="mt-5 font-ap-display text-[2rem] leading-none tracking-[-0.03em] text-white">AgentPort</p>
          <p className="mx-auto mt-3 max-w-[280px] text-[14px] leading-7 text-[#B9C9EB]">
            The controlled access point between AI agents and your business.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2 font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#9CB4F0]">
            <span className="rounded-full border border-[#36548F] px-3 py-1.5">Selected access</span>
            <span className="rounded-full border border-[#36548F] px-3 py-1.5">Rules applied</span>
            <span className="rounded-full border border-[#36548F] px-3 py-1.5">Outcome recorded</span>
          </div>
        </div>

        <Connector />

        <div className="rounded-[22px] border border-[#2A3A5C] bg-[#141D30] p-5">
          <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-[#9CB4F0]">Your business</p>
          <div className="mt-5 space-y-3">
            {['Selected business information', 'Supported capabilities', 'Requests handled under your rules'].map((item) => (
              <div key={item} className="rounded-[14px] border border-[#2A3A5C] bg-[#101827] px-4 py-3 text-[14px] leading-6 text-[#D7E2F7]">
                {item}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
