'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { HostedReportView } from '@/components/intel/hosted-report-view'
import { ResearchWaitingPanel } from '@/components/intel/research-waiting'
import { Callout } from '@/components/ui/callout'
import { isHostedReport, type HostedReport } from '@/lib/intelligence/types'
import type { PublicHostedJobStatus } from '@/lib/intelligence/hosted-public'
import { isWaitingStatus, stageIndexFor, type WaitingStatus } from '@/lib/intelligence/waiting'

type JobResponse = {
  requestId?: string
  status?: PublicHostedJobStatus
  report?: HostedReport
  reason?: string
}

type SessionResponse = {
  status?: string
  upstream?: 'absent' | 'confirmed' | 'unavailable'
  reason?: string
}

type ClaimResponse = {
  status?: string
  savedReportId?: string
  alreadySaved?: boolean
  reason?: string
  code?: string
}

type ClaimState = 'idle' | 'saving' | 'saved' | 'error'

const ACTIVE_STATUSES = new Set<PublicHostedJobStatus>(['queued', 'claimed', 'running'])
const VALID_STATUSES = new Set<PublicHostedJobStatus>([
  'queued',
  'claimed',
  'running',
  'completed',
  'failed',
  'exhausted',
])

export function HostedReportRunner({
  requestId,
  profileBrief = false,
  claimRequested = false,
  signedIn = false,
  canClaim = false,
}: {
  requestId: string
  profileBrief?: boolean
  claimRequested?: boolean
  signedIn?: boolean
  canClaim?: boolean
}) {
  const [status, setStatus] = useState<WaitingStatus>('connecting')
  const [elapsed, setElapsed] = useState(0)
  const [furthestStage, setFurthestStage] = useState(-1)
  const [report, setReport] = useState<HostedReport | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [revoked, setRevoked] = useState(false)
  const [revokeMessage, setRevokeMessage] = useState<string | null>(null)
  const [revokeUnconfirmed, setRevokeUnconfirmed] = useState(false)
  const [claimState, setClaimState] = useState<ClaimState>('idle')
  const [claimMessage, setClaimMessage] = useState<string | null>(null)
  const [claimAuthRequired, setClaimAuthRequired] = useState(false)
  const [claimCanRetry, setClaimCanRetry] = useState(false)
  const [savedReportId, setSavedReportId] = useState<string | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const revokedRef = useRef(false)
  const claimAttemptFor = useRef<string | null>(null)
  const claimInFlight = useRef(false)

  const load = useCallback(async () => {
    if (revokedRef.current) return false
    try {
      const res = await fetch(`/api/intelligence/public/job?id=${encodeURIComponent(requestId)}${profileBrief ? '&profile=1' : ''}`, {
        cache: 'no-store',
      })
      const body = (await res.json().catch(() => ({}))) as JobResponse
      if (revokedRef.current) return false
      if (!res.ok) {
        setError(
          res.status === 401
            ? 'This browser link has expired or was ended. The hosted report may still exist; only start a new request if you need fresh research.'
            : typeof body.reason === 'string'
              ? body.reason
              : 'The research job could not be read.',
        )
        setStatus('unknown')
        return false
      }
      const nextStatus = body.status && VALID_STATUSES.has(body.status) ? body.status : null
      if (!nextStatus) {
        setError('The hosted worker did not return a usable job status.')
        setStatus('unknown')
        return false
      }
      setStatus(nextStatus)
      setError(null)
      const stage = stageIndexFor(nextStatus)
      if (stage >= 0) setFurthestStage((prev) => Math.max(prev, stage))
      if (nextStatus === 'completed' && isHostedReport(body.report)) {
        setReport(body.report)
        return false
      }
      if (nextStatus === 'completed') {
        setError('The hosted worker returned a completed job without a readable report.')
        return false
      }
      if (nextStatus === 'failed' || nextStatus === 'exhausted') {
        setError(
          nextStatus === 'failed'
            ? 'The hosted worker could not complete this research. No partial result is shown.'
            : 'The hosted worker stopped retrying this research. No partial result is shown.',
        )
        return false
      }
      return ACTIVE_STATUSES.has(nextStatus)
    } catch {
      if (revokedRef.current) return false
      setError('The research job could not be read. No result is invented in its place.')
      setStatus('unknown')
      return false
    }
  }, [profileBrief, requestId])

  useEffect(() => {
    let cancelled = false
    const tick = async () => {
      const keepPolling = await load()
      if (cancelled || revokedRef.current) return
      if (keepPolling) timer.current = setTimeout(tick, 2500)
    }
    void tick()
    return () => {
      cancelled = true
      if (timer.current) clearTimeout(timer.current)
    }
  }, [load])

  // Count how long this page has been watching. It is a factual clock for the
  // reader, not a completion estimate: the worker never reports a percentage.
  useEffect(() => {
    if (!isWaitingStatus(status)) return
    const id = setInterval(() => setElapsed((seconds) => seconds + 1), 1000)
    return () => clearInterval(id)
  }, [status])

  const claimReport = useCallback(async () => {
    if (!report || revokedRef.current || claimInFlight.current) return
    claimInFlight.current = true
    setClaimState('saving')
    setClaimMessage(null)
    setClaimAuthRequired(false)
    setClaimCanRetry(false)
    try {
      // The body carries only the public request id. Tenant, role, custody and
      // prospect ownership are resolved by the route, never by this component.
      const res = await fetch('/api/intelligence/member/saved-reports/claim', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ requestId }),
      })
      const body = (await res.json().catch(() => ({}))) as ClaimResponse
      if (!res.ok || body.status !== 'ok' || typeof body.savedReportId !== 'string') {
        const prospectRejected = typeof body.code === 'string' && body.code.startsWith('prospect_session_')
        setClaimState('error')
        setClaimAuthRequired(res.status === 401 && !prospectRejected)
        setClaimCanRetry(res.status >= 500 || res.status === 409 || res.status === 429)
        setClaimMessage(
          typeof body.reason === 'string' ? body.reason : 'The report could not be saved. Nothing was written.',
        )
        return
      }
      setSavedReportId(body.savedReportId)
      setClaimState('saved')
      setClaimMessage(body.alreadySaved ? 'This report was already in your workspace.' : 'Saved to your workspace.')
    } catch {
      setClaimState('error')
      setClaimCanRetry(true)
      setClaimMessage('The report could not be saved. Nothing was written.')
    } finally {
      claimInFlight.current = false
    }
  }, [report, requestId])

  useEffect(() => {
    if (profileBrief || !claimRequested || !canClaim || !report || revokedRef.current) return
    if (claimAttemptFor.current === requestId) return
    claimAttemptFor.current = requestId
    void claimReport()
  }, [profileBrief, canClaim, claimRequested, claimReport, report, requestId])

  const revoke = useCallback(async () => {
    revokedRef.current = true
    if (timer.current) {
      clearTimeout(timer.current)
      timer.current = null
    }
    setError(null)
    setRevokeMessage(null)
    setRevokeUnconfirmed(false)
    try {
      const res = await fetch('/api/intelligence/public/session', { method: 'DELETE' })
      const body = (await res.json().catch(() => ({}))) as SessionResponse
      if (!res.ok || body.status !== 'ok') {
        setRevokeMessage(
          typeof body.reason === 'string'
            ? body.reason
            : 'The browser session link was not confirmed as ended. Reload to check.',
        )
        return
      }
      setRevoked(true)
      setReport(null)
      // Keep the headline consistent with the callout: the browser link is
      // gone, so no job status is being claimed here.
      setStatus('unknown')
      const confirmed = body.upstream === 'confirmed'
      setRevokeUnconfirmed(!confirmed)
      setRevokeMessage(
        body.upstream === 'absent'
          ? 'No hosted session was present to revoke. The browser link is gone.'
          : confirmed
            ? 'The browser session link is gone and hosted revocation was confirmed.'
            : 'The browser session link is gone. The hosted worker could not confirm revocation.',
      )
    } catch {
      setRevokeUnconfirmed(true)
      setRevokeMessage('The browser session link could not be ended. Reload to check.')
    }
  }, [])

  const claimNext = `/intelligence/report?requestId=${encodeURIComponent(requestId)}&claim=1`
  const loginHref = `/login?next=${encodeURIComponent(claimNext)}`
  const signupHref = `/signup?next=${encodeURIComponent(claimNext)}`

  if (report) {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link href="/intelligence" className="link">
            Start another brief
          </Link>
          {!profileBrief && <Link href="/install" className="link">
            Continue to installation
          </Link>}
          <button type="button" onClick={revoke} className="btn btn-secondary px-4 py-2.5">
            End this research session
          </button>
        </div>
        {claimState === 'saved' && savedReportId ? (
          <Callout tone="info" title="Report saved">
            {claimMessage}{' '}
            <Link href={`/insights/saved/${encodeURIComponent(savedReportId)}`} className="link">
              Open the saved report
            </Link>
            .
          </Callout>
        ) : null}
        {claimState === 'saving' ? (
          <Callout tone="info" title="Saving report">
            Copying the completed report into your active workspace. The browser is not deciding what is saved.
          </Callout>
        ) : null}
        {claimState === 'error' && claimMessage ? (
          <Callout tone="warning" title="Report not saved">
            {claimMessage}
            {claimAuthRequired ? (
              <span className="mt-2 block font-mono text-[11px]">
                <Link href={loginHref} className="link">
                  Sign in to save
                </Link>
                {' · '}
                <Link href={signupHref} className="link">
                  Create an account
                </Link>
              </span>
            ) : signedIn && canClaim && claimCanRetry ? (
              <span className="mt-2 block font-mono text-[11px]">
                <button type="button" className="link" onClick={claimReport}>
                  Try saving again
                </button>
              </span>
            ) : null}
          </Callout>
        ) : null}
        {!profileBrief && claimState === 'idle' ? (
          signedIn && canClaim ? (
            <div className="panel p-4">
              <p className="text-[13px] leading-relaxed text-bone-dim">
                This report belongs to this browser session. Save a copy to your active workspace so you can reopen it
                after the browser link expires.
              </p>
              <button type="button" onClick={claimReport} className="btn btn-primary mt-3 px-4 py-2.5">
                Save this report to your workspace
              </button>
            </div>
          ) : signedIn ? (
            <div className="panel p-4">
              <p className="text-[13px] leading-relaxed text-bone-dim">
                Only workspace owners and admins can save this report. Ask an owner or admin in your workspace to save
                it.
              </p>
            </div>
          ) : (
            <div className="panel p-4">
              <p className="text-[13px] leading-relaxed text-bone-dim">
                Sign in or create an account to save this completed report to a workspace. The server verifies the
                browser session and your workspace role; the link alone does not grant access.
              </p>
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 font-mono text-[11px]">
                <Link href={loginHref} className="link">
                  Sign in to save
                </Link>
                <Link href={signupHref} className="link">
                  Create an account and save
                </Link>
              </div>
            </div>
          )
        ) : null}
        {revoked && revokeMessage ? (
          <Callout
            tone="info"
            title={revokeUnconfirmed ? 'Browser link removed; hosted revocation unconfirmed' : 'Research session ended'}
          >
            {revokeMessage} Reopening this URL will not restore the local session link.
          </Callout>
        ) : null}
        {!revoked && revokeMessage ? (
          <Callout tone="warning" title="Research session not ended">
            {revokeMessage}
          </Callout>
        ) : null}
        {profileBrief ? <ConversationReport report={report} /> : <HostedReportView report={report} />}
      </div>
    )
  }

  return (
    <ResearchWaitingPanel
      requestId={requestId}
      status={status}
      elapsedSeconds={elapsed}
      furthestStage={furthestStage}
    >
      {error ? (
        <Callout tone="warning" title="Research could not be shown">
          {error}
        </Callout>
      ) : null}
      {revokeMessage ? (
        <Callout
          tone={revoked ? 'info' : 'warning'}
          title={
            revoked && revokeUnconfirmed
              ? 'Browser link removed; hosted revocation unconfirmed'
              : revoked
                ? 'Research session ended'
                : 'Research session not ended'
          }
        >
          {revokeMessage}
        </Callout>
      ) : null}
      <div className="flex flex-wrap gap-x-5 gap-y-2 font-mono text-[11px]">
        <Link href="/intelligence" className="link">
          Start over
        </Link>
        <button type="button" onClick={revoke} className="link">
          End this research session
        </button>
      </div>
    </ResearchWaitingPanel>
  )
}

