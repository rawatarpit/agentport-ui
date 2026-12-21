'use client'

import { useState } from 'react'

export const CAPABILITIES = [
  {
    title: 'Check availability.',
    detail: 'Let an agent check open times or availability.',
    kind: 'Action',
  },
  {
    title: 'Request a booking.',
    detail: 'Let an agent send a booking request using your rules.',
    kind: 'Action',
  },
  {
    title: 'Request a service.',
    detail: 'Let an agent start a supported service request.',
    kind: 'Action',
  },
] as const

export function BusinessCapabilitiesVisual() {
  const [active, setActive] = useState(0)
  const current = CAPABILITIES[active]

  return (
    <div className="rounded-[28px] border border-[#E3E8EF] bg-white p-5 sm:p-6">
      <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="rounded-[22px] border border-[#DCE6F7] bg-[#F8FAFF] p-5">
          <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-[#3157D5]">Read</p>
          <p className="mt-4 text-[20px] font-medium leading-8 text-[#101827]">Get answers from your business.</p>
          <p className="mt-3 text-[14px] leading-7 text-[#64748B]">
            Agents can use the business information you choose to share.
          </p>
          <div className="mt-6 space-y-2" aria-hidden="true">
            {['Services and details', 'Hours and policies', 'Contact info'].map((item, i) => (
              <div key={item} className="ap-hover-glow rounded-[10px] border border-transparent bg-white/80 px-3 py-2 text-[12px] text-[#5F7396]" style={{ animationDelay: `${i * 120}ms` }}>
                {item}
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-[#64748B]">Act</p>
          {CAPABILITIES.map((item, i) => (
            <button
              key={item.title}
              type="button"
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onClick={() => setActive(i)}
              className={`ap-hover-glow w-full rounded-[20px] border p-4 text-left ${active === i ? 'border-[#9DB7EE] bg-[#F8FAFF]' : 'border-[#E3E8EF] bg-[#FCFCFD]'}`}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[16px] font-medium text-[#101827]">{item.title}</p>
                  <p className="mt-2 text-[13px] leading-6 text-[#64748B]">{item.detail}</p>
                </div>
                <span className="rounded-full border border-[#D7E2F6] bg-white px-2.5 py-1 font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#3157D5]">
                  {item.kind}
                </span>
              </div>
            </button>
          ))}
          <div className="rounded-[14px] border border-[#DCE6F7] bg-[#F8FAFF] px-4 py-3">
            <div className="flex flex-wrap items-center gap-2 font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#3157D5]">
              <span>Request</span>
              <span aria-hidden="true">→</span>
              <span>Rule check</span>
              <span aria-hidden="true">→</span>
              <span>Allow / confirm / refuse</span>
            </div>
            <p className="mt-3 text-[13px] leading-6 text-[#5F7396]">Selected: <span className="text-[#172B50]">{current.title}</span></p>
          </div>
        </div>
      </div>
    </div>
  )
}
