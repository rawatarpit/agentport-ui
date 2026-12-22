import { GatewayMark } from '@/components/marketing/graphics/gateway-mark'

export function AgentNetworkVisual() {
  return (
    <div className="ap-network-visual ap-closing-visual relative min-h-[340px] overflow-hidden rounded-[28px] border border-[#D7DFEA] bg-[#F8FAFF] p-8 sm:p-10">
      <div className="ap-network-glow" aria-hidden="true" />
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 700 420" fill="none" aria-hidden="true">
        <path className="ap-network-path" d="M80 290C190 70 275 330 350 190S520 100 630 270" stroke="#9DB7EE" strokeWidth="1.5" strokeDasharray="5 10" />
        <path className="ap-network-path ap-network-path-two" d="M90 120C220 330 350 90 470 250S560 310 635 130" stroke="#C7D7F2" strokeWidth="1" strokeDasharray="4 12" />
        {[{x:80,y:290},{x:210,y:140},{x:350,y:190},{x:500,y:120},{x:630,y:270}].map((point) => <circle key={`${point.x}-${point.y}`} cx={point.x} cy={point.y} r="5" fill="white" stroke="#7FA0EA" strokeWidth="2" />)}
      </svg>
      <div className="relative flex min-h-[280px] flex-col justify-between gap-8">
        <div className="flex items-center justify-between"><span className="inline-flex items-center gap-2 rounded-full border border-[#D7E2F6] bg-white px-3 py-1.5 font-ap-mono text-[10px] uppercase tracking-[0.12em] text-[#3157D5]"><span className="h-1.5 w-1.5 rounded-full bg-[#4F7DF0] ap-pulse-soft" />AgentPort network</span><span className="font-ap-mono text-[10px] uppercase tracking-[0.12em] text-[#94A3B8]">Live access layer</span></div>
        <div className="flex items-center gap-4"><div className="flex h-20 w-20 items-center justify-center rounded-[22px] border border-[#D7E2F6] bg-white shadow-[0_12px_36px_rgba(49,87,213,.12)]"><GatewayMark className="h-12 w-12" /></div><div><p className="font-ap-display text-[2rem] tracking-[-0.04em] text-[#101827]">AgentPort</p><p className="mt-2 max-w-[300px] text-[14px] leading-6 text-[#64748B]">One controlled layer connecting agent questions to the information and actions you choose to expose.</p></div></div>
        <div className="flex flex-wrap gap-2 font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#3157D5]"><span className="rounded-full border border-[#D7E2F6] bg-white px-3 py-1.5">Selected access</span><span className="rounded-full border border-[#D7E2F6] bg-white px-3 py-1.5">Rules applied</span><span className="rounded-full border border-[#D7E2F6] bg-white px-3 py-1.5">Outcomes recorded</span></div>
      </div>
    </div>
  )
}
