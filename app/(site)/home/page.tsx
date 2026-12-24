import type { Metadata } from 'next'
import Link from 'next/link'
import { Reveal } from '@/components/marketing/reveal'
import { TrackedCta } from '@/components/landing/tracked-cta'
import { PremiumHeroVisual, PremiumSectionThreeVisual, PremiumDiscoveryVisual, PremiumGatewayVisual, PremiumCapabilityVisual, PremiumPolicyVisual, PremiumAnalyticsVisual, PremiumIntelligenceVisual, PremiumClosingVisual } from '@/components/marketing/visuals/premium-marketing-visuals'
import { FaqAccordion } from '@/components/marketing/visuals/faq-accordion'

export const metadata: Metadata = {
  metadataBase: new URL('https://agentport.relayforge.in'),
  title: 'Make your business ready for AI agents.',
  description:
    'AgentPort lets businesses expose selected information and supported capabilities to compatible AI agents, while defining how requests are handled.',
  alternates: { canonical: '/home' },
  openGraph: {
    title: 'Make your business ready for AI agents.',
    description:
      'AgentPort lets businesses expose selected information and supported capabilities to compatible AI agents, while defining how requests are handled.',
    type: 'website',
    siteName: 'AgentPort',
    url: '/home',
  },
  twitter: {
    card: 'summary',
    title: 'Make your business ready for AI agents.',
    description:
      'AgentPort lets businesses expose selected information and supported capabilities to compatible AI agents, while defining how requests are handled.',
  },
}

const FAQ_ITEMS = [
  {
    question: 'What is AgentPort?',
    answer:
      'AgentPort is an access layer between AI agents and your business. It lets you expose selected information and supported capabilities, and define how requests are handled.',
  },
  {
    question: 'How can AI agents access business information?',
    answer:
      'Compatible AI agents can request selected business information through AgentPort. Only the information you choose to make available is returned, and each request follows the rules you define.',
  },
  {
    question: 'What information can businesses expose?',
    answer:
      'A business can expose information such as its profile, products and services, policies, contact details, and operating information. Information that is not selected remains outside the access boundary.',
  },
  {
    question: 'How are capabilities different from information retrieval?',
    answer:
      'Information retrieval lets an agent read selected facts. A capability lets an agent request a supported action, such as checking availability or requesting a booking, under the rules you define.',
  },
  {
    question: 'Can businesses control access?',
    answer:
      'Yes. You decide which information is accessible, which capabilities are exposed, and which rules apply to each request.',
  },
  {
    question: 'Can businesses require human confirmation?',
    answer:
      'Yes. A business can require confirmation before a supported action is attempted. The request waits until the required confirmation is recorded through the configured path.',
  },
  {
    question: 'Does approval guarantee execution?',
    answer:
      'No. Approval allows a request to continue under the rules you define.',
  },
  {
    question: 'What does Industry Intelligence provide?',
    answer:
      'Industry Intelligence provides a research brief built from public sources and the context you provide. It shows where evidence is strong, where it is limited, and where it is unknown.',
  },
] as const

