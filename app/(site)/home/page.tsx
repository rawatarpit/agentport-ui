import type { Metadata } from 'next'
import Link from 'next/link'
import { Reveal } from '@/components/marketing/reveal'
import { TrackedCta } from '@/components/landing/tracked-cta'
import { HeroChatVisual } from '@/components/marketing/visuals/hero-chat-visual'
import { DiscoveryShiftVisual } from '@/components/marketing/visuals/discovery-shift-visual'
import { ProblemVisual } from '@/components/marketing/visuals/problem-visual'
import { IntroducingAgentPortVisual } from '@/components/marketing/visuals/introducing-agentport-visual'
import { BusinessInformationVisual } from '@/components/marketing/visuals/business-information-visual'
import { BusinessCapabilitiesVisual } from '@/components/marketing/visuals/business-capabilities-visual'
import { RequestHandlingVisual } from '@/components/marketing/visuals/request-handling-visual'
import { VisibilityVisual } from '@/components/marketing/visuals/visibility-visual'
import { IndustryIntelligenceVisual } from '@/components/marketing/visuals/industry-intelligence-visual'
import { FaqAccordion } from '@/components/marketing/visuals/faq-accordion'
import { FinalCtaVisual } from '@/components/marketing/visuals/final-cta-visual'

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
      <section className="overflow-hidden border-b border-[#E3E8EF] bg-[#F7F8FA]">
        <div className="mx-auto w-full max-w-[1360px] px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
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
            <HeroChatVisual />
          </Reveal>
        </div>
      </section>

      <section id="discovery-shift" className="scroll-mt-32 border-b border-[#E3E8EF] bg-white py-[88px]">
        <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8 lg:px-12">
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
              <DiscoveryShiftVisual />
            </Reveal>
          </div>
        </div>
      </section>

      <section id="problem" className="scroll-mt-32 border-b border-[#E3E8EF] bg-[#F7F8FA] py-[88px]">
        <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8 lg:px-12">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-center lg:gap-14">
            <Reveal variant="headline">
              <p className="font-ap-mono text-[12px] font-medium uppercase tracking-[0.16em] text-[#3157D5]">The problem</p>
              <h2 className="mt-5 max-w-[720px] font-ap-display text-[clamp(2rem,4.2vw,3.5rem)] font-semibold leading-[1.06] tracking-[-0.035em] text-[#101827]">
                A website alone is not enough.
              </h2>
              <p className="mt-6 max-w-[560px] text-[17px] leading-[1.85] text-[#64748B]">
                Your website was built for people to browse. AI agents need clear information and clear actions they can use right away.
              </p>
            </Reveal>
            <Reveal delay={120} variant="visual">
              <ProblemVisual />
            </Reveal>
          </div>
        </div>
      </section>

      <section id="product" className="scroll-mt-32 border-b border-[#22304A] bg-[#101827] py-[88px] text-white">
        <div className="mx-auto w-full max-w-[1360px] px-5 sm:px-8 lg:px-12">
          <Reveal variant="headline" className="max-w-[760px]">
            <p className="font-ap-mono text-[12px] font-medium uppercase tracking-[0.16em] text-[#9CB4F0]">Introducing AgentPort</p>
            <h2 className="mt-5 font-ap-display text-[clamp(2.1rem,4.4vw,3.8rem)] font-semibold leading-[1.04] tracking-[-0.04em] text-white">
              One access layer between AI agents and your business.
            </h2>
            <p className="mt-6 max-w-[640px] text-[17px] leading-[1.85] text-[#CBD5E1]">
              AgentPort gives AI agents one controlled place to find the right business information and use the actions you allow.
            </p>
          </Reveal>
          <Reveal delay={120} variant="visual" className="mt-14">
            <IntroducingAgentPortVisual />
          </Reveal>
        </div>
      </section>

      <section id="business-information" className="scroll-mt-32 border-b border-[#E3E8EF] bg-white py-[88px]">
        <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8 lg:px-12">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,0.78fr)_minmax(0,1.22fr)] lg:items-start lg:gap-14">
            <Reveal variant="headline">
              <p className="font-ap-mono text-[12px] font-medium uppercase tracking-[0.16em] text-[#3157D5]">Business information</p>
              <h2 className="mt-5 max-w-[700px] font-ap-display text-[clamp(2rem,4.2vw,3.5rem)] font-semibold leading-[1.06] tracking-[-0.035em] text-[#101827]">
                Share the right information. Keep the rest private.
              </h2>
              <p className="mt-6 max-w-[540px] text-[17px] leading-[1.85] text-[#64748B]">
                Choose what AI agents can see, like your services, hours, policies, and contact details. Everything else stays private.
              </p>
            </Reveal>
            <Reveal delay={120} variant="visual">
              <BusinessInformationVisual />
            </Reveal>
          </div>
        </div>
      </section>

      <section id="business-capabilities" className="scroll-mt-32 border-b border-[#E3E8EF] bg-[#F7F8FA] py-[88px]">
        <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8 lg:px-12">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)] lg:items-center lg:gap-14">
            <Reveal direction="left" variant="visual">
              <BusinessCapabilitiesVisual />
            </Reveal>
            <Reveal delay={100} variant="headline">
              <p className="font-ap-mono text-[12px] font-medium uppercase tracking-[0.16em] text-[#3157D5]">Business actions</p>
              <h2 className="mt-5 max-w-[680px] font-ap-display text-[clamp(2rem,4.2vw,3.5rem)] font-semibold leading-[1.06] tracking-[-0.035em] text-[#101827]">
                Let agents do more than read.
              </h2>
              <p className="mt-6 max-w-[540px] text-[17px] leading-[1.85] text-[#64748B]">
                Let AI agents take supported actions like checking availability or requesting a booking, with your rules in place.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="scroll-mt-32 border-b border-[#E3E8EF] bg-white py-[88px]">
        <div className="mx-auto w-full max-w-[1360px] px-5 sm:px-8 lg:px-12">
          <Reveal variant="headline" className="max-w-[760px]">
            <p className="font-ap-mono text-[12px] font-medium uppercase tracking-[0.16em] text-[#3157D5]">Control and rules</p>
            <h2 className="mt-5 font-ap-display text-[clamp(2rem,4.2vw,3.5rem)] font-semibold leading-[1.06] tracking-[-0.035em] text-[#101827]">
              Every request follows your rules.
            </h2>
            <p className="mt-6 max-w-[640px] text-[17px] leading-[1.85] text-[#64748B]">
              Decide what is allowed, what needs confirmation, and what should be blocked before any action moves forward.
            </p>
          </Reveal>
          <Reveal delay={120} variant="visual" className="mt-10">
            <RequestHandlingVisual />
          </Reveal>
        </div>
      </section>

      <section id="analytics-and-visibility" className="scroll-mt-32 border-b border-[#E3E8EF] bg-[#F7F8FA] py-[88px]">
        <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8 lg:px-12">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,0.78fr)_minmax(0,1.22fr)] lg:items-start lg:gap-14">
            <Reveal variant="headline">
              <p className="font-ap-mono text-[12px] font-medium uppercase tracking-[0.16em] text-[#3157D5]">Visibility</p>
              <h2 className="mt-5 max-w-[700px] font-ap-display text-[clamp(2rem,4.2vw,3.5rem)] font-semibold leading-[1.06] tracking-[-0.035em] text-[#101827]">
                See how agents use your business.
              </h2>
              <p className="mt-6 max-w-[560px] text-[17px] leading-[1.85] text-[#64748B]">
                See what information agents asked for, what actions they requested, and how each request was handled.
              </p>
            </Reveal>
            <Reveal delay={120} variant="visual">
              <VisibilityVisual />
            </Reveal>
          </div>
        </div>
      </section>

      <section id="industry-intelligence" className="scroll-mt-32 border-b border-[#E3E8EF] bg-white py-[88px]">
        <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8 lg:px-12">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:items-center lg:gap-14">
            <Reveal direction="left" variant="visual">
              <IndustryIntelligenceVisual />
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
        <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8 lg:px-12">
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

      <section id="final-cta" className="scroll-mt-32 overflow-hidden bg-[#101827] py-[88px] text-white">
        <div className="mx-auto grid w-full max-w-[1360px] gap-12 px-5 sm:px-8 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:items-center lg:gap-10 lg:px-12">
          <Reveal direction="left" variant="visual">
            <FinalCtaVisual />
          </Reveal>
          <Reveal delay={100} variant="headline">
            <p className="font-ap-mono text-[12px] font-medium uppercase tracking-[0.18em] text-[#9CB4F0]">AgentPort</p>
            <h2 className="mt-5 max-w-[11ch] font-ap-display text-[clamp(2.2rem,4.8vw,4rem)] font-semibold leading-[1.02] tracking-[-0.04em] text-white">
              Get your business ready for the agent economy.
            </h2>
            <p className="mt-6 max-w-[560px] text-[17px] leading-[1.85] text-[#CBD5E1]">
              Give AI agents a controlled way to work with your business, with clear rules and full visibility.
            </p>
            <div className="mt-9">
              <TrackedCta href="/intelligence" event="closing_primary_cta_clicked" className="ap-btn ap-btn-primary-dark">
                Get your Industry Intelligence Report
              </TrackedCta>
            </div>
            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 font-ap-mono text-[10px] uppercase tracking-[0.1em] text-[#9CB4F0]">
              <span>You choose access</span>
              <span aria-hidden="true" className="text-[#4B6FB8]">/</span>
              <span>You set rules</span>
              <span aria-hidden="true" className="text-[#4B6FB8]">/</span>
              <span>You see outcomes</span>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  )
}
