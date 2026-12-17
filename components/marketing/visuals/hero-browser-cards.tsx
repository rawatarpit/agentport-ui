/**
 * Hero product scene: the three overlapping wide product panels that carry
 * the whole story in one glance.
 *
 * Geometry follows the measured reference composition (container 1088px,
 * panels at 89% / 88.7% / 87.6% width, each offset ~5.5% further right and
 * ~32px lower than the one behind). Percentages rather than fixed pixels, so
 * the cascade keeps its proportions at every width without cropping the page.
 *
 * The wrapper is the full 1088px container: the offsets are measured from the
 * container edge, not from the padded text column.
 *
 * Every panel is illustrative. No tenant, no live state, no counts.
 */
export function HeroBrowserCards() {
  const chrome = (url: string, tag: string) => (
    <div className="flex h-8 items-center gap-2 border-b border-ap-line bg-ap-bone px-3 sm:h-9 sm:px-4">
      <div className="flex gap-1.5" aria-hidden="true">
        <span className="h-2 w-2 rounded-full bg-ap-brand-line" />
        <span className="h-2 w-2 rounded-full bg-ap-secondary" />
        <span className="h-2 w-2 rounded-full bg-ap-line" />
      </div>
      <span className="ml-2 truncate font-ap-mono text-[9px] uppercase tracking-[0.12em] text-ap-text-faint sm:text-[10px]">
        {url}
      </span>
      <span className="ml-auto shrink-0 rounded-[5px] border border-ap-line px-2 py-0.5 font-ap-mono text-[9px] uppercase tracking-[0.1em] text-ap-text-dim">
        {tag}
      </span>
    </div>
  )

  return (
    <div className="relative mx-auto mt-14 w-full">
      <div className="relative h-[340px] sm:h-[500px] lg:h-[520px]">
        {/* Back panel: the business as an agent sees it. */}
        <div className="absolute left-[5.5%] top-0 h-[220px] w-[89%] overflow-hidden rounded-[14px] border border-ap-line bg-ap-bone shadow-card sm:h-[483px] sm:rounded-[22px]">
          {chrome('your business', 'public view')}
          <div className="grid gap-3 p-4 sm:grid-cols-[1.2fr_0.8fr] sm:p-6">
            <div>
              <p className="font-ap-mono text-[9px] uppercase tracking-[0.14em] text-ap-text-faint">
                Business profile
              </p>
              <p className="mt-2 font-ap-display text-[15px] leading-snug text-ap-ink sm:text-[19px]">
                Everything an agent needs to understand the business.
              </p>
              <p className="mt-2 max-w-[42ch] text-[11px] leading-relaxed text-ap-text-dim sm:text-[13px]">
                Services, policies, availability and onboarding, published as structured
                information rather than left for an agent to guess.
              </p>
              <div className="mt-4 hidden flex-wrap gap-2 sm:flex">
                {['Services', 'Policies', 'Availability', 'Onboarding'].map((chip) => (
                  <span
                    key={chip}
                    className="rounded-[6px] border border-ap-line px-2 py-1 font-ap-mono text-[9px] uppercase tracking-[0.1em] text-ap-text-dim"
                  >
                    {chip}
                  </span>
                ))}
              </div>
            </div>
            <div className="hidden flex-col gap-2 sm:flex">
              {['Profile and hours', 'Service details', 'Availability', 'Policies'].map((row) => (
                <div key={row} className="rounded-[10px] border border-ap-line bg-ap-bone px-3 py-2">
                  <p className="font-ap-mono text-[10px] text-ap-text-dim">{row}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Middle panel: what the agent is allowed to retrieve. */}
        <div className="absolute left-[9.9%] top-[24px] h-[240px] w-[88.7%] overflow-hidden rounded-[14px] border border-ap-line bg-ap-bone shadow-card sm:top-[32px] sm:h-[462px] sm:rounded-[22px]">
          {chrome('configured access', 'agent view')}
          <div className="grid grid-cols-1 sm:grid-cols-[150px_minmax(0,1fr)]">
            <div className="hidden flex-col gap-1 border-r border-ap-line bg-ap-bone p-2 sm:flex">
              {['Business access', 'Configured information', 'Available capabilities', 'Access permissions', 'Activity'].map(
                (item, i) => (
                  <div
                    key={item}
                    className={`rounded-[6px] px-2 py-2 text-[11px] ${
                      i === 1 ? 'bg-ap-brand-soft text-ap-brand-dark' : 'text-ap-text-dim'
                    }`}
                  >
                    {item}
                  </div>
                ),
              )}
            </div>
            <div className="p-3 sm:p-5">
              <p className="font-ap-mono text-[9px] uppercase tracking-[0.14em] text-ap-text-faint">
                Configured information
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {[
                  { label: 'Services', value: 'Selected pages and documents' },
                  { label: 'Capabilities', value: 'Discovery and requests' },
                  { label: 'Permissions', value: 'Allow, confirm, refuse' },
                  { label: 'Activity', value: 'Your own rows only' },
                ].map((tile) => (
                  <div key={tile.label} className="rounded-[8px] border border-ap-line p-2.5 sm:p-3">
                    <p className="text-[10px] font-semibold text-ap-ink sm:text-[12px]">{tile.label}</p>
                    <p className="mt-1 text-[9px] leading-snug text-ap-text-dim sm:text-[10px]">{tile.value}</p>
                  </div>
                ))}
              </div>
              <p className="mt-3 font-ap-mono text-[9px] uppercase tracking-[0.1em] text-ap-text-faint">
                Read from configured sources
              </p>
            </div>
          </div>
        </div>

        {/* Front panel: the merchant's own configuration. */}
        <div className="absolute left-[14.6%] top-[48px] h-[260px] w-[87.6%] overflow-hidden rounded-[14px] border border-ap-line bg-ap-bone shadow-lift sm:top-[64px] sm:h-[436px] sm:rounded-[22px]">
          {chrome('business configuration', 'your control')}
          <div className="p-3 sm:p-5">
            <p className="font-ap-mono text-[9px] uppercase tracking-[0.14em] text-ap-text-faint">
              Business configuration
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {[
                { label: 'Information available', value: 'Website, docs, policies' },
                { label: 'Configured services', value: 'Onboarding, consultation' },
                { label: 'Available actions', value: 'Enquiry, request' },
                { label: 'Permission rules', value: 'You define each one' },
                { label: 'Confirmation', value: 'Where you configure it' },
                { label: 'Activity', value: 'Unknown until a push' },
              ].map((row) => (
                <div key={row.label} className="rounded-[8px] border border-ap-line bg-ap-bone p-2.5 sm:p-3">
                  <p className="font-ap-mono text-[9px] uppercase tracking-[0.1em] text-ap-text-faint">{row.label}</p>
                  <p className="mt-1 text-[9px] font-medium leading-snug text-ap-ink sm:text-[11px]">{row.value}</p>
                </div>
              ))}
            </div>
            <p className="mt-3 font-ap-mono text-[9px] uppercase tracking-[0.1em] text-ap-text-faint">
              Draft until it is approved and served
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
