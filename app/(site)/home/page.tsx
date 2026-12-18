import type { Metadata } from 'next'
import { APCTA, APCTADark } from '@/components/marketing/ap-cta'
import { Reveal } from '@/components/marketing/reveal'
import { AgentPortLogo } from '@/components/brand/agentport-logo'
import { HeroBrowserCards } from '@/components/marketing/visuals/hero-browser-cards'
import { AgentActivityFeed } from '@/components/marketing/visuals/agent-activity-feed'
import { AccessLayerDiagram } from '@/components/marketing/visuals/access-layer-diagram'
import { HowItWorksConsole } from '@/components/marketing/visuals/how-it-works-console'
import { ControlCompositions } from '@/components/marketing/visuals/control-compositions'
import { RequestLifecycle } from '@/components/marketing/visuals/request-lifecycle'
import { AnalyticsConsole } from '@/components/marketing/visuals/analytics-console'
import { IntelligenceReportSpread } from '@/components/marketing/visuals/intelligence-report-spread'
import { FaqPanel } from '@/components/marketing/visuals/faq-panel'
import { ClosingCtaPanel } from '@/components/marketing/visuals/closing-cta-panel'
import { ArchitecturalGateway } from '@/components/marketing/graphics/architectural-gateway'

export const metadata: Metadata = {
  metadataBase: new URL('https://agentport.relayforge.in'),
  title: {
    default: 'AgentPort: Make your business accessible to AI agents',
    template: '%s · AgentPort',
  },
  description:
    'AgentPort lets businesses make selected information discoverable, expose supported capabilities, and control the requests AI agents can make.',
  alternates: { canonical: '/home' },
  openGraph: {
    type: 'website',
    siteName: 'AgentPort',
    title: 'AgentPort: Make your business accessible to AI agents',
    description:
      'AgentPort lets businesses make selected information discoverable, expose supported capabilities, and control the requests AI agents can make.',
    url: 'https://agentport.relayforge.in/home',
  },
  twitter: {
    card: 'summary',
    title: 'AgentPort: Make your business accessible to AI agents',
    description:
      'AgentPort lets businesses make selected information discoverable, expose supported capabilities, and control the requests AI agents can make.',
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
      <section className="ap-surface-white py-20 sm:py-24 lg:py-28">
        <div className="ap-container">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,0.55fr)_minmax(0,0.45fr)] lg:items-start lg:gap-16">
            <div className="flex flex-col">
              <Reveal delay={0} className="ap-reveal-text">
                <p className="ap-label text-ap-brand">THE BUSINESS ACCESS LAYER FOR AI AGENTS</p>
              </Reveal>
              <Reveal delay={90} className="ap-reveal-text">
                <h1 className="mt-5 max-w-[13ch] font-ap-display text-[clamp(4rem,6vw,4.75rem)] font-bold leading-[1.02] tracking-[-0.04em] text-ap-ink sm:text-[clamp(4.25rem,7vw,5rem)]">
                  Your business should be accessible to AI agents. On your terms.
                </h1>
              </Reveal>
              <Reveal delay={180} className="ap-reveal-text">
                <p className="mx-auto mt-7 max-w-[520px] text-[18px] leading-[1.75] text-ap-text-dim sm:text-[19px]">
                  AgentPort lets businesses make selected information discoverable, expose supported
                  capabilities and control the requests AI agents can make.
                </p>
              </Reveal>
              <Reveal delay={270}>
                <APCTA
                  primaryEvent="hero_primary_cta_clicked"
                  primaryLabel="Get your Industry Intelligence Report"
                  secondaryHref="#retrieval"
                  secondaryEvent="hero_secondary_cta_clicked"
                  secondaryLabel="Explore AgentPort"
                />
              </Reveal>
            </div>

            <div className="hidden lg:block">
              <HeroBrowserCards />
            </div>
          </div>
          <p className="mt-10 text-center font-ap-mono text-[11px] uppercase tracking-[0.14em] text-ap-text-faint">
            Illustrative product view. Not live data.
          </p>
        </div>
        </section>

        {/* 02: The change in customer discovery. */}
        <section id="landscape" className="ap-surface-grey ap-section-line py-24 sm:py-28 lg:py-32">
          <div className="ap-container">
            <AgentActivityFeed />
          </div>
        </section>

        {/* 03: The product. */}
        <section id="product" className="ap-surface-white ap-section-line py-24 sm:py-28 lg:py-32">
          <div className="ap-container">
            <Reveal delay={0}>
              <p className="ap-label">The product</p>
              <h2 className="mt-5 max-w-[12ch] font-ap-display text-[clamp(2.6rem,4vw,3.25rem)] font-bold leading-[1.08] tracking-[-0.03em] text-ap-ink">
                One controlled access point for your business.
              </h2>
              <p className="mt-7 max-w-[520px] text-[17px] leading-[1.75] text-ap-text-dim sm:text-[18px]">
                AgentPort connects the information your business chooses to expose with the requests
                compatible AI agents can make.
              </p>
            </Reveal>
            <div className="mt-14">
              <AccessLayerDiagram />
            </div>
            <div className="mt-14 grid gap-8 lg:grid-cols-3">
              <div className="rounded-[12px] border border-ap-line bg-ap-bone p-5 sm:p-7">
                <p className="font-ap-mono text-[10px] uppercase tracking-[0.14em] text-ap-text-faint">
                  Your information
                </p>
                <h4 className="mt-3 font-ap-display text-[17px] font-medium text-ap-ink sm:text-[19px]">
                  Choose what agents can discover and retrieve.
                </h4>
              </div>
              <div className="rounded-[12px] border border-ap-line bg-ap-bone p-5 sm:p-7">
                <p className="font-ap-mono text-[10px] uppercase tracking-[0.14em] text-ap-text-faint">
                  Your capabilities
                </p>
                <h4 className="mt-3 font-ap-display text-[17px] font-medium text-ap-ink sm:text-[19px]">
                  Expose the business services and actions you support.
                </h4>
              </div>
              <div className="rounded-[12px] border border-ap-line bg-ap-bone p-5 sm:p-7">
                <p className="font-ap-mono text-[10px] uppercase tracking-[0.14em] text-ap-text-faint">
                  Your rules
                </p>
                <h4 className="mt-3 font-ap-display text-[17px] font-medium text-ap-ink sm:text-[19px]">
                  Decide what is allowed, what requires confirmation and what is refused.
                </h4>
              </div>
            </div>
          </div>
        </section>

        {/* 04: How it works. */}
        <section id="retrieval" className="ap-surface-grey ap-section-line py-24 sm:py-28 lg:py-32">
          <div className="ap-container">
            <Reveal delay={0}>
              <p className="ap-label">How AgentPort works</p>
              <h2 className="mt-5 max-w-[12ch] font-ap-display text-[clamp(2.6rem,4vw,3.25rem)] font-bold leading-[1.08] tracking-[-0.03em] text-ap-ink">
                From business information to controlled interaction.
              </h2>
              <p className="mt-7 max-w-[520px] text-[17px] leading-[1.75] text-ap-text-dim sm:text-[18px]">
                Set up what agents can access, decide how requests are handled and understand what
                happens next.
              </p>
            </Reveal>
            <div className="mt-14">
              <HowItWorksConsole />
            </div>
          </div>
        </section>

        {/* 05: Information and control. */}
        <section id="personalized" className="ap-surface-white ap-section-line py-24 sm:py-28 lg:py-32">
          <div className="ap-container">
            <Reveal delay={0}>
              <p className="ap-label">Information and control</p>
              <h2 className="mt-5 max-w-[12ch] font-ap-display text-[clamp(2.6rem,4vw,3.25rem)] font-bold leading-[1.08] tracking-[-0.03em] text-ap-ink">
                Access is selective. Control stays with the business.
              </h2>
              <p className="mt-7 max-w-[520px] text-[17px] leading-[1.75] text-ap-text-dim sm:text-[18px]">
                AgentPort does not require a business to expose everything. You choose the
                information, capabilities and rules that define how external agents can interact
                with your business.
              </p>
            </Reveal>
            <div className="mt-14">
              <ControlCompositions />
            </div>
            <div className="mt-14 rounded-[16px] border border-ap-line bg-ap-bone p-7 sm:p-10">
              <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-ap-text-faint">
                Custody
              </p>
              <div className="mt-6 grid gap-8 sm:grid-cols-2">
                <div>
                  <p className="text-[15px] font-semibold text-ap-ink">Shared tier</p>
                  <p className="mt-2 text-[14px] leading-relaxed text-ap-text-dim">
                    Payloads are in transit through the hosted worker by design. The worker records
                    full ledger rows and pushes analytics events.
                  </p>
                </div>
                <div>
                  <p className="text-[15px] font-semibold text-ap-ink">Enterprise tier</p>
                  <p className="mt-2 text-[14px] leading-relaxed text-ap-text-dim">
                    Nothing transits us. What we receive is aggregates only.
                  </p>
                </div>
              </div>
              <p className="mt-8 font-ap-mono text-[12px] leading-relaxed text-ap-text-faint">{NEVER_PERSISTED}</p>
              <p className="mt-5 text-[14px] leading-relaxed text-ap-text-dim">
                Activity is read from your own rows through row-level security. With no push, the
                answer is unknown, not zero. Approvals are decided through the hosted path where the
                credential lives; the console has no browser approve button.
              </p>
              <p className="mt-4 text-[14px] leading-relaxed text-ap-text-dim">
                Publishing grants no permission and guarantees no discovery.
                {' Drafts stay drafts until they are approved, served through the hosted path, and adopted by the merchant.'}
              </p>
            </div>
          </div>
        </section>

        {/* 06: Requests and business actions. */}
        <section id="actions" className="ap-surface-grey ap-section-line py-24 sm:py-28 lg:py-32">
          <div className="ap-container">
            <Reveal delay={0}>
              <p className="ap-label">Requests and business actions</p>
              <h2 className="mt-5 max-w-[12ch] font-ap-display text-[clamp(2.6rem,4vw,3.25rem)] font-bold leading-[1.08] tracking-[-0.03em] text-ap-ink">
                A request is not permission. A permission is not execution.
              </h2>
              <p className="mt-7 max-w-[520px] text-[17px] leading-[1.75] text-ap-text-dim sm:text-[18px]">
                AgentPort gives businesses a way to define how requests are evaluated, when
                confirmation is required and what happens after a request is approved. Write
                operations require confirmation before they run.
              </p>
            </Reveal>
            <div className="mt-14">
              <RequestLifecycle />
            </div>
            <p className="mt-10 max-w-[520px] text-[14px] leading-relaxed text-ap-text-dim">
              An allowed decision is not proof that the downstream call succeeded. The outcome is
              recorded separately after execution is attempted, and an execution attempt can still
              fail.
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
                  <h2 className="mt-5 max-w-[12ch] font-ap-display text-[clamp(2.6rem,4vw,3.25rem)] font-bold leading-[1.08] tracking-[-0.03em] text-white">
                    Understand what agents are doing with your business information.
                  </h2>
                  <p className="mt-7 max-w-[520px] text-[17px] leading-[1.75] text-white/72 sm:text-[18px]">
                    See what agents discover, which information they retrieve, which capabilities
                    they request and how your business rules handle those interactions.
                  </p>
                  <p className="mt-5 text-[14px] text-white/60">
                    No AI traffic or search visibility is measured.
                  </p>
                </div>
              </Reveal>
              <Reveal delay={100} direction="right">
                <div>
                  <AnalyticsConsole />
                  <p className="mt-8 text-[13px] leading-relaxed text-white/55">
                    Planned, not shipped: Longer retention, exports, alerting and multi-site views.
                    They extend proof, never the columns or the readers.
                  </p>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* 08: Industry intelligence. */}
        <section id="intelligence" className="ap-surface-white ap-section-line py-24 sm:py-28 lg:py-32">
          <div className="ap-container">
            <div className="grid gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-start lg:gap-16">
              <Reveal delay={0} direction="left">
                <div>
                  <p className="ap-label">Industry Intelligence</p>
                  <h2 className="mt-5 max-w-[12ch] font-ap-display text-[clamp(2.6rem,4vw,3.25rem)] font-bold leading-[1.08] tracking-[-0.03em] text-ap-ink">
                    Understand the opportunity before you act.
                  </h2>
                  <p className="mt-7 max-w-[520px] text-[17px] leading-[1.75] text-ap-text-dim sm:text-[18px]">
                    Explore how AI is changing your industry, which businesses are adapting and where
                    new opportunities may be emerging.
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
                    Illustrative sample. Real reports keep gaps marked as unknown.
                  </p>
                </div>
              </Reveal>
              <Reveal delay={120} direction="right">
                <IntelligenceReportSpread />
              </Reveal>
            </div>
          </div>
        </section>

        {/* 09: FAQ. */}
        <section id="faq" className="ap-surface-grey ap-section-line py-24 sm:py-28 lg:py-32">
          <div className="ap-container">
            <Reveal delay={0}>
              <p className="ap-label">Questions</p>
              <h2 className="mt-5 max-w-[10ch] font-ap-display text-[clamp(2.6rem,4vw,3.25rem)] font-bold leading-[1.08] tracking-[-0.03em] text-ap-ink">
                What businesses need to know about AgentPort.
              </h2>
              <p className="mt-7 max-w-[460px] text-[17px] leading-[1.75] text-ap-text-dim sm:text-[18px]">
                Concise, factual answers about what AgentPort does and how control stays with the
                business.
              </p>
            </Reveal>
            <Reveal delay={80}>
              <FaqPanel />
            </Reveal>
          </div>
        </section>

        {/* 10: Final CTA. */}
        <section id="start" className="ap-surface-navy py-20 sm:py-24 lg:py-28">
          <div className="ap-container">
            <Reveal delay={0}>
              <ClosingCtaPanel>
                <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-start sm:gap-10">
                  <div className="w-[140px] h-[140px] sm:w-[170px] sm:h-[170px] shrink-0">
                    <AgentPortLogo size={130} tone="dark" markOnly />
                  </div>
                  <div className="w-[40px] h-[40px] shrink-0 flex-shrink-0 mt-6 sm:mt-0 sm:ml-auto">
                    <ArchitecturalGateway tone="dark" className="opacity-60" />
                  </div>
                </div>
                <p className="mt-8 ap-label text-white/55 text-center sm:text-left">
                  Get ready for a new way of being discovered
                </p>
                <h2 className="mt-5 font-ap-display text-[clamp(2.6rem,4vw,3.25rem)] font-bold leading-[1.08] tracking-[-0.03em] text-white text-center sm:text-left">
                  Make your business ready for a new way of being discovered.
                </h2>
                <p className="mx-auto mt-6 max-w-[560px] text-[17px] leading-[1.75] text-white/70 sm:text-left sm:mx-0">
                  Start by understanding the opportunity in your industry. Then decide what
                  information and capabilities your business wants to make accessible.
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
      </>
    )
  }
