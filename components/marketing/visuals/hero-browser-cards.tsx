import { Reveal } from '@/components/marketing/reveal'

/**
 * Hero product composition (Section 01).
 *
 * Shows an agent interaction with a business through AgentPort:
 *   Left  — an incoming agent question (conversational request)
 *   Centre — AgentPort as the controlled access layer
 *   Right  — selected business information and available capabilities
 *   Supporting detail — access rules and request status
 *
 * Layered product interface panels, real software look, illustrative only.
 */
export function HeroBrowserCards() {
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
    <div className="relative mx-auto mt-14 w-full">
      <div className="relative h-[420px] sm:h-[560px] lg:h-[640px]">

        {/* Back / right panel: business information + capabilities. */}
        <Reveal delay={0} className="absolute right-0 top-0 h-[300px] w-[92%] sm:h-[470px] sm:w-[88%]">
          <div className="h-full overflow-hidden rounded-[14px] border border-ap-line bg-ap-bone">
            {chrome('Business information panel')}
            <div className="grid h-[calc(100%-36px)] gap-3 p-4 sm:grid-cols-[1fr_220px] sm:p-6">
              <div className="space-y-3">
                <p className="font-ap-mono text-[9px] uppercase tracking-[0.14em] text-ap-text-faint">
                  Selected information
                </p>
                <p className="font-ap-display text-[15px] leading-snug text-ap-ink sm:text-[19px]">
                  What compatible agents may discover.
                </p>
                <ul className="mt-4 space-y-2.5 text-[12px] leading-relaxed text-ap-text-dim">
                  {[
                    'Service catalogue and pricing pages.',
                    'Product documentation and policies.',
                    'Onboarding material and requirements.',
                    'Contact and consultation availability.',
                  ].map((item, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-ap-brand" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="border-l border-ap-line pt-4 sm:pt-0 sm:border-l-0 sm:border-t sm:mt-6">
                <p className="font-ap-mono text-[9px] uppercase tracking-[0.14em] text-ap-text-faint">
                  Available capabilities
                </p>
                <div className="mt-3 space-y-2">
                  {[
                    { label: 'Consultation request', status: 'Supported' },
                    { label: 'Enterprise onboarding', status: 'Supported' },
                    { label: 'Service enquiry', status: 'Supported' },
                    { label: 'Account changes', status: 'Requires confirmation' },
                  ].map((row, i) => (
                    <div
                      key={row.label}
                      className={`rounded-[7px] border px-3 py-2.5 flex items-center justify-between ${
                        row.status === 'Requires confirmation'
                          ? 'border-ap-amber/30 bg-ap-amber-soft text-ap-amber'
                          : 'border-ap-line bg-white text-ap-ink'
                      }`}
                    >
                      <span className="font-ap-mono text-[10px] uppercase tracking-[0.1em]">
                        {row.label}
                      </span>
                      <span className="font-ap-mono text-[9px] uppercase tracking-[0.12em] text-ap-text-faint">
                        {row.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Reveal>

        {/* Centre panel: AgentPort as the controlled access layer. */}
        <Reveal delay={90} className="absolute left-[6%] top-[28px] h-[330px] w-[88%] sm:left-[9%] sm:top-[40px] sm:h-[500px] sm:w-[82%]">
          <div className="h-full overflow-hidden rounded-[14px] border border-ap-line bg-white">
            {chrome('AgentPort controlled access layer')}
            <div className="grid h-[calc(100%-36px)] gap-4 p-4 sm:grid-cols-2 sm:p-6">
              <div className="space-y-3">
                <p className="font-ap-mono text-[9px] uppercase tracking-[0.14em] text-ap-text-faint">
                  Incoming request evaluation
                </p>
                <p className="font-ap-display text-[15px] leading-snug text-ap-ink sm:text-[19px]">
                  Every request is checked against your rules.
                </p>
                <div className="mt-4 space-y-2">
                  {[
                    { label: 'Source verified', tone: 'text-ap-ink' },
                    { label: 'Capability matched', tone: 'text-ap-ink' },
                    { label: 'Confirmation required', tone: 'text-ap-brand-dark' },
                  ].map((row, i) => (
                    <div
                      key={row.label}
                      className={`rounded-[7px] border px-3 py-2 flex items-center justify-between ${
                        row.tone === 'text-ap-brand-dark'
                          ? 'border-ap-brand-line/40 bg-ap-brand-soft'
                          : 'border-ap-line bg-ap-bone'
                      }`}
                    >
                      <span className="font-ap-mono text-[10px] uppercase tracking-[0.1em]">{row.label}</span>
                      <span className={`font-ap-mono text-[9px] uppercase tracking-[0.12em] ${row.tone}`}>
                        {row.label === 'Confirmation required' ? 'Hold' : 'Clear'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="border-t border-ap-line pt-4 sm:border-t-0 sm:border-l sm:mt-6">
                <p className="font-ap-mono text-[9px] uppercase tracking-[0.14em] text-ap-text-faint">
                  Request status
                </p>
                <div className="mt-3 space-y-2">
                  {[
                    { label: 'Allowed', tone: 'text-ap-ink' },
                    { label: 'Requires confirmation', tone: 'text-ap-brand-dark' },
                    { label: 'Refused', tone: 'text-ap-text-dim' },
                  ].map((row, i) => (
                    <div
                      key={row.label}
                      className={`flex items-center justify-between gap-3 px-3 py-2 rounded-[7px] border ${
                        row.tone === 'text-ap-brand-dark'
                          ? 'border-ap-amber/30 bg-ap-amber-soft'
                          : row.tone === 'text-ap-text-dim'
                          ? 'border-ap-line/60 bg-ap-bone/50'
                          : 'border-ap-line bg-white'
                      }`}
                    >
                      <span className={`font-ap-mono text-[10px] uppercase tracking-[0.1em] ${row.tone}`}>
                        {row.label}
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

        {/* Front / left panel: incoming agent question. */}
        <Reveal delay={180} className="absolute left-[12%] top-[56px] h-[340px] w-[86%] sm:left-[16%] sm:top-[80px] sm:h-[520px] sm:w-[78%]">
          <div className="h-full overflow-hidden rounded-[14px] border border-ap-line bg-white">
            {chrome('Incoming agent question')}
            <div className="p-4 sm:p-6">
              <div className="space-y-3">
                <p className="font-ap-mono text-[9px] uppercase tracking-[0.14em] text-ap-text-faint">
                  Agent request received
                </p>
                <p className="font-ap-display text-[15px] leading-snug text-ap-ink sm:text-[19px]">
                  &ldquo;Can I request a consultation?&rdquo;
                </p>
                <p className="mt-2 max-w-[46ch] text-[12px] leading-relaxed text-ap-text-dim sm:text-[13px]">
                  An external AI agent is asking whether this business offers
                  consultation. AgentPort evaluates the request against your
                  configured rules before anything is exposed or acted on.
                </p>
              </div>
              <div className="mt-6 rounded-[14px] border border-ap-line bg-ap-bone p-4">
                <p className="font-ap-mono text-[9px] uppercase tracking-[0.14em] text-ap-text-faint">
                  Access rules
                </p>
                <div className="mt-3 space-y-2">
                  {[
                    { label: 'Consultation capability', value: 'Exposed', tone: 'text-ap-ink' },
                    { label: 'Human confirmation', value: 'Required', tone: 'text-ap-brand-dark' },
                  ].map((row, i) => (
                    <div
                      key={row.label}
                      className={`rounded-[7px] border px-3 py-2 flex items-center justify-between ${
                        row.tone === 'text-ap-brand-dark'
                          ? 'border-ap-brand-line/40 bg-ap-brand-soft'
                          : 'border-ap-line bg-white'
                      }`}
                    >
                      <span className={`font-ap-mono text-[10px] uppercase tracking-[0.1em] ${row.tone}`}>
                        {row.label}
                      </span>
                      <span className={`font-ap-mono text-[9px] uppercase tracking-[0.12em] ${row.tone}`}>
                        {row.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </div>
  )
}
