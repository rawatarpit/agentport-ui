import type { Metadata } from 'next'
import { APCTA, APCTADark } from '@/components/marketing/ap-cta'
import { GatewayMark } from '@/components/marketing/graphics/gateway-mark'
import { Reveal } from '@/components/marketing/reveal'
import { AnalyticsNarrative } from '@/components/marketing/visuals/analytics-narrative'
import { CapabilitiesVisual, InformationVisual } from '@/components/marketing/visuals/information-capabilities-visual'
import { DiscoveryShiftVisual } from '@/components/marketing/visuals/discovery-shift-visual'
import { FaqPanel } from '@/components/marketing/visuals/faq-panel'
import { GatewayFlow } from '@/components/marketing/visuals/gateway-flow'
import { HowItWorksWalkthrough } from '@/components/marketing/visuals/how-it-works-walkthrough'
import { IntelligenceReportComposition } from '@/components/marketing/visuals/intelligence-report-composition'
import { RequestLifecycleFlow } from '@/components/marketing/visuals/request-lifecycle-flow'

export const metadata: Metadata = {
  metadataBase: new URL('https://agentport.relayforge.in'),
  title: 'Make your business accessible to AI agents on your terms',
  description:
    'AgentPort is the business access layer for AI agents. Make selected information discoverable, expose supported capabilities and control how requests are handled.',
  alternates: { canonical: '/home' },
  openGraph: {
    title: 'Make your business accessible to AI agents on your terms',
    description:
      'AgentPort is the business access layer for AI agents. Make selected information discoverable, expose supported capabilities and control how requests are handled.',
    type: 'website',
    siteName: 'AgentPort',
    url: '/home',
  },
  twitter: {
    card: 'summary',
    title: 'Make your business accessible to AI agents on your terms',
    description:
      'AgentPort is the business access layer for AI agents, with selected information, supported capabilities and rules you define.',
  },
}

