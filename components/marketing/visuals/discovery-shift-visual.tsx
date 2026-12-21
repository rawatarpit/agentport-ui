'use client'

import { useState } from 'react'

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

  return (
    <div className="rounded-[28px] border border-[#E3E8EF] bg-[#FCFCFD] p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-[#64748B]">How discovery changes</p>
          <p className="mt-2 text-[14px] text-[#64748B]">Same customer need. Different starting point.</p>
        </div>
        <div className="inline-flex rounded-full border border-[#E3E8EF] bg-white p-1">
          {(Object.keys(MODES) as Array<keyof typeof MODES>).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setMode(key)}
              className={`rounded-full px-3 py-1.5 text-[12px] font-medium transition-colors duration-200 ${
                mode === key ? 'bg-[#101827] text-white' : 'text-[#64748B] hover:text-[#101827]'
              }`}
            >
              {MODES[key].label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 grid gap-5 lg:grid-cols-[1fr_auto_1fr] lg:items-stretch">
        <div className={`ap-hover-lift rounded-[24px] border p-6 ${mode === 'before' ? 'border-[#CBD5E1] bg-white' : 'border-[#E6E8EC] bg-[#F7F8FA]'}`}>
          <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-[#64748B]">Before</p>
          <p className="mt-4 text-[22px] font-medium leading-8 tracking-[-0.02em] text-[#101827]">People searched and browsed</p>
          <div className="mt-6 space-y-3">
            {MODES.before.items.map((item) => (
              <div key={item} className="flex items-center gap-3 text-[14px] text-[#52627A]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#94A3B8]" aria-hidden="true" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-center" aria-hidden="true">
          <div className="relative flex h-14 w-14 items-center justify-center rounded-full border border-[#D7E2F6] bg-white text-[#3157D5]">
            <span className="absolute inset-0 rounded-full border border-[#D7E2F6] ap-pulse-soft" />
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M5 12h14m-5-4 4 4-4 4" />
            </svg>
          </div>
        </div>

        <div className={`ap-hover-lift rounded-[24px] border p-6 ${mode === 'now' ? 'border-[#9DB7EE] bg-white' : 'border-[#DCE6F7] bg-[#F8FAFF]'}`}>
          <div className="flex items-center justify-between gap-3">
            <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-[#3157D5]">Now</p>
            <span className="inline-flex items-center gap-2 rounded-full bg-[#EEF4FF] px-3 py-1 font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#3157D5]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#4F7DF0] ap-pulse-soft" aria-hidden="true" />
              Agent-first
            </span>
          </div>
          <p className="mt-4 text-[22px] font-medium leading-8 tracking-[-0.02em] text-[#101827]">People ask AI agents</p>
          <div className="mt-6 space-y-3">
            {MODES.now.items.map((item) => (
              <div key={item} className="flex items-center gap-3 text-[14px] text-[#29406B]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#4F7DF0]" aria-hidden="true" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-5 rounded-[16px] border border-[#E6EDF8] bg-white px-4 py-4">
        <p className="font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#3157D5]">{active.label}</p>
        <p className="mt-2 text-[14px] leading-7 text-[#475569]">{active.note}</p>
      </div>
    </div>
  )
}
