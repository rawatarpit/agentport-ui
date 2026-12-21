'use client'

import { useState } from 'react'
import { GatewayMark } from '@/components/marketing/graphics/gateway-mark'

const FLOWS = [
  {
    id: 'info',
    label: 'Ask about services',
    question: 'What services do you offer, and how much do they cost?',
    agent: 'Needs business information',
    checks: [
      { label: 'Information shared by business', state: 'Shared' },
      { label: 'Rules checked', state: 'Passed' },
    ],
    resultTitle: 'Answer sent to the agent',
    result: 'The agent gets the service details and pricing your business chose to share.',
    outcome: 'Answered',
  },
  {
    id: 'availability',
    label: 'Check availability',
    question: 'Do you have an opening tomorrow morning?',
    agent: 'Needs a supported action',
    checks: [
      { label: 'Availability action allowed', state: 'Allowed' },
      { label: 'Rules checked', state: 'Passed' },
    ],
    resultTitle: 'Availability checked',
    result: 'AgentPort checks your rules, then returns the available times your business exposes.',
    outcome: 'Handled',
  },
  {
    id: 'booking',
    label: 'Book a visit',
    question: 'Book me for tomorrow at 10:00 AM.',
    agent: 'Wants to take an action',
    checks: [
      { label: 'Booking action supported', state: 'Allowed' },
      { label: 'Confirmation rule', state: 'Required' },
    ],
    resultTitle: 'Booking request sent',
    result: 'The request follows your rules. If confirmation is needed, it waits before moving ahead.',
    outcome: 'Controlled',
  },
] as const

