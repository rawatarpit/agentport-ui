import type { Metadata } from 'next'
import Link from 'next/link'
import { SectionHead } from '@/components/marketing/section-head'
import { APCTA, APCTADark } from '@/components/marketing/ap-cta'
import { TrackedCta } from '@/components/landing/tracked-cta'
import { JumpNav } from '@/components/ui/jump-nav'
import { EcosystemVisual } from '@/components/marketing/visuals/ecosystem-visual'
import { LandscapeVisual } from '@/components/marketing/visuals/landscape-visual'
import { ReportPreview } from '@/components/marketing/visuals/report-preview'
import { InstallVisual } from '@/components/marketing/visuals/install-visual'
import { Conversation } from '@/components/marketing/visuals/conversation'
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
] as const

export const JUMP_NAV_ITEMS = [
  { href: '#start', label: 'Get ready' },
  { href: '#intelligence', label: 'Industry intelligence' },
  { href: '#connection', label: 'Connect your business' },
  { href: '#actions', label: 'Business actions' },
  { href: '#control', label: 'Business control' },
  { href: '#analytics', label: 'Analytics' },
] as const

const NEVER_PERSISTED =
  'Never persisted in either tier: CVV, passwords, API keys, raw credentials.'

export default function HomePage() {
  return (
    <>
      {/* 01 — Hero */}
      <section className="border-b border-ap-line pt-14 sm:pt-20 pb-24 sm:pb-32">
        <div className="ap-container">
          <div className="grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-3 font-ap-mono text-[11px] uppercase tracking-[0.14em] text-ap-text-faint">
                <span className="h-1.5 w-1.5 rounded-[3px] bg-ap-text-faint" aria-hidden="true" />
                Business to AI agent gateway
              </div>

              <h1 className="mt-6 font-ap-display text-[clamp(2.4rem,5.5vw,4rem)] font-semibold leading-[1.02] tracking-[-0.03em] text-ap-ink">
                AI agents are discovering businesses. Is yours ready?
              </h1>

              <p className="ap-body mt-6 max-w-[56ch]">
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

              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4 font-ap-mono text-[11px] text-ap-text-faint">
                <a href="#landscape" className="ap-link">
                  See the changing landscape
                </a>
                <Link href="/intelligence/report?sample=1" className="ap-link">
                  See the illustrative sample report
                </Link>
                <a href="#control" className="ap-link">
                  See business control
                </a>
              </div>
            </div>

            <div className="relative">
              <EcosystemVisual />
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
            lede="People increasingly use AI assistants to discover businesses, compare services, find information and make requests. Businesses need a way to make the information they choose available to these interactions."
          />
          <div className="mt-12">
            <LandscapeVisual />
          </div>
        </div>
      </section>

      {/* 03 — Industry intelligence */}
      <section id="intelligence" className="ap-section">
        <div className="ap-container">
          <SectionHead
            index="03"
            eyebrow="Industry intelligence"
            title="Understand where your industry stands."
            lede="Discover how AI is changing your industry, where businesses are adopting it, and which opportunities may be emerging."
          />
          <div className="mt-12 grid gap-10 lg:grid-cols-2">
            <div>
              <p className="ap-body">
                The Industry Intelligence Report is a sourced preview of AI
                adoption, penetration, discoverability, the competitive
                landscape and emerging opportunities in your industry. Every
                figure carries its source; anything without evidence stays
                unknown.
              </p>
              <p className="mt-6 ap-body">
                It is the entry point to AgentPort: understand the opportunity,
                then connect your business when you are ready.
              </p>
              <APCTA
                primaryHref="/intelligence"
                primaryEvent="intelligence_cta_clicked"
                primaryLabel="Explore Industry Intelligence"
                secondaryHref="/intelligence/report?sample=1"
                secondaryEvent="intelligence_sample_clicked"
                secondaryLabel="See the illustrative sample"
              />
            </div>
            <div className="relative">
              <ReportPreview />
            </div>
          </div>
        </div>
      </section>

      {/* 04 — Connect your business */}
      <section id="connection" className="ap-section">
        <div className="ap-container">
          <SectionHead
            index="04"
            eyebrow="Connect your business"
            title="Make your business accessible to AI."
            lede="Connect your business environment, choose what information is available, and configure the capabilities compatible AI agents can request."
          />
          <div className="mt-12 grid gap-10 lg:grid-cols-2">
            <div className="relative">
              <InstallVisual />
            </div>
            <div>
              <p className="ap-body">
                Setup happens in three steps. First, connect your repository.
                Second, install AgentPort. Third, configure the information and
                capabilities you want compatible AI agents to be able to
                request.
              </p>
              <p className="mt-6 ap-body">
                A published discovery file grants no permission and guarantees
                no discovery. Drafts stay drafts until they are approved,
                published and served through the hosted path.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <TrackedCta href="#connection" event="landing_start" className="ap-btn ap-btn-primary">
                  See the installation guide
                </TrackedCta>
                <Link href="/intelligence" className="ap-btn ap-btn-secondary">
                  Start with intelligence
                </Link>
              </div>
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
            lede="Compatible AI agents can retrieve information that your business has chosen to expose, making it easier for people to discover and understand what you offer."
          />
          <div className="mt-12 grid gap-10 lg:grid-cols-2">
            <div>
              <Conversation />
            </div>
            <div>
              <p className="ap-body">
                Compatible agents retrieve what the business has exposed -
                nothing more. Private or unconfigured information is not
                automatically accessible.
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

      {/* 06 — Business actions */}
      <section id="actions" className="ap-section">
        <div className="ap-container">
          <SectionHead
            index="06"
            eyebrow="Business actions"
            title="Move beyond answers. Enable actions."
            lede="AgentPort can make configured business capabilities available to compatible AI agents, with the business&apos;s required confirmation and permission boundaries retained."
          />
          <div className="mt-12 grid gap-10 lg:grid-cols-2">
            <div>
              <p className="ap-body">
                Examples, where supported: request a consultation, check
                availability, submit an enquiry, create a booking. Not every
                business operation is automatically available.
              </p>
              <p className="mt-6 ap-body">
                Read operations return information without changing data. Write
                operations require confirmation before they run. An allowed
                decision is not proof that the downstream call succeeded.
              </p>
            </div>
            <div className="relative">
              <ActionLifecycle />
            </div>
          </div>
        </div>
      </section>

      {/* 07 — Business control */}
      <section id="control" className="ap-section">
        <div className="ap-container">
          <SectionHead
            index="07"
            eyebrow="Business control"
            title="You decide what AI can do."
            lede="Your business defines which information is available, which capabilities can be requested, and where confirmation is required."
          />
          <div className="mt-12 grid gap-10 lg:grid-cols-2">
            <div className="relative">
              <GovernanceStates />
            </div>
            <div>
              <h3 className="font-ap-display text-[22px] font-semibold tracking-[-0.02em] text-ap-ink mb-4">
                Control and custody
              </h3>
              <ul className="space-y-5 font-ap-mono text-[13px]">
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
              <p className="mt-6 ap-body max-w-[64ch]">
                {NEVER_PERSISTED}
              </p>
              <p className="mt-4 ap-body max-w-[64ch]">
                Activity is read from your own rows through row-level security.
                With no push, the answer is unknown, not zero. Approvals are
                decided through the hosted path where the credential lives; the
                console has no browser approve button.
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
            lede="Understand what agents discover, retrieve, request and where each operation ends."
          />
          <div className="mt-12 grid gap-10 lg:grid-cols-2">
            <div className="relative">
              <AnalyticsDashboard />
            </div>
            <div>
              <p className="ap-body">
                Metrics report observed activity rows, never inference. Zero
                installs is a fact; zero staleness with no push would be a
                fabrication. No AI traffic or search visibility is measured.
              </p>
              <p className="mt-6 ap-body">
                Sample values are labelled illustrative. Longer retention,
                exports, alerting and multi-site views are planned, not shipped;
                they extend proof, never the columns or the readers.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 09 — Final CTA */}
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
    </>
  )
}
