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
    <div className="bg-[#F7F8FA] text-[#101827]">
      <section className="border-b border-[#E3E8EF] bg-white">
        <div className="ap-container grid gap-10 py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.92fr)] lg:items-end lg:gap-16 lg:py-24">
          <Reveal className="max-w-[720px]">
            <p className="ap-label">Industry Intelligence</p>
            <h1 className="mt-5 font-ap-display text-[clamp(2.4rem,5vw,4.2rem)] font-semibold leading-[0.98] tracking-[-0.045em] text-[#101827]">
              Understand the opportunity before you act.
            </h1>
            <p className="mt-7 max-w-[640px] text-[18px] leading-[1.8] text-[#64748B]">
              Scope one decision. Read one honest brief.
            </p>
            <p className="mt-4 max-w-[640px] text-[18px] leading-[1.8] text-[#64748B]">
              Three questions turn your business, the customers you serve and the decision you are scoping into a hosted
              research brief. The report separates what your answers support, what public sources prove and what stays
              unknown.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <TrackedCta href="#preview-form" event="intelligence_continue" className="ap-btn ap-btn-primary">
                Start the three questions
              </TrackedCta>
              <Link href="/intelligence/report?sample=1" className="ap-btn ap-btn-secondary">
                Explore fictional sample
              </Link>
            </div>
            <p className="mt-5 font-ap-mono text-[11px] leading-relaxed text-[#64748B]">
              3 questions · no account needed · no capability executes
            </p>
          </Reveal>

          <Reveal delay={100} variant="visual">
            <div className="rounded-[24px] border border-[#DCE4F1] bg-[#F7F8FA] p-6 sm:p-8">
              <p className="ap-label">What this page produces</p>
              <div className="mt-6 space-y-5">
                {REPORT_COVERS.map((item) => (
                  <div key={item.title} className="border-t border-[#E3E8EF] pt-5 first:border-t-0 first:pt-0">
                    <p className="font-ap-display text-[24px] font-semibold tracking-[-0.02em] text-[#101827]">{item.title}</p>
                    <p className="mt-2 text-[14px] leading-7 text-[#64748B]">{item.body}</p>
                  </div>
                ))}
              </div>
              <div className="mt-6 border-t border-[#E3E8EF] pt-5">
                <p className="ap-label">Report lenses</p>
                <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2 font-ap-mono text-[11px] text-[#64748B]">
                  {REPORT_CATEGORIES.map((category) => (
                    <li key={category}>{category}</li>
                  ))}
                </ul>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="ap-section ap-surface-offwhite">
        <div className="ap-container grid gap-12 lg:grid-cols-[minmax(0,0.72fr)_minmax(0,1.28fr)] lg:gap-16">
          <Reveal>
            <p className="ap-label">Before you generate</p>
            <h2 className="ap-section-heading mt-5">A research product, not a confidence trick.</h2>
            <p className="ap-section-intro">
              The brief is built to be inspectable. It shows the question, the evidence behind an answer, and the places
              where evidence does not exist.
            </p>
            <div className="mt-8 space-y-6 border-t border-[#DCE4F1] pt-6">
              <div>
                <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-[#64748B]">Evidence</p>
                <p className="mt-2 text-[14px] leading-7 text-[#64748B]">
                  A finding is only shown as sourced when it has a real source, a reporting date, and a geography. Otherwise it stays unknown.
                </p>
              </div>
              <div>
                <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-[#64748B]">Confidence</p>
                <p className="mt-2 text-[14px] leading-7 text-[#64748B]">
                  Confidence comes from source quality and coverage, not from fluent wording. Missing evidence lowers confidence; it never gets replaced by a plausible number.
                </p>
              </div>
            </div>
          </Reveal>

          <div id="preview-form" className="scroll-mt-24">
            <Reveal delay={80} variant="visual">
              <div className="rounded-[24px] border border-[#DCE4F1] bg-white p-6 sm:p-8">
                <div className="mb-8 border-b border-[#E3E8EF] pb-6">
                  <p className="ap-label">Generate a brief</p>
                  <p className="mt-3 font-ap-display text-[30px] font-semibold tracking-[-0.03em] text-[#101827]">
                    Start with the decision.
                  </p>
                  <p className="mt-3 max-w-[60ch] text-[14px] leading-7 text-[#64748B]">
                    Answer three questions. The report will keep your context, the public evidence, and the unknowns in separate lanes.
                  </p>
                </div>
                <IntelForm key={params.toString()} initialProfile={initialProfile} />
                <p className="mt-6 font-ap-mono text-[11px] leading-relaxed text-[#64748B]">
                  AI traffic and search visibility are not measured by this preview. It does not inspect your website,
                  observe shoppers, or produce a market estimate. No AI traffic or search visibility measurement exists here. Public evidence is used only when a dated source
                  exists; an empty result stays unknown.
                </p>
                <p className="mt-3 font-ap-mono text-[11px] leading-relaxed text-[#64748B]">
                  Industry categories here are navigation and query aids only, not market proof.
                </p>
                <ul className="mt-3 flex flex-wrap gap-x-3 gap-y-2 font-ap-mono text-[10px] text-[#64748B]">
                  {ACQUISITION_CATEGORIES.map((category) => (
                    <li key={category}>{category}</li>
                  ))}
                </ul>
                <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 font-ap-mono text-[11px]">
                  <Link href="/intelligence/report?sample=1" className="text-[#172B50] underline decoration-[#CBD5E1] underline-offset-4 transition-colors hover:text-[#3157D5]">
                    Honest fictional sample
                  </Link>
                </div>
                <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-2 font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#64748B]">
                  {REPORT_CATEGORIES.map((category) => (
                    <li key={category}>{category}</li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="ap-section ap-surface-white">
        <div className="ap-container grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
          <Reveal>
            <p className="ap-label">Report preview</p>
            <h2 className="ap-section-heading mt-5">Opportunity and competitive analysis, shown as structure.</h2>
            <p className="ap-section-intro">
              This preview shows the shape of the report, not a result. It is interpretation-only; real figures appear only when a dated public source supports them.
            </p>
            <p className="mt-4 font-ap-mono text-[11px] leading-relaxed text-[#64748B]">
              No sample statistics, rankings, or market estimates are shown here.
            </p>
          </Reveal>

          <div className="grid gap-4 md:grid-cols-2">
            {PREVIEW_BLOCKS.map((block, index) => (
              <Reveal key={block.label} delay={index * 90} direction="up">
                <article className="h-full rounded-[22px] border border-[#DCE4F1] bg-[#F7F8FA] p-6">
                  <div className="flex items-start justify-between gap-4 border-b border-[#E3E8EF] pb-4">
                    <div>
                      <p className="ap-label">{block.label}</p>
                      <p className="mt-2 font-ap-display text-[24px] font-semibold tracking-[-0.02em] text-[#101827]">
                        Example structure
                      </p>
                    </div>
                    <span className="rounded-sm border border-[#DCE4F1] bg-white px-2 py-1 font-ap-mono text-[10px] uppercase tracking-[0.12em] text-[#64748B]">
                      {block.status}
                    </span>
                  </div>
                  <dl className="mt-5 space-y-4">
                    {block.rows.map((row) => (
                      <div key={row.term} className="grid gap-1">
                        <dt className="font-ap-mono text-[10px] uppercase tracking-[0.12em] text-[#64748B]">{row.term}</dt>
                        <dd className="text-[14px] leading-7 text-[#172B50]">{row.value}</dd>
                      </div>
                    ))}
                  </dl>
                  <p className="mt-5 border-t border-[#E3E8EF] pt-4 font-ap-mono text-[10px] leading-relaxed text-[#64748B]">
                    Interpretation only. No invented statistics.
                  </p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="ap-section ap-surface-grey">
        <div className="ap-container">
          <Reveal className="max-w-3xl">
            <p className="ap-label">Evidence and confidence</p>
            <h2 className="ap-section-heading mt-5">Every claim carries its receipt.</h2>
            <p className="ap-section-intro">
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
                <div className="h-full rounded-[22px] border border-[#DCE4F1] bg-white p-6">
                  <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-[#64748B]">0{index + 1}</p>
                  <h3 className="mt-4 font-ap-display text-[28px] font-semibold tracking-[-0.02em] text-[#101827]">{item.title}</h3>
                  <p className="mt-3 text-[14px] leading-7 text-[#64748B]">{item.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="ap-section ap-surface-white">
        <div className="ap-container">
          <Reveal className="max-w-3xl">
            <p className="ap-label">Data custody</p>
            <h2 className="ap-section-heading mt-5">Clear boundaries before you type.</h2>
          </Reveal>
          <div className="mt-10 grid gap-px border border-[#DCE4F1] bg-[#DCE4F1] sm:grid-cols-2">
            {[
              {
                label: 'Your privacy boundary',
                body: "The hosted taxonomy category and geography are sent to our server, which opens a short-lived research session with the hosted worker. Other wording you type stays in this site&apos;s report URL and is sent to our server when that page loads; it is request context, not research evidence. The browser holds only a signed, short-lived session cookie. Telemetry carries the event name and page path, never your answers.",
              },
              {
                label: 'What is recorded',
                body: 'First-party counts of how visitors move through the public site, stored in our own event table. No third-party analytics vendor is wired into this site.',
              },
              {
                label: 'What is never stored',
                body: 'CVV, passwords, API keys and raw credentials are never persisted. The preview does not inspect your website or observe shoppers.',
              },
              {
                label: 'Where this can go next',
                body: 'Open an account when you are ready to publish capabilities and review governed decisions from your own rows. Drafts stay drafts until the hosted path publishes them.',
              },
            ].map((item) => (
              <div key={item.label} className="bg-white p-6 sm:p-8">
                <p className="ap-label">{item.label}</p>
                <p className="mt-4 text-[14px] leading-7 text-[#64748B]">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="industry-categories-heading" className="ap-section ap-surface-offwhite">
        <div className="ap-container">
          <div className="max-w-3xl">
            <p className="ap-label">Not sure what to type?</p>
            <h2 id="industry-categories-heading" className="mt-5 font-ap-display text-[clamp(2rem,3.6vw,3rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-[#101827]">
              Eight example categories, no conclusions attached
            </h2>
            <p className="mt-5 text-[15px] leading-7 text-[#64748B]">
              These are example categories for the question above, not selectable answers. They are navigation and query aids only, with no market figures, adoption rates, forecasts or claims about any company. Type your own in the form.
            </p>
          </div>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {ACQUISITION_CATEGORIES.map((category) => (
              <li key={category} className="rounded-[16px] border border-[#DCE4F1] bg-white px-4 py-4">
                <span className="font-ap-mono text-[12px] text-[#64748B]">{category}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-t border-[#E3E8EF] bg-white">
        <div className="ap-container py-16 sm:py-20">
          <FiveLensCoverage />
        </div>
      </section>
    </div>
  )
}