export default function HomePage() {
  return (
    <>
      <section id="hero" className="ap-hero-load ap-surface-white ap-section-compact">
        <div className="ap-container ap-hero-grid">
          <div className="ap-hero-copy">
            <Reveal step={1} className="ap-eyebrow ap-hero-eyebrow">
              THE BUSINESS ACCESS LAYER FOR AI AGENTS
            </Reveal>
            <Reveal step={2} variant="headline" className="ap-hero-heading">
              <h1>Your business should be accessible to AI agents. On your terms.</h1>
            </Reveal>
            <Reveal step={3} className="ap-hero-description">
              <p>
                AgentPort gives businesses a controlled way to make selected information accessible to compatible AI
                agents, expose supported capabilities and define how requests are handled.
              </p>
            </Reveal>
            <Reveal step={4}>
              <APCTA
                primaryEvent="hero_primary_cta_clicked"
                primaryLabel="Get your Industry Intelligence Report"
                secondaryHref="#access-layer"
                secondaryEvent="hero_secondary_cta_clicked"
                secondaryLabel="Explore AgentPort"
              />
            </Reveal>
            <Reveal step={6} className="ap-hero-footnote">
              Drafts stay drafts until they are approved, the hosted governor serves them and your site serves the
              discovery files. Your merge is review and adoption, not enforcement.
            </Reveal>
          </div>

          <Reveal step={5} variant="visual" className="ap-hero-visual">
            <GatewayFlow />
          </Reveal>
        </div>
      </section>

      <section id="discovery-shift" className="ap-surface-grey ap-section">
        <div className="ap-container">
          <Reveal variant="headline">
            <p className="ap-eyebrow">The discovery shift</p>
            <h2 className="ap-section-heading">The way people find and interact with businesses is changing.</h2>
            <p className="ap-section-intro">
              AI assistants are becoming another way people discover companies, compare services and ask questions.
              Businesses need a way to make selected information accessible without losing control of how external
              agents interact with them. AgentPort grants no permission and guarantees no discovery. It gives your
              business a controlled access point.
            </p>
          </Reveal>
          <Reveal delay={110} variant="visual" className="mt-10">
            <DiscoveryShiftVisual />
          </Reveal>
        </div>
      </section>

      <section id="access-layer" className="ap-surface-white ap-section">
        <div className="ap-container-wide">
          <Reveal variant="headline">
            <p className="ap-eyebrow">The AgentPort access layer</p>
            <h2 className="ap-section-heading">One controlled access point for your business.</h2>
            <p className="ap-section-intro">
              External agents reach selected information and supported capabilities through one gateway. Every request
              is checked against your rules before anything is returned or attempted.
            </p>
          </Reveal>
          <Reveal delay={100} variant="visual" className="mt-10">
            <GatewayFlow variant="access" />
          </Reveal>
        </div>
      </section>

      <section id="how-it-works" className="ap-surface-grey ap-section">
        <div className="ap-container">
          <Reveal variant="headline">
            <p className="ap-eyebrow">How it works</p>
            <h2 className="ap-section-heading">From business information to controlled interaction.</h2>
            <p className="ap-section-intro">
              Five steps take you from the sources an agent may read to the decisions and outcomes you can review.
              Choosing a step changes the explanation, not your live configuration.
            </p>
          </Reveal>
          <Reveal delay={100} variant="visual" className="mt-10">
            <HowItWorksWalkthrough />
          </Reveal>
        </div>
      </section>

      <section id="information-capabilities" className="ap-surface-white ap-section">
        <div className="ap-container">
          <Reveal variant="headline">
            <p className="ap-eyebrow">Information and capabilities</p>
            <h2 className="ap-section-heading">Your information. Your capabilities. Your rules.</h2>
            <p className="ap-section-intro">
              Choose the facts agents may retrieve and the actions they may request. A capability description is not
              permission, and a discovered capability is not a live execution path.
            </p>
          </Reveal>
          <div className="ap-concept-grid mt-10">
            <Reveal direction="left">
              <div className="ap-concept-panel">
                <h3 className="ap-concept-heading">Business information</h3>
                <InformationVisual />
              </div>
            </Reveal>
            <Reveal delay={110} direction="right">
              <div className="ap-concept-panel">
                <h3 className="ap-concept-heading">Business capabilities</h3>
                <CapabilitiesVisual />
                <p className="ap-concept-footnote">Write operations require confirmation before they run.</p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section id="request-control" className="ap-surface-grey ap-section">
        <div className="ap-container">
          <Reveal variant="headline">
            <p className="ap-eyebrow">Request control</p>
            <h2 className="ap-section-heading">A request is not permission. Approval is not execution.</h2>
            <p className="ap-section-intro">
              An allowed decision is not proof that the downstream call succeeded. A held request waits for a person.
              A refused request is recorded, not run. There is no browser approve button; the decision belongs to the
              hosted path where the credential lives.
            </p>
          </Reveal>
          <Reveal delay={100} variant="visual" className="mt-10">
            <RequestLifecycleFlow />
          </Reveal>
        </div>
      </section>

      <section id="analytics" className="ap-surface-navy ap-section">
        <div className="ap-container">
          <Reveal direction="left">
            <p className="ap-eyebrow ap-eyebrow-light">Visibility and analytics</p>
            <h2 className="ap-section-heading ap-heading-light">Understand how agents interact with your business.</h2>
            <p className="ap-section-intro ap-intro-light">
              See which capabilities are discovered, which information is retrieved and how your rules handle each
              request. The view comes from your own tenant rows, never from inference.
            </p>
          </Reveal>
          <Reveal delay={100} variant="visual" className="mt-10">
            <AnalyticsNarrative />
          </Reveal>

          <section id="personalized" className="ap-custody-panel">
            <h3 className="ap-custody-heading">The boundary around your data</h3>
            <p className="ap-custody-copy">
              With row-level security, each tenant view stays separate. An unheard ledger stays unknown, not zero, and
              no figure is invented to fill a gap. No AI traffic or search visibility is measured.
            </p>
            <div className="ap-custody-grid">
              <div>
                <p className="ap-custody-label">Shared tier</p>
                <p>Payloads are in transit through the hosted worker by design. The worker is the governed hop and records the full ledger row.</p>
              </div>
              <div>
                <p className="ap-custody-label">Enterprise tier</p>
                <p>Nothing transits us. What we receive is aggregates only, with no request payload in our hands.</p>
              </div>
            </div>
            <p className="ap-custody-copy">Never persisted in either tier: CVV, passwords, API keys, raw credentials.</p>
            <p className="ap-custody-note">
              Longer retention, exports, alerting and multi-site views are planned, not shipped. A proof tier buys
              longer proof, never more data.
            </p>
          </section>
        </div>
      </section>

      <section id="industry-intelligence" className="ap-surface-white ap-section">
        <div className="ap-container-wide">
          <Reveal direction="left">
            <p className="ap-eyebrow">Industry Intelligence</p>
            <h2 className="ap-section-heading">Understand the opportunity before you act.</h2>
            <p className="ap-section-intro">
              Scope one decision and read one honest brief. Public evidence is dated, your answers stay separate and
              every gap is marked unknown.
            </p>
            <APCTA
              primaryHref="/intelligence"
              primaryEvent="intelligence_cta_clicked"
              primaryLabel="Explore Industry Intelligence"
              secondaryEvent="intelligence_sample_clicked"
              secondaryLabel="Explore AgentPort"
              secondaryHref="#how-it-works"
            />
          </Reveal>
          <Reveal delay={120} variant="visual" className="mt-10">
            <IntelligenceReportComposition />
          </Reveal>
        </div>
      </section>

      <section id="faq" className="ap-surface-grey ap-section">
        <div className="ap-container">
          <Reveal variant="headline">
            <p className="ap-eyebrow">Questions</p>
            <h2 className="ap-section-heading">Questions, answered plainly.</h2>
          </Reveal>
          <Reveal delay={80} className="mt-10">
            <FaqPanel />
          </Reveal>
        </div>
      </section>

      <section id="start" className="ap-surface-navy ap-section-compact">
        <div className="ap-container ap-cta-composition">
          <Reveal variant="visual">
            <div className="ap-cta-mark">
              <GatewayMark tone="onNavy" />
            </div>
          </Reveal>
          <Reveal delay={90} variant="headline">
            <p className="ap-eyebrow ap-eyebrow-light">Get ready</p>
            <h2 className="ap-cta-heading">Make your business ready for a new way of being discovered.</h2>
            <p className="ap-cta-copy">
              Understand your industry opportunity. Decide what information and capabilities your business wants to
              make accessible to AI agents.
            </p>
            <APCTADark
              primaryEvent="closing_primary_cta_clicked"
              primaryLabel="Get your Industry Intelligence Report"
              secondaryHref="#discovery-shift"
              secondaryEvent="closing_secondary_cta_clicked"
              secondaryLabel="Explore AgentPort"
            />
          </Reveal>
        </div>
      </section>
    </>
  )
}
