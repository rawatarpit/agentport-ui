import type { Metadata } from 'next'
import Link from 'next/link'
import { APCTA, APCTADark } from '@/components/marketing/ap-cta'
import { TrackedCta } from '@/components/landing/tracked-cta'
import { MarketingNavigation } from '@/components/marketing/marketing-navigation'
import { MarketingFooter } from '@/components/marketing/marketing-footer'
import { AgentPortHeroScene } from '@/components/marketing/visuals/agent-hero-scene'
import { AgentActivityExamples } from '@/components/marketing/visuals/agent-activity-examples'
import { HowItWorksAccordion } from '@/components/marketing/visuals/how-it-works-accordion'
import { AgentPortHowItWorksDemo } from '@/components/marketing/visuals/how-it-works-demo'
import { ControlledActionShowcase } from '@/components/marketing/visuals/controlled-action-showcase'
import { BusinessFeaturesGrid } from '@/components/marketing/visuals/business-features-grid'
import { AgentPortActionLifecycle } from '@/components/marketing/visuals/agent-port-action-lifecycle'
import { AgentPortAnalyticsShowcase } from '@/components/marketing/visuals/agent-port-analytics-showcase'
import { AgentPortIndustryReportShowcase } from '@/components/marketing/visuals/agent-port-industry-report-showcase'
import { MarketingFAQ } from '@/components/marketing/visuals/marketing-faq'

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
      <MarketingNavigation />

      {/* 01 — Hero */}
      <section className="border-b border-ap-line pt-14 sm:pt-20 pb-0 sm:pb-0">
        <div className="ap-container-wide">
          <div className="grid gap-24 lg:gap-32 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
            <div className="flex flex-col gap-8">
              <div className="flex flex-wrap items-center gap-3 font-ap-mono text-[11px] uppercase tracking-[0.14em] text-ap-text-faint">
                <span className="h-1.5 w-1.5 rounded-[3px] bg-ap-text-faint" aria-hidden="true" />
                The business layer for AI agents
              </div>

              <h1 className="mt-6 font-ap-display-large text-[clamp(3rem,6vw,4.5rem)] font-semibold leading-[1.02] tracking-[-0.03em] text-ap-ink">
                AI agents are discovering businesses. Is yours ready?
              </h1>

              <p className="mt-8 ap-text-lg leading-relaxed text-ap-text-dim max-w-[62ch]">
                Make your business information accessible to AI agents. Let them interact with the services you choose. Stay in control of every action.
              </p>

              <APCTA
                primaryEvent="hero_primary_cta_clicked"
                primaryLabel="Get your Industry Intelligence Report"
                secondaryEvent="hero_secondary_cta_clicked"
                secondaryLabel="Explore AgentPort"
              />

              <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4 font-ap-mono text-[11px] text-ap-text-faint">
                <a href="#landscape" className="ap-link">
                  See the changing landscape
                </a>
                <Link href="/intelligence/report?sample=1" className="ap-link">
                  See the illustrative sample report
                </Link>
              </div>
            </div>

            <div className="relative hidden sm:block">
              <AgentPortHeroScene />
            </div>
          </div>
        </div>
      </section>

      {/* 02 — The changing way people discover businesses */}
      <section id="landscape" className="ap-section">
        <div className="ap-container-wide">
          <div className="flex flex-col lg:flex-row gap-24 lg:items-start">
            <div className="lg:w-1/2">
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-ap-brand" aria-hidden="true" />
                <span className="font-ap-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ap-text-faint">
                  The changing way people discover businesses
                </span>
              </div>
              <h2 className="mt-6 font-ap-display text-[clamp(2rem,4vw,3rem)] font-semibold leading-tight tracking:[-0.02em] text-ap-ink">
                AI agents are starting to interact with businesses.
              </h2>
              <p className="mt-6 ap-text-lg leading-relaxed text-ap-text-dim max-w-[52ch]">
                People are using AI assistants to discover businesses, compare services, retrieve information and make requests. AgentPort gives businesses a way to participate in these interactions.
              </p>
              <p className="mt-6 ap-text-lg leading-relaxed text-ap-text-dim max-w-[52ch]">
                Your business information should be understandable and accessible when an AI agent comes looking for it.
              </p>
              <p className="mt-8 font-ap-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ap-text-faint">
                Illustrative examples - not live metrics
              </p>
            </div>
            <div className="lg:w-1/2">
              <AgentActivityExamples />
            </div>
          </div>
        </div>
      </section>

      {/* 03 — Information discovery demonstration */}
      <section id="retrieval" className="ap-section">
        <div className="ap-container-wide">
          <div className="flex flex-col lg:flex-row gap-24 lg:items-start">
            <div className="lg:w-1/2">
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-ap-brand" aria-hidden="true" />
                <span className="font-ap-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ap-text-faint">
                  Information discovery
                </span>
              </div>
              <h2 className="mt-6 font-ap-display text-[clamp(2rem,4vw,3rem)] font-semibold leading-tight tracking:[-0.02em] text-ap-ink">
                Give AI agents a clearer way to understand your business.
              </h2>
              <p className="mt-6 ap-text-lg leading-relaxed text-ap-text-dim max-w-[48ch]">
                Make selected business information available to compatible AI agents, so they can retrieve answers directly from the information you choose to expose.
              </p>
            </div>
            <div className="lg:w-2/3">
              <HowItWorksAccordion />
              <AgentPortHowItWorksDemo />
            </div>
          </div>
        </div>
      </section>

      {/* 04 — Controlled business actions */}
      <section id="actions" className="ap-section">
        <div className="ap-container-wide">
          <div className="flex flex-col lg:flex-row gap-24 lg:items-start">
            <div className="lg:w-1/2">
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-ap-brand" aria-hidden="true" />
                <span className="font-ap-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ap-text-faint">
                  Controlled business actions
                </span>
              </div>
              <h2 className="mt-6 font-ap-display text-[clamp(2rem,4vw,3rem)] font-semibold leading-tight tracking:[-0.02em] text-ap-ink">
                Let agents do more than find information.
              </h2>
              <p className="mt-6 ap-text-lg leading-relaxed text-ap-text-dim max-w-[52ch]">
                Make selected business capabilities available to compatible AI agents, with the permissions and confirmation requirements you define.
              </p>
              <div className="space-y-5 font-ap-mono text-[13px] mt-8">
                <div className="flex items-start gap-3">
                  <span className="shrink-0 mt-0.5 text-ap-brand">-</span>
                  <span className="text-ap-text-dim">Expose selected capabilities.</span>
                </div>
                <div className="flex items-start gap-3">
                  <span className="shrink-0 mt-0.5 text-ap-brand">-</span>
                  <span className="text-ap-text-dim">Define which requests are allowed.</span>
                </div>
                <div className="flex items-start gap-3">
                  <span className="shrink-0 mt-0.5 text-ap-brand">-</span>
                  <span className="text-ap-text-dim">Keep required confirmation checkpoints.</span>
                </div>
              </div>
              <p className="mt-8 text-[12px] leading-relaxed text-ap-text-faint max-w-[52ch]">
                Read operations return information without changing data. Write operations require confirmation before they run. An allowed decision is not proof that the downstream call succeeded.
              </p>
            </div>
            <div className="lg:w-1/2">
              <ControlledActionShowcase />
            </div>
          </div>
        </div>
      </section>

      {/* 05 — Personalized to each business */}
      <section id="personalized" className="ap-section">
        <div className="ap-container-wide">
          <div className="flex items-center gap-3">
            <span className="h-px w-8 bg-ap-brand" aria-hidden="true" />
            <span className="font-ap-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ap-text-faint">
              Personalized to each business
            </span>
          </div>
          <h2 className="mt-6 font-ap-display text-[clamp(2rem,4vw,3rem)] font-semibold leading-tight tracking:[-0.02em] text-ap-ink text-center lg:text-left">
            Your business. Your information. Your rules.
          </h2>
          <p className="mt-6 ap-text-lg leading-relaxed text-ap-text-dim max-w-[52ch] lg:mx-auto">
            AgentPort works around the information and capabilities your business chooses to make available.
          </p>
          <div className="mt-12">
            <BusinessFeaturesGrid />
          </div>
          <div className="mt-12 rounded-[20px] border border-ap-line bg-ap-ink/5 p-8 sm:p-10">
            <ul className="space-y-4 font-ap-mono text-[12px]">
              <li className="flex items-start gap-3">
                <span className="shrink-0 mt-0.5 text-ap-brand">-</span>
                <div>
                  <p className="font-semibold text-ap-text-dim">Shared tier</p>
                  <p className="mt-0.5 text-ap-text">Payloads are in transit</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="shrink-0 mt-0.5 text-ap-text-faint">-</span>
                <div>
                  <p className="font-semibold text-ap-text-dim">Enterprise tier</p>
                  <p className="mt-0.5 text-ap-text">aggregates only</p>
                </div>
              </li>
            </ul>
            <p className="mt-6 text-[11px] leading-relaxed text-ap-text-faint font-ap-mono">
              {NEVER_PERSISTED}
            </p>
            <p className="mt-4 text-[11px] leading-relaxed text-ap-text-faint font-ap-mono">
              Activity is read from your own rows through row-level security. With no push, the answer is unknown, not zero. Approvals are decided through the hosted path where the credential lives; the console has no browser approve button.
            </p>
            <p className="mt-6 text-[11px] leading-relaxed text-ap-text-faint font-ap-mono">
              Publishing grants no permission and guarantees no discovery.
              Drafts stay drafts until they are approved and served through the hosted path.
            </p>
          </div>
        </div>
      </section>

      {/* 06 — Analytics and visibility */}
      <section id="analytics" className="ap-section">
        <div className="ap-container-wide">
          <div className="flex flex-col lg:flex-row gap-24 lg:items-start">
            <div className="lg:w-1/2">
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-ap-brand" aria-hidden="true" />
                <span className="font-ap-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ap-text-faint">
                  Analytics and visibility
                </span>
              </div>
              <h2 className="mt-6 font-ap-display text-[clamp(2rem,4vw,3rem)] font-semibold leading-tight tracking:[-0.02em] text-ap-ink">
                See how AI agents interact with your business.
              </h2>
              <p className="mt-6 ap-text-lg leading-relaxed text-ap-text-dim max-w-[52ch]">
                Understand what agents discover, which information they retrieve, what actions they request and what happens next.
              </p>
            </div>
            <div className="lg:w-1/2">
              <AgentPortAnalyticsShowcase />
              <p className="ap-text-lg leading-relaxed text-ap-text-dim max-w-[52ch] mt-8">
                Metrics report observed activity rows, never inference. No AI traffic or search visibility is measured. Planned, not shipped. Longer retention, exports, alerting and multi-site views extend proof, never the columns or the readers.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 07 — Industry intelligence */}
      <section id="intelligence" className="ap-section">
        <div className="ap-container-wide">
          <div className="flex flex-col lg:flex-row gap-24 lg:items-start">
            <div className="lg:w-1/2">
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-ap-brand" aria-hidden="true" />
                <span className="font-ap-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ap-text-faint">
                  Industry intelligence
                </span>
              </div>
              <h2 className="mt-6 font-ap-display text-[clamp(2rem,4vw,3rem)] font-semibold leading-tight tracking:[-0.02em] text-ap-ink">
                Understand where your industry stands.
              </h2>
              <p className="mt-6 ap-text-lg leading-relaxed text-ap-text-dim max-w-[52ch]">
                Discover how AI is changing your industry, where businesses are adopting it and which opportunities may be emerging.
              </p>
              <div className="mt-8 flex items-center gap-4">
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
            <div className="lg:w-1/2">
              <AgentPortIndustryReportShowcase />
            </div>
          </div>
        </div>
      </section>

      {/* 08 — Final CTA */}
      <section id="start" className="ap-section bg-ap-ink border-t-0 pt-14 sm:pt-20 pb-24 sm:pb-32">
        <div className="ap-container-wide">
          <div className="rounded-[26px] border border-ap-line bg-ap-bone p-8 sm:p-12 text-center lg:text-left">
            <div className="flex flex-wrap items-center justify-center gap-3 font-ap-mono text-[11px] uppercase tracking-[0.14em] text-ap-text-faint lg:justify-start">
              <span className="h-px w-8 bg-ap-brand" aria-hidden="true" />
              Get ready for the agent economy
            </div>
            <h2 className="mt-6 font-ap-display text-[clamp(2rem,4vw,3rem)] font-semibold leading-[1.02] tracking-[-0.03em] text-ap-ink">
              Get your business ready for the agent economy.
            </h2>
            <p className="ap-body mt-4 max-w-[56ch] lg:mx-auto">
              Understand your industry&apos;s opportunity. Make your business information accessible to AI agents. Stay in control of the actions they can request.
            </p>
            <APCTADark
              primaryEvent="closing_primary_cta_clicked"
              primaryLabel="Get your Industry Intelligence Report"
              secondaryEvent="closing_secondary_cta_clicked"
              secondaryLabel="Explore AgentPort"
            />
          </div>
        </div>
      </section>

      {/* FAQ section — required for e2e test */}
      <MarketingFAQ />
      <MarketingFooter />
    </>
  )
}
