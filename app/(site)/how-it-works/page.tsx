import type { Metadata } from 'next'
import Link from 'next/link'
import { SectionHead } from '@/components/marketing/section-head'
import { APCTA } from '@/components/marketing/ap-cta'

export const metadata: Metadata = {
  metadataBase: new URL('https://agentport.relayforge.in'),
  title: 'How AgentPort works: from question to proof',
  description:
    'An end-to-end, non-technical explanation of AgentPort: understand your industry, connect your business, expose selected information and operations, and see what agents do.',
  alternates: { canonical: '/how-it-works' },
  openGraph: {
    type: 'website',
    siteName: 'AgentPort',
    title: 'How AgentPort works: from question to proof',
    description:
      'An end-to-end, non-technical explanation of AgentPort: understand your industry, connect your business, expose selected information and operations, and see what agents do.',
    url: 'https://agentport.relayforge.in/how-it-works',
  },
  twitter: {
    card: 'summary',
    title: 'How AgentPort works: from question to proof',
    description:
      'An end-to-end, non-technical explanation of AgentPort: understand your industry, connect your business, expose selected information and operations, and see what agents do.',
  },
}

const STEPS = [
  {
    n: '01',
    title: 'Understand your industry',
    body: 'Start with an Industry Intelligence Report to see how AI is changing your industry and where the opportunities are.',
  },
  {
    n: '02',
    title: 'Connect your business',
    body: 'Install AgentPort through a GitHub-based integration. You choose the repository and the least-privilege scopes.',
  },
  {
    n: '03',
    title: 'Make information accessible',
    body: 'Configure the business information and selected operations you want compatible AI agents to be able to request.',
  },
  {
    n: '04',
    title: 'Enable governed actions',
    body: 'Agents can request exposed operations. Every write operation passes confirmation and governance before it runs.',
  },
] as const

export default function HowItWorksPage() {
  return (
    <div className="mx-auto w-full max-w-[1200px] px-5 pb-24 pt-12 sm:px-8 sm:pt-16">
      <div className="scroll-mt-24 mx-auto max-w-3xl space-y-6">
        <div className="flex items-center gap-3">
          <span className="h-px w-8 bg-amber/70" aria-hidden="true" />
          <p className="label">How it works</p>
        </div>
        <h1 className="text-balance font-ap-display text-[clamp(2rem,4.4vw,3rem)] font-semibold leading-[1.04] tracking-[-0.035em] text-ap-ink">
          How AgentPort works
        </h1>
        <p className="ap-body max-w-[60ch]">
          AgentPort is a controlled gateway between your business and the AI
          agents that want to reach it. You decide what information is visible
          and which operations agents may request. Every request is checked
          before it runs, and every decision is recorded.
        </p>
      </div>

      <SectionHead
        index="01"
        eyebrow="The path"
        title="Four steps from question to proof."
        lede="Only operations you connect and route through AgentPort are governed. A published file decides nothing, and saving a draft changes nothing."
      />

      <ol className="mt-12 grid gap-0 divide-y divide-ink-line/70 sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
        {STEPS.map((step) => (
          <li key={step.n} className="p-6 sm:p-7">
            <span className="font-mono text-[12px] uppercase tracking-[0.12em] text-ap-text-faint">
              {step.n}
            </span>
            <p className="mt-4 font-ap-display text-[19px] font-semibold tracking-[-0.02em] text-ap-ink leading-tight">
              {step.title}
            </p>
            <p className="mt-2 ap-body">{step.body}</p>
          </li>
        ))}
      </ol>

      <div className="mt-12 ap-panel p-6 sm:p-8">
        <h3 className="font-ap-display text-[20px] font-semibold tracking-[-0.02em] text-ap-ink mb-4">
          Draft is not live
        </h3>
        <p className="ap-body max-w-[64ch]">
          Capabilities and rules are drafted in the console. Saving creates a
          draft. Approval and publish through the hosted path write the version
          the governor serves. Nothing is live before that. A draft is a
          proposal, not a control.
        </p>
      </div>

      <div className="mt-12">
        <APCTA
          primaryHref="/intelligence"
          primaryEvent="howitworks_primary_cta_clicked"
          primaryLabel="Get your Industry Intelligence Report"
          secondaryHref="/developers"
          secondaryEvent="howitworks_secondary_cta_clicked"
          secondaryLabel="See the installation guide"
        />
      </div>
    </div>
  )
}
