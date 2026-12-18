import type { Metadata } from 'next'
import { APCTA } from '@/components/marketing/ap-cta'
import { Reveal } from '@/components/marketing/reveal'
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
  { href: '/home#actions', label: 'Product' },
  { href: '/intelligence', label: 'Industry Intelligence' },
] as const

const NEVER_PERSISTED =
  'Never persisted in either tier: CVV, passwords, API keys, raw credentials.'

export default function HomePage() {
  return (
    <>
      {/* 01: Hero. */}
      <section className="ap-surface-white overflow-visible pb-16 pt-16 sm:pb-24 sm:pt-24 lg:pb-28 lg:pt-28">
        <div className="ap-container">
          <div className="mx-auto max-w-[920px] text-center">
            <Reveal delay={0}>
              <p className="ap-label text-ap-brand">THE BUSINESS LAYER FOR AI AGENTS</p>
            </Reveal>
            <Reveal delay={80}>
              <h1 className="mx-auto mt-6 max-w-[12ch] font-ap-display text-[clamp(2.75rem,5.6vw,4.75rem)] font-bold leading-[1.02] tracking-[-0.04em] text-ap-ink">
                AI agents are discovering businesses. Is yours ready?
              </h1>
            </Reveal>
            <Reveal delay={160}>
              <p className="mx-auto mt-7 max-w-[760px] text-[18px] leading-[1.7] text-ap-text-dim sm:text-[19px]">
                Make your business information accessible to AI agents. Let them interact with the
                services you choose. Stay in control of every action.
              </p>
            </Reveal>
            <Reveal delay={240}>
              <APCTA
                primaryEvent="hero_primary_cta_clicked"
                primaryLabel="Get your Industry Intelligence Report"
                secondaryHref="#retrieval"
                secondaryEvent="hero_secondary_cta_clicked"
                secondaryLabel="Explore AgentPort"
              />
            </Reveal>
          </div>

          <div className="mt-14 sm:mt-16">
            <HeroBrowserCards />
            <p className="mt-6 text-center font-ap-mono text-[11px] uppercase tracking-[0.14em] text-ap-text-faint">
              Illustrative product view. Not live data.
            </p>
          </div>
        </div>
      </section>

      {/* 02: Agent activity. */}
      <section id="landscape" className="ap-surface-grey ap-section-line py-24 sm:py-28 lg:py-32">
        <div className="ap-container">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-start lg:gap-16">
            <Reveal delay={80} direction="left">
              <AgentActivityFeed />
            </Reveal>
            <Reveal delay={0} direction="right">
              <div>
                <p className="ap-label">Agent activity</p>
                <h2 className="mt-5 max-w-[13ch] font-ap-display text-[clamp(2.125rem,3.8vw,3.25rem)] font-bold leading-[1.08] tracking-[-0.03em] text-ap-ink">
                  AI agents are starting to interact with businesses.
                </h2>
                <p className="mt-7 max-w-[560px] text-[17px] leading-[1.75] text-ap-text-dim sm:text-[18px]">
                  People are using AI assistants to discover businesses, compare services, retrieve
                  information and make requests. AgentPort gives businesses a way to participate in
                  these interactions.
                </p>
                <p className="mt-5 max-w-[560px] text-[17px] leading-[1.75] text-ap-text-dim sm:text-[18px]">
                  Your business information should be understandable and accessible when an AI agent
                  comes looking for it.
                </p>
                <p className="mt-8 font-ap-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ap-text-faint">
                  Illustrative examples, not live metrics
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 03: How AgentPort works. */}
      <section id="retrieval" className="ap-surface-white ap-section-line py-24 sm:py-28 lg:py-32">
        <div className="ap-container">
          <Reveal delay={0}>
            <p className="ap-label">How AgentPort works</p>
            <h2 className="mt-5 max-w-[16ch] font-ap-display text-[clamp(2.125rem,3.8vw,3.25rem)] font-bold leading-[1.08] tracking-[-0.03em] text-ap-ink">
              A business access layer for AI agents.
            </h2>
            <p className="mt-7 max-w-[760px] text-[18px] leading-[1.75] text-ap-text-dim">
              AgentPort gives compatible AI agents a structured way to discover selected business
              information and request available capabilities.
            </p>
          </Reveal>
          <div className="mt-14">
            <HowItWorksConsole />
          </div>
        </div>
      </section>

      {/* 04: Business information and control. */}
      <section id="actions" className="ap-surface-offwhite ap-section-line py-24 sm:py-28 lg:py-32">
        <div className="ap-container">
          <Reveal delay={0} className="mx-auto max-w-[860px] text-center">
            <p className="ap-label">Product capabilities</p>
            <h2 className="mt-5 font-ap-display text-[clamp(2.125rem,3.8vw,3.25rem)] font-bold leading-[1.08] tracking-[-0.03em] text-ap-ink">
              Your business. Your information. Your rules.
            </h2>
            <p className="mx-auto mt-7 max-w-[760px] text-[18px] leading-[1.75] text-ap-text-dim">
              AgentPort works around the information and capabilities your business chooses to make
              available.
            </p>
          </Reveal>
          <div className="mt-14">
            <BusinessBento />
          </div>
          <p className="mx-auto mt-10 max-w-[900px] text-center text-[14px] leading-relaxed text-ap-text-dim">
            Read operations return information without changing data. Write operations require
            confirmation before they run. An allowed decision is not proof that the downstream call succeeded.
          </p>
        </div>
      </section>

      {/* 05: Analytics and governance. */}
      <section id="analytics" className="ap-surface-navy py-24 sm:py-28 lg:py-32">
        <div className="ap-container">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)] lg:items-start lg:gap-16">
            <Reveal delay={0} direction="left">
              <div>
                <p className="ap-label text-white/55">Analytics and governance</p>
                <h2 className="mt-5 max-w-[12ch] font-ap-display text-[clamp(2.125rem,3.8vw,3.25rem)] font-bold leading-[1.08] tracking-[-0.03em] text-white">
                  See how AI agents interact with your business.
                </h2>
                <p className="mt-7 max-w-[520px] text-[18px] leading-[1.75] text-white/72">
                  Understand what agents discover, which information they retrieve, what actions they
                  request and what happens next.
                </p>
                <div className="mt-10 space-y-6">
                  {[
                    {
                      title: 'Observed activity, not inference',
                      body: 'Every row comes from a recorded agent interaction. Metrics report observed activity rows, never inference.',
                    },
                    {
                      title: 'Approvals and outcomes stay separate',
                      body: 'A held request, an allowed decision, and a downstream outcome are different states and are shown separately.',
                    },
                    {
                      title: 'Unknown stays honest',
                      body: 'With no push, the answer is unknown, not zero. No AI traffic or search visibility is measured.',
                    },
                  ].map((item) => (
                    <div key={item.title} className="border-t border-white/15 pt-5">
                      <p className="text-[15px] font-semibold text-white">{item.title}</p>
                      <p className="mt-2 max-w-[48ch] text-[14px] leading-relaxed text-white/62">{item.body}</p>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
            <Reveal delay={100} direction="right">
              <div>
                <AnalyticsConsole />
                <p className="mt-6 text-[13px] leading-relaxed text-white/55">
                  Planned, not shipped: Longer retention, exports, alerting and multi-site views. They extend proof, never the columns or the readers.
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 06: Industry Intelligence. */}
      <section id="intelligence" className="ap-surface-white ap-section-line py-24 sm:py-28 lg:py-32">
        <div className="ap-container">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-start lg:gap-16">
            <Reveal delay={0} direction="left">
              <div>
                <p className="ap-label">Industry Intelligence</p>
                <h2 className="mt-5 max-w-[12ch] font-ap-display text-[clamp(2.125rem,3.8vw,3.25rem)] font-bold leading-[1.08] tracking-[-0.03em] text-ap-ink">
                  Understand where your industry stands.
                </h2>
                <p className="mt-7 max-w-[520px] text-[18px] leading-[1.75] text-ap-text-dim">
                  Discover how AI is changing your industry, where businesses are adopting it and which
                  opportunities may be emerging.
                </p>
                <div className="mt-10">
                  <APCTA
                    primaryHref="/intelligence"
                    primaryEvent="intelligence_cta_clicked"
                    primaryLabel="Explore Industry Intelligence"
                    secondaryHref="/intelligence/report?sample=1"
                    secondaryEvent="intelligence_sample_clicked"
                    secondaryLabel="See the illustrative sample"
                  />
                </div>
                <p className="mt-8 text-[13px] leading-relaxed text-ap-text-dim">
                  Illustrative sample. Sourced reports label unknown gaps and do not measure AI traffic or
                  search visibility.
                </p>
              </div>
            </Reveal>
            <Reveal delay={120} direction="right">
              <IntelligenceReportSpread />
            </Reveal>
          </div>
        </div>
      </section>

      {/* 07: FAQ. */}
      <section id="faq" className="ap-surface-grey ap-section-line py-24 sm:py-28 lg:py-32">
        <div className="ap-container">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,0.42fr)_minmax(0,0.58fr)] lg:gap-16">
            <Reveal delay={0}>
              <div>
                <p className="ap-label">Questions</p>
                <h2 className="mt-5 max-w-[10ch] font-ap-display text-[clamp(2.125rem,3.8vw,3.25rem)] font-bold leading-[1.08] tracking-[-0.03em] text-ap-ink">
                  Questions about making your business accessible to AI agents?
                </h2>
                <p className="mt-7 max-w-[420px] text-[17px] leading-[1.75] text-ap-text-dim">
                  Straight answers about what AgentPort does, what it does not do, and where control stays.
                </p>
              </div>
            </Reveal>
            <Reveal delay={80}>
              <FaqPanel />
            </Reveal>
          </div>
        </div>
      </section>

      {/* 08: Final CTA. */}
      <section id="start" className="ap-surface-white py-20 sm:py-24 lg:py-28">
        <div className="ap-container">
          <Reveal delay={0}>
            <ClosingCtaPanel>
              <p className="ap-label text-[#78A2FA]">Get ready for the agent economy</p>
              <h2 className="mt-6 font-ap-display text-[clamp(2.125rem,3.8vw,3.25rem)] font-bold leading-[1.08] tracking-[-0.03em] text-white">
                Get your business ready for the agent economy.
              </h2>
              <p className="mx-auto mt-6 max-w-[700px] text-[18px] leading-[1.75] text-white/72">
                Understand your industry&apos;s opportunity. Make your business information accessible
                to AI agents. Stay in control of the actions they can request.
              </p>
              <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
                <a href="/intelligence" className="ap-btn ap-btn-primary-dark">
                  Get your Industry Intelligence Report
                </a>
              </div>
              <p className="mt-8 text-[12px] leading-relaxed text-white/45">
                Drafts stay drafts until they are approved, served through the hosted path, and adopted by the merchant.
              </p>
            </ClosingCtaPanel>
          </Reveal>
        </div>
      </section>

      {/* 09: Trust / custody (kept as honest proof surface, below the CTA fold). */}
      <section id="personalized" className="ap-surface-offwhite ap-section-line py-24 sm:py-28 lg:py-32">
        <div className="ap-container">
          <Reveal delay={0} className="mx-auto max-w-[860px] text-center">
            <p className="ap-label">Control and custody</p>
            <h2 className="mt-5 font-ap-display text-[clamp(2.125rem,3.8vw,3.25rem)] font-bold leading-[1.08] tracking-[-0.03em] text-ap-ink">
              Your business. Your information. Your rules.
            </h2>
            <p className="mx-auto mt-7 max-w-[760px] text-[18px] leading-[1.75] text-ap-text-dim">
              AgentPort works around the information and capabilities your business chooses to make
              available.
            </p>
          </Reveal>
          <div className="mx-auto mt-14 max-w-[1120px] rounded-[16px] border border-ap-line bg-white p-7 sm:p-10">
            <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-ap-text-faint">Custody</p>
            <div className="mt-6 grid gap-8 sm:grid-cols-2">
              <div>
                <p className="text-[15px] font-semibold text-ap-ink">Shared tier</p>
                <p className="mt-2 text-[14px] leading-relaxed text-ap-text-dim">
                  Payloads are in transit through the hosted worker by design. The worker records full
                  ledger rows and pushes analytics events.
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
              Activity is read from your own rows through row-level security. With no push, the answer
              is unknown, not zero. Approvals are decided through the hosted path where the credential
              lives; the console has no browser approve button.
            </p>
            <p className="mt-4 text-[14px] leading-relaxed text-ap-text-dim">
              Publishing grants no permission and guarantees no discovery.
              {' Drafts stay drafts until they are approved, served through the hosted path, and adopted by the merchant.'}
            </p>
            <p className="mt-4 text-[13px] leading-relaxed text-ap-text-faint">
              Planned, not shipped: Longer retention, exports, alerting and multi-site views. They extend proof, never the columns or the readers.
            </p>
          </div>
        </div>
      </section>
    </>
  )
}
