/**
 * Industry Intelligence report preview.
 * Premium editorial report layout - illustrative sample data, clearly labelled.
 * Not a live report about the visitor's company; no invented statistics.
 */
export function ReportPreview() {
  return (
    <div className="rounded-[24px] border border-ap-line bg-ap-bone shadow-card overflow-hidden flex flex-col h-[700px]">
      {/* Report header */}
      <div className="border-b border-ap-line px-7 py-6 bg-ap-ink/5">
        <div className="flex items-center justify-between gap-3 mb-3">
          <span className="font-ap-mono text-[10px] uppercase tracking-[0.14em] text-ap-text-faint">
            industry intelligence report
          </span>
          <span className="rounded-full border border-ap-amber/30 bg-ap-amber-soft px-2.5 py-0.5 font-ap-mono text-[10px] uppercase tracking-[0.14em] text-ap-amber">
            Illustrative sample
          </span>
        </div>
        <h3 className="font-ap-display text-[20px] font-semibold leading-tight tracking-[-0.02em] text-ap-ink">
          AI readiness: {`${'Retail & Ecommerce'}`}
        </h3>
        <p className="mt-2 text-[12px] leading-relaxed text-ap-text-dim">
          A sourced preview of how AI is changing your industry and where the
          opportunities may be emerging. Figures carry their source; gaps stay
          unknown.
        </p>
      </div>

      <div className="flex-1 p-7 sm:p-9 overflow-y-auto">
        {/* Executive insight */}
        <div className="rounded-[16px] border border-ap-line bg-ap-brand-soft p-6 mb-8">
          <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-ap-brand-dark mb-2">Executive summary</p>
          <p className="font-ap-display text-[17px] font-semibold leading-snug text-ap-ink mb-3">
            AI adoption in your sector is rising, but few businesses have made
            their information directly accessible to assistants - an early-mover
            opportunity.
          </p>
          <div className="flex gap-4 text-[11px] font-ap-mono">
            <span className="flex items-center gap-1.5 text-ap-text-dim">
              <span className="w-2 h-2 rounded-full bg-ap-brand" /> Adoption rising
            </span>
            <span className="flex items-center gap-1.5 text-ap-text-dim">
              <span className="w-2 h-2 rounded-full bg-ap-text-faint" /> Exposure low
            </span>
            <span className="flex items-center gap-1.5 text-ap-text-dim">
              <span className="w-2 h-2 rounded-full bg-ap-brand" /> Confidence: medium
            </span>
          </div>
        </div>

        {/* Metric panels */}
        <div className="grid gap-4 sm:grid-cols-4 mb-8">
          {[
            { label: 'AI adoption', value: '-', hint: 'sourced, dated' },
            { label: 'AI penetration', value: '-', hint: 'sourced, dated' },
            { label: 'Discoverability', value: '-', hint: 'public evidence' },
            { label: 'Confidence', value: '-', hint: 'per finding' },
          ].map((item) => (
            <div key={item.label} className="rounded-[16px] border border-ap-line p-5">
              <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-ap-text-faint mb-2">{item.label}</p>
              <p className="font-ap-display text-[22px] font-semibold text-ap-ink tabular-nums">{item.value}</p>
              <p className="mt-2 text-[11px] text-ap-text-dim">{item.hint}</p>
            </div>
          ))}
        </div>

        {/* Opportunity chart */}
        <div className="mb-8">
          <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-ap-text-faint mb-4">Opportunity ranking (illustrative)</p>
          <div className="rounded-[16px] border border-ap-line bg-ap-ink p-6 h-[200px] flex items-end gap-3">
            {[
              { label: 'Information access', v: 9 },
              { label: 'Booking & enquiry', v: 7 },
              { label: 'Availability checks', v: 6 },
              { label: 'Order placement', v: 4 },
              { label: 'Account actions', v: 3 },
            ].map((bar, i) => (
              <div key={bar.label} className="flex-1 flex flex-col items-center gap-2">
                <div
                  className="w-full rounded-t-[6px] bg-ap-brand"
                  style={{ height: `${bar.v * 10}%` }}
                />
                <span className="text-[10px] font-ap-mono text-ap-text-dim">{bar.v * 10}%</span>
                <span className="text-[10px] font-ap-mono text-ap-text-faint uppercase tracking-[0.1em] leading-none">{bar.label}</span>
              </div>
            ))}
          </div>
          <p className="mt-3 text-[11px] leading-relaxed text-ap-text-dim">
            Ranked from configured business capabilities. Sample values; not a
            measurement of your market.
          </p>
        </div>

        {/* Evidence */}
        <div className="rounded-[16px] border border-ap-line p-6">
          <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-ap-text-faint mb-4">Evidence and sources</p>
          <ul className="space-y-3 font-ap-mono text-[12px]">
            {[
              { src: 'World Bank - business density', txt: 'AI adoption trends by sector, 2024–2025' },
              { src: 'SEC EDGAR - filings', txt: 'Company disclosures mentioning AI capabilities' },
              { src: 'GitHub public search', txt: 'Repository and deployment signals' },
            ].map((e) => (
              <li key={e.src} className="flex justify-between items-start border-b border-ap-line/40 pb-3 last:border-b-0 last:pb-0">
                <div>
                  <p className="text-ap-text">{e.txt}</p>
                  <p className="mt-0.5 text-[10px] text-ap-text-faint">{e.src}</p>
                </div>
                <span className="w-2 h-2 rounded-full bg-ap-text-faint" />
              </li>
            ))}
          </ul>
        </div>
      </div>

      <p className="border-t border-ap-line bg-ap-ink/5 px-7 py-5 text-[11px] leading-relaxed text-ap-text-faint mt-auto">
        A sourced preview built from public providers and stated answers. Not a
        live report about your company; no AI traffic or search visibility is
        measured here. Gaps stay unknown.
      </p>
    </div>
  )
}
