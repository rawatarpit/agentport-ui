'use client'

import { useState } from 'react'
import { useViewportCycle } from '@/components/marketing/use-viewport-cycle'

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
  const rootRef = useViewportCycle(() => setActive((value) => (value + 1) % CAPABILITIES.length), 3600)

  return (
    <div ref={rootRef} className="ap-auto-visual ap-capability-visual rounded-[24px] border border-[#DCE4EE] bg-white p-5 sm:p-6">
      <div className="grid gap-5 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
        <div className="rounded-[20px] border border-[#DCE5F2] bg-[#F8FAFF] p-5">
          <div className="flex items-center justify-between gap-3">
            <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-[#3157D5]">Read</p>
            <span className="rounded-full border border-[#D7E2F6] bg-white px-2.5 py-1 font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#64748B]">Information</span>
          </div>
          <p className="mt-4 text-[20px] font-medium leading-8 tracking-[-0.02em] text-[#101827]">Get answers from your business.</p>
          <p className="mt-3 text-[14px] leading-7 text-[#64748B]">
            Agents can use the business information you choose to share.
          </p>
          <div className="mt-6 space-y-2.5" aria-hidden="true">
            {['Services and details', 'Hours and policies', 'Contact info'].map((item) => (
              <div key={item} className="flex items-center gap-3 rounded-[12px] border border-[#E6EDF8] bg-white px-3.5 py-3 text-[13px] text-[#4F678F]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#7FA0D8]" />
                {item}
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3 px-1">
            <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-[#64748B]">Act</p>
            <span className="text-[12px] text-[#94A3B8]">Supported actions</span>
          </div>
          {CAPABILITIES.map((item, i) => (
            <button
              key={item.title}
              type="button"
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onClick={() => setActive(i)}
              className={`w-full rounded-[18px] border p-4 text-left transition-colors duration-200 ${active === i ? 'border-[#B9CBE8] bg-[#F8FAFF]' : 'border-[#E3E8EF] bg-white hover:border-[#CBD8EA]'}`}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[15px] font-medium text-[#101827]">{item.title}</p>
                  <p className="mt-1.5 text-[13px] leading-6 text-[#64748B]">{item.detail}</p>
                </div>
                <span className="rounded-full border border-[#D7E2F6] bg-white px-2.5 py-1 font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#3157D5]">
                  {item.kind}
                </span>
              </div>
            </button>
          ))}
          <div className="rounded-[16px] border border-[#E3E8EF] bg-[#F8FAFC] px-4 py-4">
            <div className="flex flex-wrap items-center gap-2 font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#64748B]">
              <span className="text-[#3157D5]">Request</span>
              <span aria-hidden="true" className="text-[#AFC0DA]">→</span>
              <span>Rule check</span>
              <span aria-hidden="true" className="text-[#AFC0DA]">→</span>
              <span>Allow / confirm / refuse</span>
            </div>
            <p className="mt-3 text-[13px] leading-6 text-[#64748B]">Selected: <span className="font-medium text-[#172B50]">{current.title}</span></p>
          </div>
        </div>
      </div>
    </div>
  )
}