export function HeroChatVisual() {
  const [activeId, setActiveId] = useState<(typeof FLOWS)[number]['id']>('info')
  const flow = FLOWS.find((f) => f.id === activeId) ?? FLOWS[0]

  return (
    <div className="relative mx-auto w-full max-w-[1180px]">
      <div className="pointer-events-none absolute -left-8 top-8 h-64 w-64 rounded-full bg-[#DCE8FF]/70 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute right-0 top-24 h-72 w-72 rounded-full bg-[#E9F1FF] blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute bottom-0 left-1/3 h-48 w-48 rounded-full bg-[#F2F7FF] blur-3xl" aria-hidden="true" />

      <div className="relative overflow-hidden rounded-[32px] border border-[#D9E3F2] bg-[linear-gradient(180deg,#FFFFFF_0%,#F8FAFF_100%)] p-4 sm:p-6 lg:p-7">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E6EBF3] pb-4">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#D7E2F6] bg-white px-3 py-1.5 font-ap-mono text-[10px] uppercase tracking-[0.1em] text-[#3157D5]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#4F7DF0] ap-pulse-soft" aria-hidden="true" />
              Example flow
            </span>
            <span className="text-[13px] text-[#64748B]">From question to controlled action</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {FLOWS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveId(item.id)}
                className={`rounded-full px-3.5 py-2 text-[12px] font-medium transition-colors duration-200 ${
                  activeId === item.id
                    ? 'bg-[#101827] text-white'
                    : 'border border-[#E3E8EF] bg-white text-[#475569] hover:border-[#C9D7F3] hover:text-[#101827]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_auto_0.95fr_auto_1fr] lg:items-stretch">
          {/* Agent side */}
          <div className="ap-hover-lift rounded-[26px] border border-[#E3E8EF] bg-white p-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-[14px] bg-[#F6F7F9] ring-1 ring-[#E5E7EB]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/brands/openai.webp" alt="ChatGPT" width={24} height={24} className="h-6 w-6 object-contain" />
                </div>
                <div>
                  <p className="text-[15px] font-medium text-[#101827]">AI agent</p>
                  <p className="text-[12px] text-[#6B7280]">On behalf of a customer</p>
                </div>
              </div>
              <span className="rounded-full bg-[#F3F6FA] px-2.5 py-1 font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#64748B]">Request</span>
            </div>

            <div className="mt-5 rounded-[20px] rounded-br-[6px] bg-[#F3F4F6] px-4 py-4">
              <p className="font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#64748B]">Customer asks</p>
              <p className="mt-2 text-[15px] leading-7 text-[#172033]">“{flow.question}”</p>
            </div>

            <div className="mt-4 rounded-[16px] border border-[#E8EDF4] bg-[#FBFCFE] px-4 py-3">
              <div className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#94A3B8]" aria-hidden="true" />
                <p className="text-[13px] text-[#475569]">{flow.agent}</p>
              </div>
            </div>
          </div>

          {/* Connector */}
          <div className="flex items-center justify-center lg:px-1" aria-hidden="true">
            <div className="hidden lg:flex lg:flex-col lg:items-center lg:gap-2">
              <div className="h-10 w-px bg-gradient-to-b from-transparent via-[#9DB7EE] to-[#7FA0EA]" />
              <div className="relative flex h-10 w-10 items-center justify-center rounded-full border border-[#D7E2F6] bg-white text-[#3157D5]">
                <span className="absolute inset-0 rounded-full border border-[#9DB7EE]/50 ap-pulse-soft" />
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M5 12h14m-5-4 4 4-4 4" /></svg>
              </div>
              <div className="h-10 w-px bg-gradient-to-b from-[#7FA0EA] via-[#9DB7EE] to-transparent" />
            </div>
            <div className="flex items-center gap-2 lg:hidden">
              <div className="h-px w-10 bg-[#C9D7F3]" />
              <div className="flex h-9 w-9 items-center justify-center rounded-full border border-[#D7E2F6] bg-white text-[#3157D5]">
                <svg viewBox="0 0 24 24" className="h-4 w-4 rotate-90" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M5 12h14m-5-4 4 4-4 4" /></svg>
              </div>
              <div className="h-px w-10 bg-[#C9D7F3]" />
            </div>
          </div>

          {/* AgentPort center */}
          <div className="ap-float-slow relative rounded-[28px] border border-[#3C5A96] bg-[linear-gradient(180deg,#182744_0%,#111B2F_100%)] p-5 text-white sm:p-6">
            <div className="absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-[#7FA0EA]/70 to-transparent" aria-hidden="true" />
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-[16px] border border-[#3C5A96] bg-[#101827]">
                  <GatewayMark tone="onNavy" className="h-8 w-8" />
                </div>
                <div>
                  <p className="font-ap-display text-[24px] leading-none tracking-[-0.02em] text-white">AgentPort</p>
                  <p className="mt-1 text-[12px] text-[#9CB4F0]">Control layer</p>
                </div>
              </div>
              <span className="rounded-full border border-[#36548F] bg-[#17243D] px-2.5 py-1 font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#9CB4F0]">Your rules</span>
            </div>

            <div className="mt-6 space-y-3">
              {flow.checks.map((check) => (
                <div key={check.label} className="flex items-center justify-between gap-4 rounded-[16px] border border-[#2E4572] bg-[#141E33] px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span className="h-2 w-2 rounded-full bg-[#7FA7FF] ap-pulse-soft" aria-hidden="true" />
                    <span className="text-[13px] text-[#DCE8FF]">{check.label}</span>
                  </div>
                  <span className="font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#9CB4F0]">{check.state}</span>
                </div>
              ))}
            </div>

            <div className="mt-5 rounded-[16px] border border-[#2A3A5C] bg-[#0F1728] px-4 py-4">
              <div className="flex items-center justify-between gap-3">
                <p className="font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#8FAFEA]">Outcome</p>
                <span className="rounded-full bg-[#1B2B4A] px-2.5 py-1 font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#D7E4FF]">{flow.outcome}</span>
              </div>
              <p className="mt-3 text-[13px] leading-6 text-[#B9C9EB]">Only what you allow. Every step follows your rules.</p>
            </div>
          </div>

          {/* Connector */}
          <div className="flex items-center justify-center lg:px-1" aria-hidden="true">
            <div className="hidden lg:flex lg:flex-col lg:items-center lg:gap-2">
              <div className="h-10 w-px bg-gradient-to-b from-transparent via-[#9DB7EE] to-[#7FA0EA]" />
              <div className="relative flex h-10 w-10 items-center justify-center rounded-full border border-[#D7E2F6] bg-white text-[#3157D5]">
                <span className="absolute inset-0 rounded-full border border-[#9DB7EE]/50 ap-pulse-soft" />
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M5 12h14m-5-4 4 4-4 4" /></svg>
              </div>
              <div className="h-10 w-px bg-gradient-to-b from-[#7FA0EA] via-[#9DB7EE] to-transparent" />
            </div>
            <div className="flex items-center gap-2 lg:hidden">
              <div className="h-px w-10 bg-[#C9D7F3]" />
              <div className="flex h-9 w-9 items-center justify-center rounded-full border border-[#D7E2F6] bg-white text-[#3157D5]">
                <svg viewBox="0 0 24 24" className="h-4 w-4 rotate-90" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M5 12h14m-5-4 4 4-4 4" /></svg>
              </div>
              <div className="h-px w-10 bg-[#C9D7F3]" />
            </div>
          </div>

          {/* Business side */}
          <div className="ap-hover-lift rounded-[26px] border border-[#D7E4D9] bg-[#FCFEFC] p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-[#3E7B58]">Your business</p>
                <p className="mt-2 text-[18px] font-medium tracking-[-0.01em] text-[#101827]">{flow.resultTitle}</p>
              </div>
              <span className="rounded-full border border-[#D5E6DA] bg-[#F3FAF6] px-2.5 py-1 font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#3E7B58]">Controlled</span>
            </div>

            <div className="mt-5 rounded-[18px] border border-[#DCEADF] bg-white px-4 py-4">
              <p className="text-[14px] leading-7 text-[#334155]">{flow.result}</p>
            </div>

            <div className="mt-4 space-y-2">
              {['Selected info only', 'Your rules applied', 'Clear outcome'].map((item) => (
                <div key={item} className="flex items-center gap-3 rounded-[12px] bg-[#F6FAF7] px-3 py-2.5 text-[13px] text-[#456152]">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#E7F3EB] text-[#3E7B58]">
                    <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="m3 8 3 3 7-7" /></svg>
                  </span>
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
