import type { Metadata } from 'next'
import Link from 'next/link'
import { SectionHead } from '@/components/marketing/section-head'
import { APCTA } from '@/components/marketing/ap-cta'
import { TrackedCta } from '@/components/landing/tracked-cta'
import { JUMP_NAV_ITEMS, JumpNav } from '@/components/ui/jump-nav'
import { GatewayVisual } from '@/components/marketing/visuals/gateway-visual'
import { ReportPreview } from '@/components/marketing/visuals/report-preview'
import { InstallDemo } from '@/components/marketing/visuals/install-demo'
import { RetrievalConversation } from '@/components/marketing/visuals/retrieval-conversation'
import { ActionLifecycle } from '@/components/marketing/visuals/action-lifecycle'
import { GovernanceStates } from '@/components/marketing/visuals/governance-states'
import { AnalyticsDashboard } from '@/components/marketing/visuals/analytics-dashboard'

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
  { href: '/home', label: 'Home' },
  { href: '/intelligence', label: 'Intelligence' },
  { href: '/how-it-works', label: 'How it works' },
  { href: '/solutions', label: 'Solutions' },
  { href: '/developers', label: 'Developers' },
  { href: '/security', label: 'Security' },
] as const

const LANDSCAPE_STAGES = [
  {
    verb: 'Discover',
    body: 'People ask an assistant what exists instead of opening a list of links.',
  },
  {
    verb: 'Get answers',
    body: 'Assistants return summaries in plain language before anyone visits a site.',
  },
  {
    verb: 'Take action',
    body: 'Assistants start the next step, not just describe it.',
  },
] as const

const CUSTODY_TIERS = [
  {
    name: 'Shared tier',
    body: 'Connected requests pass through the hosted worker by design. It records the decision and pushes first-party analytics events.',
  },
  {
    name: 'Enterprise tier',
    body: 'Nothing about a call transits AgentPort. What we receive is aggregates only.',
  },
] as const

const NEVER_PERSISTED =
  'Never persisted in either tier: CVV, passwords, API keys, raw credentials.'

