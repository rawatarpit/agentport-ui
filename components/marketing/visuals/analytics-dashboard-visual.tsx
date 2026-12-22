'use client'

import { useState } from 'react'
import { useViewportCycle } from '@/components/marketing/use-viewport-cycle'

const WINDOWS = [
  { label: 'Last 7 days', requests: '2,486', answered: '1,942', held: '311', refused: '233', bars: [35, 52, 44, 70, 64, 82, 92] },
  { label: 'Last 30 days', requests: '9,842', answered: '7,904', held: '1,102', refused: '836', bars: [42, 58, 51, 76, 68, 88, 96] },
] as const

export function AnalyticsDashboardVisual() {
  const [active, setActive] = useState(0)
  const rootRef = useViewportCycle(() => setActive((value) => (value + 1) % WINDOWS.length), 4800)
  const window = WINDOWS[active]

  return (
    <div ref={rootRef} className="ap-auto-visual ap-analytics-dashboard overflow-hidden rounded-[28px] border border-[#D7DFEA] bg-white p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E8EDF3] pb-4">
        <div><p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-[#3157D5]">Agent analytics</p><p className="mt-2 text-[14px] text-[#64748B]">Understand what agents ask and what your rules do next.</p></div>
        <div className="flex rounded-full border border-[#DCE4EE] bg-[#F8FAFC] p-1">{WINDOWS.map((item, index) => <button key={item.label} type="button" onClick={() => setActive(index)} className={`rounded-full px-3 py-1.5 text-[11px] ${active === index ? 'bg-[#3157D5] text-white' : 'text-[#64748B]'}`}>{item.label}</button>)}</div>
      </div>
      <div className="mt-5 grid gap-3 sm:grid-cols-4">
        {[['Requests', window.requests, 'All agent activity'], ['Answered', window.answered, 'Information returned'], ['Held', window.held, 'Waiting for approval'], ['Refused', window.refused, 'Stopped by policy']].map(([label, value, note], index) => <div key={label} className={`ap-analytics-kpi rounded-[18px] border p-4 ${index === 0 ? 'border-[#C9D7F3] bg-[#F8FAFF]' : 'border-[#E6EBF2] bg-[#FCFCFD]'}`}><p className="font-ap-mono text-[10px] uppercase tracking-[0.1em] text-[#64748B]">{label}</p><p className="mt-3 text-[26px] font-semibold tracking-[-0.05em] text-[#101827]">{value}</p><p className="mt-1 text-[11px] text-[#94A3B8]">{note}</p></div>)}
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-[1.35fr_.65fr]">
        <div className="rounded-[20px] border border-[#E6EBF2] bg-[#FCFCFD] p-4 sm:p-5"><div className="flex items-center justify-between"><p className="text-[14px] font-medium text-[#101827]">Request volume</p><span className="font-ap-mono text-[10px] uppercase tracking-[0.1em] text-[#3E8B5A]">+18.4% vs prior</span></div><div className="ap-analytics-chart mt-6 flex h-[150px] items-end gap-2 border-b border-l border-[#E8EDF3] px-3 pb-0 pt-4 sm:gap-4">{window.bars.map((height, index) => <div key={`${height}-${index}`} className="flex h-full flex-1 items-end"><span className="ap-analytics-bar w-full rounded-t-[7px] bg-gradient-to-t from-[#3157D5] to-[#9DB7EE]" style={{ height: `${height}%`, animationDelay: `${index * 80}ms` }} /></div>)}</div><div className="mt-3 flex justify-between font-ap-mono text-[9px] uppercase tracking-[0.08em] text-[#A0AEC0]"><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span></div></div>
        <div className="rounded-[20px] border border-[#E6EBF2] bg-[#FCFCFD] p-4 sm:p-5"><p className="text-[14px] font-medium text-[#101827]">Top agent sources</p><div className="mt-5 space-y-4">{[['ChatGPT','54%'],['Claude','27%'],['Other agents','19%']].map(([name, value], index) => <div key={name}><div className="flex justify-between text-[12px] text-[#475569]"><span>{name}</span><b>{value}</b></div><div className="mt-2 h-2 rounded-full bg-[#EAF0FA]"><span className="block h-full rounded-full bg-[#7FA0EA]" style={{ width: value, opacity: 1 - index * .18 }} /></div></div>)}</div><div className="mt-6 rounded-[12px] border border-[#DCE8DE] bg-[#F6FAF7] px-3 py-3 text-[12px] leading-5 text-[#456152]">Analytics show which requests create value and where policy friction appears.</div></div>
      </div>
    </div>
  )
}
