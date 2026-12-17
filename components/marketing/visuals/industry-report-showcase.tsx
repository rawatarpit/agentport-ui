/**
 * IndustryReportShowcase — section 7 visual.
 * Premium editorial report preview with overlapping pages, research charts,
 * opportunity ranking, industry context, adoption and penetration,
 * competitive landscape, sources and confidence indicators.
 */
export function IndustryReportShowcase() {
  return (
    <div className="relative rounded-[32px] border border-ap-line bg-ap-bone shadow-card overflow-hidden p-10 sm:p-14">
      <div className="relative z-10 grid gap-16 sm:flex items-start">
        {/* Left: copy */}
        <div className="sm:w-1/2">
          <p className="font-ap-mono text-[12px] font-semibold uppercase tracking-[0.14em] text-ap-text-faint mb-4">
            Industry intelligence
          </p>
          <h3 className="font-ap-display text-[clamp(2rem,4vw,3rem)] font-semibold leading-tight tracking:[-0.02em] text-ap-ink mb-6">
            Understand where your industry stands.
          </h3>
          <p className="ap-body text-lg leading-relaxed text-ap-text-dim mb-10 max-w-[52ch]">
            Discover how AI is changing your industry, where businesses are
            adopting it and which opportunities may be emerging.
          </p>
          <div className="flex items-center gap-4">
            <a href="/intelligence" className="ap-btn ap-btn-primary">
              Explore Industry Intelligence
            </a>
            <a href="/intelligence/report?sample=1" className="ap-btn ap-btn-secondary">
              See the illustrative sample
            </a>
          </div>
        </div>

        {/* Right: report preview */}
        <div className="sm:w-1/2">
          <div className="relative h-[520px]">
            {/* Back page */}
            <div className="absolute top-8 left-8 w-[300px] h-[400px] rounded-[20px] border border-ap-line bg-ap-bone shadow-card opacity-60 z-0" />
            {/* Front page */}
            <div className="relative rounded-[20px] border border-ap-line bg-ap-bone shadow-card p-6 sm:p-8">
              <div className="flex items-center justify-between mb-5">
                <span className="font-ap-mono text-[10px] uppercase tracking-[0.14em] text-ap-text-faint">
                  Industry intelligence report
                </span>
                <span className="rounded-full border border-ap-amber/30 bg-ap-amber-soft px-2 py-0.5 font-ap-mono text-[9px] uppercase tracking-[0.14em] text-ap-amber">
                  Illustrative sample
                </span>
              </div>
              <h4 className="font-ap-display text-[17px] font-semibold leading-tight tracking:[-0.02em] text-ap-ink mb-4">
                AI readiness: Retail &amp; Ecommerce
              </h4>
              <p className="text-[12px] leading-relaxed text-ap-text-dim mb-6">
                A sourced preview of how AI is changing your industry and where
                the opportunities may be emerging. Figures carry their source;
                gaps stay unknown.
              </p>

              {/* Metric panels */}
              <div className="grid gap-4 sm:grid-cols-4 mb-6">
                {[
                  { label: 'AI adoption', value: '-', hint: 'sourced, dated' },
                  { label: 'AI penetration', value: '-', hint: 'sourced, dated' },
                  { label: 'Discoverability', value: '-', hint: 'public evidence' },
                  { label: 'Confidence', value: '-', hint: 'per finding' },
                ].map((item) => (
                  <div key={item.label} className="rounded-[14px] border border-ap-line p-4">
                    <p className="font-ap-mono text-[10px] uppercase tracking-[0.14em] text-ap-text-faint mb-1">{item.label}</p>
                    <p className="font-ap-display text-[20px] font-semibold text-ap-ink tabular-nums">{item.value}</p>
                    <p className="mt-1 text-[10px] text-ap-text-dim">{item.hint}</p>
                  </div>
                ))}
              </div>

              {/* Opportunity chart */}
              <div className="rounded-[16px] border border-ap-line bg-ap-ink p-5 mb-6">
                <p className="font-ap-mono text-[10px] uppercase tracking-[0.14em] text-ap-text-faint mb-4">Opportunity ranking (illustrative)</p>
                <div className="h-[120px] flex items-end gap-2">
                  {[
                    { label: 'Info access', v: 9 },
                    { label: 'Booking', v: 7 },
                    { label: 'Availability', v: 6 },
                    { label: 'Orders', v: 4 },
                  ].map((bar, i) => (
                    <div key={bar.label} className="flex-1 flex flex-col items-center justify-end gap-1">
                      <div className="w-full rounded-t-[4px] bg-ap-brand" style={{ height: `${bar.v * 10}%` }} />
                      <span className="text-[9px] font-ap-mono text-ap-text-dim">{bar.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Evidence */}
              <div className="rounded-[14px] border border-ap-line p-4">
                <p className="font-ap-mono text-[10px] uppercase tracking-[0.14em] text-ap-text-faint mb-3">Evidence and sources</p>
                <ul className="space-y-2 font-ap-mono text-[11px]">
                  <li className="flex items-start border-b border-ap-line/40 pb-2 last:border-b-0 last:pb-0">
                    <span className="text-ap-text-dim">World Bank</span>
                    <span className="ml-auto text-ap-text-faint">AI adoption trends</span>
                  </li>
                  <li className="flex items-start border-b border-ap-line/40 pb-2 last:border-b-0 last:pb-0">
                    <span className="text-ap-text-dim">SEC EDGAR</span>
                    <span className="ml-auto text-ap-text-faint">Company disclosures</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-ap-text-dim">GitHub search</span>
                    <span className="ml-auto text-ap-text-faint">Deployment signals</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
