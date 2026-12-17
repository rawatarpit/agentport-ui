/**
 * Activity feed: the questions a compatible AI agent asks a business.
 *
 * These are illustrative examples of the shape of a request, not a live feed.
 * Nothing here is a measured count, so there is no counter to misread.
 */
export function AgentActivityFeed() {
  const questions = [
    {
      agent: 'Shopping assistant',
      ask: 'Does this business offer enterprise onboarding?',
      answer: 'Yes. Enterprise onboarding covers requirements, implementation and a proposed plan.',
    },
    {
      agent: 'Research agent',
      ask: 'Can I request a consultation?',
      answer: 'Yes. A consultation request can be submitted through the configured capability.',
    },
    {
      agent: 'Travel assistant',
      ask: 'What information is needed to get started?',
      answer: 'Business requirements and the service scope you choose to publish.',
    },
    {
      agent: 'Comparison agent',
      ask: 'Are you open on weekends?',
      answer: 'Opening hours as published in the business profile.',
    },
  ] as const

  return (
    <div className="overflow-hidden rounded-[20px] border border-ap-line bg-ap-bone">
      <div className="flex items-center justify-between border-b border-ap-line px-5 py-4">
        <p className="font-ap-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ap-text-faint">
          Agent questions
        </p>
        <span className="rounded-full border border-ap-line px-2.5 py-1 font-ap-mono text-[10px] uppercase tracking-[0.12em] text-ap-text-faint">
          Illustrative
        </span>
      </div>
      <ul>
        {questions.map((item) => (
          <li key={item.ask} className="border-b border-ap-line px-5 py-5 last:border-b-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-ap-text-faint" aria-hidden="true" />
              <span className="font-ap-mono text-[11px] uppercase tracking-[0.12em] text-ap-text-faint">{item.agent}</span>
            </div>
            <p className="mt-2 font-ap-display text-[16px] leading-snug text-ap-ink sm:text-[17px]">{item.ask}</p>
            <p className="mt-2 text-[13px] leading-relaxed text-ap-text-dim">{item.answer}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}
