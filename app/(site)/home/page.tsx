import type { Metadata } from 'next'
import Link from 'next/link'
import { GatewayMark } from '@/components/marketing/graphics/gateway-mark'
import { Reveal } from '@/components/marketing/reveal'
import { TrackedCta } from '@/components/landing/tracked-cta'
import { HeroGatewayVisual } from '@/components/marketing/visuals/hero-gateway-visual'
import { DiscoveryShiftVisual } from '@/components/marketing/visuals/discovery-shift-visual'
import { AccessLayerVisual } from '@/components/marketing/visuals/access-layer-visual'
import { HowItWorksVisual } from '@/components/marketing/visuals/how-it-works-visual'
import { BusinessInformationVisual } from '@/components/marketing/visuals/business-information-visual'
import { BusinessCapabilitiesVisual } from '@/components/marketing/visuals/business-capabilities-visual'
import { RequestLifecycleVisual } from '@/components/marketing/visuals/request-lifecycle-visual'
import { AnalyticsVisibilityVisual } from '@/components/marketing/visuals/analytics-visibility-visual'
import { IndustryIntelligenceVisual } from '@/components/marketing/visuals/industry-intelligence-visual'
import { FaqAccordion } from '@/components/marketing/visuals/faq-accordion'

export const metadata: Metadata = {
  metadataBase: new URL('https://agentport.relayforge.in'),
  title: 'Your business should be accessible to AI agents. On your terms.',
  description:
    'AgentPort gives businesses a controlled way to make selected information accessible to compatible AI agents, expose supported capabilities and define how requests are handled.',
  alternates: { canonical: '/home' },
  openGraph: {
    title: 'Your business should be accessible to AI agents. On your terms.',
    description:
      'AgentPort gives businesses a controlled way to make selected information accessible to compatible AI agents, expose supported capabilities and define how requests are handled.',
    type: 'website',
    siteName: 'AgentPort',
    url: '/home',
  },
  twitter: {
    card: 'summary',
    title: 'Your business should be accessible to AI agents. On your terms.',
    description:
      'AgentPort gives businesses a controlled way to make selected information accessible to compatible AI agents, expose supported capabilities and define how requests are handled.',
  },
}

const STEPS = [
  'Connect your business.',
  'Select information.',
  'Expose capabilities.',
  'Define access rules.',
  'Monitor interactions.',
] as const

const FAQ_ITEMS = [
  {
    question: 'What is AgentPort?',
    answer:
      'AgentPort is the business access layer for AI agents. It gives businesses a controlled way to make selected information accessible, expose supported capabilities, and define how requests are handled.',
  },
  {
    question: 'How do AI agents use AgentPort?',
    answer:
      'Compatible AI agents can retrieve selected business information and request supported capabilities through AgentPort. Each request is checked against the rules the business has defined before information is returned or an action is attempted.',
  },
  {
    question: 'Does a business control what is accessible?',
    answer:
      'Yes. The business chooses what information is available, which capabilities are exposed, and which rules apply. Anything not selected stays outside the access layer.',
  },
  {
    question: 'What is the difference between information and capabilities?',
    answer:
      'Information is what an agent can read, such as services, pricing, locations, or policies. Capabilities are supported actions an agent can request, such as checking availability or requesting a booking.',
  },
  {
    question: 'Can businesses require confirmation?',
    answer:
      'Yes. A business can require confirmation before a supported action is attempted. A request that needs confirmation is held until the required confirmation is recorded through the configured path.',
  },
  {
    question: 'Does approval guarantee execution?',
    answer:
      'No. Approval means a request can proceed under the rules you defined. It is not proof that the downstream action succeeded. The outcome is recorded separately.',
  },
  {
    question: 'What is Industry Intelligence?',
    answer:
      'Industry Intelligence is a research brief built from public sources and the context you provide. It helps you understand the opportunity before you decide what to make accessible. Gaps remain unknown when evidence is missing.',
  },
  {
    question: 'Do I need to change my existing website?',
    answer:
      'You do not need to rebuild your website. AgentPort adds a controlled access point for selected information and supported capabilities alongside the systems you already use.',
  },
] as const

