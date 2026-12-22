'use client'

import { useState } from 'react'
import { useViewportCycle } from '@/components/marketing/use-viewport-cycle'

const EVENTS = [
  { label: 'Information access', detail: 'A selected service description was returned.', state: 'Observed' },
  { label: 'Capability request', detail: 'An availability check was requested.', state: 'Observed' },
  { label: 'Policy decision', detail: 'The request required confirmation.', state: 'Recorded' },
  { label: 'Execution attempt', detail: 'The supported action was attempted.', state: 'Recorded' },
  { label: 'Outcome', detail: 'The result was recorded separately.', state: 'Recorded' },
] as const

export function VisibilityVisual() {
  const [active, setActive] = useState(0)
  const current = EVENTS[active]
  const rootRef = useViewportCycle(() => setActive((value) => (value + 1) % EVENTS.length), 3000)

  return (
    <div ref={rootRef} className="ap-auto-visual rounded-[24px] border border-[#DCE4EE] bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E8EDF3] pb-4">
        <div>
          <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-[#64748B]">Observed activity</p>
          <p className="mt-2 max-w-[560px] text-[14px] leading-7 text-[#64748B]">
            A clear record of how information and requests were handled.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="rounded-full border border-[#DCE4EE] bg-[#F8FAFC] px-3 py-1.5 font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#64748B]">
            Recorded outcomes
          </span>
          <span className="rounded-full border border-[#D7E2F6] bg-[#F8FAFF] px-3 py-1.5 font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#3157D5]">
            Record types
          </span>
        </div>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
        <div className="overflow-hidden rounded-[18px] border border-[#E6EBF2]">
          <div className="hidden grid-cols-[180px_minmax(0,1fr)_120px] gap-4 border-b border-[#E6EBF2] bg-[#F8FAFC] px-4 py-3 font-ap-mono text-[10px] uppercase tracking-[0.1em] text-[#64748B] sm:grid">
            <span>Event</span>
            <span>Record</span>
            <span>Status</span>
          </div>
          <div className="divide-y divide-[#EAEFF5] bg-white">
            {EVENTS.map((event, i) => (
              <button
                key={event.label}
                type="button"
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onClick={() => setActive(i)}
                className={`grid w-full gap-2 px-4 py-3.5 text-left transition-colors duration-200 sm:grid-cols-[180px_minmax(0,1fr)_120px] sm:items-center sm:gap-4 ${active === i ? 'bg-[#F7FAFF]' : 'hover:bg-[#FAFBFC]'}`}
              >
                <div className="flex items-center gap-3">
                  <span className={`h-1.5 w-1.5 rounded-full ${active === i ? 'bg-[#4F7DF0]' : 'bg-[#CBD5E1]'}`} aria-hidden="true" />
                  <p className="text-[14px] font-medium text-[#101827]">{event.label}</p>
                </div>
                <p className="text-[13px] leading-6 text-[#64748B]">{event.detail}</p>
                <span className="justify-self-start rounded-full border border-[#E6EBF2] bg-[#F8FAFC] px-2.5 py-1 font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#64748B]">
                  {event.state}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-[20px] border border-[#DCE5F2] bg-[#F8FAFF] p-5">
          <p className="font-ap-mono text-[10px] uppercase tracking-[0.1em] text-[#3157D5]">Selected record</p>
          <p className="mt-3 text-[20px] font-medium tracking-[-0.02em] text-[#101827]">{current.label}</p>
          <p className="mt-2 text-[14px] leading-7 text-[#5F7396]">{current.detail}</p>
          <div className="mt-5 space-y-2.5">
            <div className="flex items-center justify-between rounded-[12px] border border-[#E2E9F4] bg-white px-4 py-3">
              <span className="text-[13px] text-[#64748B]">Status</span>
              <span className="font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#3157D5]">{current.state}</span>
            </div>
            <div className="flex items-center justify-between rounded-[12px] border border-[#E2E9F4] bg-white px-4 py-3">
              <span className="text-[13px] text-[#64748B]">Source</span>
              <span className="font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#64748B]">AgentPort</span>
            </div>
          </div>
          <p className="mt-4 text-[12px] leading-6 text-[#7A8798]">Illustrative record types.</p>
        </div>
      </div>
    </div>
  )
}
