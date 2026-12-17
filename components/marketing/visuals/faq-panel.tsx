/**
 * FAQ panel: native details elements so the accordion works without client
 * JavaScript and stays keyboard accessible.
 *
 * Answers are grounded in product behaviour. None of them promise a response
 * time, a fee, or an outcome the hosted governor has not yet decided.
 */
export function FaqPanel() {
  const faqs = [
    {
      q: 'What is AgentPort?',
      a: 'AgentPort is a business access layer that lets compatible AI agents discover and interact with your business information and capabilities, on your terms and under your rules.',
    },
    {
      q: 'How do AI agents access business information?',
      a: 'You configure which information and capabilities to expose. Compatible agents can then retrieve answers from what you choose to make available. Nothing private or unconfigured is automatically accessible.',
    },
    {
      q: 'Can a business control what information is exposed?',
      a: 'Yes. You define which information is accessible, which capabilities agents can request, and which operations require confirmation before they run.',
    },
    {
      q: 'How are business actions handled?',
      a: 'Agents can request exposed capabilities. Write operations require confirmation before they run. An allowed decision is not proof that the downstream call succeeded.',
    },
    {
      q: 'Does approval guarantee that an action succeeds?',
      a: 'No. Approval is a hold, not successful execution. The hosted governor decides whether the action runs, and the outcome is recorded separately after the call.',
    },
    {
      q: 'What does Industry Intelligence provide?',
      a: 'A sourced preview of AI adoption, penetration, discoverability and opportunities in your industry. Every figure carries its source, and gaps stay unknown.',
    },
  ] as const

  return (
    <div className="overflow-hidden rounded-[20px] border border-ap-line bg-ap-bone">
      {faqs.map((item) => (
        <details key={item.q} className="group border-b border-ap-line last:border-b-0">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 px-5 py-5 text-[15px] font-medium text-ap-ink [&::-webkit-details-marker]:hidden sm:px-7">
            <span>{item.q}</span>
            <span
              aria-hidden="true"
              className="shrink-0 font-ap-mono text-[16px] leading-none text-ap-text-faint transition-transform duration-200 ease-quint group-open:rotate-45"
            >
              +
            </span>
          </summary>
          <p className="max-w-[64ch] px-5 pb-6 text-[14px] leading-relaxed text-ap-text-dim sm:px-7">{item.a}</p>
        </details>
      ))}
    </div>
  )
}
