'use client'

import { useState } from 'react'

const SOURCES = [
  { label: 'Website pages', note: 'Scattered across menus and links' },
  { label: 'PDFs and docs', note: 'Hard for agents to read' },
  { label: 'Policies', note: 'Buried in long text' },
  { label: 'Hours and contact', note: 'In different places' },
]

const STRUCTURED = ['Services and details', 'Hours and availability', 'Policies and contact info', 'Supported actions']

export function ProblemVisual() {
  const [focus, setFocus] = useState<'scattered' | 'structured'>('structured')

  return (
    <div className="rounded-[28px] border border-[#E3E8EF] bg-white p-4 sm:p-5">
      <div className="grid gap-4 lg:grid-cols-[1fr_auto_1fr] lg:items-stretch">
        <button
          type="button"
          onClick={() => setFocus('scattered')}
          className={`ap-hover-lift rounded-[22px] border p-5 text-left ${focus === 'scattered' ? 'border-[#CBD5E1] bg-[#F7F8FA]' : 'border-[#E8EBF0] bg-[#FCFCFD]'}`}
        >
          <div className="flex items-center justify-between gap-3">
            <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-[#64748B]">What agents find today</p>
            <span className="rounded-full bg-[#F1F5F9] px-2.5 py-1 font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#94A3B8]">Scattered</span>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {SOURCES.map((item) => (
              <span key={item.label} className="rounded-full border border-[#E6E8EC] bg-white px-3 py-2 text-[12px] text-[#52627A]">
                {item.label}
              </span>
            ))}
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {SOURCES.map((item) => (
              <div key={item.note} className="rounded-[12px] border border-dashed border-[#E2E6EC] bg-white/80 px-3 py-2.5">
                <p className="text-[12px] leading-5 text-[#64748B]">{item.note}</p>
              </div>
            ))}
          </div>
        </button>

        <div className="flex items-center justify-center py-1 lg:py-0" aria-hidden="true">
          <div className="relative flex h-11 w-11 items-center justify-center rounded-full border border-[#D7E2F6] bg-[#F8FAFF] text-[#3157D5]">
            <span className="absolute inset-0 rounded-full border border-[#9DB7EE]/50 ap-pulse-soft" />
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M5 12h14m-5-4 4 4-4 4" /></svg>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setFocus('structured')}
          className={`ap-hover-lift rounded-[22px] border p-5 text-left ${focus === 'structured' ? 'border-[#9DB7EE] bg-[#F8FAFF]' : 'border-[#DCE6F7] bg-white'}`}
        >
          <div className="flex items-center justify-between gap-3">
            <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-[#3157D5]">With AgentPort</p>
            <span className="rounded-full bg-[#EEF4FF] px-2.5 py-1 font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#3157D5]">Ready</span>
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {STRUCTURED.map((item) => (
              <div key={item} className="ap-hover-glow flex items-center gap-2.5 rounded-[12px] border border-[#E6EDF8] bg-white px-3 py-2.5">
                <span className="flex h-4.5 w-4.5 h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-[#EAF1FF] text-[#3157D5]">
                  <svg viewBox="0 0 16 16" className="h-2.5 w-2.5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="m3 8 3 3 7-7" /></svg>
                </span>
                <span className="text-[13px] leading-5 text-[#172B50]">{item}</span>
              </div>
            ))}
          </div>
          <p className="mt-4 text-[13px] leading-6 text-[#64748B]">Clear, structured, and ready for AI agents to use.</p>
        </button>
      </div>
    </div>
  )
}
