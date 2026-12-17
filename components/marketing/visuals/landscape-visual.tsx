/**
 * Landscape journey visual (Discover → Understand → Act).
 * One connected directional flow, not three unrelated cards.
 */
export function LandscapeVisual() {
  const stages = [
    {
      n: '01',
      title: 'Discover',
      body: 'A person asks an AI assistant to find a suitable business, instead of opening a list of links.',
      color: 'text-ap-link',
      bg: 'bg-ap-link/10',
    },
    {
      n: '02',
      title: 'Understand',
      body: 'The assistant retrieves information the business has configured for access - hours, services, availability, policies.',
      color: 'text-ap-brand-dark',
      bg: 'bg-ap-brand-soft',
    },
    {
      n: '03',
      title: 'Act',
      body: 'The assistant identifies an available capability and requests an operation under the business&apos;s configured rules.',
      color: 'text-ap-amber',
      bg: 'bg-ap-amber-soft',
    },
  ] as const

  return (
    <div className="relative rounded-[24px] border border-ap-line bg-ap-bone p-8 sm:p-12 shadow-card overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(600px_300px_at_50%_-10%,rgb(var(--ap-brand-soft))/0.4,transparent_70%)] pointer-events-none" />
      <div className="relative z-10 grid gap-8 sm:flex items-center">
        {stages.map((stage, i) => (
          <div key={stage.n} className="flex flex-col items-center gap-4 sm:flex-col sm:items-start w-full sm:w-1/3">
            <div className="flex items-center gap-3">
              <span className="shrink-0 w-10 h-10 rounded-[8px] flex items-center justify-center font-ap-mono text-[13px] font-semibold border-2 flex-none {stage.bg} {stage.color}">
                {stage.n}
              </span>
              {i < stages.length - 1 ? (
                <div className="flex-1 h-[2px] bg-ap-line mx-2 sm:mx-0 sm:my-2 sm:w-full sm:h-[2px] relative">
                  <div className="absolute left-0 top-0 h-full w-[60%] bg-ap-brand" />
                  <div className="absolute right-0 top-0 h-full w-full bg-ap-line" />
                </div>
              ) : null}
            </div>
            <h3 className="font-ap-display text-[19px] font-semibold leading-tight tracking-[-0.02em] text-ap-ink">{stage.title}</h3>
            <p className="mt-2 ap-body text-center sm:text-left">{stage.body}</p>
          </div>
        ))}
      </div>
      <p className="mt-8 text-[11px] leading-relaxed text-ap-text-faint font-ap-mono text-center max-w-[56ch] mx-auto">
        No statistics are invented here. The shift is observable in how people
        already use assistants; what a business does with it is its own choice.
      </p>
    </div>
  )
}