function ConversationReport({ report }: { report: HostedReport }) {
  const sections = report.legacySections ?? []
  return (
    <article className="mx-auto max-w-4xl space-y-5 text-[#101827]">
      <header className="border-b border-[#DCE4F1] pb-6">
        <p className="ap-label">AI shopping intelligence</p>
        <h1 className="mt-3 font-ap-display text-4xl font-semibold">{report.profileLabel} · {report.industry}</h1>
        <p className="mt-2 text-sm capitalize">{report.geography?.replaceAll('_', ' ')} · {report.generatedAt?.slice(0, 10)}</p>
      </header>
      {sections.map((section) => (
        <section key={section.id} className="rounded-2xl border border-[#DCE4F1] bg-white p-6">
          <h2 className="text-xl font-semibold">{typeof section.title === 'string' ? section.title : section.id}</h2>
          <ul className="mt-3 divide-y divide-[#EDF1F6] text-[15px] leading-6">
            {Array.isArray(section.claims) ? section.claims.map((claim, i) =>
              claim && typeof claim === 'object' && !Array.isArray(claim) && typeof claim.text === 'string'
                ? <li key={i} className="py-2">{claim.text}</li> : null,
            ) : null}
          </ul>
        </section>
      ))}
      <footer className="space-y-2 text-sm leading-6 text-[#46556B]">
        <h2 className="font-semibold text-[#101827]">Sources and limits</h2>
        {report.limitations.map((line, i) => typeof line === 'string' ? <p key={i}>{line}</p> : null)}
        <p>{Array.from(new Set(report.sources.flatMap((item) => item && typeof item === 'object' && !Array.isArray(item)
          && typeof item.sourceName === 'string' ? [item.sourceName] : []))).join(' · ')}</p>
        {report.sources.some((item) => item && typeof item === 'object' && !Array.isArray(item) && item.sourceName === 'WildChat-1M public conversation corpus')
          ? <a className="underline" href="https://huggingface.co/datasets/allenai/WildChat-1M">WildChat-1M · Zhao et al. (2024) · Allen Institute for AI · ODC-By</a> : null}
      </footer>
    </article>
  )
}
