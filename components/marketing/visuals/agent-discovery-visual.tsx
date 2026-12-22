'use client'

import { useState } from 'react'
import { useViewportCycle } from '@/components/marketing/use-viewport-cycle'

const MODES = [
  { label: 'Search + browse', title: 'People did the work across many tabs.', chips: ['Search results', 'Websites', 'Menus and pages', 'Manual comparison'] },
  { label: 'Agent-first', title: 'People ask once and expect a clear result.', chips: ['Ask a question', 'Get an answer', 'Request an action', 'See what happened'] },
] as const

export function AgentDiscoveryVisual() {
  const [active, setActive] = useState(1)
  const rootRef = useViewportCycle(() => setActive((current) => (current + 1) % MODES.length), 4600)
  const mode = MODES[active]

  return (
    <div ref={rootRef} className="ap-discovery-visual relative overflow-hidden rounded-[28px] border border-[#D7DFEA] bg-[#F8FAFF] p-5 sm:p-7">
      <div className="ap-discovery-grid absolute inset-0 opacity-50" aria-hidden="true" />
      <div className="relative">
        <div className="flex items-start justify-between gap-4">
          <div><p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-[#3157D5]">The discovery shift</p><p className="mt-2 max-w-[360px] text-[14px] leading-6 text-[#64748B]">Same customer need. A new path to the answer.</p></div>
          <span className="rounded-full border border-[#D7E2F6] bg-white px-3 py-1.5 font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#3157D5]">Live signal</span>
        </div>
        <div className="mt-8 grid gap-5 lg:grid-cols-[1fr_150px_1fr] lg:items-center">
          <div className={`ap-discovery-panel rounded-[22px] border bg-white p-5 ${active === 0 ? 'border-[#B9CBE8]' : 'border-[#E3E8EF]'}`}>
            <p className="font-ap-mono text-[10px] uppercase tracking-[0.12em] text-[#94A3B8]">Before</p><p className="mt-3 text-[19px] font-medium tracking-[-0.02em] text-[#101827]">Search + browse</p>
            <div className="mt-5 space-y-2">{MODES[0].chips.map((chip) => <span key={chip} className="block rounded-[10px] border border-[#EEF1F5] bg-[#FCFCFD] px-3 py-2 text-[12px] text-[#64748B]">{chip}</span>)}</div>
          </div>
          <div className="relative flex items-center justify-center py-2" aria-hidden="true"><div className="ap-discovery-beam" /><div className="relative z-10 flex h-16 w-16 items-center justify-center rounded-full border border-[#B9CBE8] bg-white text-[#3157D5] shadow-[0_12px_30px_rgba(49,87,213,.13)]"><span className="text-[22px]">↗</span></div></div>
          <div className={`ap-discovery-panel rounded-[22px] border bg-white p-5 ${active === 1 ? 'border-[#8FADEB] shadow-[0_16px_36px_rgba(49,87,213,.12)]' : 'border-[#E3E8EF]'}`}>
            <p className="font-ap-mono text-[10px] uppercase tracking-[0.12em] text-[#3157D5]">Now</p><p className="mt-3 text-[19px] font-medium tracking-[-0.02em] text-[#101827]">{mode.title}</p>
            <div className="mt-5 space-y-2">{MODES[1].chips.map((chip, index) => <span key={chip} className="ap-discovery-chip block rounded-[10px] border border-[#E0E9FA] bg-[#F8FAFF] px-3 py-2 text-[12px] text-[#29406B]" style={{ animationDelay: `${index * 90}ms` }}>{chip}</span>)}</div>
          </div>
        </div>
        <div className="mt-5 flex items-center justify-between rounded-[14px] border border-[#DCE5F2] bg-white/80 px-4 py-3"><span className="text-[13px] text-[#64748B]">Current mode</span><span className="font-ap-mono text-[11px] uppercase tracking-[0.1em] text-[#3157D5]">{mode.label}</span></div>
      </div>
    </div>
  )
}