export default function HomePage() {
  return (
    <>
      <section className="ap-hero-load overflow-hidden border-b border-[#E3E8EF] bg-white">
        <div className="ap-container grid gap-12 py-16 lg:grid-cols-[minmax(0,1.02fr)_minmax(0,0.98fr)] lg:items-center lg:gap-10 lg:py-24">
          <div className="max-w-[640px]">
            <Reveal step={1}>
              <p className="font-ap-mono text-[12px] font-medium uppercase tracking-[0.18em] text-[#3157D5]">
                THE BUSINESS ACCESS LAYER FOR AI AGENTS
              </p>
            </Reveal>
            <Reveal step={2} variant="headline" className="mt-6">
              <h1 className="max-w-[12ch] font-ap-display text-[clamp(2.6rem,5.6vw,4.5rem)] font-semibold leading-[0.98] tracking-[-0.045em] text-[#101827]">
                Your business should be accessible to AI agents. On your terms.
              </h1>
            </Reveal>
            <Reveal step={3} className="mt-7">
              <p className="max-w-[620px] text-[18px] leading-[1.75] text-[#64748B]">
                AgentPort gives businesses a controlled way to make selected information accessible to compatible AI
                agents, expose supported capabilities and define how requests are handled.
              </p>
            </Reveal>
            <Reveal step={4} className="mt-9">
              <div className="flex flex-wrap items-center gap-4">
                <TrackedCta href="/intelligence" event="hero_primary_cta_clicked" className="ap-btn ap-btn-primary">
                  Get your Industry Intelligence Report
                </TrackedCta>
                <Link href="#access-layer" className="ap-btn ap-btn-secondary">
                  Explore AgentPort
                </Link>
              </div>
            </Reveal>
          </div>
          <Reveal step={5} variant="visual" className="min-w-0">
            <HeroGatewayVisual />
          </Reveal>
        </div>
      </section>

      <section id="discovery-shift" className="ap-section ap-surface-offwhite">
        <div className="ap-container">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)] lg:items-start lg:gap-14">
            <Reveal variant="headline">
              <p className="ap-label">Discovery shift</p>
              <h2 className="ap-section-heading mt-5">The way people find and interact with businesses is changing.</h2>
              <p className="ap-section-intro">
                More people are using AI agents to ask questions, compare options, and get things done. Businesses need
                a clear way to be present in those conversations without giving up control.
              </p>
              <p className="mt-6 max-w-[640px] text-[16px] leading-[1.8] text-[#64748B]">
                AgentPort gives your business a structured access point. You decide what agents can see, what they can
                request, and what rules apply before anything happens.
              </p>
            </Reveal>
            <Reveal delay={120} variant="visual">
              <DiscoveryShiftVisual />
            </Reveal>
          </div>
        </div>
      </section>

      <section id="access-layer" className="ap-section ap-surface-white">
        <div className="ap-container-wide">
          <Reveal variant="headline" className="max-w-[760px]">
            <p className="ap-label">Access layer</p>
            <h2 className="ap-section-heading mt-5">One controlled access point for your business.</h2>
            <p className="ap-section-intro">
              AgentPort sits between AI agents and your business. It exposes only the information and capabilities you
              choose, and it applies your rules to every request.
            </p>
          </Reveal>
          <Reveal delay={100} variant="visual" className="mt-12">
            <AccessLayerVisual />
          </Reveal>
        </div>
      </section>

      <section id="how-it-works" className="ap-section ap-surface-grey">
        <div className="ap-container">
          <Reveal variant="headline" className="max-w-[760px]">
            <p className="ap-label">How it works</p>
            <h2 className="ap-section-heading mt-5">From business information to controlled interaction.</h2>
          </Reveal>
          <Reveal delay={100} variant="visual" className="mt-12">
            <HowItWorksVisual steps={STEPS} />
          </Reveal>
        </div>
      </section>

      <section id="business-information" className="ap-section ap-surface-white">
        <div className="ap-container">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,0.84fr)_minmax(0,1.16fr)] lg:items-center lg:gap-14">
            <Reveal variant="headline">
              <p className="ap-label">Business information</p>
              <h2 className="ap-section-heading mt-5">Your business information, made accessible on your terms.</h2>
              <p className="ap-section-intro">
                Choose the facts agents can use when they answer questions about your business. Keep sensitive or
                irrelevant information out of scope.
              </p>
            </Reveal>
            <Reveal delay={120} variant="visual">
              <BusinessInformationVisual />
            </Reveal>
          </div>
        </div>
      </section>

      <section id="business-capabilities" className="ap-section ap-surface-offwhite">
        <div className="ap-container">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,1.16fr)_minmax(0,0.84fr)] lg:items-center lg:gap-14">
            <Reveal direction="left" variant="visual">
              <BusinessCapabilitiesVisual />
            </Reveal>
            <Reveal delay={100} variant="headline">
              <p className="ap-label">Business capabilities</p>
              <h2 className="ap-section-heading mt-5">Expose capabilities, not unrestricted access.</h2>
              <p className="ap-section-intro">
                Let agents request supported actions without opening your systems broadly. Each capability has a clear
                boundary and can require confirmation.
              </p>
              <ul className="mt-8 space-y-4">
                {['Check availability.', 'Request a booking.', 'Request a service.'].map((item) => (
                  <li key={item} className="flex items-start gap-3 text-[16px] leading-7 text-[#172B50]">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#3157D5]" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </div>
      </section>

      <section id="control-lifecycle" className="ap-section ap-surface-white">
        <div className="ap-container-wide">
          <Reveal variant="headline" className="max-w-[760px]">
            <p className="ap-label">Control and request lifecycle</p>
            <h2 className="ap-section-heading mt-5">A request is not permission. Approval is not execution.</h2>
            <p className="ap-section-intro">
              Every request moves through visible stages. Rules decide what can proceed, what needs confirmation, and
              what is refused.
            </p>
          </Reveal>
          <Reveal delay={100} variant="visual" className="mt-12">
            <RequestLifecycleVisual />
          </Reveal>
        </div>
      </section>

      <section id="analytics-visibility" className="ap-section ap-surface-grey">
        <div className="ap-container">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,0.84fr)_minmax(0,1.16fr)] lg:items-center lg:gap-14">
            <Reveal variant="headline">
              <p className="ap-label">Analytics and visibility</p>
              <h2 className="ap-section-heading mt-5">Understand how agents interact with your business.</h2>
              <p className="ap-section-intro">
                See which information was requested, which capabilities were used, and how decisions were made. Activity
                is recorded as observed events, so an unheard system stays unknown rather than looking healthy. No AI traffic or search visibility is measured.
              </p>
              <p className="mt-4 max-w-[640px] text-[14px] leading-7 text-[#64748B]">
                Drafts stay drafts until they are approved and served. There is no browser approve button.
              </p>
            </Reveal>
            <Reveal delay={120} variant="visual">
              <AnalyticsVisibilityVisual />
            </Reveal>
          </div>
        </div>
      </section>

      <section id="industry-intelligence" className="ap-section ap-surface-white">
        <div className="ap-container">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center lg:gap-14">
            <Reveal direction="left" variant="visual">
              <IndustryIntelligenceVisual />
            </Reveal>
            <Reveal delay={100} variant="headline">
              <p className="ap-label">Industry Intelligence</p>
              <h2 className="ap-section-heading mt-5">Understand the opportunity before you act.</h2>
              <p className="ap-section-intro">
                Get a research brief based on public sources and your business context. It shows where the evidence is
                strong, where it is limited, and where it is unknown.
              </p>
              <div className="mt-9">
                <TrackedCta href="/intelligence" event="intelligence_cta_clicked" className="ap-btn ap-btn-primary">
                  Explore Industry Intelligence.
                </TrackedCta>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section id="faq" className="ap-section ap-surface-offwhite">
        <div className="ap-container">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,0.42fr)_minmax(0,0.58fr)] lg:gap-16">
            <Reveal variant="headline">
              <p className="ap-label">FAQ</p>
              <h2 className="ap-section-heading mt-5">Questions businesses ask before they start.</h2>
              <p className="ap-section-intro">
                Clear answers about access, control, confirmation, and what AgentPort does.
              </p>
            </Reveal>
            <Reveal delay={80}>
              <FaqAccordion items={FAQ_ITEMS} />
            </Reveal>
          </div>
        </div>
      </section>

      <section id="final-cta" className="border-t border-[#22304A] bg-[#101827]">
        <div className="ap-container grid gap-10 py-16 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-center lg:gap-12 lg:py-24">
          <Reveal variant="visual">
            <div className="max-w-[320px] rounded-[24px] border border-white/10 bg-[#172B50]/40 p-8">
              <GatewayMark tone="onNavy" className="h-auto w-full" />
            </div>
          </Reveal>
          <Reveal delay={100} variant="headline">
            <p className="font-ap-mono text-[12px] font-medium uppercase tracking-[0.18em] text-[#9CB4F0]">
              AgentPort
            </p>
            <h2 className="mt-5 max-w-[12ch] font-ap-display text-[clamp(2.1rem,4.8vw,3.75rem)] font-semibold leading-[1.04] tracking-[-0.04em] text-white">
              Make your business ready for a new way of being discovered.
            </h2>
            <p className="mt-6 max-w-[620px] text-[17px] leading-[1.8] text-[#CBD5E1]">
              Start with an Industry Intelligence Report. Then decide what information and capabilities your business
              should make accessible.
            </p>
            <div className="mt-9">
              <TrackedCta
                href="/intelligence"
                event="closing_primary_cta_clicked"
                className="ap-btn ap-btn-primary-dark"
              >
                Get your Industry Intelligence Report.
              </TrackedCta>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  )
}
