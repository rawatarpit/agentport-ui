export default function Loading() {
  return (
    <div className="bg-ap-bone text-ap-text">
      <div className="ap-container space-y-6 py-12 sm:py-16" aria-busy="true" aria-live="polite">
        <div className="ap-panel bg-white p-6 sm:p-8">
          <p className="ap-label">Intelligence preview</p>
          <h1 className="mt-3 font-ap-display text-[clamp(2rem,4vw,3rem)] font-semibold leading-[1.05] tracking-[-0.035em] text-ap-ink">
            Reading public sources…
          </h1>
          <p className="mt-4 max-w-[75ch] font-ap-body text-[15px] leading-[1.8] text-ap-text-dim">
            This is a server render, not a progress estimate. The preview checks the public providers relevant to
            the answers you supplied: a World Bank country row, SEC EDGAR only when a company name is present, and
            GitHub public repositories for the industry or product term. A section with no dated source renders unknown.
          </p>
          <div className="mt-8 grid gap-3 sm:grid-cols-3" aria-hidden="true">
            {['World Bank', 'SEC EDGAR', 'GitHub public'].map((source) => (
              <div key={source} className="border border-ap-line bg-ap-bone p-4">
                <p className="font-ap-mono text-[11px] uppercase tracking-[0.12em] text-ap-text-dim">{source}</p>
                <div className="mt-4 h-2 w-3/4 animate-pulse motion-reduce:animate-none rounded bg-ap-line" />
                <div className="mt-2 h-2 w-1/2 animate-pulse motion-reduce:animate-none rounded bg-ap-line/70" />
              </div>
            ))}
          </div>
        </div>
        <p className="max-w-[75ch] font-ap-mono text-[11px] leading-relaxed text-ap-text-dim">
          No percentage, timer or completion claim is shown because none of those describes the server work.
        </p>
      </div>
    </div>
  )
}
