'use client'

import { useState } from 'react'
import { GatewayMark } from '@/components/marketing/graphics/gateway-mark'

const LEFT = ['A customer asks an AI agent', 'The agent needs business info', 'The agent wants to take an action']
const RIGHT = ['Selected business information', 'Supported actions', 'Handled by your rules']

function Connector() {
  return (
    <div className="hidden items-center justify-center lg:flex" aria-hidden="true">
      <div className="h-px w-full max-w-[88px] bg-[#3A4E73]" />
      <div className="mx-2 h-1.5 w-1.5 rounded-full bg-[#7FA0EA]" />
      <div className="h-px w-full max-w-[88px] bg-[#3A4E73]" />
    </div>
  )
}

export function IntroducingAgentPortVisual() {
  const [active, setActive] = useState(0)

  return (
    <div className="overflow-hidden rounded-[28px] border border-[#24324D] bg-[#111A2B]">
      <div className="border-b border-[#24324D] px-5 py-4 sm:px-7">
        <div className="flex flex-wrap items-center gap-3 font-ap-mono text-[10px] uppercase tracking-[0.12em] text-[#9CB4F0]">
          <span className="rounded-full border border-[#2D3E5E] bg-[#16223A] px-3 py-1.5">Agents ask</span>
          <span aria-hidden="true" className="text-[#5F7FBF]">/</span>
          <span className="rounded-full border border-[#3A5686] bg-[#16223A] px-3 py-1.5 text-[#D7E4FF]">AgentPort controls</span>
          <span aria-hidden="true" className="text-[#5F7FBF]">/</span>
          <span className="rounded-full border border-[#2D3E5E] bg-[#16223A] px-3 py-1.5">Business responds</span>
        </div>
      </div>

      <div className="grid gap-5 px-5 py-6 sm:px-7 lg:grid-cols-[1fr_auto_1.05fr_auto_1fr] lg:items-center lg:gap-4 lg:py-8">
        <div className="rounded-[22px] border border-[#2A3A5A] bg-[#141E31] p-5">
          <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-[#9CB4F0]">Compatible AI agents</p>
          <div className="mt-5 space-y-2.5">
            {LEFT.map((item, i) => (
              <button
                key={item}
                type="button"
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onClick={() => setActive(i)}
                className={`w-full rounded-[14px] border px-4 py-3 text-left text-[14px] leading-6 transition-colors duration-200 ${active === i ? 'border-[#4B6DA8] bg-[#18243C] text-[#EDF3FF]' : 'border-[#2A3A5A] bg-[#111A2B] text-[#C9D8EE] hover:border-[#3A5585]'}`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <Connector />

        <div className="rounded-[24px] border border-[#3F5F95] bg-[linear-gradient(180deg,#17243D_0%,#111B2E_100%)] p-7 text-center">
          <div className="mx-auto flex h-18 w-18 h-[72px] w-[72px] items-center justify-center rounded-[20px] border border-[#3A5686] bg-[#101A2D]">
            <GatewayMark tone="onNavy" className="h-12 w-12" />
          </div>
          <p className="mt-5 font-ap-display text-[2rem] leading-none tracking-[-0.03em] text-white">AgentPort</p>
          <p className="mx-auto mt-3 max-w-[280px] text-[14px] leading-7 text-[#B9C9EB]">
            One controlled place between AI agents and your business.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2 font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#AFC4E8]">
            <span className="rounded-full border border-[#36517F] bg-[#152038] px-3 py-1.5">Selected access</span>
            <span className="rounded-full border border-[#36517F] bg-[#152038] px-3 py-1.5">Your rules</span>
            <span className="rounded-full border border-[#36517F] bg-[#152038] px-3 py-1.5">Clear outcomes</span>
          </div>
        </div>

        <Connector />

        <div className="rounded-[22px] border border-[#2A3A5A] bg-[#141E31] p-5">
          <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-[#9CB4F0]">Your business</p>
          <div className="mt-5 space-y-2.5">
            {RIGHT.map((item, i) => (
              <div
                key={item}
                className={`rounded-[14px] border px-4 py-3 text-[14px] leading-6 transition-colors duration-200 ${active === i ? 'border-[#4B6DA8] bg-[#18243C] text-[#EDF3FF]' : 'border-[#2A3A5A] bg-[#111A2B] text-[#C9D8EE]'}`}
              >
                <div className="flex items-center gap-3">
                  <span className={`h-1.5 w-1.5 rounded-full ${active === i ? 'bg-[#8FB0F0]' : 'bg-[#5A739D]'}`} aria-hidden="true" />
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
