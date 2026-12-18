'use client'

import { useState } from 'react'
import { Reveal } from '@/components/marketing/reveal'

/**
 * Industry Intelligence report explorer (marketing preview).
 *
 * Shows the structure of a real Industry Intelligence research report —
 * sections, evidence, sources and confidence — using actual report taxonomy.
 * No tenant data is read and no statistics are fabricated. Visitors can switch
 * between available report sections to see what each covers.
 *
 * Every statistic and finding in a real report is sourced or traceable. This
 * preview shows report structure only; it does not present invention as
 * evidence.
 */
export function ReportExplorer() {
  const [section, setSection] = useState<'overview' | 'adoption' | 'landscape' | 'opportunity' | 'evidence' | 'confidence'>('overview')

  const sections = [
    {
      id: 'overview',
      label: 'Industry overview',
      desc: 'The business, the customers it serves and the decision in scope. The report keeps this context separate from evidence.',
    },
    {
      id: 'adoption',
      label: 'Adoption analysis',
      desc: 'How businesses in the industry are responding to AI — dated, sourced observations only. No adoption rate is inferred without a verified series.',
    },
    {
      id: 'landscape',
      label: 'Competitive landscape',
      desc: 'Competitor positions and public integration claims, treated as claims to verify — not as proof of technical capability.',
    },
    {
      id: 'opportunity',
      label: 'Opportunity analysis',
      desc: 'Candidate agent opportunities ranked for discussion from the submitted profile. They are hypotheses, not measured demand.',
    },
    {
      id: 'evidence',
      label: 'Evidence and sources',
      desc: 'Every sourced claim shows where it came from, when it was reported, and its geography. Gaps stay unknown.',
    },
    {
      id: 'confidence',
      label: 'Confidence indicators',
      desc: 'Sourced, limited, or unknown — the label reflects evidence coverage, not how certain the prose sounds.',
    },
  ] as const

  const current = sections.find((s) => s.id === section)!

  return (
    <div className="flex flex-col gap-10">
      <div>
        <p className="font-ap-mono text-[10px] uppercase tracking-[0.14em] text-ap-text-faint">
          Industry Intelligence report
        </p>
        <h3 className="mt-2 font-ap-display text-[20px] font-medium text-ap-ink sm:text-[24px]">
          A premium research publication
        </h3>
        <p className="mt-4 max-w-[46ch] text-[14px] leading-relaxed text-ap-text-dim sm:text-[15px]">
          Explore how AI is changing your industry, how businesses are
          responding and where opportunities may be emerging. Every statistic
          and finding must be sourced or traceable to the actual report.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_420px]">
        <Reveal as="nav" variant="stagger" className="space-y-2">
          {sections.map((s) => {
            const active = section === s.id
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setSection(s.id)}
                aria-pressed={active}
                className={`ap-press ap-tab w-full rounded-[10px] border px-4 py-4 text-left transition-colors ${
                  active
                    ? 'border-ap-brand-line bg-ap-brand-soft'
                    : 'border-ap-line bg-white hover:border-ap-brand-line/60 hover:bg-ap-bone'
                }`}
              >
                <div className="flex items-baseline gap-3">
                  <span className={`font-ap-mono text-[12px] font-semibold ${
                    active ? 'text-ap-brand' : 'text-ap-text-faint'
                  }`}>
                    {String(sections.indexOf(s) + 1).padStart(2, '0')}
                  </span>
                  <span className={`font-ap-display text-[15px] font-medium leading-tight ${
                    active ? 'text-ap-ink' : 'text-ap-text'
                  }`}>
                    {s.label}
                  </span>
                </div>
                <p className={`mt-1 pl-[30px] text-[12px] leading-relaxed ${
                  active ? 'text-ap-text-dim' : 'text-ap-text-faint'
                }`}>
                  {s.desc}
                </p>
              </button>
            )
          })}
        </Reveal>

        <div key={section} className="ap-swap rounded-[14px] border border-ap-line bg-white p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4 mb-5">
            <div>
              <p className="font-ap-mono text-[10px] uppercase tracking-[0.14em] text-ap-text-faint">
                Section {String(sections.findIndex((s) => s.id === section) + 1).padStart(2, '0')}
              </p>
              <p className="mt-1 font-ap-display text-[16px] font-bold text-ap-ink">
                {current.label}
              </p>
            </div>
            <p className="font-ap-mono text-[11px] uppercase tracking-[0.12em] text-ap-text-faint">
              Report preview
            </p>
          </div>
          <p className="text-[14px] leading-relaxed text-ap-text-dim sm:text-[15px]">
            {current.desc}
          </p>
          <div className="mt-6 rounded-[10px] border border-ap-line bg-ap-bone p-5">
            <p className="font-ap-mono text-[10px] uppercase tracking-[0.14em] text-ap-text-faint">
              What this section contains
            </p>
            <p className="mt-2 text-[13px] leading-relaxed text-ap-text-dim">
              {sectionNotes(section)}
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-[14px] border border-ap-line bg-ap-bone p-6 sm:p-8">
        <p className="font-ap-mono text-[10px] uppercase tracking-[0.14em] text-ap-text-faint">
          Report methodology
        </p>
        <ul className="mt-4 space-y-4 text-[13px] leading-relaxed text-ap-text-dim">
          <li className="flex items-start gap-3">
            <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-ap-brand" />
            <p className="text-ap-text-dim">
              Findings are dated and sourced; unsupported claims are marked
              unknown, never estimated.
            </p>
          </li>
          <li className="flex items-start gap-3">
            <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-ap-brand" />
            <p className="text-ap-text-dim">
              Confidence reflects evidence coverage, not how certain the prose
              sounds.
            </p>
          </li>
          <li className="flex items-start gap-3">
            <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-ap-brand" />
            <p className="text-ap-text-dim">
              Opportunity scores rank hypotheses for discussion — they are not
              measured demand, revenue potential or a forecast.
            </p>
          </li>
        </ul>
      </div>
    </div>
  )
}

function sectionNotes(id: string) {
  const map: Record<string, string> = {
    overview:
      'A profile of the industry, the business and the decision being scoped — context separate from evidence.',
    adoption:
      'Dated, sourced observations of how businesses in the industry are responding to AI. No adoption rate is inferred without a verified series.',
    landscape:
      'Competitor positions and public integration claims, treated as claims to verify — not as proof of technical capability.',
    opportunity:
      'Candidate agent opportunities ranked for discussion from the submitted profile. Hypotheses, not measured demand.',
    evidence:
      'Every sourced claim with its source, reporting date and geography. Gaps stay unknown.',
    confidence:
      'Sourced, limited, or unknown — the label reflects evidence coverage.',
  }
  return map[id] ?? ''
}
