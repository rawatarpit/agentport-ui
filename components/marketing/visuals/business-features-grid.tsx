/**
 * BusinessFeaturesGrid — section 5 visual.
 * 2x2 grid of substantial panels: Business information, Information retrieval,
 * Business actions, Business control. Each card has a heading, short copy,
 * and a substantial visual preview.
 */
export function BusinessFeaturesGrid() {
  const cards = [
    {
      heading: 'Business information',
      sub: 'Configured profile, services, availability, policies.',
      items: ['Profile &amp; hours', 'Service details', 'Availability', 'Policies'],
      tone: 'brand',
    },
    {
      heading: 'Information retrieval',
      sub: 'AI agents retrieve configured answers.',
      items: ['Configured answers', 'Read-only access', 'Nothing public by default', 'Grounded responses'],
      tone: 'brand',
    },
    {
      heading: 'Business actions',
      sub: 'Configured capabilities available to agents.',
      items: ['Request consultation', 'Check availability', 'Submit enquiry', 'Create booking'],
      tone: 'amber',
    },
    {
      heading: 'Business control',
      sub: 'Allowed · Requires confirmation · Refused.',
      items: ['Allowed', 'Requires confirmation', 'Refused', 'Hosted approval'],
      tone: 'danger',
    },
  ] as const

  return (
    <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card, i) => (
        <div key={i} className="rounded-[24px] border border-ap-line bg-ap-bone shadow-card p-8 flex flex-col">
          <div className="flex items-center gap-3 mb-5">
            <span className={`w-2 h-2 rounded-full ${card.tone === 'brand' ? 'bg-ap-brand' : card.tone === 'amber' ? 'bg-ap-amber' : 'bg-ap-danger'}`} />
            <span className={`font-ap-mono text-[11px] font-semibold uppercase tracking-[0.14em] ${card.tone === 'brand' ? 'text-ap-brand-dark' : card.tone === 'amber' ? 'text-ap-amber' : 'text-ap-danger'}`}>
              {card.heading}
            </span>
          </div>
          <h4 className="font-ap-display text-[17px] font-semibold leading-tight tracking:[-0.02em] text-ap-ink mb-3 max-w-[34ch]">
            {card.sub}
          </h4>
          <div className="mt-auto space-y-3 font-ap-mono text-[12px]">
            {card.items.map((item) => (
              <div key={item} className="flex items-start gap-2">
                <span className="shrink-0 mt-0.5 text-ap-text-faint">-</span>
                <span className="text-ap-text-dim">{item}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
