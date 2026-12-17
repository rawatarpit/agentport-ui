/**
 * MarketingFAQ — section 8 visual.
 * Compact FAQ accordion with questions supported by actual product behavior.
 */
import { SectionHead } from '@/components/marketing/section-head'

export function MarketingFAQ() {
  const faqs = [
    {
      q: 'What is AgentPort?',
      a: 'AgentPort is a business access layer that lets compatible AI agents discover and interact with your business information and capabilities — on your terms, with your rules.',
    },
    {
      q: 'How do AI agents access business information?',
      a: 'You configure which information and capabilities to expose. Compatible agents can then retrieve answers from what you choose to make available — nothing private or unconfigured is automatically accessible.',
    },
    {
      q: 'Can a business control what information is exposed?',
      a: 'Yes. You define which information is accessible, which capabilities agents can request, and which operations require confirmation before they run.',
    },
    {
      q: 'How are business actions handled?',
      a: 'Agents can request exposed capabilities. Write operations require confirmation before they run — an allowed decision is not proof that the downstream call succeeded.',
    },
    {
      q: 'Does approval guarantee that an action succeeds?',
      a: 'No. Approval is a hold, not successful execution. The hosted governor decides whether the action runs, and the outcome is recorded separately after the call.',
    },
    {
      q: 'What does Industry Intelligence provide?',
      a: 'A sourced preview of AI adoption, penetration, discoverability and opportunities in your industry. Every figure carries its source; gaps stay unknown.',
    },
  ] as const

  return (
    <section className="ap-section">
      <div className="ap-container">
        <SectionHead
          index="08"
          eyebrow="Frequently asked questions"
          title="Clear answers, before you connect."
          lede="Straight answers about what AgentPort does and does not do."
        />
        <div className="mt-12 grid gap-x-12 px-6 py-2 sm:grid-cols-2 sm:px-8">
          {faqs.map((item) => (
            <details key={item.q} className="group border-b border-ink-line py-6 last:border-b-0">
              <summary className="flex cursor-pointer list-none items-start justify-between gap-6 [&::-webkit-details-marker]:hidden">
                <span className="text-[15px] font-medium text-ap-ink">{item.q}</span>
                <span aria-hidden="true" className="mt-0.5 shrink-0 font-mono text-[16px] leading-none text-ap-text-faint transition-transform duration-200 ease-quint group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-4 max-w-[58ch] text-[13px] leading-relaxed text-ap-text-dim">
                {item.a}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
