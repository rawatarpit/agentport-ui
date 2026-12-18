import { Reveal } from '@/components/marketing/reveal'

/**
 * Access layer diagram (Section 03).
 *
 * Shows the relationship between external AI agents, AgentPort, and business
 * information and capabilities. AgentPort is the central focal point — a real
 * controlled access layer interface — not an abstract boxes-and-arrows
 * architecture diagram. Information discovery and capability requests are
 * shown as two distinct interactions.
 */
export function AccessLayerDiagram() {
  const chrome = (label: string) => (
    <div className="flex h-9 items-center gap-2 border-b border-ap-line bg-ap-bone px-3 sm:px-4">
      <div className="flex gap-1.5" aria-hidden="true">
        <span className="h-2 w-2 rounded-[2px] bg-ap-line" />
        <span className="h-2 w-2 rounded-[2px] bg-ap-line" />
        <span className="h-2 w-2 rounded-[2px] bg-ap-line" />
      </div>
      <span className="ml-2 min-w-0 truncate font-ap-mono text-[9px] uppercase tracking-[0.12em] text-ap-text-faint sm:text-[10px]">
        {label}
      </span>
    </div>
  )

  return (
    <div className="relative mx-auto mt-10 w-full">
      <div className="relative h-[360px] sm:h-[470px] lg:h-[540px]">

        {/* Left: external AI agents — conversational request. */}
        <Reveal delay={0} className="absolute left-0 top-0 h-[260px] w-[40%] sm:h-[360px] sm:w-[34%]">
          <div className="h-full overflow-hidden rounded-[14px] border border-ap-line bg-white shadow-none">
            {chrome('External AI agent')}
            <div className="p-4 sm:p-6 h-[calc(100%-36px)] flex flex-col">
              <p className="font-ap-mono text-[9px] uppercase tracking-[0.14em] text-ap-text-faint">
                Incoming query
              </p>
              <p className="mt-2 text-[14px] leading-relaxed text-ap-ink sm:text-[15px]">
                &ldquo;What services does this business offer?&rdquo;
              </p>
              <p className="mt-4 max-w-[28ch] text-[12px] leading-relaxed text-ap-text-dim sm:text-[13px]">
                The agent is asking about service availability before deciding
                how to proceed.
              </p>
              <div className="mt-auto rounded-[10px] border border-ap-line bg-ap-bone p-3">
                <p className="font-ap-mono text-[9px] uppercase tracking-[0.1em] text-ap-text-faint">
                  Source: external agent
                </p>
              </div>
            </div>
          </div>
        </Reveal>

        {/* Centre: AgentPort — the controlled access layer (focal point). */}
        <Reveal delay={80} className="absolute left-[22%] top-[28px] h-[400px] w-[56%] sm:left-[26%] sm:top-[52px] sm:h-[440px] sm:w-[48%] z-10">
          <div className="h-full overflow-hidden rounded-[14px] border-2 border-ap-brand bg-white">
            {chrome('AgentPort — controlled access layer')}
            <div className="grid h-[calc(100%-36px)] gap-3 p-4 sm:grid-cols-2 sm:p-6">
              <div className="space-y-3">
                <p className="font-ap-mono text-[9px] uppercase tracking-[0.14em] text-ap-brand-dark">
                  Policy decision
                </p>
                <p className="font-ap-display text-[14px] leading-snug text-ap-ink sm:text-[17px]">
                  Evaluated against your rules.
                </p>
                <div className="mt-4 space-y-2">
                  {['Agent verified', 'Capability matched', 'Confirmation required'].map(
                    (row, i) => (
                      <div
                        key={row}
                        className="rounded-[7px] border border-ap-brand-line/40 bg-ap-brand-soft px-3 py-2 flex items-center justify-between"
                      >
                        <span className="font-ap-mono text-[10px] uppercase tracking-[0.1em] text-ap-brand-dark">
                          {row}
                        </span>
                        <span className="font-ap-mono text-[9px] uppercase tracking-[0.12em] text-ap-brand-dark">
                          {i === 2 ? 'Hold' : 'Clear'}
                        </span>
                      </div>
                    ),
                  )}
                </div>
              </div>
              <div className="border-t border-ap-brand-line/40 pt-4 sm:border-t-0 sm:border-l sm:mt-6">
                <p className="font-ap-mono text-[9px] uppercase tracking-[0.14em] text-ap-brand-dark">
                  Request outcome
                </p>
                <div className="mt-3 space-y-2">
                  {['Allowed', 'Requires confirmation', 'Refused'].map((row, i) => (
                    <div
                      key={row}
                      className={`flex items-center justify-between gap-3 px-3 py-2 rounded-[7px] border ${
                        i === 1
                          ? 'border-ap-amber/30 bg-ap-amber-soft text-ap-amber'
                          : i === 2
                          ? 'border-ap-line/60 bg-ap-bone/50'
                          : 'border-ap-line bg-white'
                      }`}
                    >
                      <span className={`font-ap-mono text-[10px] uppercase tracking-[0.1em] ${
                        i === 1 ? 'text-ap-amber' : i === 2 ? 'text-ap-text-dim' : 'text-ap-ink'
                      }`}>
                        {row}
                      </span>
                      <span className="font-ap-mono text-[9px] uppercase tracking-[0.12em] text-ap-text-faint">
                        Policy decision
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Reveal>

        {/* Right: business information and capabilities. */}
        <Reveal delay={160} className="absolute right-0 top-[56px] h-[300px] w-[40%] sm:right-[2%] sm:top-[80px] sm:h-[380px] sm:w-[34%]">
          <div className="h-full overflow-hidden rounded-[14px] border border-ap-line bg-ap-bone">
            {chrome('Business information + capabilities')}
            <div className="p-4 sm:p-6 h-[calc(100%-36px)] space-y-4">
              <p className="font-ap-mono text-[9px] uppercase tracking-[0.14em] text-ap-text-faint">
                Information discovery
              </p>
              <ul className="space-y-2">
                {['Service catalogue', 'Product documentation', 'Policies', 'Onboarding material'].map(
                  (item, i) => (
                    <div
                      key={item}
                      className="rounded-[7px] border border-ap-line px-3 py-2 flex items-center justify-between"
                    >
                      <span className="font-ap-mono text-[10px] text-ap-ink">{item}</span>
                      <span className="font-ap-mono text-[9px] uppercase tracking-[0.1em] text-ap-text-faint">
                        Available
                      </span>
                    </div>
                  ),
                )}
              </ul>
              <div className="mt-4 rounded-[10px] border border-ap-line bg-white p-3">
                <p className="font-ap-mono text-[9px] uppercase tracking-[0.14em] text-ap-text-faint">
                  Capability requests
                </p>
                <div className="mt-2 space-y-1.5">
                  {['Consultation request', 'Enterprise onboarding', 'Service enquiry'].map(
                    (item, i) => (
                      <div key={item} className="rounded-[7px] border border-ap-brand-line/40 bg-ap-brand-soft px-3 py-2">
                        <span className="font-ap-mono text-[10px] uppercase tracking-[0.1em] text-ap-brand-dark">
                          {item}
                        </span>
                        <span className="ml-2 font-ap-mono text-[9px] uppercase tracking-[0.1em] text-ap-brand-dark">
                          Supported
                        </span>
                      </div>
                    ),
                  )}
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </div>
  )
}
