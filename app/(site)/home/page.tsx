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
  title: 'Your business is entering the agent economy.',
  description:
    'AgentPort lets businesses expose selected information and supported capabilities to compatible AI agents, while defining how requests are handled.',
  alternates: { canonical: '/home' },
  openGraph: {
    title: 'Your business is entering the agent economy.',
    description:
      'AgentPort lets businesses expose selected information and supported capabilities to compatible AI agents, while defining how requests are handled.',
    type: 'website',
    siteName: 'AgentPort',
    url: '/home',
  },
  twitter: {
    card: 'summary',
    title: 'Your business is entering the agent economy.',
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
      'No. Approval means a request can proceed under the rules you defined. It is not proof that the downstream action succeeded. The outcome is recorded separately.',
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
        <div className="mx-auto grid w-full max-w-[1360px] gap-10 px-5 py-16 sm:px-8 lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)] lg:items-end lg:gap-10 lg:px-12 lg:py-24">
          <div className="max-w-[620px]">
            <Reveal step={1}>
              <p className="font-ap-mono text-[12px] font-medium uppercase tracking-[0.18em] text-[#3157D5]">
                THE BUSINESS ACCESS LAYER FOR AI AGENTS
              </p>
            </Reveal>
            <Reveal step={2} variant="headline" className="mt-6">
              <h1 className="max-w-[11ch] font-ap-display text-[clamp(2.7rem,5.8vw,4.9rem)] font-semibold leading-[0.96] tracking-[-0.045em] text-[#101827]">
                Your business is entering the agent economy.
              </h1>
            </Reveal>
            <Reveal step={3} className="mt-6">
              <p className="max-w-[560px] font-ap-display text-[clamp(1.5rem,2.6vw,2.2rem)] leading-[1.2] tracking-[-0.03em] text-[#172B50]">
                Give AI agents a controlled way to access your business.
              </p>
            </Reveal>
            <Reveal step={4} className="mt-7">
              <p className="max-w-[560px] text-[18px] leading-[1.8] text-[#64748B]">
                AgentPort lets businesses expose selected information and supported capabilities to compatible AI agents,
                while defining how requests are handled.
              </p>
            </Reveal>
            <Reveal step={5} className="mt-9">
              <div className="flex flex-wrap items-center gap-4">
                <TrackedCta href="#product" event="hero_primary_cta_clicked" className="ap-btn ap-btn-primary">
                  Explore AgentPort
                </TrackedCta>
                <Link href="/intelligence" className="ap-btn ap-btn-secondary">
                  Industry Intelligence
                </Link>
              </div>
              <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 font-ap-mono text-[11px] uppercase tracking-[0.08em] text-[#64748B]">
                <span className="inline-flex items-center gap-2"><span className="h-1 w-1 rounded-full bg-[#3157D5]" aria-hidden="true" />Selected access</span>
                <span className="inline-flex items-center gap-2"><span className="h-1 w-1 rounded-full bg-[#3157D5]" aria-hidden="true" />Rules you define</span>
                <span className="inline-flex items-center gap-2"><span className="h-1 w-1 rounded-full bg-[#3157D5]" aria-hidden="true" />Outcomes recorded</span>
              </div>
            </Reveal>
          </div>
          <Reveal step={4} variant="visual" className="min-w-0">
            <HeroChatVisual />
          </Reveal>
        </div>
      </section>

      <section id="discovery-shift" className="scroll-mt-32 border-b border-[#E3E8EF] bg-white py-[88px]">
        <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8 lg:px-12">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] lg:items-start lg:gap-14">
            <Reveal variant="headline">
              <p className="font-ap-mono text-[12px] font-medium uppercase tracking-[0.16em] text-[#3157D5]">The discovery shift</p>
              <h2 className="mt-5 max-w-[760px] font-ap-display text-[clamp(2rem,4.2vw,3.5rem)] font-semibold leading-[1.06] tracking-[-0.035em] text-[#101827]">
                The way people find and interact with businesses is changing.
              </h2>
              <p className="mt-6 max-w-[560px] text-[17px] leading-[1.85] text-[#64748B]">
                AI agents are becoming another interface between people and businesses. Business information and services
                need a structured, controlled way to be accessed.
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
                Being online is not the same as being accessible.
              </h2>
              <p className="mt-6 max-w-[560px] text-[17px] leading-[1.85] text-[#64748B]">
                Business information often exists across conventional websites, pages and systems. AI agents need a more
                structured way to discover and access selected information.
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
              AgentPort provides a controlled access point for compatible AI agents to discover selected business
              information and supported capabilities.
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
                Your business information, made accessible on your terms.
              </h2>
              <p className="mt-6 max-w-[540px] text-[17px] leading-[1.85] text-[#64748B]">
                Choose which business information compatible AI agents can access without exposing everything your
                business holds.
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
              <p className="font-ap-mono text-[12px] font-medium uppercase tracking-[0.16em] text-[#3157D5]">Business capabilities</p>
              <h2 className="mt-5 max-w-[680px] font-ap-display text-[clamp(2rem,4.2vw,3.5rem)] font-semibold leading-[1.06] tracking-[-0.035em] text-[#101827]">
                Give agents a way to interact, not just read.
              </h2>
              <p className="mt-6 max-w-[540px] text-[17px] leading-[1.85] text-[#64748B]">
                Expose supported business capabilities and define how requests for those capabilities are handled.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="scroll-mt-32 border-b border-[#E3E8EF] bg-white py-[88px]">
        <div className="mx-auto w-full max-w-[1360px] px-5 sm:px-8 lg:px-12">
          <Reveal variant="headline" className="max-w-[760px]">
            <p className="font-ap-mono text-[12px] font-medium uppercase tracking-[0.16em] text-[#3157D5]">Control and request handling</p>
            <h2 className="mt-5 font-ap-display text-[clamp(2rem,4.2vw,3.5rem)] font-semibold leading-[1.06] tracking-[-0.035em] text-[#101827]">
              Every interaction follows your rules.
            </h2>
            <p className="mt-6 max-w-[640px] text-[17px] leading-[1.85] text-[#64748B]">
              Define how requests are evaluated, when confirmation is required and how execution outcomes are handled.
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
              <p className="font-ap-mono text-[12px] font-medium uppercase tracking-[0.16em] text-[#3157D5]">Analytics and visibility</p>
              <h2 className="mt-5 max-w-[700px] font-ap-display text-[clamp(2rem,4.2vw,3.5rem)] font-semibold leading-[1.06] tracking-[-0.035em] text-[#101827]">
                Understand how agents interact with your business.
              </h2>
              <p className="mt-6 max-w-[560px] text-[17px] leading-[1.85] text-[#64748B]">
                Understand how exposed information and supported capabilities are accessed, and what happens to the
                requests handled through AgentPort.
              </p>
              <p className="mt-4 max-w-[560px] text-[14px] leading-7 text-[#64748B]">
                No AI traffic or search visibility is measured. Drafts stay drafts until they are approved. There is no browser approve button.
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
                Understand the opportunity before you act.
              </h2>
              <p className="mt-6 max-w-[540px] text-[17px] leading-[1.85] text-[#64748B]">
                Explore industry intelligence to understand how businesses are positioned for the emerging agent-driven
                economy.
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

      <section id="faq" className="scroll-mt-32 border-b border-[#E3E8EF] bg-[#F7F8FA] py-[88px]">
        <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8 lg:px-12">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,0.4fr)_minmax(0,0.6fr)] lg:gap-16">
            <Reveal variant="headline">
              <p className="font-ap-mono text-[12px] font-medium uppercase tracking-[0.16em] text-[#3157D5]">FAQ</p>
              <h2 className="mt-5 font-ap-display text-[clamp(2rem,4.2vw,3.2rem)] font-semibold leading-[1.08] tracking-[-0.035em] text-[#101827]">
                Questions before you start.
              </h2>
              <p className="mt-6 max-w-[420px] text-[17px] leading-[1.85] text-[#64748B]">
                Clear answers about access, control, confirmation, and what AgentPort does.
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
              Your business. Ready for the agent economy.
            </h2>
            <p className="mt-6 max-w-[560px] text-[17px] leading-[1.85] text-[#CBD5E1]">
              Understand the opportunity and explore how AgentPort gives your business a controlled access point for
              compatible AI agents.
            </p>
            <div className="mt-9">
              <TrackedCta href="/intelligence" event="closing_primary_cta_clicked" className="ap-btn ap-btn-primary-dark">
                Get your Industry Intelligence Report.
              </TrackedCta>
            </div>
            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 font-ap-mono text-[10px] uppercase tracking-[0.1em] text-[#9CB4F0]">
              <span>Selected access</span>
              <span aria-hidden="true" className="text-[#4B6FB8]">/</span>
              <span>Rules you define</span>
              <span aria-hidden="true" className="text-[#4B6FB8]">/</span>
              <span>Outcomes recorded</span>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  )
}
