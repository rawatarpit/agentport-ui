/**
 * FAQ panel: full-width native accordion with clean dividers.
 *
 * Answers are concise and factual. Native <details>/<summary> gives keyboard
 * accessibility without JavaScript; `name="agentport-faq"` keeps one item open
 * at a time.
 */
export function FaqPanel() {
  const faqs = [
    {
      q: 'What is AgentPort?',
      a: 'AgentPort is a business access layer. It lets a business make selected information discoverable to compatible AI agents, expose supported capabilities, and control the requests those agents can make.',
    },
    {
      q: 'How can AI agents access business information?',
      a: 'A business chooses which information sources to expose. Compatible agents can then retrieve selected structured information and supporting source references through AgentPort, which evaluates every request against the business&apos;s rules.',
    },
    {
      q: 'Does a business control what information is exposed?',
      a: 'Yes. The business selects what information is available, which capabilities are discoverable, and which permissions apply. Information or actions that are not configured are not exposed by default.',
    },
    {
      q: 'What is the difference between information retrieval and business actions?',
      a: 'Information retrieval returns selected structured information to an agent. A business action is a request the agent makes to do something, such as booking a consultation. Actions are evaluated against business rules and may require confirmation before they run.',
    },
    {
      q: 'Can businesses require human confirmation?',
      a: 'Yes. A business can mark capabilities or requests as requiring confirmation, so they are held until a person approves them. Nothing runs automatically without the business&apos;s defined rules.',
    },
    {
      q: 'Does approval guarantee that an action succeeds?',
      a: 'No. Approval is a hold that lets a request proceed under the configured rules. It is not proof that the downstream call succeeded; the outcome is recorded separately after execution is attempted.',
    },
    {
      q: 'What is Industry Intelligence?',
      a: 'Industry Intelligence is a sourced research brief. It covers how AI is changing an industry, adoption and penetration, the competitive landscape, opportunity ranking, evidence, source references, and confidence indicators. Gaps remain unknown and it does not measure AI traffic or search visibility.',
    },
  ] as const

  return (
    <div className="border-t border-ap-line">
      {faqs.map((item, i) => (
        <details key={item.q} name="agentport-faq" className="group border-b border-ap-line" open={i === 0}>
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-left text-[16px] font-medium text-ap-ink [&::-webkit-details-marker]:hidden sm:py-6 sm:text-[17px]">
            <span className="min-w-0">{item.q}</span>
            <span className="flex shrink-0 items-center gap-3">
              <span className="shrink-0 rounded-[7px] border border-ap-line bg-ap-bone px-2.5 py-1 font-ap-mono text-[9px] uppercase tracking-[0.1em] text-ap-text-faint">
                {i === 0 ? 'Open' : 'Closed'}
              </span>
              <span aria-hidden="true" className="ap-accordion-mark font-ap-mono text-[18px] leading-none text-ap-text-faint">+</span>
            </span>
          </summary>
          <div className="ap-accordion-answer px-6 pb-6 text-[14px] leading-relaxed text-ap-text-dim sm:text-[15px]">
            {item.a}
          </div>
        </details>
      ))}
    </div>
  )
}
