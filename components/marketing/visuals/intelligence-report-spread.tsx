import { Reveal } from '@/components/marketing/reveal'

/**
 * Industry Intelligence report spread: illustrative research artifact preview.
 *
 * No invented statistics. Unknown is shown where no sourced evidence exists.
 */
export function IntelligenceReportSpread() {
  const sections = [
    'Industry overview',
    'Adoption and penetration analysis',
    'Competitive landscape',
    'Opportunity ranking',
    'Evidence and sources',
    'Confidence indicators',
  ] as const

  return (
    <div className="relative overflow-visible">
      <Reveal delay={140} direction="right" className="absolute -right-2 top-6 hidden w-[34%] lg:block">
        <div className="rounded-[14px] border border-ap-line bg-ap-bone-dim/70 p-4">
          <p className="font-ap-mono text-[9px] uppercase tracking-[0.12em] text-ap-text-faint">Evidence and sources</p>
          <div className="mt-3 space-y-2">
            {['Public filings', 'Industry datasets', 'Company pages'].map((item) => (
              <div key={item} className="rounded-[7px] border border-ap-line bg-white px-3 py-2 text-[11px] text-ap-text-dim">{item}</div>
            ))}
          </div>
        </div>
      </Reveal>

      <Reveal delay={80} direction="right" className="absolute -left-2 bottom-6 hidden w-[30%] lg:block">
        <div className="rounded-[14px] border border-ap-line bg-white p-4">
          <p className="font-ap-mono text-[9px] uppercase tracking-[0.12em] text-ap-text-faint">Confidence indicators</p>
          <div className="mt-3 space-y-2">
            {['Source coverage', 'Evidence quality', 'Market signal strength'].map((item) => (
              <div key={item} className="flex items-center justify-between gap-2 text-[11px]">
                <span className="text-ap-text-dim">{item}</span>
                <span className="font-ap-mono text-[10px] uppercase text-ap-text-faint">Unknown</span>
              </div>
            ))}
          </div>
        </div>
      </Reveal>

      <Reveal delay={0} direction="right" className="relative">
        <div className="overflow-hidden rounded-[14px] border border-ap-line bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ap-line px-5 py-4 sm:px-7">
            <div>
              <p className="font-ap-mono text-[10px] uppercase tracking-[0.14em] text-ap-text-faint">Industry Intelligence report</p>
              <p className="mt-1 font-ap-display text-[20px] font-medium tracking-[-0.02em] text-ap-ink">AI readiness preview</p>
            </div>
            <span className="rounded-[7px] border border-ap-amber/30 bg-ap-amber-soft px-2.5 py-1 font-ap-mono text-[9px] uppercase tracking-[0.12em] text-ap-amber">
              Illustrative sample
            </span>
          </div>

          <div className="grid gap-0 lg:grid-cols-[minmax(0,0.42fr)_minmax(0,0.58fr)]">
            <div className="border-b border-ap-line p-5 sm:p-7 lg:border-b-0 lg:border-r">
              <p className="font-ap-mono text-[9px] uppercase tracking-[0.14em] text-ap-text-faint">Report sections</p>
              <ul className="mt-4 space-y-3">
                {sections.map((section, i) => (
                  <li key={section} className="flex items-start gap-3 border-b border-ap-line/70 pb-3 last:border-b-0 last:pb-0">
                    <span className="font-ap-mono text-[10px] text-ap-brand">0{i + 1}</span>
                    <span className="text-[13px] leading-relaxed text-ap-text">{section}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-5 sm:p-7">
              <p className="font-ap-mono text-[9px] uppercase tracking-[0.14em] text-ap-text-faint">Preview fields</p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {[
                  { label: 'AI adoption', value: 'Unknown', note: 'No sourced figure in this preview' },
                  { label: 'Market penetration', value: 'Unknown', note: 'Shown only with evidence' },
                  { label: 'Opportunity ranking', value: 'Illustrative', note: 'Structure sample, not a result' },
                  { label: 'Confidence', value: 'Unknown', note: 'Depends on source coverage' },
                ].map((field) => (
                  <div key={field.label} className="rounded-[12px] border border-ap-line bg-ap-bone p-4">
                    <p className="font-ap-mono text-[9px] uppercase tracking-[0.12em] text-ap-text-faint">{field.label}</p>
                    <p className="mt-2 font-ap-display text-[20px] font-medium text-ap-ink">{field.value}</p>
                    <p className="mt-2 text-[11px] leading-relaxed text-ap-text-dim">{field.note}</p>
                  </div>
                ))}
              </div>
              <div className="mt-5 rounded-[12px] border border-ap-line p-4">
                <p className="font-ap-mono text-[9px] uppercase tracking-[0.12em] text-ap-text-faint">Evidence and sources</p>
                <p className="mt-2 text-[12px] leading-relaxed text-ap-text-dim">
                  This preview shows report structure only. Real reports include source-backed evidence and keep gaps marked as unknown.
                </p>
              </div>
            </div>
          </div>
        </div>
      </Reveal>
    </div>
  )
}
