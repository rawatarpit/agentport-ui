'use client'

import { useState } from 'react'
import { useViewportCycle } from '@/components/marketing/use-viewport-cycle'

const SECTIONS = [
  { id: '01', title: 'Market signals', body: 'Where agent-led discovery is showing up in your category.' },
  { id: '02', title: 'Consumer behaviour', body: 'How people ask for answers and actions through AI agents.' },
  { id: '03', title: 'Competitive context', body: 'How ready similar businesses are for agent access.' },
  { id: '04', title: 'Business implications', body: 'What to fix first and where the opportunity is.' },
] as const

export function IndustryIntelligenceVisual() {
  const [active, setActive] = useState(0)
  const current = SECTIONS[active]
  const rootRef = useViewportCycle(() => setActive((value) => (value + 1) % SECTIONS.length), 3800)

  return (
    <div ref={rootRef} className="ap-auto-visual ap-intelligence-visual relative mx-auto max-w-[620px]">
      <div className="absolute -right-3 top-5 h-[90%] w-[90%] rounded-[22px] border border-[#DCE4EE] bg-[#F6F8FB]" aria-hidden="true" />
      <div className="relative rounded-[24px] border border-[#D7DFEA] bg-white p-6 sm:p-7">
        <div className="flex items-start justify-between gap-6 border-b border-[#E8EDF3] pb-5">
          <div>
            <p className="font-ap-mono text-[11px] uppercase tracking-[0.16em] text-[#3157D5]">Industry Intelligence</p>
            <h3 className="mt-4 max-w-[360px] font-ap-display text-[2rem] leading-[1.1] tracking-[-0.03em] text-[#101827]">
              Agent economy readiness brief
            </h3>
            <p className="mt-3 max-w-[360px] text-[14px] leading-7 text-[#64748B]">
              A clear brief built from public sources and your business context.
            </p>
          </div>
          <div className="hidden rounded-[14px] border border-[#E3E8EF] bg-[#F8FAFC] px-4 py-3 sm:block">
            <p className="font-ap-mono text-[10px] uppercase tracking-[0.1em] text-[#64748B]">Preview</p>
            <p className="mt-2 text-[13px] font-medium text-[#101827]">Public-source brief</p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          <span className="rounded-full border border-[#D7E2F6] bg-[#F8FAFF] px-3 py-1.5 font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#3157D5]">Public sources</span>
          <span className="rounded-full border border-[#E3E8EF] bg-[#F8FAFC] px-3 py-1.5 font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#64748B]">Dated</span>
          <span className="rounded-full border border-[#E3E8EF] bg-[#F8FAFC] px-3 py-1.5 font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#64748B]">Unknowns marked</span>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-[0.85fr_1.15fr]">
          <div>
            <p className="font-ap-mono text-[10px] uppercase tracking-[0.12em] text-[#64748B]">Sections</p>
            <div className="mt-3 space-y-1.5">
              {SECTIONS.map((section, i) => (
                <button
                  key={section.id}
                  type="button"
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  onClick={() => setActive(i)}
                  className={`flex w-full items-center gap-3 rounded-[10px] border px-3 py-2.5 text-left text-[14px] transition-colors duration-200 ${active === i ? 'border-[#D7E2F6] bg-[#F8FAFF] text-[#101827]' : 'border-transparent text-[#475569] hover:bg-[#F8FAFC]'}`}
                >
                  <span className={`font-ap-mono text-[11px] ${active === i ? 'text-[#3157D5]' : 'text-[#94A3B8]'}`}>{section.id}</span>
                  <span>{section.title}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="rounded-[16px] border border-[#E6EBF2] bg-[#FAFBFC] p-5">
            <p className="font-ap-mono text-[10px] uppercase tracking-[0.12em] text-[#64748B]">Excerpt</p>
            <p className="mt-3 text-[13px] font-medium text-[#3157D5]">{current.title}</p>
            <p className="mt-3 text-[15px] leading-8 text-[#334155]">{current.body}</p>
            <div className="mt-5 border-t border-[#E6EBF2] pt-4 text-[12px] leading-6 text-[#64748B]">
              Sources are dated and shown in the report.
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
