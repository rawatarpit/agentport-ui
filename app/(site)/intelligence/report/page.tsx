import type { Metadata } from 'next'
import Link from 'next/link'
import { AnswerJourney } from '@/components/intel/answer-journey'
import { FiveLensCoverage, ReportViewTracker } from '@/components/intel/five-lens-coverage'
import { ReportView } from '@/components/intel/report-view'
import { HostedReportRunner } from '@/components/intel/hosted-report-runner'
import { RequestCoverage } from '@/components/intel/report-coverage'
import { TrackedCta } from '@/components/landing/tracked-cta'
import { Reveal } from '@/components/marketing/reveal'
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
        <div className="bg-ap-bone text-ap-text">
          <div className="ap-container py-16 sm:py-20">
            <div className="ap-panel mx-auto max-w-2xl bg-white p-8 text-center sm:p-10">
              <p className="ap-label">Research request</p>
              <p className="mt-4 font-ap-display text-[28px] font-semibold tracking-[-0.03em] text-ap-ink">
                That research request id is not valid.
              </p>
              <p className="mt-3 font-ap-body text-[14px] leading-[1.75] text-ap-text-dim">
                Check the link or start a new brief from the intelligence page.
              </p>
              <Link href="/intelligence" className="ap-btn ap-btn-primary mt-6 inline-flex">
                Start a new brief
              </Link>
            </div>
          </div>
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
      <div className="bg-ap-bone text-ap-text">
        <div className="ap-container space-y-8 py-12 sm:py-16">
          <Reveal className="max-w-3xl space-y-4">
            <div className="flex items-center gap-3">
              <span className="h-px w-10 bg-ap-brand" aria-hidden="true" />
              <p className="ap-label">Hosted research brief</p>
            </div>
            <h1 className="font-ap-display text-[clamp(2rem,4.5vw,3.5rem)] font-semibold leading-[1.02] tracking-[-0.04em] text-ap-ink">
              A live research request, shown with its limits.
            </h1>
            <p className="max-w-[68ch] font-ap-body text-[15px] leading-[1.8] text-ap-text-dim">
              This page reads the hosted request record. It does not publish, approve, or execute anything.
            </p>
          </Reveal>
          <HostedReportRunner
            requestId={hostedRequestId}
            claimRequested={first(searchParams.claim) === '1'}
            signedIn={signedIn}
            canClaim={canClaim}
          />
        </div>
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
    <div className="bg-ap-bone text-ap-text">
      <div className="ap-container space-y-10 py-12 sm:py-16">
        <ReportViewTracker />

        <Reveal className="grid gap-8 border-b border-ap-line pb-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-end">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="h-px w-10 bg-ap-brand" aria-hidden="true" />
              <p className="ap-label">Intelligence preview</p>
            </div>
            <p className="font-ap-display text-[clamp(2rem,4.5vw,3.75rem)] font-semibold leading-[1.0] tracking-[-0.045em] text-ap-ink">
              Research document
            </p>
            <p className="max-w-[66ch] font-ap-body text-[16px] leading-[1.8] text-ap-text-dim">
              A sourced brief built from your answers and connected public providers. Evidence is dated, gaps stay unknown, and no action is enabled from this page.
            </p>
          </div>
          <div className="ap-panel bg-white p-6">
            <p className="ap-label">Document metadata</p>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <dt className="font-ap-mono text-[10px] uppercase tracking-[0.12em] text-ap-text-dim">Mode</dt>
                <dd className="mt-1 font-ap-body text-[14px] text-ap-text">{searchParams.sample === '1' ? 'Fictional sample' : 'Sourced preview'}</dd>
              </div>
              <div>
                <dt className="font-ap-mono text-[10px] uppercase tracking-[0.12em] text-ap-text-dim">Decision scope</dt>
                <dd className="mt-1 font-ap-body text-[14px] text-ap-text">{profile.industry || profile.subIndustry || 'Set by your answers'}</dd>
              </div>
              <div>
                <dt className="font-ap-mono text-[10px] uppercase tracking-[0.12em] text-ap-text-dim">Geography</dt>
                <dd className="mt-1 font-ap-body text-[14px] text-ap-text">{profile.geography || profile.country || 'Set by your answers'}</dd>
              </div>
              <div>
                <dt className="font-ap-mono text-[10px] uppercase tracking-[0.12em] text-ap-text-dim">Evidence rule</dt>
                <dd className="mt-1 font-ap-body text-[14px] text-ap-text">Dated source or unknown</dd>
              </div>
            </dl>
          </div>
        </Reveal>

        <section className="ap-panel bg-white p-5 sm:p-6" aria-labelledby="review-boundary-heading">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-3">
            <div>
              <p className="ap-label">Proof boundary</p>
              <h2 id="review-boundary-heading" className="mt-2 font-ap-display text-[28px] font-semibold leading-tight tracking-[-0.02em] text-ap-ink">
                A real review begins with a live site
              </h2>
            </div>
            <p className="font-ap-display text-[18px] leading-relaxed text-ap-text-dim">
              No plausible result is shown from text alone.
            </p>
          </div>
          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 font-ap-mono text-[11px]">
            <TrackedCta href="/intelligence" event="report_open_preview" className="inline-flex items-center text-ap-text underline decoration-ap-line underline-offset-4 transition-colors hover:text-ap-brand">
              Open intelligence preview
            </TrackedCta>
            <TrackedCta href="/capabilities" event="report_review_rules" className="inline-flex items-center text-ap-text underline decoration-ap-line underline-offset-4 transition-colors hover:text-ap-brand">
              Review draft rules
            </TrackedCta>
            <TrackedCta href={dashboardHref} event="report_open_dashboard" aria-label={dashboardLabel} className="inline-flex items-center text-ap-text underline decoration-ap-line underline-offset-4 transition-colors hover:text-ap-brand">
              {dashboardLabel}
            </TrackedCta>
          </div>
          <p className="mt-4 max-w-[80ch] font-ap-mono text-[11px] leading-relaxed text-ap-text-dim">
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
    </div>
  )
}
