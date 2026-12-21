'use client'

import { useState } from 'react'

const PROMPTS = [
  {
    id: 'services',
    q: 'What do you offer?',
    a: 'I can share the services, details, and policies this business has made available.',
    tag: 'Business info',
  },
  {
    id: 'hours',
    q: 'What are your hours?',
    a: 'I can check the hours and availability this business has shared.',
    tag: 'Availability',
  },
  {
    id: 'booking',
    q: 'Can I book a visit?',
    a: 'I can send a booking request through AgentPort. It will follow the rules this business set.',
    tag: 'Action request',
  },
] as const

export function HeroChatVisual() {
  const [active, setActive] = useState<(typeof PROMPTS)[number]['id']>('services')
  const selected = PROMPTS.find((p) => p.id === active) ?? PROMPTS[0]

  return (
    <div className="relative mx-auto w-full max-w-[980px]">
      <div className="absolute -left-10 top-10 h-56 w-56 rounded-full bg-[#DCE8FF]/70 blur-3xl" aria-hidden="true" />
      <div className="absolute -right-8 bottom-6 h-56 w-56 rounded-full bg-[#EAF1FF] blur-3xl" aria-hidden="true" />

      <div className="relative grid gap-5 lg:grid-cols-[1.05fr_0.95fr] lg:items-end">
        <div className="ap-float rounded-[30px] border border-[#D8E2F0] bg-white/95 p-5 backdrop-blur-sm sm:p-7">
          <div className="flex items-center justify-between gap-4 border-b border-[#E8EDF4] pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-[14px] bg-[#F6F7F9] ring-1 ring-[#E5E7EB]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/brands/openai.webp" alt="ChatGPT" width={24} height={24} className="h-6 w-6 object-contain" />
              </div>
              <div>
                <p className="text-[15px] font-medium text-[#101827]">ChatGPT</p>
                <p className="text-[12px] text-[#6B7280]">AI agent</p>
              </div>
            </div>
            <div className="rounded-full border border-[#E3E8EF] bg-[#F8FAFC] px-3 py-1.5 font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#64748B]">
              Customer question
            </div>
          </div>

          <div className="mt-6 space-y-4">
            <div className="ml-auto max-w-[340px] rounded-[20px] rounded-br-[6px] bg-[#F3F4F6] px-4 py-3 text-[15px] leading-7 text-[#172033]">
              Find a nearby clinic and book an appointment for tomorrow morning.
            </div>

            <div className="max-w-[390px] rounded-[20px] rounded-bl-[6px] border border-[#D9E5FF] bg-[#F7FAFF] px-4 py-4">
              <p className="font-ap-mono text-[10px] uppercase tracking-[0.1em] text-[#3157D5]">Response through AgentPort</p>
              <p className="mt-3 text-[15px] leading-7 text-[#172033]">
                I found a clinic nearby with availability tomorrow morning. I can share the details or send a booking request through AgentPort.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="rounded-full bg-white px-3 py-1.5 text-[11px] text-[#3157D5] ring-1 ring-[#D7E4FF]">Business info</span>
                <span className="rounded-full bg-white px-3 py-1.5 text-[11px] text-[#3157D5] ring-1 ring-[#D7E4FF]">Action request</span>
              </div>
            </div>
          </div>

          <div className="mt-5 border-t border-[#EDF1F5] pt-4">
            <p className="font-ap-mono text-[10px] uppercase tracking-[0.1em] text-[#94A3B8]">Try a question</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {PROMPTS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setActive(p.id)}
                  className={`rounded-full px-3 py-1.5 text-[12px] transition-colors duration-200 ${
                    active === p.id
                      ? 'bg-[#101827] text-white'
                      : 'bg-[#F3F6FA] text-[#475569] hover:bg-[#EAEFF6]'
                  }`}
                >
                  {p.q}
                </button>
              ))}
            </div>
            <div className="mt-4 rounded-[16px] border border-[#E6EDF8] bg-[#FBFCFF] px-4 py-3">
              <p className="font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#3157D5]">{selected.tag}</p>
              <p className="mt-2 text-[14px] leading-7 text-[#334155]">{selected.a}</p>
            </div>
          </div>
        </div>

        <div className="ap-float ap-float-delay rounded-[28px] border border-[#2A3A5C] bg-[#101827] p-5 text-white sm:p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-[#9CB4F0]">Controlled access</p>
              <p className="mt-2 text-[18px] font-medium text-white">Handled by AgentPort</p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-[14px] border border-[#36548F] bg-[#17243D]">
              <svg viewBox="0 0 24 24" className="h-5 w-5 text-[#9CB4F0]" fill="none" aria-hidden="true">
                <path d="M4 12h16m-6-5 5 5-5 5" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            </div>
          </div>

          <div className="mt-6 space-y-3">
            {[
              { label: 'Business info', value: 'Shared by you', active: true },
              { label: 'Action request', value: 'Checked by rules', active: true },
              { label: 'Outcome', value: 'Recorded clearly', active: active === 'booking' || active === 'hours' || active === 'services' },
            ].map((row) => (
              <div key={row.label} className={`ap-hover-glow flex items-center justify-between gap-4 rounded-[16px] border px-4 py-3 ${row.active ? 'border-[#36548F] bg-[#17243D]' : 'border-[#2A3A5C] bg-[#141D30]'}`}>
                <div className="flex items-center gap-3">
                  <span className={`h-2 w-2 rounded-full ${row.active ? 'bg-[#7FA7FF] ap-pulse-soft' : 'bg-[#4B6FB8]'}`} aria-hidden="true" />
                  <span className="text-[14px] text-[#DCE8FF]">{row.label}</span>
                </div>
                <span className="font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#9CB4F0]">{row.value}</span>
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-[18px] border border-[#2A3A5C] bg-[#0F1728] px-4 py-4">
            <div className="flex items-center gap-2 font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#9CB4F0]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#7FA7FF] ap-pulse-soft" aria-hidden="true" />
              Selected access only
            </div>
            <p className="mt-3 text-[13px] leading-6 text-[#B9C9EB]">
              Agents get only what you allow. Every request follows your rules.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
