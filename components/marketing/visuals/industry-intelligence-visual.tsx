'use client'

import { useState } from 'react'

const SECTIONS = [
  { id: '01', title: 'Market signals', body: 'Where agent-led discovery is showing up in your category.' },
  { id: '02', title: 'Consumer behaviour', body: 'How people ask for answers and actions through AI agents.' },
  { id: '03', title: 'Competitive context', body: 'How ready similar businesses are for agent access.' },
  { id: '04', title: 'Business implications', body: 'What to fix first and where the opportunity is.' },
] as const

export function IndustryIntelligenceVisual() {
  const [active, setActive] = useState(0)
  const current = SECTIONS[active]

  return (
    <div className="relative mx-auto max-w-[620px]">
      <div className="absolute -right-3 top-6 h-[88%] w-[88%] rounded-[24px] border border-[#DCE4F0] bg-[#F4F7FB]" aria-hidden="true" />
      <div className="ap-hover-lift relative rounded-[26px] border border-[#D5DEEA] bg-white p-6 sm:p-8">
        <div className="flex items-start justify-between gap-6 border-b border-[#E3E8EF] pb-6">
          <div>
            <p className="font-ap-mono text-[11px] uppercase tracking-[0.16em] text-[#3157D5]">Industry Intelligence</p>
            <h3 className="mt-4 max-w-[360px] font-ap-display text-[2rem] leading-[1.08] tracking-[-0.03em] text-[#101827]">
              Agent economy readiness brief
            </h3>
            <p className="mt-4 max-w-[360px] text-[14px] leading-7 text-[#64748B]">
              A clear brief built from public sources and your business context.
            </p>
          </div>
          <div className="hidden rounded-[16px] border border-[#E3E8EF] bg-[#F8FAFC] px-4 py-3 sm:block">
            <p className="font-ap-mono text-[10px] uppercase tracking-[0.1em] text-[#64748B]">Preview</p>
            <p className="mt-2 text-[13px] font-medium text-[#101827]">Public-source brief</p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          <span className="rounded-full border border-[#D7E2F6] bg-[#F4F8FF] px-3 py-1.5 font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#3157D5]">Public sources</span>
          <span className="rounded-full border border-[#E3E8EF] bg-[#F8FAFC] px-3 py-1.5 font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#64748B]">Dated</span>
          <span className="rounded-full border border-[#E3E8EF] bg-[#F8FAFC] px-3 py-1.5 font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#64748B]">Unknowns marked</span>
        </div>

        <div className="mt-6 grid gap-6 sm:grid-cols-[0.85fr_1.15fr]">
          <div>
            <p className="font-ap-mono text-[10px] uppercase tracking-[0.12em] text-[#64748B]">Sections</p>
            <div className="mt-4 space-y-2">
              {SECTIONS.map((section, i) => (
                <button
                  key={section.id}
                  type="button"
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  onClick={() => setActive(i)}
                  className={`flex w-full items-center gap-3 rounded-[12px] px-3 py-2.5 text-left text-[14px] transition-colors duration-200 ${active === i ? 'bg-[#F4F8FF] text-[#101827]' : 'text-[#172B50] hover:bg-[#F8FAFC]'}`}
                >
                  <span className={`font-ap-mono text-[11px] ${active === i ? 'text-[#3157D5]' : 'text-[#94A3B8]'}`}>{section.id}</span>
                  <span>{section.title}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="rounded-[18px] border border-[#E7EBF2] bg-[#FAFAFA] p-5">
            <p className="font-ap-mono text-[10px] uppercase tracking-[0.12em] text-[#64748B]">Excerpt</p>
            <p className="mt-3 text-[13px] font-medium text-[#3157D5]">{current.title}</p>
            <p className="mt-3 text-[15px] leading-8 text-[#172B50]">{current.body}</p>
            <div className="mt-5 border-t border-[#E3E8EF] pt-4 text-[12px] leading-6 text-[#64748B]">
              Sources are dated and shown in the report.
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
