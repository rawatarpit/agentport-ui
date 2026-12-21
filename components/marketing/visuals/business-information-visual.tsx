'use client'

import { useState } from 'react'

const ITEMS = [
  { title: 'Business profile', note: 'Name, category, locations, and service area.', selected: true },
  { title: 'Products and services', note: 'What you offer and how you describe it.', selected: true },
  { title: 'Policies', note: 'Hours, booking rules, and service terms.', selected: true },
  { title: 'Contact details', note: 'How customers can reach you.', selected: true },
  { title: 'Operating details', note: 'Availability and coverage.', selected: true },
  { title: 'Internal records', note: 'Private systems and data you do not share.', selected: false },
] as const

export function BusinessInformationVisual() {
  const [active, setActive] = useState(0)
  const selected = ITEMS.filter((item) => item.selected)
  const current = selected[active] ?? selected[0]

  return (
    <div className="grid gap-5 rounded-[28px] border border-[#E3E8EF] bg-[#FCFCFD] p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E3E8EF] pb-4">
        <div>
          <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-[#64748B]">What agents can see</p>
          <p className="mt-2 text-[15px] leading-7 text-[#172B50]">You decide what to share. Everything else stays private.</p>
        </div>
        <div className="rounded-full border border-[#D7E2F6] bg-[#F4F8FF] px-3 py-1.5 font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#3157D5]">
          You choose
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="grid gap-2">
          <p className="px-1 font-ap-mono text-[10px] uppercase tracking-[0.1em] text-[#64748B]">Shared with agents</p>
          {selected.map((item, i) => (
            <button
              key={item.title}
              type="button"
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onClick={() => setActive(i)}
              className={`ap-hover-glow grid gap-3 rounded-[18px] border px-4 py-4 text-left sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center ${active === i ? 'border-[#9DC7AE] bg-white' : 'border-[#CFE0D4] bg-white/80'}`}
            >
              <div>
                <p className="text-[15px] font-medium text-[#101827]">{item.title}</p>
                <p className="mt-1 text-[13px] leading-6 text-[#64748B]">{item.note}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className={`h-2.5 w-2.5 rounded-full bg-[#3E8B5A] ${active === i ? 'ap-pulse-soft' : ''}`} aria-hidden="true" />
                <span className="font-ap-mono text-[10px] uppercase tracking-[0.1em] text-[#3E7B58]">Shared</span>
              </div>
            </button>
          ))}
        </div>

        <div className="rounded-[22px] border border-[#DCE6F7] bg-[#F8FAFF] p-5">
          <p className="font-ap-mono text-[10px] uppercase tracking-[0.1em] text-[#3157D5]">Agent sees</p>
          <p className="mt-4 text-[20px] font-medium tracking-[-0.02em] text-[#101827]">{current.title}</p>
          <p className="mt-3 text-[14px] leading-7 text-[#5F7396]">{current.note}</p>
          <div className="mt-6 rounded-[16px] border border-[#D7E4FF] bg-white px-4 py-4">
            <p className="font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#64748B]">Access status</p>
            <div className="mt-3 flex items-center gap-2 text-[14px] text-[#2F6B49]">
              <span className="h-2 w-2 rounded-full bg-[#3E8B5A] ap-pulse-soft" aria-hidden="true" />
              Available to agents
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-dashed border-[#DCE4EE] pt-4">
        <p className="px-1 font-ap-mono text-[10px] uppercase tracking-[0.1em] text-[#8A7B7B]">Kept private</p>
        <div className="mt-2 grid gap-2">
          {ITEMS.filter((item) => !item.selected).map((item) => (
            <div key={item.title} className="grid gap-3 rounded-[18px] border border-[#E6D8D8] bg-[#FAF7F7] px-4 py-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
              <div>
                <p className="text-[15px] font-medium text-[#6B7280]">{item.title}</p>
                <p className="mt-1 text-[13px] leading-6 text-[#8A7B7B]">{item.note}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#C9A3A3]" aria-hidden="true" />
                <span className="font-ap-mono text-[10px] uppercase tracking-[0.1em] text-[#9A7A7A]">Private</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