export default function HomePage() {
  return (
    <>
      {/* 01 — Hero */}
      <section className="border-b border-ink-line/70 pt-10 sm:pt-16 pb-24 sm:pb-32">
        <div className="ap-container">
          <div className="grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-3 font-mono text-[12px] uppercase tracking-[0.12em] text-ap-text-faint">
                <span className="h-1.5 w-1.5 rounded-full bg-ap-text-faint" aria-hidden="true" />
                Business to AI agent gateway
              </div>

              <h1 className="mt-6 font-ap-display text-[clamp(2.6rem,6vw,4.4rem)] font-semibold leading-[1.02] tracking-[-0.04em] text-ap-ink">
                AI agents are discovering businesses. Is yours ready?
              </h1>

              <p className="ap-body mt-6 max-w-[58ch]">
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

              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 font-mono text-[11px] text-ap-text-faint">
                <a href="#landscape" className="ap-link">
                  See the changing landscape
                </a>
                <Link href="/intelligence/report?sample=1" className="ap-link">
                  See the illustrative sample report
                </Link>
                <a href="#governance" className="ap-link">
                  See governance and control
                </a>
              </div>
            </div>

            <div className="rise rise-2">
              <GatewayVisual />
            </div>
          </div>
        </div>
      </section>

      <JumpNav label="On this page" items={JUMP_NAV_ITEMS} />

      {/* 02 — The changing landscape */}
      <section id="landscape" className="ap-section">
        <div className="ap-container">
          <SectionHead
            index="02"
            eyebrow="The changing landscape"
            title="Your next customer may arrive through an AI agent."
            lede="People increasingly use AI assistants to discover, research, compare and interact with businesses. Assistants expect structured answers, not just a page written for a person."
          />

          <ol className="mt-12 grid gap-8 sm:grid-cols-3">
            {LANDSCAPE_STAGES.map((stage, i) => (
              <li key={stage.verb} className="border-t border-ink-line pt-6">
                <span className="font-mono text-[12px] uppercase tracking-[0.12em] text-ap-text-faint">
                  0{i + 1}
                </span>
                <p className="mt-4 font-ap-display text-[22px] font-semibold tracking-[-0.02em] text-ap-ink">
                  {stage.verb}
                </p>
                <p className="mt-2 ap-body">{stage.body}</p>
              </li>
            ))}
          </ol>

          <p className="mt-10 max-w-[72ch] ap-body">
            No statistics are invented here. The shift is observable in how
            people already use assistants; what a business does with it is its
            own choice.
          </p>
        </div>
      </section>

      {/* 03 — Industry intelligence */}
      <section id="intelligence" className="ap-section">
        <div className="ap-container">
          <SectionHead
            index="03"
            eyebrow="Industry intelligence"
            title="Find out where your industry stands."
            lede="AgentPort helps businesses understand how AI is changing their industry and where opportunities exist. The report is a sourced preview, not a measurement of your company."
          />

          <div className="mt-12 grid gap-10 lg:grid-cols-2">
            <div>
              <p className="ap-body">
                The preview shows industry adoption, AI penetration,
                discoverability, the competitive landscape, market opportunities,
                evidence and sources, and confidence indicators. Every figure
                carries its source; anything without evidence stays unknown.
              </p>
              <p className="mt-6 ap-body">
                It is the entry point to AgentPort: understand the opportunity,
                then connect your business when you are ready.
              </p>
              <APCTA
                primaryHref="/intelligence"
                primaryEvent="intelligence_cta_clicked"
                primaryLabel="Explore your industry's AI readiness"
                secondaryHref="/intelligence/report?sample=1"
                secondaryEvent="intelligence_sample_clicked"
                secondaryLabel="See the illustrative sample"
              />
            </div>
            <div className="rise rise-3">
              <ReportPreview />
            </div>
          </div>
        </div>
      </section>

      {/* 04 — Business connection */}
      <section id="connection" className="ap-section">
        <div className="ap-container">
          <SectionHead
            index="04"
            eyebrow="Business connection"
            title="Make your business accessible to AI."
            lede="Businesses install AgentPort through a GitHub-based integration. The business decides what information is accessible."
          />

          <div className="mt-12 grid gap-10 lg:grid-cols-2">
            <div>
              <p className="ap-body">
                Installation happens in three steps. First, connect your
                repository. Second, install AgentPort. Third, configure the
                information and operations your business wants to expose.
              </p>
              <p className="mt-6 ap-body">
                A published discovery file grants no permission and guarantees
                no discovery. Drafts stay drafts until they are approved,
                published and served through the hosted path.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <TrackedCta href="/developers" event="developers_cta_clicked" className="ap-btn ap-btn-primary">
                  See the installation guide
                </TrackedCta>
                <Link href="/intelligence" className="ap-btn ap-btn-secondary">
                  Start with intelligence
                </Link>
              </div>
            </div>
            <div className="rise rise-2">
              <InstallDemo />
            </div>
          </div>
        </div>
      </section>

      {/* 05 — Information retrieval */}
      <section id="retrieval" className="ap-section">
        <div className="ap-container">
          <SectionHead
            index="05"
            eyebrow="Information retrieval"
            title="Let AI find the information your business makes available."
            lede="An assistant asks a business a question and receives an answer drawn from information the company configured for access through AgentPort."
          />

          <div className="mt-12 grid gap-10 lg:grid-cols-2">
            <div className="rise rise-3">
              <RetrievalConversation />
            </div>
            <div>
              <p className="ap-body">
                Compatible agents retrieve what the business has exposed nothing
                more. Private or unconfigured information is not automatically
                accessible.
              </p>
              <p className="mt-6 ap-body">
                The business decides what information is accessible. Discovery
                still belongs to the agent or platform; the manifest is
                advisory.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 06 — Actions */}
      <section id="actions" className="ap-section">
        <div className="ap-container">
          <SectionHead
            index="06"
            eyebrow="Actions"
            title="Move beyond answers. Enable actions."
            lede="Businesses can expose selected operations for compatible AI agents to request. Read operations and write operations are different."
          />

          <div className="mt-12 grid gap-10 lg:grid-cols-2">
            <div>
              <p className="ap-body">
                Examples, where supported: request a booking, check
                availability, submit an enquiry, create an order, request a
                service. Not every business operation is automatically
                available.
              </p>
              <p className="mt-6 ap-body">
                Write operations require the applicable confirmation before they
                run. Read operations return information without changing data.
              </p>
            </div>
            <div className="rise rise-2">
              <ActionLifecycle />
            </div>
          </div>
        </div>
      </section>

      {/* 07 — Governance */}
      <section id="governance" className="ap-section">
        <div className="ap-container">
          <SectionHead
            index="07"
            eyebrow="Governance and control"
            title="You decide what AI can do."
            lede="Requests are evaluated under configured rules: allowed, requires review, or refused. Approval is a hold, not a successful execution."
          />

          <div className="mt-12 grid gap-10 lg:grid-cols-2">
            <div className="rise rise-2">
              <GovernanceStates />
            </div>
            <div>
              <h3 className="font-ap-display text-[22px] font-semibold tracking-[-0.02em] text-ap-ink mb-4">
                Control and custody
              </h3>
              <ul className="space-y-4 font-mono text-[13px]">
                <li className="flex gap-3">
                  <span className="shrink-0 text-ap-brand">-</span>
                  <span className="text-ap-text-dim">Shared tier</span>
                </li>
                <li className="flex gap-3">
                  <span className="shrink-0 text-ap-text-faint">-</span>
                  <span className="text-ap-text">Payloads are in transit</span>
                </li>
                <li className="flex gap-3">
                  <span className="shrink-0 text-ap-brand">-</span>
                  <span className="text-ap-text-dim">Enterprise tier</span>
                </li>
                <li className="flex gap-3">
                  <span className="shrink-0 text-ap-text-faint">-</span>
                  <span className="text-ap-text">aggregates only</span>
                </li>
              </ul>
              <p className="mt-6 ap-body max-w-[64ch]">
                {NEVER_PERSISTED}
              </p>
              <p className="mt-4 ap-body max-w-[64ch]">
                Activity is read from your own rows through row-level security.
                With no push, the answer is unknown, not zero. Approvals are
                decided through the hosted path; the console has no browser approve button.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 08 — Analytics */}
      <section id="analytics" className="ap-section">
        <div className="ap-container">
          <SectionHead
            index="08"
            eyebrow="Analytics"
            title="See how AI agents interact with your business."
            lede="Analytics reports actual observed activity: interactions, retrieval, discovery, read and write requests, approvals, refusals, execution outcomes and trends."
          />

          <div className="mt-12 grid gap-10 lg:grid-cols-2">
            <div className="rise rise-3">
              <AnalyticsDashboard />
            </div>
            <div>
              <p className="ap-body">
                Metrics report rows, never inference. Zero installs is a fact;
                zero staleness with no push would be a fabrication. No AI traffic or search visibility is measured.
              </p>
              <p className="mt-6 ap-body">
                Illustrative data is labelled. Longer retention, exports,
                alerting and multi-site views are planned, not shipped; they
                extend proof, never the columns or the readers.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 09 — Final CTA */}
      <section id="start" className="ap-section">
        <div className="ap-container">
          <div className="ap-panel-strong p-8 sm:p-12 text-center lg:text-left">
            <div className="flex flex-wrap items-center justify-center gap-3 font-mono text-[12px] uppercase tracking-[0.12em] text-ap-text-faint lg:justify-start">
              <span className="h-px w-8 bg-ap-brand" aria-hidden="true" />
              Get ready for the agent economy
            </div>
            <h2 className="mt-6 font-ap-display text-[clamp(2rem,4vw,3rem)] font-semibold leading-[1.02] tracking-[-0.035em] text-ap-ink">
              Get your business ready for the agent economy.
            </h2>
            <p className="ap-body mt-4 max-w-[58ch] lg:mx-auto">
              Understand your industry&apos;s opportunity. Make your business
              accessible to AI agents. See how they interact with you.
            </p>
            <APCTA
              primaryEvent="closing_primary_cta_clicked"
              primaryLabel="Get your Industry Intelligence Report"
              secondaryEvent="closing_secondary_cta_clicked"
              secondaryLabel="Explore AgentPort"
            />
          </div>
        </div>
      </section>
    </>
  )
}
