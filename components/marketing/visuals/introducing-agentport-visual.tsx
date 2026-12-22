'use client'

import { useState } from 'react'
import { GatewayMark } from '@/components/marketing/graphics/gateway-mark'
import { useViewportCycle } from '@/components/marketing/use-viewport-cycle'

const LEFT = ['A customer asks an AI agent', 'The agent needs business info', 'The agent wants to take an action']
const RIGHT = ['Selected business information', 'Supported actions', 'Handled by your rules']

function Connector() {
  return (
    <div className="hidden items-center justify-center lg:flex" aria-hidden="true">
      <div className="h-px w-full max-w-[88px] bg-[#C9D7F3]" />
      <div className="mx-2 h-1.5 w-1.5 rounded-full bg-[#7FA0EA]" />
      <div className="h-px w-full max-w-[88px] bg-[#C9D7F3]" />
    </div>
  )
}

export function IntroducingAgentPortVisual() {
  const [active, setActive] = useState(0)
  const rootRef = useViewportCycle(() => setActive((value) => (value + 1) % LEFT.length), 3600)

  return (
    <div ref={rootRef} className="ap-auto-visual ap-gateway-visual overflow-hidden rounded-[28px] border border-[#D7DFEA] bg-white">
      <div className="border-b border-[#E6EBF2] bg-[#FAFBFC] px-5 py-4 sm:px-7">
        <div className="flex flex-wrap items-center gap-3 font-ap-mono text-[10px] uppercase tracking-[0.12em] text-[#64748B]">
          <span className="rounded-full border border-[#E1E7EF] bg-white px-3 py-1.5">Agents ask</span>
          <span aria-hidden="true" className="text-[#9DB7EE]">/</span>
          <span className="rounded-full border border-[#D7E2F6] bg-[#F4F8FF] px-3 py-1.5 text-[#3157D5]">AgentPort controls</span>
          <span aria-hidden="true" className="text-[#9DB7EE]">/</span>
          <span className="rounded-full border border-[#E1E7EF] bg-white px-3 py-1.5">Business responds</span>
        </div>
      </div>

      <div className="grid gap-5 px-5 py-6 sm:px-7 lg:grid-cols-[1fr_auto_1.05fr_auto_1fr] lg:items-center lg:gap-4 lg:py-8">
        <div className="rounded-[22px] border border-[#E3E8EF] bg-[#FCFCFD] p-5">
          <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-[#64748B]">Compatible AI agents</p>
          <div className="mt-5 space-y-2.5">
            {LEFT.map((item, i) => (
              <button
                key={item}
                type="button"
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onClick={() => setActive(i)}
                className={`w-full rounded-[14px] border px-4 py-3 text-left text-[14px] leading-6 transition-colors duration-200 ${active === i ? 'border-[#C9D9F2] bg-[#F5F8FF] text-[#101827]' : 'border-[#E8EBF0] bg-white text-[#475569] hover:border-[#D7E2F6]'}`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <Connector />

        <div className="rounded-[24px] border border-[#C9D7F3] bg-[#F8FAFF] p-7 text-center">
          <div className="mx-auto flex h-[72px] w-[72px] items-center justify-center rounded-[20px] border border-[#D7E2F6] bg-white">
            <GatewayMark className="h-12 w-12" />
          </div>
          <p className="mt-5 font-ap-display text-[2rem] leading-none tracking-[-0.03em] text-[#101827]">AgentPort</p>
          <p className="mx-auto mt-3 max-w-[280px] text-[14px] leading-7 text-[#64748B]">
            One controlled place between AI agents and your business.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2 font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#3157D5]">
            <span className="rounded-full border border-[#D7E2F6] bg-white px-3 py-1.5">Selected access</span>
            <span className="rounded-full border border-[#D7E2F6] bg-white px-3 py-1.5">Your rules</span>
            <span className="rounded-full border border-[#D7E2F6] bg-white px-3 py-1.5">Clear outcomes</span>
          </div>
        </div>

        <Connector />

        <div className="rounded-[22px] border border-[#D9E5DC] bg-[#FCFEFC] p-5">
          <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-[#3E7B58]">Your business</p>
          <div className="mt-5 space-y-2.5">
            {RIGHT.map((item, i) => (
              <div
                key={item}
                className={`rounded-[14px] border px-4 py-3 text-[14px] leading-6 transition-colors duration-200 ${active === i ? 'border-[#CFE2D5] bg-[#F4FAF7] text-[#101827]' : 'border-[#E3ECE6] bg-white text-[#475569]'}`}
              >
                <div className="flex items-center gap-3">
                  <span className={`h-1.5 w-1.5 rounded-full ${active === i ? 'bg-[#4E9A6A]' : 'bg-[#A7C4B2]'}`} aria-hidden="true" />
                  <span>{item}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
