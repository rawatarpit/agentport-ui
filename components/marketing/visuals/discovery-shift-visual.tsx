'use client'

import { useState } from 'react'
import { useViewportCycle } from '@/components/marketing/use-viewport-cycle'

const MODES = {
  before: {
    label: 'Before',
    title: 'People searched and browsed',
    items: ['Search results', 'Websites', 'Menus and pages', 'Manual comparison'],
    note: 'Customers did the work across many tabs and pages.',
  },
  now: {
    label: 'Now',
    title: 'People ask AI agents',
    items: ['Ask a question', 'Get an answer', 'Ask for an action', 'Expect it to work'],
    note: 'Customers start with a conversation and expect a clear result.',
  },
} as const

export function DiscoveryShiftVisual() {
  const [mode, setMode] = useState<keyof typeof MODES>('now')
  const active = MODES[mode]
  const rootRef = useViewportCycle(() => setMode((value) => value === 'now' ? 'before' : 'now'), 4300)

  return (
    <div ref={rootRef} className="ap-discovery-legacy rounded-[24px] border border-[#DCE4EE] bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E8EDF3] pb-4">
        <div>
          <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-[#64748B]">How discovery changes</p>
          <p className="mt-2 text-[14px] text-[#64748B]">Same customer need. Different starting point.</p>
        </div>
        <div className="inline-flex rounded-[10px] border border-[#DCE4EE] bg-[#F8FAFC] p-1">
          {(Object.keys(MODES) as Array<keyof typeof MODES>).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setMode(key)}
              className={`rounded-[8px] px-3 py-1.5 text-[12px] font-medium transition-colors duration-200 ${
                mode === key ? 'bg-[#3157D5] text-white' : 'text-[#64748B] hover:text-[#101827]'
              }`}
            >
              {MODES[key].label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-[1fr_auto_1fr] lg:items-stretch">
        <div className={`rounded-[20px] border p-5 transition-colors duration-200 ${mode === 'before' ? 'border-[#CBD5E1] bg-[#F8FAFC]' : 'border-[#E6EAEE] bg-white'}`}>
          <div className="flex items-center justify-between gap-3">
            <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-[#64748B]">Before</p>
            <span className="text-[12px] text-[#94A3B8]">Manual</span>
          </div>
          <p className="mt-4 text-[20px] font-medium leading-7 tracking-[-0.02em] text-[#101827]">People searched and browsed</p>
          <div className="mt-5 space-y-2.5">
            {MODES.before.items.map((item, i) => (
              <div key={item} className="flex items-center gap-3 rounded-[10px] border border-[#EEF1F5] bg-[#FCFCFD] px-3 py-2.5">
                <span className="font-ap-mono text-[10px] text-[#A0AEC0]">0{i + 1}</span>
                <span className="text-[13px] text-[#52627A]">{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-center" aria-hidden="true">
          <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#D7DFEA] bg-[#F8FAFC] text-[#64748B]">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M5 12h14m-5-4 4 4-4 4" />
            </svg>
          </div>
        </div>

        <div className={`rounded-[20px] border p-5 transition-colors duration-200 ${mode === 'now' ? 'border-[#B9CBE8] bg-[#F8FAFF]' : 'border-[#DCE5F2] bg-white'}`}>
          <div className="flex items-center justify-between gap-3">
            <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-[#3157D5]">Now</p>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#D7E2F6] bg-white px-2.5 py-1 font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#3157D5]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#4F7DF0] ap-pulse-soft" aria-hidden="true" />
              Agent-first
            </span>
          </div>
          <p className="mt-4 text-[20px] font-medium leading-7 tracking-[-0.02em] text-[#101827]">People ask AI agents</p>
          <div className="mt-5 space-y-2.5">
            {MODES.now.items.map((item, i) => (
              <div key={item} className="flex items-center gap-3 rounded-[10px] border border-[#E6EDF8] bg-white px-3 py-2.5">
                <span className="font-ap-mono text-[10px] text-[#7FA0D8]">0{i + 1}</span>
                <span className="text-[13px] text-[#29406B]">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-4 rounded-[14px] border border-[#E8EDF3] bg-[#F8FAFC] px-4 py-3">
        <p className="text-[13px] leading-6 text-[#64748B]"><span className="font-medium text-[#475569]">{active.label}:</span> {active.note}</p>
      </div>
    </div>
  )
}
