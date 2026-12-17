import type { Metadata } from 'next'
import Link from 'next/link'
import { SectionHead } from '@/components/marketing/section-head'
import { APCTA, APCTADark } from '@/components/marketing/ap-cta'
import { TrackedCta } from '@/components/landing/tracked-cta'
import { AgentHeroScene } from '@/components/marketing/visuals/agent-hero-scene'
import { AgentActivityExamples } from '@/components/marketing/visuals/agent-activity-examples'
import { InformationConversationShowcase } from '@/components/marketing/visuals/information-conversation-showcase'
import { ControlledActionShowcase } from '@/components/marketing/visuals/controlled-action-showcase'
import { BusinessFeaturesGrid } from '@/components/marketing/visuals/business-features-grid'
import { AgentAnalyticsShowcase } from '@/components/marketing/visuals/agent-analytics-showcase'
import { IndustryReportShowcase } from '@/components/marketing/visuals/industry-report-showcase'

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
      {/* 01 — Hero */}
      <section className="border-b border-ap-line pt-14 sm:pt-20 pb-0 sm:pb-0">
        <div className="ap-container">
          <div className="grid gap-16 lg:gap-24 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
            <div className="flex flex-col gap-8">
              <div className="flex flex-wrap items-center gap-3 font-ap-mono text-[11px] uppercase tracking-[0.14em] text-ap-text-faint">
                <span className="h-1.5 w-1.5 rounded-[3px] bg-ap-text-faint" aria-hidden="true" />
                The business layer for AI agents
              </div>

              <h1 className="mt-6 font-ap-display text-[clamp(3rem,6vw,4.5rem)] font-semibold leading-[1.02] tracking-[-0.03em] text-ap-ink">
                AI agents are discovering businesses. Is yours ready?
              </h1>

              <p className="mt-8 ap-body text-lg leading-relaxed text-ap-text-dim max-w-[62ch]">
                Make your business information accessible to AI agents. Let them
                interact with the services you choose. Stay in control of every
                action.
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
              <AgentHeroScene />
            </div>
          </div>
        </div>
      </section>

      {/* 02 — The changing way people discover businesses */}
      <section id="landscape" className="ap-section">
        <div className="ap-container">
          <SectionHead
            index="02"
            eyebrow="The changing way people discover businesses"
            title="AI agents are starting to interact with businesses."
            lede="People are using AI assistants to discover businesses, compare services, retrieve information and make requests. AgentPort gives businesses a way to participate in these interactions."
          />
          <div className="mt-12">
            <AgentActivityExamples />
          </div>
        </div>
      </section>

      {/* 03 — Information discovery demonstration */}
      <section id="retrieval" className="ap-section">
        <div className="ap-container">
          <SectionHead
            index="03"
            eyebrow="Information discovery"
            title="Give AI agents a clearer way to understand your business."
            lede="Make selected business information available to compatible AI agents, so they can retrieve answers directly from the information you choose to expose."
          />
          <div className="mt-12">
            <InformationConversationShowcase />
          </div>
        </div>
      </section>

      {/* 04 — Controlled business actions */}
      <section id="actions" className="ap-section">
        <div className="ap-container">
          <SectionHead
            index="04"
            eyebrow="Controlled business actions"
            title="Let agents do more than find information."
            lede="Make selected business capabilities available to compatible AI agents, with the permissions and confirmation requirements you define."
          />
          <div className="mt-12">
            <ControlledActionShowcase />
          </div>
          <p className="ap-body text-lg leading-relaxed text-ap-text-dim max-w-[52ch] mt-8">
            Write operations require confirmation before they run. Read operations return information without changing data. An allowed decision is not proof that the downstream call succeeded.
          </p>
        </div>
      </section>

      {/* 05 — Personalized to each business */}
      <section id="personalized" className="ap-section">
        <div className="ap-container">
          <SectionHead
            index="05"
            eyebrow="Personalized to each business"
            title="Your business. Your information. Your rules."
            lede="AgentPort works around the information and capabilities your business chooses to make available."
          />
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
              Drafts stay drafts until they are approved and served through the
              hosted path.
            </p>
          </div>
        </div>
      </section>

      {/* 06 — Analytics and visibility */}
      <section id="analytics" className="ap-section">
        <div className="ap-container">
          <SectionHead
            index="06"
            eyebrow="Analytics and visibility"
            title="See how AI agents interact with your business."
            lede="Understand what agents discover, which information they retrieve, what actions they request and what happens next."
          />
          <div className="mt-12">
            <AgentAnalyticsShowcase />
          </div>
          <p className="ap-body text-lg leading-relaxed text-ap-text-dim max-w-[52ch] mt-8">
            Metrics report observed activity rows, never inference. No AI traffic or search visibility is measured. Planned, not shipped. Longer retention, exports, alerting and multi-site views extend proof, never the columns or the readers.
          </p>
        </div>
      </section>

      {/* 07 — Industry intelligence */}
      <section id="intelligence" className="ap-section">
        <div className="ap-container">
          <SectionHead
            index="07"
            eyebrow="Industry intelligence"
            title="Understand where your industry stands."
            lede="Discover how AI is changing your industry, where businesses are adopting it and which opportunities may be emerging."
          />
          <div className="mt-12">
            <IndustryReportShowcase />
          </div>
        </div>
      </section>

      {/* 08 — Final CTA */}
      <section id="start" className="ap-section bg-ap-ink border-t-0 pt-14 sm:pt-20 pb-24 sm:pb-32">
        <div className="ap-container">
          <div className="rounded-[26px] border border-ap-line bg-ap-bone p-8 sm:p-12 text-center lg:text-left">
            <div className="flex flex-wrap items-center justify-center gap-3 font-ap-mono text-[11px] uppercase tracking-[0.14em] text-ap-text-faint lg:justify-start">
              <span className="h-px w-8 bg-ap-brand" aria-hidden="true" />
              Get ready for the agent economy
            </div>
            <h2 className="mt-6 font-ap-display text-[clamp(2rem,4vw,3rem)] font-semibold leading-[1.02] tracking-[-0.03em] text-ap-ink">
              Get your business ready for the agent economy.
            </h2>
            <p className="ap-body mt-4 max-w-[56ch] lg:mx-auto">
              Understand your industry&apos;s opportunity. Make your business
              information accessible to AI agents. Stay in control of the
              actions they can request.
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
      <section id="faq" className="ap-section">
        <div className="ap-container">
          <SectionHead
            index="09"
            eyebrow="Frequently asked questions"
            title="Clear answers, before you connect."
            lede="Straight answers about what AgentPort does and does not do."
          />
          <div className="mt-12 panel mt-14 grid gap-x-12 px-6 py-2 sm:grid-cols-2 sm:px-8">
            <details key={1} className="group border-b border-ink-line py-6 last:border-b-0">
              <summary className="flex cursor-pointer list-none items-start justify-between gap-6 [&::-webkit-details-marker]:hidden">
                <span className="text-[15px] font-medium text-ap-ink">Will this make us visible in every assistant?</span>
                <span aria-hidden="true" className="mt-0.5 shrink-0 font-mono text-[16px] leading-none text-ap-text-faint transition-transform duration-200 ease-quint group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-4 max-w-[58ch] text-[13px] leading-relaxed text-ap-text-dim">
                No. AgentPort publishes structured capabilities for compatible
                clients; discovery stays with the agent or platform. The manifest
                is advisory and carries no policy decision, so publishing never
                promises a listing.
              </p>
            </details>
            <details key={2} className="group border-b border-ink-line py-6 last:border-b-0">
              <summary className="flex cursor-pointer list-none items-start justify-between gap-6 [&::-webkit-details-marker]:hidden">
                <span className="text-[15px] font-medium text-ap-ink">Can you tell us how much of our traffic came from AI search?</span>
                <span aria-hidden="true" className="mt-0.5 shrink-0 font-mono text-[16px] leading-none text-ap-text-faint transition-transform duration-200 ease-quint group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-4 max-w-[58ch] text-[13px] leading-relaxed text-ap-text-dim">
                No. AI search visibility and AI-generated traffic are not
                measured. The industry preview shows sourced public evidence and
                leaves gaps unknown; it never converts a profile answer into an
                AI-generated demand claim.
              </p>
            </details>
            <details key={3} className="group border-b border-ink-line py-6 last:border-b-0">
              <summary className="flex cursor-pointer list-none items-start justify-between gap-6 [&::-webkit-details-marker]:hidden">
                <span className="text-[15px] font-medium text-ap-ink">Is this a live report about my company?</span>
                <span aria-hidden="true" className="mt-0.5 shrink-0 font-mono text-[16px] leading-none text-ap-text-faint transition-transform duration-200 ease-quint group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-4 max-w-[58ch] text-[13px] leading-relaxed text-ap-text-dim">
                No. It is a sourced preview built from public providers and your
                stated answers. It does not inspect your website, observe
                shoppers, or measure demand. Every figure carries its source and
                a gap stays unknown.
              </p>
            </details>
          </div>
        </div>
      </section>
    </>
  )
}
