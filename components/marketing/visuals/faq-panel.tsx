/**
 * FAQ panel: full-width native accordion with clean dividers.
 *
 * Answers are grounded in current product behavior and custody boundaries.
 */
export function FaqPanel() {
  const faqs = [
    {
      q: 'What is AgentPort?',
      a: 'AgentPort is a business access layer. It lets a business publish selected information and capabilities that compatible AI agents can discover and request, while the business keeps control over what is exposed and how requests are handled.',
    },
    {
      q: 'How do AI agents access business information?',
      a: 'A business chooses which information sources and capabilities to expose. Compatible agents can then retrieve selected structured information and supporting source references, and they can request only the capabilities the business has made available.',
    },
    {
      q: 'Can a business control what information is exposed?',
      a: 'Yes. The business defines what information is available, which capabilities are discoverable, and which permissions apply. Information or actions that are not configured are not exposed by default.',
    },
    {
      q: 'How are business actions handled?',
      a: 'Read requests can return configured information. Write actions can require confirmation and are decided through the hosted path where the credential lives. AgentPort does not provide a browser approve button for those decisions.',
    },
    {
      q: 'Does approval guarantee that an action succeeds?',
      a: 'No. Approval is a hold that allows an action to proceed under the configured rules. It is not proof that the downstream call succeeded. The outcome is recorded separately after execution is attempted.',
    },
    {
      q: 'What does Industry Intelligence provide?',
      a: 'Industry Intelligence provides a sourced research brief based on public evidence. It includes sections such as industry overview, adoption and penetration analysis, competitive landscape, opportunity ranking, evidence and sources, and confidence indicators. Gaps remain unknown, and it does not measure AI traffic or search visibility.',
    },
  ] as const

  return (
    <div className="border-t border-ap-line">
      {faqs.map((item, i) => (
        <details key={item.q} name="agentport-faq" className="group border-b border-ap-line" open={i === 0}>
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-left text-[16px] font-medium text-ap-ink [&::-webkit-details-marker]:hidden sm:py-6 sm:text-[17px]">
            <span className="min-w-0">{item.q}</span>
            <span
              aria-hidden="true"
              className="shrink-0 font-ap-mono text-[18px] leading-none text-ap-text-faint transition-transform duration-200 ease-out group-open:rotate-45"
            >
              +
            </span>
          </summary>
          <div className="max-w-[72ch] pb-6 pr-10 text-[14px] leading-relaxed text-ap-text-dim sm:text-[15px]">
            <p>{item.a}</p>
          </div>
        </details>
      ))}
    </div>
  )
}
