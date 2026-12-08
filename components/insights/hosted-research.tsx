'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { HostedReportView } from '@/components/intel/hosted-report-view'
import { Callout } from '@/components/ui/callout'
import { Select, type SelectOption } from '@/components/ui/select'
import {
  isPublicHostedTaxonomy,
  matchHostedGeographyId,
  matchHostedIndustryId,
  type PublicHostedJobStatus,
  type PublicHostedTaxonomy,
} from '@/lib/intelligence/hosted-public'
import { isHostedReport, type HostedReport, type ResearchProfile } from '@/lib/intelligence/types'

type JobResponse = {
  requestId?: string
  status?: PublicHostedJobStatus
  report?: HostedReport
  reason?: string
}

const ACTIVE_STATUSES = new Set<PublicHostedJobStatus>(['queued', 'claimed', 'running'])
const VALID_STATUSES = new Set<PublicHostedJobStatus>([
  'queued',
  'claimed',
  'running',
  'completed',
  'failed',
  'exhausted',
])

function profileForSave(initialProfile: ResearchProfile, industryLabel: string, geographyLabel: string): ResearchProfile {
  return {
    ...initialProfile,
    industry: initialProfile.industry || industryLabel,
    geography: initialProfile.geography || geographyLabel,
    country: initialProfile.country || geographyLabel,
  }
}

