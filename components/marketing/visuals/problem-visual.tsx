'use client'

import { useState } from 'react'
import { GatewayMark } from '@/components/marketing/graphics/gateway-mark'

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
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:items-center">
      <button
        type="button"
        onClick={() => setFocus('scattered')}
        className={`ap-hover-lift rounded-[26px] border p-6 text-left ${focus === 'scattered' ? 'border-[#CBD5E1] bg-[#F7F8FA]' : 'border-[#E3E8EF] bg-[#FCFCFD]'}`}
      >
        <div className="flex items-center justify-between gap-4">
          <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-[#64748B]">What agents find today</p>
          <span className="text-[12px] text-[#94A3B8]">Scattered</span>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {SOURCES.map((item, i) => (
            <div key={item.label} className="rounded-[16px] border border-[#E6E8EC] bg-white px-4 py-4" style={{ transform: focus === 'scattered' ? `translateY(${i % 2 === 0 ? 0 : 2}px)` : 'none' }}>
              <p className="text-[14px] font-medium text-[#475569]">{item.label}</p>
              <p className="mt-1 text-[12px] leading-5 text-[#94A3B8]">{item.note}</p>
            </div>
          ))}
        </div>
        <div className="mt-5 rounded-[14px] border border-dashed border-[#D7DDE7] bg-white/70 px-4 py-3 text-[13px] leading-6 text-[#64748B]">
          <span className="font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#94A3B8]">Result</span>
          <p className="mt-1">Useful for people browsing. Hard for AI agents to use with confidence.</p>
        </div>
      </button>

      <div className="flex items-center justify-center" aria-hidden="true">
        <div className="relative flex h-14 w-14 items-center justify-center rounded-full border border-[#D7E2F6] bg-white text-[#3157D5]">
          <span className="absolute inset-0 rounded-full border border-[#9DB7EE]/60 ap-pulse-soft" />
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M5 12h14m-5-4 4 4-4 4" />
          </svg>
        </div>
      </div>

      <button
        type="button"
        onClick={() => setFocus('structured')}
        className={`ap-hover-lift rounded-[26px] border p-6 text-left ${focus === 'structured' ? 'border-[#9DB7EE] bg-white' : 'border-[#C9D7F3] bg-[#FAFCFF]'}`}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-[#3157D5]">What AgentPort provides</p>
            <p className="mt-3 text-[18px] font-medium leading-7 text-[#101827]">One clear source for agents.</p>
          </div>
          <GatewayMark className="h-11 w-11 shrink-0" />
        </div>
        <div className="mt-5 space-y-3">
          {STRUCTURED.map((item) => (
            <div key={item} className="ap-hover-glow flex items-center gap-3 rounded-[14px] border border-[#E6EDF8] bg-[#F8FAFF] px-4 py-3">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#EAF1FF] text-[#3157D5]" aria-hidden="true">
                <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="m3 8 3 3 7-7" /></svg>
              </span>
              <span className="text-[14px] text-[#172B50]">{item}</span>
            </div>
          ))}
        </div>
        <div className="mt-5 rounded-[14px] bg-[#101827] px-4 py-3 text-[13px] leading-6 text-[#D7E2F7]">
          Ready for AI agents to use.
        </div>
      </button>
    </div>
  )
}
