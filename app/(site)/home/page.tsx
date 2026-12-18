import type { Metadata } from 'next'
import Link from 'next/link'
import { APCTA, APCTADark } from '@/components/marketing/ap-cta'
import { Reveal } from '@/components/marketing/reveal'
import { AgentPortLogo } from '@/components/brand/agentport-logo'
import { ArchitecturalGateway } from '@/components/marketing/graphics/architectural-gateway'
import { AccessLayerDiagram } from '@/components/marketing/visuals/access-layer-diagram'
import { HeroShowcase } from '@/components/marketing/previews/hero-showcase'
import { InformationManagement } from '@/components/marketing/previews/information-management'
import { CapabilityCatalogue } from '@/components/marketing/previews/capability-catalogue'
import { PolicyExplorer } from '@/components/marketing/previews/policy-explorer'
import { AnalyticsDashboardPreview } from '@/components/marketing/previews/analytics-dashboard-preview'
import { ReportExplorer } from '@/components/marketing/previews/report-explorer'
import { HowItWorksConsole } from '@/components/marketing/visuals/how-it-works-console'
import { ClosingCtaPanel } from '@/components/marketing/visuals/closing-cta-panel'
import { FaqPanel } from '@/components/marketing/visuals/faq-panel'

export const metadata: Metadata = {
  metadataBase: new URL('https://agentport.relayforge.in'),
  title: {
    default: 'AgentPort: Make your business accessible to AI agents',
    template: '%s · AgentPort',
  },
  description:
    'AgentPort gives businesses a controlled way to make selected information accessible to compatible AI agents, expose supported capabilities and define how requests are handled.',
  alternates: { canonical: '/home' },
  openGraph: {
    type: 'website',
    siteName: 'AgentPort',
    title: 'AgentPort: Make your business accessible to AI agents',
    description:
      'AgentPort gives businesses a controlled way to make selected information accessible to compatible AI agents, expose supported capabilities and define how requests are handled.',
    url: 'https://agentport.relayforge.in/home',
  },
  twitter: {
    card: 'summary',
    title: 'AgentPort: Make your business accessible to AI agents',
    description:
      'AgentPort gives businesses a controlled way to make selected information accessible to compatible AI agents, expose supported capabilities and define how requests are handled.',
  },
}

/** Mirrors the public site's shared navigation labels exactly. Read by tests and kept in sync with site-nav. */
export const PUBLIC_LINKS = [
  { href: '/home#actions', label: 'Product' },
  { href: '/intelligence', label: 'Industry Intelligence' },
] as const

const NEVER_PERSISTED =
  'Never persisted in either tier: CVV, passwords, API keys, raw credentials.'