export function HostedResearch({ initialProfile }: { initialProfile: ResearchProfile }) {
  const [taxonomy, setTaxonomy] = useState<PublicHostedTaxonomy | null>(null)
  const [industryId, setIndustryId] = useState('')
  const [geographyId, setGeographyId] = useState('')
  const [requestId, setRequestId] = useState<string | null>(null)
  const [status, setStatus] = useState<PublicHostedJobStatus | 'unknown'>('unknown')
  const [report, setReport] = useState<HostedReport | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [notes, setNotes] = useState('')
  const [interpretationSaved, setInterpretationSaved] = useState(false)
  const [reportSaved, setReportSaved] = useState(false)
  const [busy, setBusy] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    let active = true
    // The member create route revalidates against the member taxonomy, so the
    // picker must show that same catalog rather than the public snapshot.
    fetch('/api/intelligence/member/taxonomy', { cache: 'no-store' })
      .then(async (res) => {
        if (!res.ok) return null
        const body: unknown = await res.json()
        return isPublicHostedTaxonomy(body) ? body : null
      })
      .then((body) => {
        if (!active) return
        setTaxonomy(body)
        if (body) {
          setIndustryId((current) => current || matchHostedIndustryId(body, initialProfile.industry) || '')
          setGeographyId(
            (current) => current || matchHostedGeographyId(body, initialProfile.geography || initialProfile.country) || '',
          )
        }
      })
      .catch(() => {
        if (active) setTaxonomy(null)
      })
    return () => {
      active = false
    }
  }, [initialProfile.country, initialProfile.geography, initialProfile.industry])

  const industryOptions: SelectOption[] = useMemo(
    () => [
      { value: '', label: taxonomy ? 'Choose the closest research area' : 'Research categories unavailable' },
      ...(taxonomy?.industries.map((item) => ({ value: item.id, label: item.label })) ?? []),
    ],
    [taxonomy],
  )
  const geographyOptions: SelectOption[] = useMemo(
    () => [
      { value: '', label: taxonomy ? 'Choose the closest research geography' : 'Research geographies unavailable' },
      ...(taxonomy?.geographies.map((item) => ({ value: item.id, label: item.label })) ?? []),
    ],
    [taxonomy],
  )
  const industryLabel = taxonomy?.industries.find((item) => item.id === industryId)?.label ?? null
  const geographyLabel = taxonomy?.geographies.find((item) => item.id === geographyId)?.label ?? null

  const loadJob = useCallback(async (id: string) => {
    try {
      const res = await fetch(`/api/intelligence/member/job?id=${encodeURIComponent(id)}`, { cache: 'no-store' })
      const body = (await res.json().catch(() => ({}))) as JobResponse
      if (!res.ok) {
        setError(typeof body.reason === 'string' ? body.reason : 'The research job could not be read.')
        setStatus('unknown')
        return false
      }
      if (!body.status) {
        setError('The hosted worker did not return a job status.')
        setStatus('unknown')
        return false
      }
      setStatus(body.status)
      setError(null)
      if (body.status === 'completed' && isHostedReport(body.report)) {
        setReport(body.report)
        return false
      }
      if (body.status === 'completed') {
        setError('The hosted worker returned a completed job without a readable report.')
        return false
      }
      if (body.status === 'failed' || body.status === 'exhausted') {
        setError(
          body.status === 'failed'
            ? 'The hosted worker could not complete this research. No partial result is shown.'
            : 'The hosted worker stopped retrying this research. No partial result is shown.',
        )
        return false
      }
      return ACTIVE_STATUSES.has(body.status)
    } catch {
      setError('The research job could not be read. No result is invented in its place.')
      setStatus('unknown')
      return false
    }
  }, [])

  useEffect(() => {
    if (!requestId || report) return
    let cancelled = false
    const tick = async () => {
      const keepPolling = await loadJob(requestId)
      if (cancelled) return
      if (keepPolling) timer.current = setTimeout(tick, 2500)
    }
    void tick()
    return () => {
      cancelled = true
      if (timer.current) clearTimeout(timer.current)
    }
  }, [loadJob, report, requestId])

  const start = useCallback(async () => {
    setError(null)
    setReport(null)
    setRequestId(null)
    setInterpretationSaved(false)
    setReportSaved(false)
    setNotes('')
    if (!industryId || !geographyId) {
      setError('Choose a research category and geography from the hosted taxonomy.')
      return
    }
    setBusy(true)
    try {
      const res = await fetch('/api/intelligence/member/research', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ industryId, geography: geographyId }),
      })
      const body = await res.json().catch(() => ({}))
      if (!res.ok || typeof body.requestId !== 'string') {
        throw new Error(typeof body.reason === 'string' ? body.reason : `Research request failed (${res.status}).`)
      }
      setRequestId(body.requestId)
      setStatus(body.status && VALID_STATUSES.has(body.status) ? body.status : 'unknown')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'The research request could not be started.')
    } finally {
      setBusy(false)
    }
  }, [geographyId, industryId])

  const saveInterpretation = useCallback(async () => {
    if (!requestId || notes.trim().length === 0) return
    setError(null)
    setBusy(true)
    try {
      const res = await fetch('/api/intelligence/member/interpretation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requestId,
          industryId,
          geography: geographyId,
          notes,
        }),
      })
      const body = await res.json().catch(() => ({}))
      if (!res.ok) {
        throw new Error(typeof body.reason === 'string' ? body.reason : `Interpretation failed (${res.status}).`)
      }
      setInterpretationSaved(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'The interpretation could not be sent to the hosted worker.')
    } finally {
      setBusy(false)
    }
  }, [geographyId, industryId, notes, requestId])

  const saveReport = useCallback(async () => {
    if (!requestId || !report) return
    setError(null)
    setBusy(true)
    try {
      const industryLabel = taxonomy?.industries.find((item) => item.id === industryId)?.label ?? industryId
      const geographyLabel = taxonomy?.geographies.find((item) => item.id === geographyId)?.label ?? geographyId
      const res = await fetch('/api/intelligence/member/saved-reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requestId,
          profile: profileForSave(initialProfile, industryLabel, geographyLabel),
        }),
      })
      const body = await res.json().catch(() => ({}))
      if (!res.ok) {
        throw new Error(typeof body.reason === 'string' ? body.reason : `Save failed (${res.status}).`)
      }
      setReportSaved(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'The report could not be saved.')
    } finally {
      setBusy(false)
    }
  }, [geographyId, industryId, initialProfile, report, requestId, taxonomy])

  return (
    <div className="space-y-5">
      <Callout tone="info" title="Hosted research lives here">
        This calls the hosted research worker with your active workspace identity. The request is research, not an
        installed capability, a published rule, or a governed write.
      </Callout>

      <section className="panel p-5 sm:p-7 space-y-4">
        <div className="rounded-xl border border-ink-line bg-ink/30 p-4">
          <p className="label">Research scope</p>
          {industryId && geographyId ? (
            <>
              <p className="mt-2 text-[13px] text-bone">
                {industryLabel ?? industryId} · {geographyLabel ?? geographyId}
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-bone-faint">
                Set from your workspace profile. You are not asked to pick a research category.
              </p>
            </>
          ) : (
            <>
              <p className="mt-2 text-[12px] leading-relaxed text-bone-dim">
                We couldn&apos;t map your profile to a research scope yet. Choose the closest area so the hosted worker
                can run it.
              </p>
              <div className="mt-3 grid gap-4 sm:grid-cols-2">
                {!industryId ? (
                  <div>
                    <label htmlFor="hosted-industry" className="field-label">Closest research area</label>
                    <Select id="hosted-industry" size="lg" options={industryOptions} value={industryId} disabled={!taxonomy} onChange={setIndustryId} />
                  </div>
                ) : null}
                {!geographyId ? (
                  <div>
                    <label htmlFor="hosted-geography" className="field-label">Closest research geography</label>
                    <Select id="hosted-geography" size="lg" options={geographyOptions} value={geographyId} disabled={!taxonomy} onChange={setGeographyId} />
                  </div>
                ) : null}
              </div>
            </>
          )}
        </div>
        <button onClick={start} disabled={busy || !industryId || !geographyId} className="btn btn-primary px-4 py-2.5">
          {busy && !requestId ? 'Starting research…' : 'Run hosted research'}
        </button>
        {error ? <Callout tone="danger">{error}</Callout> : null}
      </section>

      {requestId ? (
        <section className="panel p-5 sm:p-7 space-y-4" aria-live="polite">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <p className="label">Research request</p>
            <p className="font-mono text-[11px] text-bone-faint">{requestId}</p>
          </div>
          <p className="text-[13px] text-bone">
            {status === 'unknown' ? 'Status unknown' : `Status ${status}`}
          </p>
          {!report ? (
            <p className="max-w-[72ch] text-[12px] leading-relaxed text-bone-dim">
              No completed report is available yet. The page polls the hosted job; no partial result is invented.
            </p>
          ) : null}
          {report ? (
            <div className="space-y-6">
              <div className="flex flex-wrap gap-2">
                <button onClick={saveReport} disabled={busy || reportSaved} className="btn btn-secondary px-4 py-2.5">
                  {reportSaved ? 'Saved to workspace' : 'Save report snapshot'}
                </button>
                <Link href="/insights/saved" className="btn btn-secondary px-4 py-2.5">
                  Open saved reports
                </Link>
                <Link href="/install" className="btn btn-secondary px-4 py-2.5">
                  Continue to installation
                </Link>
              </div>
              <div className="space-y-2 rounded-xl border border-ink-line p-4">
                <label htmlFor="hosted-notes" className="field-label">Tenant interpretation</label>
                <textarea
                  id="hosted-notes"
                  value={notes}
                  onChange={(event) => {
                    setNotes(event.target.value)
                    setInterpretationSaved(false)
                  }}
                  maxLength={500}
                  className="tf-input min-h-[100px] resize-y"
                  placeholder="What does this mean for your business? This is not evidence. Maximum 500 characters."
                />
                <button onClick={saveInterpretation} disabled={busy || notes.trim().length === 0 || interpretationSaved} className="btn btn-secondary px-4 py-2.5">
                  {interpretationSaved ? 'Interpretation sent to hosted worker' : 'Send interpretation to hosted worker'}
                </button>
                <p className="font-mono text-[10px] leading-relaxed text-bone-faint">
                  Sent to the hosted worker only. It is not saved in this workspace and does not appear in the report.
                </p>
              </div>
              <HostedReportView report={report} />
            </div>
          ) : null}
        </section>
      ) : null}
    </div>
  )
}
