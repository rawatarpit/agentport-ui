import type { Metadata } from 'next'
import Link from 'next/link'
import { IntelForm } from '@/components/intel/intel-form'
import { FiveLensCoverage } from '@/components/intel/five-lens-coverage'
import { TrackedCta } from '@/components/landing/tracked-cta'
import { profileFromParams } from '@/lib/intelligence/types'

export const metadata: Metadata = {
  metadataBase: new URL('https://agentport.relayforge.in'),
  title: 'Industry intelligence — five lenses for an AI-era industry question',
  description:
    'Frame an industry question across five evidence lenses. Gaps render unknown, and no AI traffic or search visibility measurement is claimed.',
  alternates: { canonical: '/intelligence' },
  openGraph: {
    title: 'Industry intelligence — five lenses for an AI-era industry question',
    description:
      'Frame an industry question across five evidence lenses. Gaps render unknown, and no AI traffic or search visibility measurement is claimed.',
    type: 'website',
    siteName: 'AgentPort',
    url: 'https://agentport.relayforge.in/intelligence',
  },
  twitter: {
    card: 'summary',
    title: 'Industry intelligence — five lenses for an AI-era industry question',
    description:
      'Frame an industry question across five evidence lenses. Gaps render unknown, and no AI traffic or search visibility measurement is claimed.',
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

const PREVIEW_STEPS = [
  { n: '01', label: 'Name the decision' },
  { n: '02', label: 'Set the boundary' },
  { n: '03', label: 'See the proof' },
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
    <div className="mx-auto w-full max-w-[1200px] space-y-20 px-5 pb-24 pt-12 sm:px-8 sm:pt-20">
      {/* Cover: one promise, one action, then the first question. */}
      <header className="mx-auto max-w-3xl space-y-7 text-center">
        <div className="flex items-center justify-center gap-3">
          <span className="h-px w-8 bg-amber/70" aria-hidden="true" />
          <p className="label">Industry intelligence</p>
          <span className="h-px w-8 bg-amber/70" aria-hidden="true" />
        </div>
        <h1 className="text-balance font-display text-[clamp(2.25rem,5vw,3.5rem)] font-semibold leading-[1.02] tracking-[-0.04em] text-bone">
          Start with one decision
        </h1>
        <p className="prose-bone mx-auto max-w-[62ch] text-[15px]">
          Understand how AI is changing your industry. Nine questions scope the question across five evidence
          lenses; every lens shows its source, date, geography, definition and limitations. Where nothing is
          connected, it says unknown — never zero.
        </p>

        <ol className="panel mx-auto grid max-w-2xl gap-0 divide-y divide-ink-line/70 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {PREVIEW_STEPS.map((step) => (
            <li key={step.n} className="p-5 sm:p-6">
              <span className="font-mono text-[12px] uppercase tracking-[0.12em] text-bone-faint">{step.n}</span>
              <p className="mt-3 font-display text-[17px] font-semibold tracking-[-0.02em] text-bone">
                {step.label}
              </p>
            </li>
          ))}
        </ol>

        <div className="panel-muted mx-auto max-w-2xl rounded-[22px] p-5 text-left sm:p-6">
          <label htmlFor="question" className="label">
            Your question
          </label>
          <input
            id="question"
            name="question"
            type="text"
            className="input mt-3"
            placeholder="What decision are you trying to understand?"
            autoComplete="off"
          />
          <p className="mt-3 font-mono text-[11px] leading-relaxed text-bone-faint">
            A note for yourself. The guided questions below are what the preview uses.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <TrackedCta href="#preview-form" event="intelligence_continue" className="btn btn-primary px-5 py-2.5">
            Start your preview
          </TrackedCta>
          <Link href="/intelligence/report?sample=1" className="btn px-5 py-2.5">
            Explore fictional sample
          </Link>
        </div>
        <p className="font-mono text-[11px] uppercase tracking-[0.12em] leading-relaxed text-bone-faint">
          9 questions · no account needed · nothing executes
        </p>
        <p className="mx-auto max-w-[62ch] font-mono text-[11px] leading-relaxed text-bone-faint">
          No AI traffic or search visibility measurement exists in this preview. Opening it enables, approves or
          executes nothing.
        </p>
      </header>

      <div id="preview-form" className="scroll-mt-24 mx-auto max-w-3xl">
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
              Your answers travel in the report URL to our server. The preview saves no profile or report
              rows; telemetry carries the event name and page path, never your answers.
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
