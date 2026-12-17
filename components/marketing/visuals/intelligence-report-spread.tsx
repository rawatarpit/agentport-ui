/**
 * Industry Intelligence report spread: the artefact a merchant receives.
 *
 * Every figure renders as unknown until a source is resolved. The panel is
 * labelled as an illustrative sample so no reader can mistake the layout for
 * a research finding.
 */
export function IntelligenceReportSpread() {
  return (
    <div className="relative overflow-hidden rounded-[20px] border border-ap-line bg-ap-bone p-6 shadow-card sm:p-8">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,0.46fr)_minmax(0,0.54fr)] lg:items-start">
        <div>
          <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-ap-text-faint">
            Industry intelligence
          </p>
          <h3 className="mt-3 font-ap-display text-[clamp(1.5rem,2.6vw,2rem)] font-medium leading-tight tracking-[-0.02em] text-ap-ink">
            Understand where your industry stands.
          </h3>
          <p className="mt-4 text-[14px] leading-relaxed text-ap-text-dim">
            A sourced preview of how AI is changing your industry, where businesses are adopting
            it and which opportunities may be emerging.
          </p>
          <ul className="mt-6 space-y-3">
            {['AI ecosystem', 'Consumer behaviour', 'Market signals', 'Geographic intelligence', 'Business implications'].map(
              (lens) => (
                <li key={lens} className="flex items-center gap-3 border-b border-ap-line/70 pb-3 last:border-b-0">
                  <span className="h-1.5 w-1.5 rounded-full bg-ap-brand" aria-hidden="true" />
                  <span className="text-[13px] text-ap-text">{lens}</span>
                </li>
              ),
            )}
          </ul>
        </div>

        <div className="relative">
          <div
            className="absolute -right-3 -top-3 h-full w-full rounded-[16px] border border-ap-line bg-ap-bone opacity-50"
            aria-hidden="true"
          />
          <div className="relative rounded-[16px] border border-ap-line bg-ap-bone p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ap-line pb-4">
              <span className="font-ap-mono text-[10px] uppercase tracking-[0.12em] text-ap-text-faint">
                Industry intelligence report
              </span>
              <span className="rounded-full border border-ap-amber/30 bg-ap-amber-soft px-2.5 py-1 font-ap-mono text-[9px] uppercase tracking-[0.12em] text-ap-amber">
                Illustrative sample
              </span>
            </div>
            <h4 className="mt-5 font-ap-display text-[18px] font-medium leading-tight tracking-[-0.01em] text-ap-ink">
              AI readiness: your industry
            </h4>
            <p className="mt-2 text-[12px] leading-relaxed text-ap-text-dim">
              Figures carry their source. Gaps stay unknown rather than being filled with a
              plausible number.
            </p>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {['AI adoption', 'AI penetration', 'Discoverability', 'Confidence'].map((metric) => (
                <div key={metric} className="rounded-[12px] border border-ap-line p-3.5">
                  <p className="font-ap-mono text-[10px] uppercase tracking-[0.12em] text-ap-text-faint">{metric}</p>
                  <p className="mt-1.5 font-ap-display text-[22px] font-medium leading-none text-ap-text-faint">-</p>
                </div>
              ))}
            </div>

            <div className="mt-5">
              <p className="font-ap-mono text-[10px] uppercase tracking-[0.12em] text-ap-text-faint">
                Evidence and sources
              </p>
              <ul className="mt-3 space-y-2 font-ap-mono text-[11px] text-ap-text-dim">
                {['World Bank dataset', 'SEC ticker list', 'GitHub public repository search'].map((source) => (
                  <li key={source} className="flex items-center justify-between gap-3 border-b border-ap-line/50 pb-2 last:border-b-0">
                    <span>{source}</span>
                    <span className="text-ap-text-faint">Public</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
