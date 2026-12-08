import type { Metadata } from 'next'
import Link from 'next/link'
import { IntelForm } from '@/components/intel/intel-form'
import { FiveLensCoverage } from '@/components/intel/five-lens-coverage'
import { TrackedCta } from '@/components/landing/tracked-cta'
import { profileFromParams } from '@/lib/intelligence/types'

export const metadata: Metadata = {
  metadataBase: new URL('https://agentport.relayforge.in'),
  title: 'Industry intelligence: five evidence lenses for AI-era decisions',
  description:
    'A sourced brief for AI-era business decisions. Public sources are dated, gaps stay unknown, and no traffic estimate is produced.',
  alternates: { canonical: '/intelligence' },
  openGraph: {
    title: 'Industry intelligence: five evidence lenses for AI-era decisions',
    description:
      'A sourced brief for AI-era business decisions. Public sources are dated, gaps stay unknown, and no traffic estimate is produced.',
    type: 'website',
    siteName: 'AgentPort',
    url: 'https://agentport.relayforge.in/intelligence',
  },
  twitter: {
    card: 'summary',
    title: 'Industry intelligence: five evidence lenses for AI-era decisions',
    description:
      'A sourced brief for AI-era business decisions. Public sources are dated, gaps stay unknown, and no traffic estimate is produced.',
  },
}

const ACQUISITION_CATEGORIES = [
  'ecommerce/retail',
  'manufacturing',
  'SaaS/technology',
  'financial services',
  'travel/hospitality',
  'logistics/supply chain',
  'healthcare',
  'B2B wholesale/distribution',
] as const

const REPORT_CATEGORIES = [
  'AI ecosystem',
  'Consumer behaviour',
  'Market signals',
  'Geographic intelligence',
  'Business implications',
] as const

type SearchParams = Record<string, string | string[] | undefined>

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value
}

export default function IntelligencePage({ searchParams }: { searchParams: SearchParams }) {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(searchParams)) {
    const v = first(value)
    if (typeof v === 'string') params.set(key, v)
  }
  const initialProfile = profileFromParams(params)

  return (
    <div className="mx-auto w-full max-w-[1200px] space-y-16 px-5 pb-24 pt-12 sm:px-8 sm:pt-16">
      <div id="preview-form" className="scroll-mt-24 mx-auto max-w-3xl space-y-6">
        <header className="space-y-4">
          <div className="flex items-center gap-3">
            <span className="h-px w-8 bg-amber/70" aria-hidden="true" />
            <p className="label">Industry intelligence</p>
          </div>
          <h1 className="text-balance font-display text-[clamp(2rem,4.4vw,3rem)] font-semibold leading-[1.04] tracking-[-0.035em] text-bone">
            Scope one decision. Read one honest brief.
          </h1>
          <p className="prose-bone max-w-[68ch] text-[14px]">
            Three questions turn your business, the customers you serve and the decision you are scoping into a hosted
            research brief. We derive the research category and geography from those answers, so you are not asked to
            translate your business into our taxonomy. The report separates what your answers support, what public
            sources prove and what stays unknown. No AI traffic or search visibility measurement exists here; the
            request runs research, not a merchant capability.
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[11px]">
            <TrackedCta href="#preview-form" event="intelligence_continue" className="link">
              Start the three questions
            </TrackedCta>
            <Link href="/intelligence/report?sample=1" className="link">
              Explore fictional sample
            </Link>
            <span className="text-bone-faint">3 questions · no account needed · no capability executes</span>
          </div>
        </header>
        <IntelForm key={params.toString()} initialProfile={initialProfile} />
        <p className="mt-4 font-mono text-[11px] leading-relaxed text-bone-faint">
          AI traffic and search visibility are not measured by this preview. It does not inspect your website,
          observe shoppers, or produce a market estimate. Public evidence is used only when a dated source
          exists; an empty result stays unknown.
        </p>
        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 font-mono text-[11px]">
          <Link href="/intelligence/report?sample=1" className="link">
            Honest fictional sample
          </Link>
        </div>
        <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[10px] text-bone-faint">
          {REPORT_CATEGORIES.map((category) => (
            <li key={category}>{category}</li>
          ))}
        </ul>
      </div>

      <section className="scroll-mt-24 border-t border-ink-line pt-16 sm:pt-24">
        <div className="panel grid gap-0 divide-y divide-ink-line sm:grid-cols-2 sm:divide-x sm:divide-y-0">
          <div className="p-6 sm:p-8">
            <p className="label">Your privacy boundary</p>
            <p className="mt-4 text-[13px] leading-relaxed text-bone-dim">
              The hosted taxonomy category and geography are sent to our server, which opens a short-lived research
              session with the hosted worker. Other wording you type stays in this site&apos;s report URL and is sent
              to our server when that page loads; it is request context, not research evidence. The browser holds
              only a signed, short-lived session cookie. Telemetry carries the event name and page path, never
              your answers.
            </p>
          </div>
          <div className="p-6 sm:p-8">
            <p className="label">What is recorded</p>
            <p className="mt-4 text-[13px] leading-relaxed text-bone-dim">
              First-party counts of how visitors move through the public site, stored in our own event table.
              No third-party analytics vendor is wired into this site.
            </p>
          </div>
          <div className="p-6 sm:p-8">
            <p className="label">What is never stored</p>
            <p className="mt-4 text-[13px] leading-relaxed text-bone-dim">
              CVV, passwords, API keys and raw credentials are never persisted. The preview does not inspect
              your website or observe shoppers.
            </p>
          </div>
          <div className="p-6 sm:p-8">
            <p className="label">Where this can go next</p>
            <p className="mt-4 text-[13px] leading-relaxed text-bone-dim">
              Open an account when you are ready to publish capabilities and review governed decisions from
              your own rows. Drafts stay drafts until the hosted path publishes them.
            </p>
          </div>
        </div>
      </section>

      {/* Supporting material sits after the questions, not in front of them. */}
      <section
        aria-labelledby="industry-categories-heading"
        className="scroll-mt-24 space-y-6 border-t border-ink-line pt-16 sm:pt-24"
      >
        <div>
          <p className="label">Not sure what to type?</p>
          <h2 id="industry-categories-heading" className="mt-3 font-display text-[26px] font-semibold leading-tight tracking-[-0.025em] text-bone">
            Eight example categories, no conclusions attached
          </h2>
          <p className="prose-bone mt-3 max-w-[80ch]">
            These are example categories for the question above, not selectable answers. They are navigation and query aids only, with no market figures, adoption rates, forecasts or claims about any company. Type your own in the form.
          </p>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {ACQUISITION_CATEGORIES.map((category) => (
            <li key={category} className="rounded-[22px] border border-ink-line bg-ink-soft/50 px-4 py-3">
              <span className="font-mono text-[11.5px] text-bone-dim">{category}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="scroll-mt-24 border-t border-ink-line pt-16 sm:pt-24">
        <FiveLensCoverage />
      </section>
    </div>
  )
}
