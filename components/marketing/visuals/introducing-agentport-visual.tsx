import { GatewayMark } from '@/components/marketing/graphics/gateway-mark'

const REQUESTS = ['Question from a person', 'Request interpreted by an agent', 'Structured access needed'] as const

export function IntroducingAgentPortVisual() {
  return (
    <div className="relative overflow-hidden rounded-[32px] border border-[#2A3A5C] bg-[linear-gradient(180deg,#121D31_0%,#101827_100%)] p-6 sm:p-8 lg:p-10">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(49,87,213,0.26),transparent_55%)]" aria-hidden="true" />
      <div className="relative grid gap-8 lg:grid-cols-[1fr_auto_1fr] lg:items-center">
        <div className="space-y-4">
          <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-[#9CB4F0]">Compatible AI agents</p>
          {REQUESTS.map((item) => (
            <div key={item} className="flex items-center gap-4">
              <div className="h-px flex-1 bg-gradient-to-r from-transparent to-[#6E90D8]/80" aria-hidden="true" />
              <div className="rounded-[14px] border border-white/10 bg-white/[0.04] px-4 py-3 text-[14px] text-[#E2E8F0]">
                {item}
              </div>
            </div>
          ))}
        </div>

        <div className="relative mx-auto flex max-w-[320px] flex-col items-center justify-center rounded-[30px] border border-[#4B6FB8]/40 bg-[#17243D]/75 px-8 py-10 text-center">
          <div className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#7FA0EA] to-transparent" aria-hidden="true" />
          <div className="absolute -inset-3 rounded-[34px] border border-[#3157D5]/10" aria-hidden="true" />
          <GatewayMark tone="onNavy" className="h-40 w-40" />
          <p className="mt-5 font-ap-mono text-[11px] uppercase tracking-[0.16em] text-[#9CB4F0]">AgentPort</p>
          <p className="mt-2 text-[14px] leading-7 text-[#CBD5E1]">The controlled access point</p>
        </div>

        <div className="space-y-5">
          <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-[#9CB4F0]">Your business</p>
          <div className="rounded-[20px] border border-[#36527F] bg-[#0F172A]/60 p-5">
            <p className="text-[15px] font-medium text-white">Selected business information</p>
            <p className="mt-2 text-[13px] leading-6 text-[#B9C9EB]">
              Services, policies, operating details, and contact information chosen by the business.
            </p>
          </div>
          <div className="rounded-[20px] border border-[#36527F] bg-[#0F172A]/60 p-5">
            <p className="text-[15px] font-medium text-white">Supported capabilities</p>
            <p className="mt-2 text-[13px] leading-6 text-[#B9C9EB]">
              Actions an agent can request, handled under defined rules and confirmation where required.
            </p>
          </div>
        </div>
      </div>

      <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 1200 520" fill="none" aria-hidden="true">
        <path d="M250 170H470" stroke="#7FA0EA" strokeOpacity="0.45" strokeWidth="1.5" />
        <path d="M250 260H470" stroke="#7FA0EA" strokeOpacity="0.35" strokeWidth="1.5" />
        <path d="M250 350H470" stroke="#7FA0EA" strokeOpacity="0.25" strokeWidth="1.5" />
        <path d="M730 210H950" stroke="#7FA0EA" strokeOpacity="0.45" strokeWidth="1.5" />
        <path d="M730 330H950" stroke="#7FA0EA" strokeOpacity="0.45" strokeWidth="1.5" />
        <path d="M935 202L950 210L935 218" stroke="#7FA0EA" strokeOpacity="0.6" />
        <path d="M935 322L950 330L935 338" stroke="#7FA0EA" strokeOpacity="0.6" />
      </svg>
    </div>
  )
}
