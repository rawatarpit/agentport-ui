import { Reveal } from '@/components/marketing/reveal'
import { ArchitecturalGateway } from '@/components/marketing/graphics/architectural-gateway'

/**
 * Discovery editorial composition (Section 02).
 *
 * Large editorial composition featuring realistic example queries people send
 * to businesses through AI assistants, paired with the structured business
 * information those queries resolve against. Presented as example
 * interactions — not fabricated live traffic and not a generic feed card.
 */
export function AgentActivityFeed() {
  const queries = [
    'Does this company provide enterprise onboarding?',
    'What services does this business offer?',
    'Can I request a consultation?',
    'What are the requirements to get started?',
    'Which products are suitable for my use case?',
  ]

  const businessInfo = [
    { label: 'Enterprise onboarding', available: 'Available' },
    { label: 'Service catalogue', available: 'Available' },
    { label: 'Product documentation', available: 'Available' },
    { label: 'Policies and SLAs', available: 'On request' },
    { label: 'Consultation booking', available: 'Confirmation required' },
  ]

  return (
    <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
      {/* Editorial backdrop: architectural gateway threshold. */}
      <Reveal delay={0} className="hidden lg:block relative -z-0 w-full h-[420px]">
        <div className="absolute inset-0 flex items-center justify-center">
          <ArchitecturalGateway tone="light" className="w-[70%] h-[60%] opacity-40" />
        </div>
      </Reveal>

      {/* Left: conversational example queries. */}
      <Reveal delay={80} direction="left">
        <div className="space-y-5">
          <p className="ap-label">Example interactions</p>
          <h2 className="font-ap-display text-[clamp(2rem,3.4vw,3rem)] font-bold leading-[1.08] tracking-[-0.03em] text-ap-ink">
            The way people find and interact with businesses is changing.
          </h2>
          <p className="mt-5 max-w-[520px] text-[17px] leading-[1.75] text-ap-text-dim sm:text-[18px]">
            AI assistants are becoming another way people discover companies,
            compare services, ask questions and make requests. Businesses need
            a way to participate without giving up control of their information
            or operations.
          </p>
          <div className="mt-9 space-y-4">
            {queries.map((q, i) => (
              <div
                key={q}
                className={`rounded-[12px] border border-ap-line bg-white px-5 py-4 flex items-start gap-4 ${
                  i % 2 === 0 ? '' : 'bg-ap-bone'
                }`}
              >
                <span className="shrink-0 rounded-[7px] border border-ap-line bg-ap-brand-soft px-2.5 py-1 font-ap-mono text-[9px] uppercase tracking-[0.1em] text-ap-brand-dark">
                  Agent
                </span>
                <div className="min-w-0">
                  <p className="text-[15px] leading-relaxed text-ap-ink sm:text-[16px]">{q}</p>
                  <p className="mt-1.5 text-[11px] uppercase tracking-[0.14em] text-ap-text-faint">
                    Illustrative query — not live traffic
                  </p>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-6 font-ap-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ap-text-faint">
            Illustrative examples, not live metrics
          </p>
        </div>
      </Reveal>

      {/* Right: structured business information. */}
      <Reveal delay={160} direction="right">
        <div className="overflow-hidden rounded-[14px] border border-ap-line bg-ap-bone">
          <div className="border-b border-ap-line bg-ap-bone-dim/40 px-5 py-4">
            <p className="font-ap-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ap-text-faint">
              Structured business information
            </p>
          </div>
          <div className="divide-y divide-ap-line">
            {businessInfo.map((row, i) => (
              <div
                key={row.label}
                className={`px-5 py-4 flex items-center justify-between ${
                  i % 2 === 1 ? 'bg-white' : ''
                }`}
              >
                <span className="text-[14px] text-ap-ink sm:text-[15px]">{row.label}</span>
                <span
                  className={`rounded-[7px] border px-2.5 py-1 font-ap-mono text-[9px] uppercase tracking-[0.1em] ${
                    row.available === 'Available'
                      ? 'border-ap-brand-line/40 bg-ap-brand-soft text-ap-brand-dark'
                      : row.available === 'Confirmation required'
                      ? 'border-ap-amber/30 bg-ap-amber-soft text-ap-amber'
                      : 'border-ap-line bg-white text-ap-text-dim'
                  }`}
                >
                  {row.available}
                </span>
              </div>
            ))}
          </div>
          <p className="border-t border-ap-line mt-4 pt-5 font-ap-mono text-[11px] uppercase tracking-[0.14em] text-ap-text-faint">
            Information a business chooses to expose, not everything it holds.
          </p>
        </div>
      </Reveal>
    </div>
  )
}
