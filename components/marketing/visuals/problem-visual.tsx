'use client'

import { useState } from 'react'
import { useViewportCycle } from '@/components/marketing/use-viewport-cycle'

const SOURCES = [
  { label: 'Website pages', note: 'Scattered across menus and links' },
  { label: 'PDFs and docs', note: 'Hard for agents to read' },
  { label: 'Policies', note: 'Buried in long text' },
  { label: 'Hours and contact', note: 'In different places' },
]

const STRUCTURED = ['Services and details', 'Hours and availability', 'Policies and contact info', 'Supported actions']

export function ProblemVisual() {
  const [focus, setFocus] = useState<'scattered' | 'structured'>('structured')
  const rootRef = useViewportCycle(() => setFocus((value) => value === 'structured' ? 'scattered' : 'structured'), 4300)

  return (
    <div ref={rootRef} className="ap-auto-visual rounded-[24px] border border-[#DCE4EE] bg-white p-4 sm:p-5">
      <div className="grid gap-4 lg:grid-cols-[1fr_auto_1fr] lg:items-stretch">
        <button
          type="button"
          onClick={() => setFocus('scattered')}
          className={`rounded-[20px] border p-5 text-left transition-colors duration-200 ${focus === 'scattered' ? 'border-[#CBD5E1] bg-[#F8FAFC]' : 'border-[#E6EAEF] bg-white hover:border-[#CBD5E1]'}`}
        >
          <div className="flex items-center justify-between gap-3">
            <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-[#64748B]">What agents find today</p>
            <span className="rounded-full border border-[#E3E8EF] bg-[#F8FAFC] px-2.5 py-1 font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#94A3B8]">Scattered</span>
          </div>
          <div className="mt-5 space-y-2.5">
            {SOURCES.map((item) => (
              <div key={item.label} className="flex items-start justify-between gap-4 rounded-[12px] border border-[#EDF1F5] bg-[#FCFCFD] px-3.5 py-3">
                <p className="text-[13px] font-medium text-[#475569]">{item.label}</p>
                <p className="text-right text-[12px] leading-5 text-[#8A97A8]">{item.note}</p>
              </div>
            ))}
          </div>
        </button>

        <div className="flex items-center justify-center py-1 lg:py-0" aria-hidden="true">
          <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#D7DFEA] bg-[#F8FAFC] text-[#64748B]">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M5 12h14m-5-4 4 4-4 4" /></svg>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setFocus('structured')}
          className={`rounded-[20px] border p-5 text-left transition-colors duration-200 ${focus === 'structured' ? 'border-[#B9CBE8] bg-[#F8FAFF]' : 'border-[#DCE5F2] bg-white hover:border-[#B9CBE8]'}`}
        >
          <div className="flex items-center justify-between gap-3">
            <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-[#3157D5]">With AgentPort</p>
            <span className="rounded-full border border-[#D7E2F6] bg-white px-2.5 py-1 font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#3157D5]">Structured</span>
          </div>
          <div className="mt-5 space-y-2.5">
            {STRUCTURED.map((item) => (
              <div key={item} className="flex items-center gap-3 rounded-[12px] border border-[#E6EDF8] bg-white px-3.5 py-3">
                <span className="flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-[#EEF4FF] text-[#3157D5]">
                  <svg viewBox="0 0 16 16" className="h-2.5 w-2.5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="m3 8 3 3 7-7" /></svg>
                </span>
                <span className="text-[13px] text-[#172B50]">{item}</span>
              </div>
            ))}
          </div>
          <p className="mt-4 border-t border-[#E8EDF5] pt-4 text-[13px] leading-6 text-[#64748B]">Clear, structured, and ready for AI agents to use.</p>
        </button>
      </div>
    </div>
  )
}
