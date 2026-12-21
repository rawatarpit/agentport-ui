'use client'

import { useState } from 'react'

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

  return (
    <div className="rounded-[28px] border border-[#DCE4F0] bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E3E8EF] pb-4">
        <div>
          <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-[#64748B]">Observed activity</p>
          <p className="mt-2 max-w-[560px] text-[14px] leading-7 text-[#64748B]">
            A clear record of how information and requests were handled.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="rounded-full border border-[#E3E8EF] bg-[#F8FAFC] px-3 py-1.5 font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#64748B]">
            Recorded outcomes
          </span>
          <span className="rounded-full border border-[#D7E2F6] bg-[#F4F8FF] px-3 py-1.5 font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#3157D5]">
            Record types
          </span>
        </div>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="overflow-hidden rounded-[20px] border border-[#E8EDF4]">
          <div className="hidden grid-cols-[180px_minmax(0,1fr)_120px] gap-4 border-b border-[#E8EDF4] bg-[#F8FAFC] px-4 py-3 font-ap-mono text-[10px] uppercase tracking-[0.1em] text-[#64748B] sm:grid">
            <span>Event</span>
            <span>Record</span>
            <span>Status</span>
          </div>
          <div className="divide-y divide-[#E8EDF4] bg-[#FCFCFD]">
            {EVENTS.map((event, i) => (
              <button
                key={event.label}
                type="button"
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onClick={() => setActive(i)}
                className={`grid w-full gap-2 px-4 py-4 text-left transition-colors duration-200 sm:grid-cols-[180px_minmax(0,1fr)_120px] sm:items-center sm:gap-4 ${active === i ? 'bg-[#F4F8FF]' : 'hover:bg-[#F8FAFC]'}`}
              >
                <div className="flex items-center gap-3">
                  <span className={`h-1.5 w-1.5 rounded-full ${active === i ? 'bg-[#4F7DF0] ap-pulse-soft' : 'bg-[#CBD5E1]'}`} aria-hidden="true" />
                  <p className="text-[14px] font-medium text-[#101827]">{event.label}</p>
                </div>
                <p className="text-[13px] leading-6 text-[#64748B]">{event.detail}</p>
                <span className="justify-self-start rounded-full bg-[#F3F6FA] px-2.5 py-1 font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#64748B]">
                  {event.state}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-[20px] border border-[#DCE6F7] bg-[#F8FAFF] p-5">
          <p className="font-ap-mono text-[10px] uppercase tracking-[0.1em] text-[#3157D5]">Selected record</p>
          <p className="mt-4 text-[20px] font-medium tracking-[-0.02em] text-[#101827]">{current.label}</p>
          <p className="mt-3 text-[14px] leading-7 text-[#5F7396]">{current.detail}</p>
          <div className="mt-6 space-y-3">
            <div className="flex items-center justify-between rounded-[14px] bg-white px-4 py-3 ring-1 ring-[#E6EDF8]">
              <span className="text-[13px] text-[#64748B]">Status</span>
              <span className="font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#3157D5]">{current.state}</span>
            </div>
            <div className="flex items-center justify-between rounded-[14px] bg-white px-4 py-3 ring-1 ring-[#E6EDF8]">
              <span className="text-[13px] text-[#64748B]">Source</span>
              <span className="font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#64748B]">AgentPort</span>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[12px] leading-6 text-[#64748B]">
        <p>Illustrative record types.</p>
      </div>
    </div>
  )
}
