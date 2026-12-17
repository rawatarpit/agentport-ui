import type { Metadata } from 'next'
import Link from 'next/link'
import { SectionHead } from '@/components/marketing/section-head'
import { APCTA } from '@/components/marketing/ap-cta'

export const metadata: Metadata = {
  metadataBase: new URL('https://agentport.relayforge.in'),
    title: 'AgentPort for your industry',
    description:
      'Industry applications of AgentPort: how businesses expose information and governed operations to AI agents, with control over what agents can do.',
    alternates: { canonical: '/solutions' },
    openGraph: {
      type: 'website',
      siteName: 'AgentPort',
      title: 'AgentPort for your industry',
      description:
        'Industry applications of AgentPort: how businesses expose information and governed operations to AI agents, with control over what agents can do.',
      url: 'https://agentport.relayforge.in/solutions',
    },
    twitter: {
      card: 'summary',
      title: 'AgentPort for your industry',
      description:
        'Industry applications of AgentPort: how businesses expose information and governed operations to AI agents, with control over what agents can do.',
    },
}

const USE_CASES = [
  {
    area: 'Retail and ecommerce',
    examples: ['Opening hours', 'Product availability', 'Booking a consultation', 'Order status'],
  },
  {
    area: 'Professional services',
    examples: ['Service availability', 'Fee information', 'Enquiry submission', 'Appointment requests'],
  },
  {
    area: 'Software and SaaS',
    examples: ['Documentation access', 'Feature availability', 'Support enquiries', 'Account status'],
  },
  {
    area: 'Logistics and supply chain',
    examples: ['Shipment status', 'Delivery windows', 'Location enquiries', 'Tracking updates'],
  },
] as const

export default function SolutionsPage() {
  return (
    <div className="mx-auto w-full max-w-[1200px] px-5 pb-24 pt-12 sm:px-8 sm:pt-16">
      <div className="scroll-mt-24 mx-auto max-w-3xl space-y-6">
        <div className="flex items-center gap-3">
          <span className="h-px w-8 bg-amber/70" aria-hidden="true" />
          <p className="label">Solutions</p>
        </div>
        <h1 className="text-balance font-ap-display text-[clamp(2rem,4.4vw,3rem)] font-semibold leading-[1.04] tracking-[-0.035em] text-ap-ink">
          AgentPort for your industry
        </h1>
        <p className="ap-body max-w-[60ch]">
          Any business whose customers use AI agents can use AgentPort. You
          decide what information is accessible and which operations agents may
          request. No industry is assumed; no metrics are invented.
        </p>
      </div>

      <SectionHead
        index="02"
        eyebrow="Industry applications"
        title="Where AgentPort fits."
        lede="Examples of the information and operations a business might expose. These are starting points, not promises of what any specific business should connect."
      />

      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {USE_CASES.map((useCase) => (
          <div key={useCase.area} className="ap-panel p-6 sm:p-8">
            <p className="font-ap-display text-[17px] font-semibold tracking-[-0.01em] text-ap-ink mb-3">
              {useCase.area}
            </p>
            <ul className="space-y-2 font-mono text-[13px] text-ap-text-dim">
              {useCase.examples.map((example) => (
                <li key={example} className="flex items-start gap-2">
                  <span className="shrink-0 mt-0.5 text-ap-text-faint">-</span>
                  <span>{example}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <p className="mt-10 max-w-[72ch] ap-body">
        These are examples of what a business could expose, not a list of what
        any business must connect. Each business sets its own boundary.
      </p>

      <div className="mt-12">
        <APCTA
          primaryHref="/intelligence"
          primaryEvent="solutions_primary_cta_clicked"
          primaryLabel="Get your Industry Intelligence Report"
          secondaryHref="/developers"
          secondaryEvent="solutions_secondary_cta_clicked"
          secondaryLabel="See the installation guide"
        />
      </div>
    </div>
  )
}
