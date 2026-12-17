import type { Metadata } from 'next'
import { APCTA, APCTADark } from '@/components/marketing/ap-cta'
import { HeroBrowserCards } from '@/components/marketing/visuals/hero-browser-cards'
import { AgentActivityFeed } from '@/components/marketing/visuals/agent-activity-feed'
import { HowItWorksConsole } from '@/components/marketing/visuals/how-it-works-console'
import { BusinessBento } from '@/components/marketing/visuals/business-bento'
import { AnalyticsConsole } from '@/components/marketing/visuals/analytics-console'
import { IntelligenceReportSpread } from '@/components/marketing/visuals/intelligence-report-spread'
import { FaqPanel } from '@/components/marketing/visuals/faq-panel'
import { ClosingCtaPanel } from '@/components/marketing/visuals/closing-cta-panel'

export const metadata: Metadata = {
  metadataBase: new URL('https://agentport.relayforge.in'),
  title: {
    default: 'AgentPort: Make your business accessible to AI agents',
    template: '%s · AgentPort',
  },
  description:
    'Make your business information accessible to AI agents. Choose what agents can access, review actions before they run, and see what actually happened.',
  alternates: { canonical: '/home' },
  openGraph: {
    type: 'website',
    siteName: 'AgentPort',
    title: 'AgentPort: Make your business accessible to AI agents',
    description:
      'Make your business information accessible to AI agents. Choose what agents can access, review actions before they run, and see what actually happened.',
    url: 'https://agentport.relayforge.in/home',
  },
  twitter: {
    card: 'summary',
    title: 'AgentPort: Make your business accessible to AI agents',
    description:
      'Make your business information accessible to AI agents. Choose what agents can access, review actions before they run, and see what actually happened.',
  },
}

/** Mirrors the public site's shared navigation labels exactly. Read by tests and kept in sync with site-nav. */
export const PUBLIC_LINKS = [
  { href: '#actions', label: 'Product' },
  { href: '/intelligence', label: 'Industry Intelligence' },
] as const

const NEVER_PERSISTED =
  'Never persisted in either tier: CVV, passwords, API keys, raw credentials.'

