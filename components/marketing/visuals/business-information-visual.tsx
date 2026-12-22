'use client'

import { useState } from 'react'
import { useViewportCycle } from '@/components/marketing/use-viewport-cycle'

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
  const rootRef = useViewportCycle(() => setActive((value) => (value + 1) % selected.length), 3400)

  return (
    <div ref={rootRef} className="ap-auto-visual ap-permission-visual grid gap-4 rounded-[24px] border border-[#DCE4EE] bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E8EDF3] pb-4">
        <div>
          <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-[#64748B]">What agents can see</p>
          <p className="mt-2 text-[15px] leading-7 text-[#475569]">You decide what to share. Everything else stays private.</p>
        </div>
        <div className="rounded-full border border-[#D9E2EF] bg-[#F8FAFC] px-3 py-1.5 font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#3157D5]">
          Selected access
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
        <div className="grid gap-2">
          <p className="px-1 font-ap-mono text-[10px] uppercase tracking-[0.1em] text-[#64748B]">Shared with agents</p>
          {selected.map((item, i) => (
            <button
              key={item.title}
              type="button"
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onClick={() => setActive(i)}
              className={`grid gap-2 rounded-[14px] border px-4 py-3 text-left transition-colors duration-200 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center ${active === i ? 'border-[#B9CBE8] bg-[#F8FAFF]' : 'border-[#DCE8DE] bg-white hover:border-[#BFD3C4]'}`}
            >
              <div>
                <p className="text-[14px] font-medium text-[#101827]">{item.title}</p>
                <p className="mt-0.5 text-[12px] leading-5 text-[#64748B]">{item.note}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className={`h-2 w-2 rounded-full ${active === i ? 'bg-[#3E8B5A]' : 'bg-[#A9C7B4]'}`} aria-hidden="true" />
                <span className="font-ap-mono text-[10px] uppercase tracking-[0.1em] text-[#4F7A62]">Shared</span>
              </div>
            </button>
          ))}
        </div>

        <div className="grid gap-3">
          <div className="rounded-[20px] border border-[#DCE5F2] bg-[#F8FAFF] p-5">
            <p className="font-ap-mono text-[10px] uppercase tracking-[0.1em] text-[#3157D5]">Agent can access</p>
            <p className="mt-3 text-[20px] font-medium tracking-[-0.02em] text-[#101827]">{current.title}</p>
            <p className="mt-2 text-[14px] leading-7 text-[#5F7396]">{current.note}</p>
            <div className="mt-5 rounded-[12px] border border-[#DCE8F7] bg-white px-4 py-3">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[13px] text-[#64748B]">Status</span>
                <span className="inline-flex items-center gap-2 font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#3E7B58]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#3E8B5A]" aria-hidden="true" />
                  Available
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-[16px] border border-[#E8DCDC] bg-[#FCFAFA] px-4 py-4">
            <p className="font-ap-mono text-[10px] uppercase tracking-[0.1em] text-[#8A7B7B]">Kept private</p>
            {ITEMS.filter((item) => !item.selected).map((item) => (
              <div key={item.title} className="mt-3 flex items-start justify-between gap-3 border-t border-[#F0E8E8] pt-3 first:border-t-0 first:pt-0">
                <div>
                  <p className="text-[14px] font-medium text-[#6B7280]">{item.title}</p>
                  <p className="mt-0.5 text-[12px] leading-5 text-[#8A7B7B]">{item.note}</p>
                </div>
                <span className="mt-1 rounded-full border border-[#E8DCDC] bg-white px-2 py-0.5 font-ap-mono text-[9px] uppercase tracking-[0.08em] text-[#9A7A7A]">Private</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