export default function HomePage() {
  return (
    <>
      <section className="ap-hero-section overflow-hidden border-b border-[#E3E8EF] bg-[#F7F8FA]">
        <div className="mx-auto w-full max-w-[1200px] px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="mx-auto max-w-[860px] text-center">
            <Reveal step={1}>
              <p className="font-ap-mono text-[12px] font-medium uppercase tracking-[0.18em] text-[#3157D5]">
                The access layer for AI agents
              </p>
            </Reveal>
            <Reveal step={2} variant="headline" className="mt-6">
              <h1 className="mx-auto max-w-[12ch] font-ap-display text-[clamp(2.8rem,6vw,5.2rem)] font-semibold leading-[0.96] tracking-[-0.045em] text-[#101827]">
                Make your business ready for AI agents.
              </h1>
            </Reveal>
            <Reveal step={3} className="mt-7">
              <p className="mx-auto max-w-[680px] text-[19px] leading-[1.8] text-[#475569] sm:text-[20px]">
                AgentPort gives AI agents a clear, controlled way to use your business information and take supported actions, all under rules you set.
              </p>
            </Reveal>
            <Reveal step={4} className="mt-9">
              <div className="flex flex-wrap items-center justify-center gap-4">
                <TrackedCta href="#product" event="hero_primary_cta_clicked" className="ap-btn ap-btn-primary">
                  Explore AgentPort
                </TrackedCta>
                <Link href="/intelligence" className="ap-btn ap-btn-secondary">
                  See Industry Intelligence
                </Link>
              </div>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 font-ap-mono text-[11px] uppercase tracking-[0.08em] text-[#64748B]">
                <span className="inline-flex items-center gap-2"><span className="h-1 w-1 rounded-full bg-[#3157D5]" aria-hidden="true" />You choose what to share</span>
                <span className="inline-flex items-center gap-2"><span className="h-1 w-1 rounded-full bg-[#3157D5]" aria-hidden="true" />You set the rules</span>
                <span className="inline-flex items-center gap-2"><span className="h-1 w-1 rounded-full bg-[#3157D5]" aria-hidden="true" />Every request is tracked</span>
              </div>
            </Reveal>

            <Reveal step={5} className="mt-10">
              <p className="font-ap-mono text-[10px] uppercase tracking-[0.14em] text-[#94A3B8]">Built for the AI interfaces people already use</p>
              <div className="mx-auto mt-6 flex max-w-[860px] flex-wrap items-center justify-center gap-x-8 gap-y-6 sm:gap-x-12">
                {[
                  { src: '/brands/openai.webp', alt: 'ChatGPT', label: 'ChatGPT' },
                  { src: '/brands/claude.webp', alt: 'Claude', label: 'Claude' },
                  { src: '/brands/gemini.webp', alt: 'Gemini', label: 'Gemini' },
                  { src: '/brands/copilot.webp', alt: 'Microsoft Copilot', label: 'Copilot' },
                  { src: '/brands/grok.webp', alt: 'Grok', label: 'Grok' },
                  { src: '/brands/muse.webp', alt: 'Muse', label: 'Muse' },
                ].map((logo) => (
                  <div key={logo.label} className="flex min-w-[64px] flex-col items-center gap-2.5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={logo.src} alt={logo.alt} width={44} height={44} className="block h-10 w-10 object-contain sm:h-11 sm:w-11" loading="eager" decoding="async" />
                    <span className="text-[12px] font-medium text-[#475569]">{logo.label}</span>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>

          <Reveal step={5} variant="visual" className="mx-auto mt-12 w-full max-w-[1120px]">
            <PremiumHeroVisual />
          </Reveal>
        </div>
      </section>

      <section id="discovery-shift" className="scroll-mt-32 border-b border-[#E3E8EF] bg-white py-[88px]">
        <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] lg:items-start lg:gap-14">
            <Reveal variant="headline">
              <p className="font-ap-mono text-[12px] font-medium uppercase tracking-[0.16em] text-[#3157D5]">The shift</p>
              <h2 className="mt-5 max-w-[760px] font-ap-display text-[clamp(2rem,4.2vw,3.5rem)] font-semibold leading-[1.06] tracking-[-0.035em] text-[#101827]">
                Customers are starting with AI agents.
              </h2>
              <p className="mt-6 max-w-[560px] text-[17px] leading-[1.85] text-[#64748B]">
                More people now ask AI agents to find businesses, compare options, and get things done. Your business needs a clear way to show up and respond.
              </p>
            </Reveal>
            <Reveal delay={120} variant="visual">
              <PremiumDiscoveryVisual />
            </Reveal>
          </div>
        </div>
      </section>

      <section id="problem" className="scroll-mt-32 border-b border-[#E3E8EF] bg-[#F7F8FA] py-[88px]">
        <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <Reveal variant="headline" className="max-w-[760px]">
            <p className="font-ap-mono text-[12px] font-medium uppercase tracking-[0.16em] text-[#3157D5]">The problem</p>
            <h2 className="mt-5 font-ap-display text-[clamp(2rem,4.2vw,3.5rem)] font-semibold leading-[1.06] tracking-[-0.035em] text-[#101827]">
              A website alone is not enough.
            </h2>
            <p className="mt-6 max-w-[640px] text-[17px] leading-[1.85] text-[#64748B]">
              Your website was built for people to browse. AgentPort turns the same business knowledge into a clear, governed interface agents can actually use.
            </p>
          </Reveal>
          <Reveal delay={120} variant="visual" className="mt-10">
            <PremiumSectionThreeVisual />
          </Reveal>
        </div>
      </section>

      <section id="product" className="scroll-mt-32 border-b border-[#D7DFEA] bg-[linear-gradient(180deg,#F8FAFF_0%,#F3F6FB_100%)] py-[88px]">
        <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <Reveal variant="headline" className="max-w-[760px]">
            <p className="font-ap-mono text-[12px] font-medium uppercase tracking-[0.16em] text-[#3157D5]">Introducing AgentPort</p>
            <h2 className="mt-5 font-ap-display text-[clamp(2.1rem,4.4vw,3.8rem)] font-semibold leading-[1.04] tracking-[-0.04em] text-[#101827]">
              One access layer between AI agents and your business.
            </h2>
            <p className="mt-6 max-w-[640px] text-[17px] leading-[1.85] text-[#64748B]">
              AgentPort gives every agent one controlled place to discover the right information, request supported actions, and receive a clear outcome.
            </p>
          </Reveal>
          <Reveal delay={120} variant="visual" className="mt-14">
            <PremiumGatewayVisual />
          </Reveal>
        </div>
      </section>

      <section id="business-information" className="scroll-mt-32 border-b border-[#243451] bg-[#101827] py-[96px]">
        <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-end lg:gap-16">
            <Reveal variant="headline">
              <p className="font-ap-mono text-[12px] font-medium uppercase tracking-[0.16em] text-[#9DB7EE]">Business information</p>
              <h2 className="mt-5 font-ap-display text-[clamp(2rem,4.2vw,3.5rem)] font-semibold leading-[1.06] tracking-[-0.035em] text-white">
                Share the right information. Keep the rest private.
              </h2>
              <p className="mt-6 max-w-[640px] text-[17px] leading-[1.85] text-[#B9C7DC]">
                Choose the exact business facts AI agents can see—services, hours, policies, and contact details—while private records stay outside the boundary.
              </p>
            </Reveal>
            <Reveal delay={100}>
              <div className="border-t border-[#2B3C59]">
                <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-b border-[#2B3C59] py-4">
                  <span className="font-ap-mono text-[10px] uppercase tracking-[0.16em] text-[#9DB7EE]">Available to agents</span>
                  <b className="text-[14px] font-normal text-white">Services, hours, policies, contact details</b>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-b border-[#2B3C59] py-4">
                  <span className="font-ap-mono text-[10px] uppercase tracking-[0.16em] text-[#9DB7EE]">Outside the boundary</span>
                  <b className="text-[14px] font-normal text-[#B9C7DC]">Private records</b>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section id="business-capabilities" className="scroll-mt-32 border-b border-[#E3E8EF] bg-[#F7F8FA] py-[88px]">
        <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <Reveal variant="headline" className="max-w-[760px]">
            <p className="font-ap-mono text-[12px] font-medium uppercase tracking-[0.16em] text-[#3157D5]">Business actions</p>
            <h2 className="mt-5 font-ap-display text-[clamp(2rem,4.2vw,3.5rem)] font-semibold leading-[1.06] tracking-[-0.035em] text-[#101827]">
              Let agents do more than read.
            </h2>
            <p className="mt-6 max-w-[640px] text-[17px] leading-[1.85] text-[#64748B]">
              Let AI agents take useful, supported actions like checking availability or requesting a booking, with your rules evaluated first.
            </p>
          </Reveal>
          <Reveal delay={120} variant="visual" className="mt-10">
            <PremiumCapabilityVisual />
          </Reveal>
        </div>
      </section>

      <section id="how-it-works" className="scroll-mt-32 border-b border-[#E3E8EF] bg-white py-[88px]">
        <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <Reveal variant="headline" className="max-w-[760px]">
            <p className="font-ap-mono text-[12px] font-medium uppercase tracking-[0.16em] text-[#3157D5]">Control and rules</p>
            <h2 className="mt-5 font-ap-display text-[clamp(2rem,4.2vw,3.5rem)] font-semibold leading-[1.06] tracking-[-0.035em] text-[#101827]">
              Every request follows your rules.
            </h2>
            <p className="mt-6 max-w-[640px] text-[17px] leading-[1.85] text-[#64748B]">
              Every request passes through identity, scope, capability, limits, and approval checks before an action moves forward.
            </p>
          </Reveal>
          <Reveal delay={120} variant="visual" className="mt-10">
            <PremiumPolicyVisual />
          </Reveal>
        </div>
      </section>

      <section id="analytics-and-visibility" className="scroll-mt-32 border-b border-[#E3E8EF] bg-[#F7F8FA] py-[88px]">
        <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <Reveal variant="headline" className="max-w-[760px]">
            <p className="font-ap-mono text-[12px] font-medium uppercase tracking-[0.16em] text-[#3157D5]">Analytics and visibility</p>
            <h2 className="mt-5 font-ap-display text-[clamp(2rem,4.2vw,3.5rem)] font-semibold leading-[1.06] tracking-[-0.035em] text-[#101827]">
              See what agents ask. Improve what happens next.
            </h2>
            <p className="mt-6 max-w-[640px] text-[17px] leading-[1.85] text-[#64748B]">
              AgentPort analytics show request volume, agent sources, information access, approvals, refusals, and outcomes so you can understand demand and improve your agent experience over time.
            </p>
          </Reveal>
          <Reveal delay={120} variant="visual" className="mt-10">
            <PremiumAnalyticsVisual />
          </Reveal>
        </div>
      </section>

      <section id="industry-intelligence" className="scroll-mt-32 border-b border-[#E3E8EF] bg-white py-[88px]">
        <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:items-center lg:gap-14">
            <Reveal direction="left" variant="visual">
              <PremiumIntelligenceVisual />
            </Reveal>
            <Reveal delay={100} variant="headline">
              <p className="font-ap-mono text-[12px] font-medium uppercase tracking-[0.16em] text-[#3157D5]">Industry Intelligence</p>
              <h2 className="mt-5 max-w-[700px] font-ap-display text-[clamp(2rem,4.2vw,3.5rem)] font-semibold leading-[1.06] tracking-[-0.035em] text-[#101827]">
                Know where you stand before you start.
              </h2>
              <p className="mt-6 max-w-[540px] text-[17px] leading-[1.85] text-[#64748B]">
                Get a clear view of how ready your business is for AI-agent discovery and interaction, based on public signals and your business context.
              </p>
              <div className="mt-9">
                <TrackedCta href="/intelligence" event="intelligence_cta_clicked" className="ap-btn ap-btn-primary">
                  Explore Industry Intelligence
                </TrackedCta>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section id="faq" className="scroll-mt-32 border-b border-[#E3E8EF] bg-[#F7F8FA] py-[88px]">
        <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,0.4fr)_minmax(0,0.6fr)] lg:gap-16">
            <Reveal variant="headline">
              <p className="font-ap-mono text-[12px] font-medium uppercase tracking-[0.16em] text-[#3157D5]">FAQ</p>
              <h2 className="mt-5 font-ap-display text-[clamp(2rem,4.2vw,3.2rem)] font-semibold leading-[1.08] tracking-[-0.035em] text-[#101827]">
                Common questions.
              </h2>
              <p className="mt-6 max-w-[420px] text-[17px] leading-[1.85] text-[#64748B]">
                Straight answers about how AgentPort works for your business.
              </p>
            </Reveal>
            <Reveal delay={80}>
              <FaqAccordion items={FAQ_ITEMS} />
            </Reveal>
          </div>
        </div>
      </section>

      <section id="final-cta" className="scroll-mt-32 overflow-hidden border-b border-[#D7DFEA] bg-[linear-gradient(180deg,#F8FAFF_0%,#F3F6FB_100%)] py-[88px]">
        <div className="mx-auto grid w-full max-w-[1200px] gap-12 px-4 sm:px-6 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:items-center lg:gap-10 lg:px-8">
          <Reveal direction="left" variant="visual">
            <PremiumClosingVisual />
          </Reveal>
          <Reveal delay={100} variant="headline">
            <p className="font-ap-mono text-[12px] font-medium uppercase tracking-[0.18em] text-[#3157D5]">AgentPort</p>
            <h2 className="mt-5 max-w-[11ch] font-ap-display text-[clamp(2.2rem,4.8vw,4rem)] font-semibold leading-[1.02] tracking-[-0.04em] text-[#101827]">
              Get your business ready for the agent economy.
            </h2>
            <p className="mt-6 max-w-[560px] text-[17px] leading-[1.85] text-[#64748B]">
              Give AI agents a controlled way to work with your business, with clear rules, analytics, and full visibility.
            </p>
            <div className="mt-9">
              <TrackedCta href="/intelligence" event="closing_primary_cta_clicked" className="ap-btn ap-btn-primary">
                Get your Industry Intelligence Report
              </TrackedCta>
            </div>
            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 font-ap-mono text-[10px] uppercase tracking-[0.1em] text-[#64748B]">
              <span>You choose access</span>
              <span aria-hidden="true" className="text-[#9DB7EE]">/</span>
              <span>You set rules</span>
              <span aria-hidden="true" className="text-[#9DB7EE]">/</span>
              <span>You see outcomes</span>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  )
}
