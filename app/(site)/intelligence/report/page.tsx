import type { Metadata } from 'next'
import { AnswerJourney } from '@/components/intel/answer-journey'
import { FiveLensCoverage, ReportViewTracker } from '@/components/intel/five-lens-coverage'
import { ReportView } from '@/components/intel/report-view'
import { RequestCoverage } from '@/components/intel/report-coverage'
import { TrackedCta } from '@/components/landing/tracked-cta'
import { buildSampleReport } from '@/lib/intelligence/sample'
import { buildSourcedReport } from '@/lib/intelligence/research-report'
import { profileFromParams } from '@/lib/intelligence/types'
import { resolveRequestTenant } from '@/lib/tenant-server'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Intelligence preview',
  description: 'A research report built from connected public providers, or an explicitly flagged fictional sample.',
  alternates: { canonical: '/intelligence' },
  robots: { index: false, follow: false },
}

type SearchParams = Record<string, string | string[] | undefined>

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value
}

export default async function ReportPage({ searchParams }: { searchParams: SearchParams }) {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(searchParams)) {
    const v = first(value)
    if (typeof v === 'string') params.set(key, v)
  }
  const query = params.toString()
  const reportHref = query.length > 0 ? `/intelligence/report?${query}` : '/intelligence/report'
  const editHref = query.length > 0 ? `/intelligence?${query}` : '/intelligence'
  const profile = profileFromParams(params)

  // The dashboard link is decided on the server from the session and selected
  // workspace. A public URL never carries a tenant id or a redirect target.
  let dashboardHref = `/login?next=${encodeURIComponent(reportHref)}`
  let dashboardLabel = 'Sign in to continue'
  try {
    const tenant = await resolveRequestTenant()
    if (tenant.active.status === 'active') {
      dashboardHref = '/'
      dashboardLabel = 'Return to dashboard'
    } else if (tenant.userId !== null) {
      dashboardHref = '/select-workspace?next=%2F'
      dashboardLabel = 'Choose a workspace'
    }
  } catch {
    // A failed session read is not a claim about the visitor; sign-in stays the
    // honest destination.
  }

  // Only an explicit ?sample=1 reaches the FICTIONAL SAMPLE builder; a real
  // profile never falls back to invented figures when a provider is missing.
  const report = searchParams.sample === '1' ? buildSampleReport(profile) : await buildSourcedReport(profile)

  return (
    <div className="space-y-12">
      <ReportViewTracker />
      <section className="panel-strong p-7 shadow-card sm:p-10" aria-labelledby="review-boundary-heading">
        <div className="flex flex-wrap items-center gap-3">
          <span className="h-px w-8 bg-amber/70" aria-hidden="true" />
          <p className="label">Proof boundary</p>
        </div>
        <h2
          id="review-boundary-heading"
          className="mt-5 font-display text-[clamp(1.8rem,3.4vw,2.5rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-bone"
        >
          A real review begins with a live site
        </h2>
        <p className="mt-4 max-w-[72ch] font-display text-[18px] leading-relaxed text-bone-dim">
          No plausible result is shown from text alone.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <TrackedCta href="/intelligence" event="report_open_preview" className="btn px-4 py-2.5">
            Open intelligence preview
          </TrackedCta>
          <TrackedCta href="/capabilities" event="report_review_rules" className="btn px-4 py-2.5">
            Review draft rules
          </TrackedCta>
          <TrackedCta
            href={dashboardHref}
            event="report_open_dashboard"
            aria-label={dashboardLabel}
            className="btn btn-primary px-4 py-2.5"
          >
            {dashboardLabel}
          </TrackedCta>
        </div>
        <p className="mt-6 max-w-[80ch] font-mono text-[11px] leading-relaxed text-bone-faint">
          This preview reads public sources and your stated answers. Nothing here is enabled, published, or
          executed from this page.
        </p>
      </section>
      <ReportView
        report={report}
        sampleLabel="FICTIONAL SAMPLE"
        trackGenerated
        arrival={
          <>
            <AnswerJourney />
            <RequestCoverage report={report} />
            <FiveLensCoverage report={report} />
          </>
        }
        previewActions={{
          editHref,
          reportHref,
          dashboardHref,
          dashboardLabel,
          installHref: '/install',
        }}
      />
    </div>
  )
}
