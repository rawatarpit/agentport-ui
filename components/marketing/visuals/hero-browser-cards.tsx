import { Reveal } from '@/components/marketing/reveal'

/**
 * Hero product scene: one large central console with overlapping support panels.
 *
 * Illustrative only. No tenant, no live state, no real counts.
 */
export function HeroBrowserCards() {
  const chrome = (url: string, tag: string) => (
    <div className="flex h-9 items-center gap-2 border-b border-ap-line bg-ap-bone px-3 sm:px-4">
      <div className="flex gap-1.5" aria-hidden="true">
        <span className="h-2 w-2 rounded-[2px] bg-ap-line" />
        <span className="h-2 w-2 rounded-[2px] bg-ap-line" />
        <span className="h-2 w-2 rounded-[2px] bg-ap-line" />
      </div>
      <span className="ml-2 min-w-0 truncate font-ap-mono text-[9px] uppercase tracking-[0.12em] text-ap-text-faint sm:text-[10px]">
        {url}
      </span>
      <span className="ml-auto shrink-0 rounded-[7px] border border-ap-line px-2 py-0.5 font-ap-mono text-[9px] uppercase tracking-[0.1em] text-ap-text-dim">
        {tag}
      </span>
    </div>
  )

  return (
    <div className="relative mx-auto mt-14 w-full">
      <div className="relative h-[430px] sm:h-[560px] lg:h-[620px]">
        {/* Central panel: business information + capabilities. */}
        <Reveal delay={0} className="absolute left-0 top-0 h-[300px] w-[92%] sm:h-[470px] lg:w-[88%]">
          <div className="h-full overflow-hidden rounded-[14px] border border-ap-line bg-ap-bone">
            {chrome('agentport console / business access', 'configured view')}
            <div className="grid h-[calc(100%-36px)] grid-cols-1 sm:grid-cols-[170px_minmax(0,1fr)]">
              <div className="hidden border-r border-ap-line bg-ap-bone-dim/40 p-3 sm:block">
                <p className="px-2 pb-2 font-ap-mono text-[9px] uppercase tracking-[0.14em] text-ap-text-faint">
                  Workspace
                </p>
                {['Business information', 'Available capabilities', 'Access permissions', 'Agent requests', 'Activity'].map((item, i) => (
                  <div
                    key={item}
                    className={`rounded-[7px] px-2 py-2 text-[11px] ${i === 0 ? 'bg-ap-brand-soft text-ap-brand-dark' : 'text-ap-text-dim'}`}
                  >
                    {item}
                  </div>
                ))}
              </div>
              <div className="min-w-0 p-4 sm:p-5">
                <p className="font-ap-mono text-[9px] uppercase tracking-[0.14em] text-ap-text-faint">
                  Business information panel
                </p>
                <p className="mt-2 font-ap-display text-[16px] leading-snug text-ap-ink sm:text-[20px]">
                  Selected information a compatible agent can retrieve.
                </p>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  {[
                    { label: 'Services', value: 'Onboarding, consultation' },
                    { label: 'Documentation', value: 'Product and policy pages' },
                    { label: 'Availability', value: 'Published hours and scope' },
                    { label: 'Contact path', value: 'Configured enquiry channel' },
                  ].map((row) => (
                    <div key={row.label} className="min-w-0 rounded-[7px] border border-ap-line bg-white p-2.5">
                      <p className="font-ap-mono text-[9px] uppercase tracking-[0.1em] text-ap-text-faint">{row.label}</p>
                      <p className="mt-1 truncate text-[11px] font-medium text-ap-ink sm:text-[12px]">{row.value}</p>
                    </div>
                  ))}
                </div>
                <p className="mt-3 font-ap-mono text-[9px] uppercase tracking-[0.1em] text-ap-text-faint">
                  Read from configured sources
                </p>
              </div>
            </div>
          </div>
        </Reveal>

        {/* Right panel: access permissions. */}
        <Reveal delay={90} direction="left" className="absolute right-0 top-[34px] w-[56%] sm:top-[52px] sm:w-[42%] lg:w-[38%]">
          <div className="overflow-hidden rounded-[14px] border border-ap-line bg-white">
            <div className="border-b border-ap-line px-4 py-3">
              <p className="font-ap-mono text-[9px] uppercase tracking-[0.14em] text-ap-text-faint">Access permissions</p>
            </div>
            <div className="space-y-2 p-3 sm:p-4">
              {[
                { label: 'Information retrieval', value: 'Allowed' },
                { label: 'Capability discovery', value: 'Allowed' },
                { label: 'Consultation request', value: 'Requires confirmation' },
                { label: 'Account changes', value: 'Refused' },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between gap-2 rounded-[7px] border border-ap-line px-2.5 py-2">
                  <span className="min-w-0 truncate text-[11px] text-ap-text">{row.label}</span>
                  <span className={`shrink-0 rounded-[7px] border px-2 py-0.5 font-ap-mono text-[9px] uppercase tracking-[0.08em] ${
                    row.value === 'Allowed'
                      ? 'border-ap-brand-line/50 bg-ap-brand-soft text-ap-brand-dark'
                      : row.value === 'Refused'
                        ? 'border-ap-line bg-ap-bone-dim text-ap-text-dim'
                        : 'border-ap-amber/30 bg-ap-amber-soft text-ap-amber'
                  }`}>
                    {row.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </Reveal>

        {/* Bottom-left panel: incoming agent request. */}
        <Reveal delay={160} className="absolute bottom-[18px] left-[2%] w-[58%] sm:bottom-[10px] sm:left-[4%] sm:w-[46%]">
          <div className="overflow-hidden rounded-[14px] border border-ap-line bg-white">
            <div className="flex items-center justify-between gap-2 border-b border-ap-line px-4 py-3">
              <p className="font-ap-mono text-[9px] uppercase tracking-[0.14em] text-ap-text-faint">Incoming agent request</p>
              <span className="rounded-[7px] border border-ap-amber/30 bg-ap-amber-soft px-2 py-0.5 font-ap-mono text-[9px] uppercase tracking-[0.08em] text-ap-amber">
                Held for confirmation
              </span>
            </div>
            <div className="p-4">
              <p className="font-ap-mono text-[9px] uppercase tracking-[0.1em] text-ap-text-faint">Research agent</p>
              <p className="mt-2 text-[13px] leading-relaxed text-ap-ink sm:text-[14px]">
                &ldquo;Can I request a consultation for enterprise onboarding?&rdquo;
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <span className="rounded-[7px] border border-ap-line bg-ap-bone px-2 py-1 font-ap-mono text-[9px] uppercase tracking-[0.08em] text-ap-text-dim">Capability: consultation</span>
                <span className="rounded-[7px] border border-ap-line bg-ap-bone px-2 py-1 font-ap-mono text-[9px] uppercase tracking-[0.08em] text-ap-text-dim">Type: write request</span>
              </div>
            </div>
          </div>
        </Reveal>

        {/* Bottom-right panel: controlled request/interaction. */}
        <Reveal delay={230} direction="left" className="absolute bottom-0 right-[2%] w-[46%] sm:right-[4%] sm:w-[40%]">
          <div className="overflow-hidden rounded-[14px] border border-ap-line bg-ap-bone">
            <div className="border-b border-ap-line px-4 py-3">
              <p className="font-ap-mono text-[9px] uppercase tracking-[0.14em] text-ap-text-faint">Controlled interaction</p>
            </div>
            <div className="p-4">
              <dl className="space-y-2">
                {[
                  { label: 'Policy check', value: 'Matched' },
                  { label: 'Decision', value: 'Awaiting confirmation' },
                  { label: 'Execution', value: 'Not run' },
                ].map((row) => (
                  <div key={row.label} className="flex items-baseline justify-between gap-3">
                    <dt className="font-ap-mono text-[10px] text-ap-text-dim">{row.label}</dt>
                    <dd className="font-ap-mono text-[10px] font-medium text-ap-ink">{row.value}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-3 text-[10px] leading-relaxed text-ap-text-faint">
                Approval is a hold, not proof the downstream call succeeded.
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </div>
  )
}
