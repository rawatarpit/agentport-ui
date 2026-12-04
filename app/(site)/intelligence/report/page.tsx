import type { Metadata } from 'next'
import Link from 'next/link'
import { AnswerJourney } from '@/components/intel/answer-journey'
import { FiveLensCoverage, ReportViewTracker } from '@/components/intel/five-lens-coverage'
import { ReportView } from '@/components/intel/report-view'
import { HostedReportRunner } from '@/components/intel/hosted-report-runner'
import { RequestCoverage } from '@/components/intel/report-coverage'
import { TrackedCta } from '@/components/landing/tracked-cta'
import { buildSampleReport } from '@/lib/intelligence/sample'
import { buildSourcedReport } from '@/lib/intelligence/research-report'
import { profileFromParams } from '@/lib/intelligence/types'
import { resolveRequestTenant } from '@/lib/tenant-server'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Intelligence preview',
  description: 'A hosted research brief, a report from connected public providers, or an explicitly flagged fictional sample.',
  alternates: { canonical: '/intelligence' },
  robots: { index: false, follow: false },
}

type SearchParams = Record<string, string | string[] | undefined>

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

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
  const hostedRequestId = first(searchParams.requestId)

  if (hostedRequestId) {
    if (!UUID.test(hostedRequestId)) {
      return (
        <div className="panel p-8 text-center">
          <p className="text-bone">That research request id is not valid.</p>
          <Link href="/intelligence" className="link mt-3 inline-block">
            Start a new brief
          </Link>
        </div>
      )
    }
    // These booleans only choose which CTA to render. The claim route re-reads
    // the session, role and custody before writing anything.
    let signedIn = false
    let canClaim = false
    try {
      const tenant = await resolveRequestTenant()
      signedIn = tenant.active.status === 'active'
      canClaim =
        tenant.active.status === 'active' &&
        (tenant.active.membership.role === 'owner' || tenant.active.membership.role === 'admin')
    } catch {
      // A failed session read is not an identity claim; the sign-in path stays.
    }
    return (
      <div className="mx-auto w-full max-w-[1100px] space-y-8 px-5 pb-24 pt-12 sm:px-8">
        <HostedReportRunner
          requestId={hostedRequestId}
          claimRequested={first(searchParams.claim) === '1'}
          signedIn={signedIn}
          canClaim={canClaim}
        />
      </div>
    )
  }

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
      <section className="panel p-5 sm:p-6" aria-labelledby="review-boundary-heading">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
          <div>
            <p className="label">Proof boundary</p>
            <h2 id="review-boundary-heading" className="mt-2 font-display text-[22px] leading-tight text-bone">
              A real review begins with a live site
            </h2>
          </div>
          <p className="font-display text-[16px] leading-relaxed text-bone-dim">
            No plausible result is shown from text alone.
          </p>
        </div>
        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 font-mono text-[11px]">
          <TrackedCta href="/intelligence" event="report_open_preview" className="link">
            Open intelligence preview
          </TrackedCta>
          <TrackedCta href="/capabilities" event="report_review_rules" className="link">
            Review draft rules
          </TrackedCta>
          <TrackedCta href={dashboardHref} event="report_open_dashboard" aria-label={dashboardLabel} className="link">
            {dashboardLabel}
          </TrackedCta>
        </div>
        <p className="mt-3 max-w-[80ch] font-mono text-[11px] leading-relaxed text-bone-faint">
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
