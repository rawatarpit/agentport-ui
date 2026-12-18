import { Reveal } from '@/components/marketing/reveal'

/**
 * Control compositions (Section 05).
 *
 * Three substantial visual compositions showing how a business defines what
 * external agents may access and how requests are handled:
 *   1. Information — which information is available to agents
 *   2. Capabilities — the supported capability catalogue
 *   3. Policies — Allowed / Requires confirmation / Refused outcomes
 *
 * Realistic interface visuals, not icon cards. Each composition has a
 * distinct visual treatment.
 */
export function ControlCompositions() {
  return (
    <div className="space-y-10">
      {/* 1. Information — selection of what is exposed. */}
      <Reveal delay={0} className="min-w-0">
        <article className="rounded-[14px] border border-ap-line bg-white p-6 sm:p-8">
          <div className="flex items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <p className="font-ap-mono text-[10px] uppercase tracking-[0.14em] text-ap-brand">
                Information control
              </p>
              <h3 className="mt-2 font-ap-display text-[20px] font-bold leading-tight tracking-[-0.02em] text-ap-ink sm:text-[24px]">
                Choose what agents can discover.
              </h3>
              <p className="mt-4 max-w-[46ch] text-[14px] leading-relaxed text-ap-text-dim sm:text-[15px]">
                AgentPort does not require a business to expose everything. You
                select the information that compatible agents may retrieve.
              </p>
            </div>
            <div className="hidden sm:block">
              <div className="overflow-hidden rounded-[12px] border border-ap-line bg-ap-bone h-[300px] w-[520px]">
                <div className="border-b border-ap-line px-5 py-3">
                  <p className="font-ap-mono text-[10px] uppercase tracking-[0.12em] text-ap-text-faint">
                    Information exposure configuration
                  </p>
                </div>
                <div className="divide-y divide-ap-line p-5">
                  {[
                    ['Service catalogue', 'Available', true] as const,
                    ['Product documentation', 'Available', true] as const,
                    ['Policies', 'On request', false] as const,
                    ['Onboarding material', 'Available', true] as const,
                    ['Pricing pages', 'Not exposed', false] as const,
                  ].map((row) => (
                    <div key={row[0]} className="flex items-center justify-between py-3">
                      <span className="font-ap-mono text-[11px] text-ap-ink">{row[0]}</span>
                      <div className="flex items-center gap-2">
                        <span className={`font-ap-mono text-[9px] uppercase tracking-[0.1em] ${
                          row[2] ? 'text-ap-brand-dark' : 'text-ap-text-dim'
                        }`}>
                          {row[1]}
                        </span>
                        <span className="h-3 w-3 rounded-full border border-ap-line bg-white"></span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </article>
      </Reveal>

      {/* 2. Capabilities — catalogue with descriptions and availability. */}
      <Reveal delay={90} direction="right" className="min-w-0">
        <article className="rounded-[14px] border border-ap-line bg-ap-bone p-6 sm:p-8">
          <div className="flex items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <p className="font-ap-mono text-[10px] uppercase tracking-[0.14em] text-ap-brand-dark">
                Capability catalogue
              </p>
              <h3 className="mt-2 font-ap-display text-[20px] font-bold leading-tight tracking-[-0.02em] text-ap-ink sm:text-[24px]">
                Expose the capabilities you support.
              </h3>
              <p className="mt-4 max-w-[46ch] text-[14px] leading-relaxed text-ap-text-dim sm:text-[15px]">
                List the business services and actions you support, with
                descriptions and whether each is currently available to agents.
              </p>
            </div>
            <div className="hidden sm:block w-[420px]">
              <div className="overflow-hidden rounded-[12px] border border-ap-line bg-white h-[300px]">
                <div className="border-b border-ap-line px-5 py-3">
                  <p className="font-ap-mono text-[10px] uppercase tracking-[0.12em] text-ap-text-faint">
                    Supported capabilities
                  </p>
                </div>
                <div className="divide-y divide-ap-line p-5 space-y-3">
                  {[
                    ['Consultation request', 'Book a business consultation.', 'Supported'],
                    ['Enterprise onboarding', 'Guide new customers through setup.', 'Supported'],
                    ['Service enquiry', 'Ask about specific service details.', 'Supported'],
                    ['Account changes', 'Modify account settings.', 'Requires confirmation'],
                  ].map((row, i) => (
                    <div key={row[0]} className="flex items-start justify-between gap-3">
                      <div>
                        <span className="font-ap-mono text-[11px] text-ap-ink block">{row[0]}</span>
                        <span className="text-[11px] text-ap-text-dim">{row[1]}</span>
                      </div>
                      <span className={`font-ap-mono text-[9px] uppercase tracking-[0.1em] ${
                        row[2] === 'Supported'
                          ? 'text-ap-brand-dark border-ap-brand-line/40 bg-ap-brand-soft'
                          : 'text-ap-text-dim border-ap-line bg-white'
                      } rounded-[7px] border px-2.5 py-1`}>
                        {row[2]}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </article>
      </Reveal>

      {/* 3. Policies — three distinct outcomes. */}
      <Reveal delay={180} direction="left" className="min-w-0">
        <article className="rounded-[14px] border border-ap-line bg-white p-6 sm:p-8">
          <div className="flex items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <p className="font-ap-mono text-[10px] uppercase tracking-[0.14em] text-ap-text-faint">
                Business rules
              </p>
              <h3 className="mt-2 font-ap-display text-[20px] font-bold leading-tight tracking-[-0.02em] text-ap-ink sm:text-[24px]">
                Decide what is allowed, confirmed, or refused.
              </h3>
              <p className="mt-4 max-w-[46ch] text-[14px] leading-relaxed text-ap-text-dim sm:text-[15px]">
                Every request is evaluated against your rules and lands in one
                of three distinct outcomes: allowed, requires confirmation, or
                refused. No action runs without your defined policy.
              </p>
            </div>
            <div className="hidden sm:flex gap-4 w-full">
              {[
                {
                  label: 'Allowed',
                  detail: 'The request is permitted and proceeds.',
                  tone: 'border-ap-line bg-white text-ap-ink',
                },
                {
                  label: 'Requires confirmation',
                  detail: 'A person must approve before it runs.',
                  tone: 'border-ap-amber/30 bg-ap-amber-soft text-ap-amber',
                },
                {
                  label: 'Refused',
                  detail: 'The request is not permitted.',
                  tone: 'border-ap-line/60 bg-ap-bone/50 text-ap-text-dim',
                },
              ].map((row, i) => (
                <div key={row.label} className="min-w-0">
                  <div className={`rounded-[10px] border p-4 ${row.tone}`}>
                    <span className="font-ap-mono text-[10px] font-bold uppercase tracking-[0.1em] block">
                      {row.label}
                    </span>
                    <p className="mt-2 text-[12px] leading-relaxed text-ap-text-dim">{row.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </article>
      </Reveal>
    </div>
  )
}
