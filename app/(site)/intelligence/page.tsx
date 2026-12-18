import type { Metadata } from 'next'
import Link from 'next/link'
import { IntelForm } from '@/components/intel/intel-form'
import { FiveLensCoverage } from '@/components/intel/five-lens-coverage'
import { TrackedCta } from '@/components/landing/tracked-cta'
import { Reveal } from '@/components/marketing/reveal'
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

const REPORT_COVERS = [
  {
    title: 'The decision you asked about',
    body: 'Your answers frame the business, the customers you serve, and the decision in scope. The brief keeps that context separate from evidence.',
  },
  {
    title: 'Public evidence, dated',
    body: 'Each sourced finding names its source, reporting date, and geography. A missing source stays unknown instead of being filled by a guess.',
  },
  {
    title: 'What stays unknown',
    body: 'Gaps are first-class output. The report shows where evidence is thin, missing, or not comparable so you can see the limit of the brief.',
  },
] as const

const PREVIEW_BLOCKS = [
  {
    label: 'Opportunity lens',
    status: 'Structure',
    rows: [
      { term: 'Signal', value: 'Named public source and reporting date' },
      { term: 'What it suggests', value: 'Interpretation only, tied to the cited row' },
      { term: 'Confidence', value: 'Shown as sourced, limited, or unknown' },
    ],
  },
  {
    label: 'Competitive lens',
    status: 'Structure',
    rows: [
      { term: 'Observed move', value: 'Public filing, repository, or dataset reference' },
      { term: 'What it suggests', value: 'Interpretation only, no market rank' },
      { term: 'Confidence', value: 'Shown as sourced, limited, or unknown' },
    ],
  },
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
    <div className="bg-ap-bone text-ap-text">
      <section className="border-b border-ap-line bg-white">
        <div className="ap-container grid gap-10 py-16 sm:py-20 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-end lg:gap-16 lg:py-24">
          <Reveal className="space-y-6">
            <div className="flex items-center gap-3">
              <span className="h-px w-10 bg-ap-brand" aria-hidden="true" />
              <p className="ap-label">Industry intelligence</p>
            </div>
            <h1 className="max-w-[12ch] font-ap-display text-[clamp(2.25rem,5vw,4.25rem)] font-semibold leading-[0.98] tracking-[-0.045em] text-ap-ink">
              Scope one decision. Read one honest brief.
            </h1>
            <p className="max-w-[62ch] font-ap-body text-[16px] leading-[1.75] text-ap-text-dim sm:text-[17px]">
              Three questions turn your business, the customers you serve and the decision you are scoping into a hosted
              research brief. We derive the research category and geography from those answers, so you are not asked to
              translate your business into our taxonomy. The report separates what your answers support, what public
              sources prove and what stays unknown. No AI traffic or search visibility measurement exists here; the
              request runs research, not a merchant capability.
            </p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3 font-ap-mono text-[12px]">
              <TrackedCta href="#preview-form" event="intelligence_continue" className="ap-btn ap-btn-primary">
                Start the three questions
              </TrackedCta>
              <Link href="/intelligence/report?sample=1" className="inline-flex items-center text-ap-text underline decoration-ap-line underline-offset-4 transition-colors hover:text-ap-brand">
                Explore fictional sample
              </Link>
            </div>
            <p className="font-ap-mono text-[11px] leading-relaxed text-ap-text-dim">
              3 questions · no account needed · no capability executes
            </p>
          </Reveal>

          <Reveal delay={120} direction="left" className="ap-panel bg-ap-bone p-6 sm:p-8">
            <p className="ap-label">What this page produces</p>
            <ul className="mt-6 space-y-5">
              {REPORT_COVERS.map((item) => (
                <li key={item.title} className="border-t border-ap-line pt-5 first:border-t-0 first:pt-0">
                  <p className="font-ap-display text-[20px] font-semibold tracking-[-0.02em] text-ap-ink">{item.title}</p>
                  <p className="mt-2 font-ap-body text-[14px] leading-[1.75] text-ap-text-dim">{item.body}</p>
                </li>
              ))}
            </ul>
            <div className="mt-6 border-t border-ap-line pt-5">
              <p className="ap-label">Report lenses</p>
              <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2 font-ap-mono text-[11px] text-ap-text-dim">
                {REPORT_CATEGORIES.map((category) => (
                  <li key={category}>{category}</li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="ap-container grid gap-12 py-16 sm:py-20 lg:grid-cols-[minmax(0,0.72fr)_minmax(0,1.28fr)] lg:gap-16">
        <Reveal className="space-y-5">
          <p className="ap-label">Before you generate</p>
          <h2 className="font-ap-display text-[clamp(1.75rem,3vw,2.75rem)] font-semibold leading-[1.05] tracking-[-0.035em] text-ap-ink">
            A research product, not a confidence trick.
          </h2>
          <p className="font-ap-body text-[15px] leading-[1.8] text-ap-text-dim">
            The brief is built to be inspectable. It shows the question, the evidence behind an answer, and the places where evidence does not exist.
          </p>
          <div className="space-y-4 border-t border-ap-line pt-5">
            <div>
              <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-ap-text-dim">Evidence</p>
              <p className="mt-2 font-ap-body text-[14px] leading-[1.75] text-ap-text-dim">
                A finding is only shown as sourced when it has a real source, a reporting date, and a geography. Otherwise it stays unknown.
              </p>
            </div>
            <div>
              <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-ap-text-dim">Confidence</p>
              <p className="mt-2 font-ap-body text-[14px] leading-[1.75] text-ap-text-dim">
                Confidence comes from the source quality and coverage, not from fluent wording. Missing evidence lowers confidence; it never gets replaced by a plausible number.
              </p>
            </div>
          </div>
        </Reveal>

        <div id="preview-form" className="scroll-mt-24">
          <Reveal delay={80} direction="left" className="ap-panel bg-white p-6 sm:p-8">
            <div className="mb-8 border-b border-ap-line pb-6">
              <p className="ap-label">Generate a brief</p>
              <p className="mt-3 font-ap-display text-[28px] font-semibold tracking-[-0.03em] text-ap-ink">
                Start with the decision.
              </p>
              <p className="mt-3 max-w-[60ch] font-ap-body text-[14px] leading-[1.75] text-ap-text-dim">
                Answer three questions. The report will keep your context, the public evidence, and the unknowns in separate lanes.
              </p>
            </div>
            <IntelForm key={params.toString()} initialProfile={initialProfile} />
            <p className="mt-6 font-ap-mono text-[11px] leading-relaxed text-ap-text-dim">
              AI traffic and search visibility are not measured by this preview. It does not inspect your website,
              observe shoppers, or produce a market estimate. Public evidence is used only when a dated source
              exists; an empty result stays unknown.
            </p>
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 font-ap-mono text-[11px]">
              <Link href="/intelligence/report?sample=1" className="inline-flex items-center text-ap-text underline decoration-ap-line underline-offset-4 transition-colors hover:text-ap-brand">
                Honest fictional sample
              </Link>
            </div>
            <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-2 font-ap-mono text-[10px] uppercase tracking-[0.08em] text-ap-text-dim">
              {REPORT_CATEGORIES.map((category) => (
                <li key={category}>{category}</li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      <section className="border-y border-ap-line bg-ap-bone-dim/60">
        <div className="ap-container grid gap-10 py-16 sm:py-20 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
          <Reveal className="space-y-4">
            <p className="ap-label">Report preview</p>
            <h2 className="font-ap-display text-[clamp(1.75rem,3vw,2.75rem)] font-semibold leading-[1.05] tracking-[-0.035em] text-ap-ink">
              Opportunity and competitive analysis, shown as structure.
            </h2>
            <p className="font-ap-body text-[15px] leading-[1.8] text-ap-text-dim">
              This preview shows the shape of the report, not a result. It is
              interpretation-only; real figures appear only when a dated public
              source supports them.
            </p>
            <p className="font-ap-mono text-[11px] leading-relaxed text-ap-text-dim">
              No sample statistics, rankings, or market estimates are shown here.
            </p>
          </Reveal>

          <div className="grid gap-4 md:grid-cols-2">
            {PREVIEW_BLOCKS.map((block, index) => (
              <Reveal key={block.label} delay={index * 90} direction="up">
                <article className="ap-panel h-full bg-white p-6">
                  <div className="flex items-start justify-between gap-4 border-b border-ap-line pb-4">
                    <div>
                      <p className="ap-label">{block.label}</p>
                      <p className="mt-2 font-ap-display text-[22px] font-semibold tracking-[-0.02em] text-ap-ink">
                        Example structure
                      </p>
                    </div>
                    <span className="rounded-sm border border-ap-line bg-ap-bone px-2 py-1 font-ap-mono text-[10px] uppercase tracking-[0.12em] text-ap-text-dim">
                      {block.status}
                    </span>
                  </div>
                  <dl className="mt-5 space-y-4">
                    {block.rows.map((row) => (
                      <div key={row.term} className="grid gap-1">
                        <dt className="font-ap-mono text-[10px] uppercase tracking-[0.12em] text-ap-text-dim">{row.term}</dt>
                        <dd className="font-ap-body text-[14px] leading-[1.7] text-ap-text">{row.value}</dd>
                      </div>
                    ))}
                  </dl>
                  <p className="mt-5 border-t border-ap-line pt-4 font-ap-mono text-[10px] leading-relaxed text-ap-text-dim">
                    Interpretation only. No invented statistics.
                  </p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="ap-container py-16 sm:py-20">
        <Reveal className="max-w-3xl space-y-4">
          <p className="ap-label">Evidence and confidence</p>
          <h2 className="font-ap-display text-[clamp(1.75rem,3vw,2.75rem)] font-semibold leading-[1.05] tracking-[-0.035em] text-ap-ink">
            Every claim carries its receipt.
          </h2>
          <p className="font-ap-body text-[15px] leading-[1.8] text-ap-text-dim">
            AgentPort treats evidence as a product surface. A sourced claim shows where it came from and when it was reported. An unsupported claim is not softened into a trend; it is marked unknown.
          </p>
        </Reveal>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {[
            {
              title: 'Source',
              body: 'A resolvable public record. No plausible citation, no unnamed benchmark, no synthetic support.',
            },
            {
              title: 'Date and geography',
              body: 'The reporting date and queried geography are shown with the finding, because evidence ages and markets differ.',
            },
            {
              title: 'Confidence label',
              body: 'Sourced, limited, or unknown. The label reflects evidence coverage, not how certain the prose sounds.',
            },
          ].map((item, index) => (
            <Reveal key={item.title} delay={index * 80} direction="up">
              <div className="ap-panel h-full bg-white p-6">
                <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-ap-text-dim">0{index + 1}</p>
                <h3 className="mt-4 font-ap-display text-[24px] font-semibold tracking-[-0.02em] text-ap-ink">{item.title}</h3>
                <p className="mt-3 font-ap-body text-[14px] leading-[1.75] text-ap-text-dim">{item.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="border-t border-ap-line bg-white">
        <div className="ap-container py-16 sm:py-20">
          <Reveal className="max-w-3xl space-y-4">
            <p className="ap-label">Data custody</p>
            <h2 className="font-ap-display text-[clamp(1.75rem,3vw,2.75rem)] font-semibold leading-[1.05] tracking-[-0.035em] text-ap-ink">
              Clear boundaries before you type.
            </h2>
          </Reveal>
          <div className="mt-10 grid gap-px border border-ap-line bg-ap-line sm:grid-cols-2">
            <div className="bg-white p-6 sm:p-8">
              <p className="ap-label">Your privacy boundary</p>
              <p className="mt-4 font-ap-body text-[14px] leading-[1.8] text-ap-text-dim">
                The hosted taxonomy category and geography are sent to our server, which opens a short-lived research
                session with the hosted worker. Other wording you type stays in this site&apos;s report URL and is sent
                to our server when that page loads; it is request context, not research evidence. The browser holds
                only a signed, short-lived session cookie. Telemetry carries the event name and page path, never
                your answers.
              </p>
            </div>
            <div className="bg-white p-6 sm:p-8">
              <p className="ap-label">What is recorded</p>
              <p className="mt-4 font-ap-body text-[14px] leading-[1.8] text-ap-text-dim">
                First-party counts of how visitors move through the public site, stored in our own event table.
                No third-party analytics vendor is wired into this site.
              </p>
            </div>
            <div className="bg-white p-6 sm:p-8">
              <p className="ap-label">What is never stored</p>
              <p className="mt-4 font-ap-body text-[14px] leading-[1.8] text-ap-text-dim">
                CVV, passwords, API keys and raw credentials are never persisted. The preview does not inspect
                your website or observe shoppers.
              </p>
            </div>
            <div className="bg-white p-6 sm:p-8">
              <p className="ap-label">Where this can go next</p>
              <p className="mt-4 font-ap-body text-[14px] leading-[1.8] text-ap-text-dim">
                Open an account when you are ready to publish capabilities and review governed decisions from
                your own rows. Drafts stay drafts until the hosted path publishes them.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="industry-categories-heading" className="ap-container scroll-mt-24 py-16 sm:py-20">
        <div className="max-w-3xl">
          <p className="ap-label">Not sure what to type?</p>
          <h2 id="industry-categories-heading" className="mt-3 font-ap-display text-[clamp(1.75rem,3vw,2.5rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-ap-ink">
            Eight example categories, no conclusions attached
          </h2>
          <p className="mt-4 font-ap-body text-[15px] leading-[1.8] text-ap-text-dim">
            These are example categories for the question above, not selectable answers. They are navigation and query aids only, with no market figures, adoption rates, forecasts or claims about any company. Type your own in the form.
          </p>
        </div>
        <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {ACQUISITION_CATEGORIES.map((category) => (
            <li key={category} className="border border-ap-line bg-white px-4 py-4">
              <span className="font-ap-mono text-[12px] text-ap-text-dim">{category}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="border-t border-ap-line bg-ap-bone-dim/40">
        <div className="ap-container py-16 sm:py-20">
          <FiveLensCoverage />
        </div>
      </section>
    </div>
  )
}
