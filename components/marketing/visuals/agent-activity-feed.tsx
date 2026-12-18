import { Reveal } from '@/components/marketing/reveal'

/**
 * Activity feed: illustrative examples of agent questions and request handling.
 *
 * Not a live feed and not measured metrics. Statuses are neutral and honest.
 */
export function AgentActivityFeed() {
  const items = [
    {
      agent: 'Research agent',
      requestType: 'Information request',
      context: 'Services and onboarding',
      ask: 'Does this business offer enterprise onboarding?',
      status: 'Information retrieved',
      time: 'Illustrative timestamp',
    },
    {
      agent: 'Comparison agent',
      requestType: 'Information request',
      context: 'Service catalogue',
      ask: 'What services are available?',
      status: 'Information retrieved',
      time: 'Illustrative timestamp',
    },
    {
      agent: 'Shopping assistant',
      requestType: 'Capability request',
      context: 'Consultation capability',
      ask: 'Can I request a consultation?',
      status: 'Held for confirmation',
      time: 'Illustrative timestamp',
    },
    {
      agent: 'Onboarding assistant',
      requestType: 'Information request',
      context: 'Onboarding process',
      ask: 'What does the onboarding process involve?',
      status: 'Information retrieved',
      time: 'Illustrative timestamp',
    },
    {
      agent: 'Operations agent',
      requestType: 'Information request',
      context: 'Getting started requirements',
      ask: 'What information is needed to get started?',
      status: 'Received',
      time: 'Illustrative timestamp',
    },
  ] as const

  return (
    <div className="overflow-hidden rounded-[14px] border border-ap-line bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ap-line px-5 py-4">
        <div>
          <p className="font-ap-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ap-text-faint">
            Agent activity feed
          </p>
          <p className="mt-1 text-[12px] text-ap-text-dim">Illustrative examples, not live metrics</p>
        </div>
        <span className="rounded-[7px] border border-ap-line px-2.5 py-1 font-ap-mono text-[10px] uppercase tracking-[0.12em] text-ap-text-faint">
          Illustrative
        </span>
      </div>
      <ul className="divide-y divide-ap-line">
        {items.map((item, i) => (
          <li key={item.ask} className="min-w-0">
            <Reveal delay={i * 80}>
              <div className="grid gap-3 px-5 py-4 sm:grid-cols-[minmax(0,1fr)_180px] sm:items-start">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-[7px] border border-ap-brand-line/40 bg-ap-brand-soft px-2 py-0.5 font-ap-mono text-[9px] uppercase tracking-[0.1em] text-ap-brand-dark">
                      {item.agent}
                    </span>
                    <span className="font-ap-mono text-[10px] uppercase tracking-[0.1em] text-ap-text-faint">
                      {item.requestType}
                    </span>
                  </div>
                  <p className="mt-2 text-[14px] leading-relaxed text-ap-ink sm:text-[15px]">{item.ask}</p>
                  <p className="mt-1 truncate text-[12px] text-ap-text-dim">Context: {item.context}</p>
                </div>
                <div className="min-w-0 sm:text-right">
                  <p className="font-ap-mono text-[10px] uppercase tracking-[0.1em] text-ap-text-faint">{item.time}</p>
                  <span className={`mt-2 inline-flex rounded-[7px] border px-2 py-1 font-ap-mono text-[9px] uppercase tracking-[0.08em] ${
                    item.status === 'Held for confirmation'
                      ? 'border-ap-amber/30 bg-ap-amber-soft text-ap-amber'
                      : 'border-ap-line bg-ap-bone text-ap-text-dim'
                  }`}>
                    {item.status}
                  </span>
                </div>
              </div>
            </Reveal>
          </li>
        ))}
      </ul>
    </div>
  )
}