export default function HomePage() {
  return (
    <>
      {/* 01: Hero. Centred, matching the measured reference composition. */}
      <section className="pb-6 pt-28 sm:pt-36">
        {/* The card cascade is positioned against the full 1088px container, not
            the padded text column, so its offsets match the reference exactly. */}
        <div className="mx-auto w-full max-w-[1088px]">
          <div className="px-5 sm:px-6">
            <div className="mx-auto max-w-[1040px] text-center">
              <p className="font-ap-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ap-brand-dark">
                The business layer for AI agents
              </p>
              <h1 className="mt-6 font-ap-display text-[clamp(2.375rem,4.2vw,3.75rem)] font-normal leading-[1.02] tracking-[-0.045em] text-ap-ink">
                AI agents are discovering businesses. Is yours ready?
              </h1>
              <p className="mx-auto mt-6 max-w-[62ch] ap-text-lg leading-relaxed text-ap-text-dim">
                Make your business information accessible to AI agents. Let them interact with the
                services you choose. Stay in control of every action.
              </p>
              <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
                <APCTA
                  primaryEvent="hero_primary_cta_clicked"
                  primaryLabel="Get your Industry Intelligence Report"
                  secondaryEvent="hero_secondary_cta_clicked"
                  secondaryLabel="Explore AgentPort"
                />
              </div>
            </div>
          </div>

          <HeroBrowserCards />
          <p className="mt-8 px-5 text-center font-ap-mono text-[11px] uppercase tracking-[0.12em] text-ap-text-faint sm:px-6">
            Illustrative product view. Not live data.
          </p>
        </div>
      </section>

      {/* 02: Agent activity. Heading on the right, feed on the left. */}
      <section id="landscape" className="pb-20 pt-16 sm:pb-28 sm:pt-24">
        <div className="mx-auto w-full max-w-[1088px] px-5 sm:px-6">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,0.54fr)_minmax(0,0.46fr)] lg:items-start lg:gap-16">
            <AgentActivityFeed />
            <div>
              <h2 className="font-ap-display text-[clamp(2rem,3.4vw,3rem)] font-medium leading-[1.08] tracking-[-0.035em] text-ap-ink">
                AI agents are starting to interact with businesses.
              </h2>
              <p className="mt-6 max-w-[46ch] text-[17px] leading-[1.625] text-ap-text-dim">
                People are using AI assistants to discover businesses, compare services, retrieve
                information and make requests. AgentPort gives businesses a way to participate in
                these interactions.
              </p>
              <p className="mt-5 max-w-[46ch] text-[17px] leading-[1.625] text-ap-text-dim">
                Your business information should be understandable and accessible when an AI agent
                comes looking for it.
              </p>
              <p className="mt-7 font-ap-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ap-text-faint">
                Illustrative examples, not live metrics
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 03: How it works. */}
      <section id="retrieval" className="pb-20 pt-20 sm:pb-28 sm:pt-28">
        <div className="mx-auto w-full max-w-[1088px] px-5 sm:px-6">
          <h2 className="max-w-[22ch] font-ap-display text-[clamp(2rem,3.4vw,3rem)] font-medium leading-[1.08] tracking-[-0.035em] text-ap-ink">
            A business access layer for AI agents.
          </h2>
          <p className="mt-6 max-w-[60ch] ap-text-lg leading-relaxed text-ap-text-dim">
            AgentPort gives compatible AI agents a structured way to discover selected business
            information and request available capabilities. Five steps, each one visible.
          </p>
          <div className="mt-12">
            <HowItWorksConsole />
          </div>
        </div>
      </section>

      {/* 04: Product capabilities and control. */}
      <section id="actions" className="pb-20 pt-20 sm:pb-28 sm:pt-28">
        <div className="mx-auto w-full max-w-[1088px] px-5 sm:px-6">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,0.46fr)_minmax(0,0.54fr)] lg:items-start lg:gap-16">
            <div>
              <h2 className="font-ap-display text-[clamp(2rem,3.4vw,3rem)] font-medium leading-[1.08] tracking-[-0.035em] text-ap-ink">
                Let agents do more than find information.
              </h2>
              <p className="mt-6 max-w-[46ch] ap-text-lg leading-relaxed text-ap-text-dim">
                Make selected business capabilities available to compatible AI agents, with the
                permissions and confirmation requirements you define.
              </p>
              <ul className="mt-8 space-y-4 text-[15px] text-ap-text-dim">
                {[
                  'Expose selected capabilities.',
                  'Define which requests are allowed.',
                  'Keep required confirmation checkpoints.',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-ap-brand" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-8 max-w-[48ch] text-[13px] leading-relaxed text-ap-text-faint">
                Read operations return information without changing data.
                {' Write operations require confirmation before they run. An allowed decision is not proof that the downstream call succeeded.'}
              </p>
            </div>

            <div className="overflow-hidden rounded-[20px] border border-ap-line bg-ap-bone shadow-card">
              <div className="border-b border-ap-line px-5 py-4 sm:px-7">
                <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-ap-text-faint">
                  Request lifecycle
                </p>
                <p className="mt-1 font-ap-display text-[16px] font-medium text-ap-ink">
                  Approval is a hold, not execution
                </p>
              </div>
              <ol className="px-5 py-2 sm:px-7">
                {[
                  { n: '01', label: 'Request', detail: 'Agent asks to carry out a capability.' },
                  { n: '02', label: 'Policy evaluation', detail: 'The governor checks your configured rules.' },
                  { n: '03', label: 'Confirmation required', detail: 'A write operation is held until confirmed.' },
                  { n: '04', label: 'Execution attempt', detail: 'The write runs only after confirmation.' },
                  { n: '05', label: 'Outcome recorded', detail: 'The result is recorded separately from the decision.' },
                ].map((step, i) => (
                  <li
                    key={step.n}
                    className={`flex items-start gap-4 py-4 ${i === 0 ? '' : 'border-t border-ap-line/70'}`}
                  >
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-ap-line font-ap-mono text-[10px] font-semibold text-ap-text-dim">
                      {step.n}
                    </span>
                    <div>
                      <p className="font-ap-mono text-[12px] font-semibold text-ap-ink">{step.label}</p>
                      <p className="mt-1 text-[12px] leading-relaxed text-ap-text-dim">{step.detail}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <p className="border-t border-ap-line bg-ap-ink/5 px-5 py-4 text-[12px] leading-relaxed text-ap-text-faint sm:px-7">
                Approvals are decided through the hosted path where the credential lives. The console
                has no browser approve button.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 05: Personalized to each business. */}
      <section id="personalized" className="pb-20 pt-20 sm:pb-28 sm:pt-28">
        <div className="mx-auto w-full max-w-[1088px] px-5 sm:px-6">
          <div className="mx-auto max-w-[672px] text-center">
            <h2 className="font-ap-display text-[clamp(2rem,3.4vw,3rem)] font-medium leading-[1.08] tracking-[-0.035em] text-ap-ink">
              Your business. Your information. Your rules.
            </h2>
            <p className="mt-6 ap-text-lg leading-relaxed text-ap-text-dim">
              AgentPort works around the information and capabilities your business chooses to make
              available.
            </p>
          </div>

          <div className="mt-12">
            <BusinessBento />
          </div>

          <div className="mt-12 rounded-[20px] border border-ap-line bg-ap-bone p-6 sm:p-8">
            <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-ap-text-faint">
              Custody
            </p>
            <div className="mt-5 grid gap-8 sm:grid-cols-2">
              <div>
                <p className="font-ap-mono text-[12px] font-semibold text-ap-text">Shared tier</p>
                <p className="mt-1 text-[13px] leading-relaxed text-ap-text-dim">
                  Payloads are in transit through the hosted worker by design. The worker records full
                  ledger rows and pushes analytics events.
                </p>
              </div>
              <div>
                <p className="font-ap-mono text-[12px] font-semibold text-ap-text">Enterprise tier</p>
                <p className="mt-1 text-[13px] leading-relaxed text-ap-text-dim">
                  Nothing transits us. What we receive is aggregates only.
                </p>
              </div>
            </div>
            <p className="mt-6 font-ap-mono text-[12px] leading-relaxed text-ap-text-faint">{NEVER_PERSISTED}</p>
            <p className="mt-4 text-[13px] leading-relaxed text-ap-text-dim">
              Activity is read from your own rows through row-level security. With no push, the answer
              is unknown, not zero. Approvals are decided through the hosted path where the credential
              lives; the console has no browser approve button.
            </p>
            <p className="mt-4 text-[13px] leading-relaxed text-ap-text-dim">
              Publishing grants no permission and guarantees no discovery.
              {' Drafts stay drafts until they are approved, served through the hosted path, and adopted by the merchant.'}
            </p>
          </div>
        </div>
      </section>

      {/* 06: Analytics and governance. */}
      <section id="analytics" className="pb-20 pt-24 sm:pb-28 sm:pt-36">
        <div className="mx-auto w-full max-w-[1088px] px-5 sm:px-6">
          <div className="mx-auto max-w-[672px] text-center">
            <h2 className="font-ap-display text-[clamp(2rem,3.4vw,3rem)] font-medium leading-[1.08] tracking-[-0.035em] text-ap-ink">
              See how AI agents interact with your business.
            </h2>
            <p className="mt-6 ap-text-lg leading-relaxed text-ap-text-dim">
              Understand what agents discover, which information they retrieve, what actions they
              request and what happens next.
            </p>
          </div>
          <div className="mt-12">
            <AnalyticsConsole />
          </div>
          <p className="mx-auto mt-8 max-w-[68ch] text-[13px] leading-relaxed text-ap-text-faint">
            Metrics report observed activity rows, never inference.
            {' No AI traffic or search visibility is measured. Planned, not shipped: longer retention, exports, alerting and multi-site views. They extend proof, never the columns or the readers.'}
          </p>
        </div>
      </section>

      {/* 07: Industry intelligence. */}
      <section id="intelligence" className="pb-20 pt-24 sm:pb-28 sm:pt-36">
        <div className="mx-auto w-full max-w-[1088px] px-5 sm:px-6">
          <div className="mx-auto max-w-[672px] text-center">
            <h2 className="font-ap-display text-[clamp(2rem,3.4vw,3rem)] font-medium leading-[1.08] tracking-[-0.035em] text-ap-ink">
              Understand where your industry stands.
            </h2>
            <p className="mt-6 ap-text-lg leading-relaxed text-ap-text-dim">
              Discover how AI is changing your industry, where businesses are adopting it and which
              opportunities may be emerging.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <APCTA
                primaryHref="/intelligence"
                primaryEvent="intelligence_cta_clicked"
                primaryLabel="Explore Industry Intelligence"
                secondaryHref="/intelligence/report?sample=1"
                secondaryEvent="intelligence_sample_clicked"
                secondaryLabel="See the illustrative sample"
              />
            </div>
          </div>
          <div className="mt-12">
            <IntelligenceReportSpread />
          </div>
        </div>
      </section>

      {/* 08: Frequently asked questions. */}
      <section id="faq" className="pb-20 pt-24 sm:pb-28 sm:pt-36">
        <div className="mx-auto w-full max-w-[1088px] px-5 sm:px-6">
          <h2 className="max-w-[24ch] font-ap-display text-[clamp(2rem,3.4vw,3rem)] font-medium leading-[1.08] tracking-[-0.035em] text-ap-ink">
            Clear answers, before you connect.
          </h2>
          <p className="mt-6 max-w-[56ch] ap-text-lg leading-relaxed text-ap-text-dim">
            Straight answers about what AgentPort does and does not do.
          </p>
          <div className="mt-10">
            <FaqPanel />
          </div>
        </div>
      </section>

      {/* 09: Closing call to action. */}
      <section id="start" className="pb-20 pt-24 sm:pb-28 sm:pt-36">
        <div className="mx-auto w-full max-w-[1088px] px-5 sm:px-6">
          <ClosingCtaPanel>
            <p className="font-ap-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ap-brand-dark">
              Get ready for the agent economy
            </p>
            <h2 className="mt-6 font-ap-display text-[clamp(2rem,3.4vw,3rem)] font-medium leading-[1.08] tracking-[-0.035em] text-ap-ink">
              Get your business ready for the agent economy.
            </h2>
            <p className="mx-auto mt-5 max-w-[56ch] ap-text-lg leading-relaxed text-ap-text-dim">
              Understand your industry&apos;s opportunity. Make your business information accessible
              to AI agents. Stay in control of the actions they can request.
            </p>
            <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
              <APCTADark
                primaryEvent="closing_primary_cta_clicked"
                primaryLabel="Get your Industry Intelligence Report"
                secondaryEvent="closing_secondary_cta_clicked"
                secondaryLabel="Explore AgentPort"
              />
            </div>
          </ClosingCtaPanel>
        </div>
      </section>
    </>
  )
}
