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
  description: 'A hosted research brief built from your answers and connected public providers, with dated evidence and unknowns shown clearly.',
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
        <div className="bg-[#F7F8FA] text-[#101827]">
          <div className="ap-container py-16 sm:py-20">
            <div className="mx-auto max-w-2xl rounded-[24px] border border-[#DCE4F1] bg-white p-8 text-center sm:p-10">
              <p className="ap-label">Research request</p>
              <p className="mt-4 font-ap-display text-[30px] font-semibold tracking-[-0.03em] text-[#101827]">
                That research request id is not valid.
              </p>
              <p className="mt-3 text-[14px] leading-7 text-[#64748B]">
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
    let signedIn = false
    let canClaim = false
    try {
      const tenant = await resolveRequestTenant()
      signedIn = tenant.active.status === 'active'
      canClaim =
        tenant.active.status === 'active' &&
        (tenant.active.membership.role === 'owner' || tenant.active.membership.role === 'admin')
    } catch {
    }
    return (
      <div className="bg-[#F7F8FA] text-[#101827]">
        <div className="ap-container space-y-8 py-12 sm:py-16">
          {first(searchParams.profile) !== '1' && <Reveal className="max-w-3xl">
            <p className="ap-label">Hosted research brief</p>
            <h1 className="mt-5 font-ap-display text-[clamp(2rem,4.5vw,3.5rem)] font-semibold leading-[1.02] tracking-[-0.04em] text-[#101827]">
              A live research request, shown with its limits.
            </h1>
            <p className="mt-5 max-w-[68ch] text-[16px] leading-[1.8] text-[#64748B]">
              This page reads the hosted request record. It does not publish, approve, or execute anything.
            </p>
          </Reveal>}
          <HostedReportRunner
            profileBrief={first(searchParams.profile) === '1'}
            requestId={hostedRequestId}
            claimRequested={first(searchParams.claim) === '1'}
            signedIn={signedIn}
            canClaim={canClaim}
          />
          {first(searchParams.profile) === '1' && (
            <a href="/intelligence-licences.txt" className="text-xs text-[#46556B] underline print:hidden">Data licences</a>
          )}
        </div>
      </div>
    )
  }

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
  }

  const report = searchParams.sample === '1' ? buildSampleReport(profile) : await buildSourcedReport(profile)

  return (
    <div className="bg-[#F7F8FA] text-[#101827]">
      <div className="ap-container space-y-10 py-12 sm:py-16">
        <ReportViewTracker />

        <Reveal className="grid gap-8 border-b border-[#DCE4F1] pb-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-end">
          <div>
            <p className="ap-label">Intelligence preview</p>
            <p className="mt-5 font-ap-display text-[clamp(2rem,4.5vw,3.75rem)] font-semibold leading-[1.0] tracking-[-0.045em] text-[#101827]">
              Research document
            </p>
            <p className="mt-5 max-w-[66ch] text-[16px] leading-[1.8] text-[#64748B]">
              A sourced brief built from your answers and connected public providers. Evidence is dated, gaps stay unknown, and no action is enabled from this page.
            </p>
          </div>
          <div className="rounded-[24px] border border-[#DCE4F1] bg-white p-6">
            <p className="ap-label">Document metadata</p>
            <dl className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <dt className="font-ap-mono text-[10px] uppercase tracking-[0.12em] text-[#64748B]">Mode</dt>
                <dd className="mt-1 text-[14px] text-[#172B50]">{searchParams.sample === '1' ? 'Structure preview' : 'Sourced preview'}</dd>
              </div>
              <div>
                <dt className="font-ap-mono text-[10px] uppercase tracking-[0.12em] text-[#64748B]">Decision scope</dt>
                <dd className="mt-1 text-[14px] text-[#172B50]">{profile.industry || profile.subIndustry || 'Set by your answers'}</dd>
              </div>
              <div>
                <dt className="font-ap-mono text-[10px] uppercase tracking-[0.12em] text-[#64748B]">Geography</dt>
                <dd className="mt-1 text-[14px] text-[#172B50]">{profile.geography || profile.country || 'Set by your answers'}</dd>
              </div>
              <div>
                <dt className="font-ap-mono text-[10px] uppercase tracking-[0.12em] text-[#64748B]">Evidence rule</dt>
                <dd className="mt-1 text-[14px] text-[#172B50]">Dated source or unknown</dd>
              </div>
            </dl>
          </div>
        </Reveal>

        <section className="rounded-[24px] border border-[#DCE4F1] bg-white p-5 sm:p-6" aria-labelledby="review-boundary-heading">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-3">
            <div>
              <p className="ap-label">Proof boundary</p>
              <h2 id="review-boundary-heading" className="mt-2 font-ap-display text-[28px] font-semibold leading-tight tracking-[-0.02em] text-[#101827]">
                A real review begins with a live site
              </h2>
            </div>
            <p className="font-ap-display text-[18px] leading-relaxed text-[#64748B]">
              No plausible result is shown from text alone.
            </p>
          </div>
          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 font-ap-mono text-[11px]">
            <TrackedCta href="/intelligence" event="report_open_preview" className="inline-flex items-center text-[#172B50] underline decoration-[#CBD5E1] underline-offset-4 transition-colors hover:text-[#3157D5]">
              Open intelligence preview
            </TrackedCta>
            <TrackedCta href="/capabilities" event="report_review_rules" className="inline-flex items-center text-[#172B50] underline decoration-[#CBD5E1] underline-offset-4 transition-colors hover:text-[#3157D5]">
              Review draft rules
            </TrackedCta>
            <TrackedCta href={dashboardHref} event="report_open_dashboard" aria-label={dashboardLabel} className="inline-flex items-center text-[#172B50] underline decoration-[#CBD5E1] underline-offset-4 transition-colors hover:text-[#3157D5]">
              {dashboardLabel}
            </TrackedCta>
          </div>
          <p className="mt-4 max-w-[80ch] font-ap-mono text-[11px] leading-relaxed text-[#64748B]">
            This preview reads public sources and your stated answers. Nothing here is enabled, published, or
            executed from this page.
          </p>
        </section>

        <ReportView
          report={report}
          sampleLabel="STRUCTURE PREVIEW"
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