export default function HomePage() {
  return (
    <>
      {/* 01: Hero. */}
      <section className="ap-hero-load ap-surface-white py-20 sm:py-24 lg:py-28">
        <div className="ap-container">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,0.55fr)_minmax(0,0.45fr)] lg:items-start lg:gap-16">
            <div className="flex flex-col">
              <Reveal delay={0} step={1} className="ap-reveal-text">
                <p className="ap-label text-ap-brand">
                  THE BUSINESS ACCESS LAYER FOR AI AGENTS
                </p>
              </Reveal>
              <Reveal delay={90} step={2} variant="headline" className="ap-reveal-text">
                <h1 className="mt-5 max-w-[13ch] font-ap-display text-[clamp(4rem,6vw,4.75rem)] font-bold leading-[1.02] tracking-[-0.04em] text-ap-ink sm:text-[clamp(4.25rem,7vw,5rem)]">
                  Your business should be accessible to AI agents. On your
                  terms.
                </h1>
              </Reveal>
              <Reveal delay={180} step={3} className="ap-reveal-text">
                <p className="mx-auto mt-7 max-w-[520px] text-[18px] leading-[1.75] text-ap-text-dim sm:text-[19px]">
                  AgentPort gives businesses a controlled way to make selected
                  information accessible to compatible AI agents, expose
                  supported capabilities and define how requests are handled.
                </p>
              </Reveal>
              <Reveal delay={270} step={4}>
                <div className="flex flex-wrap items-center justify-center gap-4 sm:justify-start">
                  <APCTA
                    primaryEvent="hero_primary_cta_clicked"
                    primaryLabel="Get your Industry Intelligence Report"
                    secondaryHref="#retrieval"
                    secondaryEvent="hero_secondary_cta_clicked"
                    secondaryLabel="Explore AgentPort"
                  />
                </div>
              </Reveal>
            </div>

            <Reveal delay={360} step={5} variant="visual" className="hidden lg:block">
              <HeroShowcase />
            </Reveal>
          </div>
          <Reveal delay={520} step={6}>
            <p className="mt-10 text-center font-ap-mono text-[11px] uppercase tracking-[0.14em] text-ap-text-faint">
              Illustrative product view. Not live data.
            </p>
          </Reveal>
        </div>
      </section>

      {/* 02: Business discovery. */}
      <section id="landscape" className="ap-surface-grey ap-section-line py-24 sm:py-28 lg:py-32">
        <div className="ap-container">
          <Reveal delay={0}>
            <p className="ap-label">Business discovery</p>
            <h2 className="mt-5 max-w-[12ch] font-ap-display text-[clamp(2.625rem,4vw,3.25rem)] font-bold leading-[1.08] tracking-[-0.03em] text-ap-ink">
              The way people find and interact with businesses is changing.
            </h2>
            <p className="mt-7 max-w-[520px] text-[17px] leading-[1.75] text-ap-text-dim sm:text-[18px]">
              AI assistants are becoming another way people discover companies,
              compare services and ask questions. Businesses need a way to make
              selected information accessible without losing control of how
              external agents interact with them.
            </p>
          </Reveal>
          <Reveal delay={90} direction="right">
            <div className="mt-14">
              <InformationManagement />
            </div>
          </Reveal>
        </div>
      </section>

      {/* 03: AgentPort access layer. */}
      <section id="product" className="ap-surface-white ap-section-line py-24 sm:py-28 lg:py-32">
        <div className="ap-container">
          <Reveal delay={0}>
            <p className="ap-label">The AgentPort access layer</p>
            <h2 className="mt-5 max-w-[12ch] font-ap-display text-[clamp(2.625rem,4vw,3.25rem)] font-bold leading-[1.08] tracking-[-0.03em] text-ap-ink">
              One controlled access point for your business.
            </h2>
            <p className="mt-7 max-w-[520px] text-[17px] leading-[1.75] text-ap-text-dim sm:text-[18px]">
              AgentPort gives compatible AI agents a structured way to discover
              selected business information and request supported capabilities.
            </p>
          </Reveal>
          <Reveal delay={90} variant="visual">
            <div className="mt-14">
              <AccessLayerDiagram />
            </div>
          </Reveal>
        </div>
      </section>

      {/* 04: How AgentPort works. */}
      <section id="retrieval" className="ap-surface-grey ap-section-line py-24 sm:py-28 lg:py-32">
        <div className="ap-container">
          <Reveal delay={0}>
            <p className="ap-label">How AgentPort works</p>
            <h2 className="mt-5 max-w-[12ch] font-ap-display text-[clamp(2.625rem,4vw,3.25rem)] font-bold leading-[1.08] tracking-[-0.03em] text-ap-ink">
              From business information to controlled interaction.
            </h2>
            <p className="mt-7 max-w-[520px] text-[17px] leading-[1.75] text-ap-text-dim sm:text-[18px]">
              Choose what agents can access, define which requests your
              business supports and decide how each interaction is handled.
            </p>
          </Reveal>
          <Reveal delay={90} variant="visual">
            <div className="mt-14">
              <HowItWorksConsole />
            </div>
          </Reveal>
        </div>
      </section>

      {/* 05: Business information and capabilities. */}
      <section id="personalized" className="ap-surface-white ap-section-line py-24 sm:py-28 lg:py-32">
        <div className="ap-container">
          <Reveal delay={0}>
            <p className="ap-label">Business information and capabilities</p>
            <h2 className="mt-5 max-w-[12ch] font-ap-display text-[clamp(2.625rem,4vw,3.25rem)] font-bold leading-[1.08] tracking-[-0.03em] text-ap-ink">
              Your information. Your capabilities. Your rules.
            </h2>
            <p className="mt-7 max-w-[520px] text-[17px] leading-[1.75] text-ap-text-dim sm:text-[18px]">
              Businesses decide which information is discoverable, which
              capabilities can be requested and how external requests are
              handled.
            </p>
          </Reveal>
          <div className="mt-14 grid gap-12 lg:grid-cols-2">
            <Reveal delay={0} direction="left">
              <InformationManagement />
            </Reveal>
            <Reveal delay={110} direction="right">
              <CapabilityCatalogue />
            </Reveal>
          </div>
          <div className="mt-14 rounded-[16px] border border-ap-line bg-ap-bone p-7 sm:p-10">
            <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-ap-text-faint">
              Custody
            </p>
            <div className="mt-6 grid gap-8 sm:grid-cols-2">
              <div>
                <p className="text-[15px] font-semibold text-ap-ink">
                  Shared tier
                </p>
                <p className="mt-2 text-[14px] leading-relaxed text-ap-text-dim">
                  Payloads are in transit through the hosted worker by design.
                  The worker records full ledger rows and pushes analytics
                  events.
                </p>
              </div>
              <div>
                <p className="text-[15px] font-semibold text-ap-ink">
                  Enterprise tier
                </p>
                <p className="mt-2 text-[14px] leading-relaxed text-ap-text-dim">
                  Nothing transits us. What we receive is aggregates only.
                </p>
              </div>
            </div>
            <p className="mt-8 font-ap-mono text-[12px] leading-relaxed text-ap-text-faint">{NEVER_PERSISTED}</p>
            <p className="mt-5 text-[14px] leading-relaxed text-ap-text-dim">
              Activity is read from your own rows through row-level security.
              With no push, the answer is unknown, not zero. Approvals are
              decided through the hosted path where the credential lives; the
              console has no browser approve button.
            </p>
            <p className="mt-4 text-[14px] leading-relaxed text-ap-text-dim">
              Publishing grants no permission and guarantees no discovery.
              {' Drafts stay drafts until they are approved, served through the hosted path, and adopted by the merchant.'}
            </p>
          </div>
        </div>
      </section>

      {/* 06: Business control and request lifecycle. */}
      <section id="actions" className="ap-surface-grey ap-section-line py-24 sm:py-28 lg:py-32">
        <div className="ap-container">
          <Reveal delay={0}>
            <p className="ap-label">Business control</p>
            <h2 className="mt-5 max-w-[12ch] font-ap-display text-[clamp(2.625rem,4vw,3.25rem)] font-bold leading-[1.08] tracking-[-0.03em] text-ap-ink">
              A request is not permission. Approval is not execution.
            </h2>
            <p className="mt-7 max-w-[520px] text-[17px] leading-[1.75] text-ap-text-dim sm:text-[18px]">
              AgentPort applies business-defined rules to incoming requests,
              handles required confirmation and records execution outcomes
              where supported. Write operations require confirmation before
              they run.
            </p>
          </Reveal>
          <Reveal delay={90} variant="visual">
            <div className="mt-14">
              <PolicyExplorer />
            </div>
          </Reveal>
          <p className="mt-10 max-w-[520px] text-[14px] leading-relaxed text-ap-text-dim">
            An allowed decision is not proof that the downstream call
            succeeded. The outcome is recorded separately after execution is
            attempted, and an execution attempt can still fail.
          </p>
        </div>
      </section>

      {/* 07: Analytics and visibility. */}
      <section id="analytics" className="ap-surface-navy py-24 sm:py-28 lg:py-32">
        <div className="ap-container">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-start lg:gap-16">
            <Reveal delay={0} direction="left">
              <div>
                <p className="ap-label text-white/55">Analytics and visibility</p>
                <h2 className="mt-5 max-w-[12ch] font-ap-display text-[clamp(2.625rem,4vw,3.25rem)] font-bold leading-[1.08] tracking-[-0.03em] text-white">
                  Understand how agents interact with your business.
                </h2>
                <p className="mt-7 max-w-[520px] text-[17px] leading-[1.75] text-white/72 sm:text-[18px]">
                  Track what agents discover, which information they retrieve,
                  which capabilities they request and how your business rules
                  handle those interactions.
                </p>
                <p className="mt-5 text-[14px] text-white/60">
                  No AI traffic or search visibility is measured.
                </p>
              </div>
            </Reveal>
            <Reveal delay={100} direction="right">
              <div>
                <AnalyticsDashboardPreview />
                <p className="mt-8 text-[13px] leading-relaxed text-white/55">
                  Planned, not shipped: Longer retention, exports, alerting
                  and multi-site views. They extend proof, never the columns
                  or the readers.
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 08: Industry Intelligence. */}
      <section id="intelligence" className="ap-surface-white ap-section-line py-24 sm:py-28 lg:py-32">
        <div className="ap-container">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-start lg:gap-16">
            <Reveal delay={0} direction="left">
              <div>
                <p className="ap-label">Industry Intelligence</p>
                <h2 className="mt-5 max-w-[12ch] font-ap-display text-[clamp(2.625rem,4vw,3.25rem)] font-bold leading-[1.08] tracking-[-0.03em] text-ap-ink">
                  Understand the opportunity before you act.
                </h2>
                <p className="mt-7 max-w-[520px] text-[17px] leading-[1.75] text-ap-text-dim sm:text-[18px]">
                  Explore how AI is changing your industry, how businesses are
                  responding and where new opportunities may be emerging.
                </p>
                <div className="mt-10">
                  <APCTA
                    primaryHref="/intelligence"
                    primaryEvent="intelligence_cta_clicked"
                    primaryLabel="Explore Industry Intelligence"
                    secondaryEvent="intelligence_sample_clicked"
                    secondaryLabel="Explore AgentPort"
                  />
                </div>
                <p className="mt-6 text-[13px] leading-relaxed text-ap-text-dim">
                  Illustrative sample. Real reports keep gaps marked as
                  unknown.
                </p>
              </div>
            </Reveal>
            <Reveal delay={120} direction="right">
              <ReportExplorer />
            </Reveal>
          </div>
        </div>
      </section>

      {/* 09: FAQ. */}
      <section id="faq" className="ap-surface-grey ap-section-line py-24 sm:py-28 lg:py-32">
        <div className="ap-container">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,0.42fr)_minmax(0,0.58fr)] lg:gap-16">
            <Reveal delay={0}>
              <p className="ap-label">Questions</p>
              <h2 className="mt-5 max-w-[10ch] font-ap-display text-[clamp(2.625rem,4vw,3.25rem)] font-bold leading-[1.08] tracking-[-0.03em] text-ap-ink">
                Everything you need to know about AgentPort.
              </h2>
              <p className="mt-7 max-w-[460px] text-[17px] leading-[1.75] text-ap-text-dim sm:text-[18px]">
                Concise, factual answers about what AgentPort does and how
                control stays with the business.
              </p>
            </Reveal>
            <Reveal delay={80}>
              <FaqPanel />
            </Reveal>
          </div>
        </div>
      </section>

      {/* 10: Final CTA. */}
      <section id="start" className="ap-surface-navy py-20 sm:py-24 lg:py-28">
        <div className="ap-container">
          <Reveal delay={0} variant="visual">
            <ClosingCtaPanel>
              <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start sm:gap-12">
                <div className="w-[150px] h-[150px] sm:w-[180px] sm:h-[180px] shrink-0">
                  <AgentPortLogo size={140} tone="dark" markOnly />
                </div>
                <div className="w-[44px] h-[44px] shrink-0 flex-shrink-0 mt-8 sm:mt-0 sm:ml-auto">
                  <ArchitecturalGateway tone="dark" className="opacity-60" />
                </div>
              </div>
              <p className="mt-8 ap-label text-white/55 text-center sm:text-left">
                Get ready for a new way of being discovered
              </p>
              <h2 className="mt-5 font-ap-display text-[clamp(2.625rem,4vw,3.25rem)] font-bold leading-[1.08] tracking-[-0.03em] text-white text-center sm:text-left">
                Make your business ready for a new way of being discovered.
              </h2>
              <p className="mx-auto mt-6 max-w-[560px] text-[17px] leading-[1.75] text-white/70 sm:text-left sm:mx-0">
                Understand your industry&apos;s opportunity. Decide what
                information and capabilities your business wants to make
                accessible to AI agents.
              </p>
              <div className="mt-10 flex flex-wrap items-center justify-center gap-4 sm:justify-start">
                <APCTADark
                  primaryEvent="closing_primary_cta_clicked"
                  primaryLabel="Get your Industry Intelligence Report"
                  secondaryHref="#retrieval"
                  secondaryEvent="closing_secondary_cta_clicked"
                  secondaryLabel="Explore AgentPort"
                />
              </div>
            </ClosingCtaPanel>
          </Reveal>
        </div>
      </section>

      {/* 11: Footer. */}
      <footer className="ap-surface-navy border-t border-white/10 py-16 sm:py-20">
        <div className="ap-container">
          <div className="grid gap-16 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:py-8">
            <div className="max-w-md">
              <AgentPortLogo size={32} tone="dark" />
              <p className="mt-6 text-[14px] leading-relaxed text-white/70">
                AgentPort gives businesses a controlled way to make selected
                information accessible to compatible AI agents, expose
                supported capabilities and define how requests are handled.
              </p>
              <p className="mt-4 text-[12px] leading-relaxed text-white/45">
                Discovery is advisory; the hosted governor decides.
              </p>
            </div>
            <nav aria-label="Footer navigation" className="flex flex-col gap-3">
              <p className="ap-label text-white/45">Navigate</p>
              <Link href="/home#actions" className="text-[14px] text-white/75 transition-colors hover:text-white">
                Product
              </Link>
              <Link href="/intelligence" className="text-[14px] text-white/75 transition-colors hover:text-white">
                Industry Intelligence
              </Link>
              <Link href="/login" className="text-[14px] text-white/75 transition-colors hover:text-white">
                Sign in
              </Link>
            </nav>
          </div>
          <div className="mt-12 border-t border-white/10 pt-8 font-ap-mono text-[11px] uppercase tracking-[0.12em] text-white/45 sm:flex sm:items-center sm:justify-between sm:mt-0">
            <p>© 2026 AgentPort</p>
            <p>Draft is never live · unknown is never healthy</p>
          </div>
        </div>
      </footer>
    </>
  )
}
