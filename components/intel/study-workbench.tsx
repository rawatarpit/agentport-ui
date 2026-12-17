'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { Callout } from '@/components/ui/callout'

type RunState = 'idle' | 'creating' | 'executing' | 'polling' | 'terminal' | 'error'

type Progress = {
  status?: string
  phase?: string
  message?: string
  state?: string
}

type Finding = {
  id?: string
  title?: string
  summary?: string
  severity?: string
  confidence?: number
  evidenceRefs?: unknown[]
  metricIds?: unknown[]
}

type SourceRow = { sourceKey: string; status: string; reason?: string }
type QuestionRow = { questionKey: string; coverageStatus?: string; coverageNotes?: string; questionText?: string }
type ReportTrace = {
  version?: number
  executionSummary?: {
    aiInterpretationUsed?: boolean
    interpretationMode?: string
    gaps?: string[]
    questionCoverage?: QuestionRow[]
  }
  sourceRegistrySnapshot?: SourceRow[]
  evidenceRefs?: Array<Record<string, unknown>>
  evidenceAppendix?: Array<Record<string, unknown>>
  limitations?: string[]
  qualityAssessment?: { publicationOutcome?: string }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function asString(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value.trim() : null
}
function asBool(value: unknown): boolean | undefined {
  return typeof value === 'boolean' ? value : undefined
}
function asStringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string' && v.trim().length > 0) : []
}

function pickRunId(value: unknown): string | null {
  if (!isRecord(value)) return null
  const direct = asString(value.runId) ?? asString(value.id)
  if (direct) return direct
  const run = isRecord(value.run) ? value.run : null
  return asString(run?.id) ?? asString(run?.runId)
}

function pickStudyId(value: unknown): string | null {
  if (!isRecord(value)) return null
  const direct = asString(value.studyId) ?? asString(value.id)
  if (direct) return direct
  const study = isRecord(value.study) ? value.study : null
  return asString(study?.id) ?? asString(study?.studyId)
}

function pickReportId(value: unknown): string | null {
  if (!isRecord(value)) return null
  const direct = asString(value.reportId) ?? asString(value.id)
  if (direct) return direct
  const report = isRecord(value.report) ? value.report : null
  return asString(report?.id) ?? asString(report?.reportId)
}

function pickReportContent(value: unknown): ReportTrace | null {
  if (!isRecord(value)) return null
  const report = isRecord(value.report) ? value.report : value
  const content = isRecord(report.content) ? report.content : isRecord(value.content) ? value.content : report
  if (!isRecord(content)) return null
  const exec = isRecord(content.executionSummary) ? content.executionSummary : undefined
  return {
    version: typeof content.version === 'number' ? content.version : undefined,
    executionSummary: exec ? {
      aiInterpretationUsed: asBool(exec.aiInterpretationUsed),
      interpretationMode: asString(exec.interpretationMode) ?? undefined,
      gaps: asStringArray(exec.gaps),
      questionCoverage: Array.isArray(exec.questionCoverage) ? exec.questionCoverage.filter(isRecord).map((q) => ({
        questionKey: asString(q.questionKey) ?? 'question',
        coverageStatus: asString(q.coverageStatus) ?? undefined,
        coverageNotes: asString(q.coverageNotes) ?? undefined,
      })) : undefined,
    } : undefined,
    sourceRegistrySnapshot: Array.isArray(content.sourceRegistrySnapshot) ? content.sourceRegistrySnapshot.filter(isRecord).map((s) => ({
      sourceKey: asString(s.sourceKey) ?? 'source',
      status: asString(s.status) ?? 'unknown',
      reason: asString(s.reason) ?? undefined,
    })) : undefined,
    evidenceRefs: Array.isArray(content.evidenceRefs) ? content.evidenceRefs.filter(isRecord) as Array<Record<string, unknown>> : undefined,
    evidenceAppendix: Array.isArray(content.evidenceAppendix) ? content.evidenceAppendix.filter(isRecord) as Array<Record<string, unknown>> : undefined,
    limitations: asStringArray(content.limitations),
    qualityAssessment: isRecord(content.qualityAssessment) ? { publicationOutcome: asString(content.qualityAssessment.publicationOutcome) ?? undefined } : undefined,
  }
}

function isTerminal(status: string | null): boolean {
  if (!status) return false
  const s = status.toLowerCase()
  return ['completed', 'failed', 'cancelled', 'canceled', 'error', 'exhausted', 'succeeded'].includes(s)
}

async function readJson(res: Response): Promise<unknown> {
  return await res.json().catch(() => null)
}

function errorReason(body: unknown, fallback: string): string {
  if (isRecord(body)) {
    const reason = asString(body.reason) ?? asString(body.safeMessage) ?? asString(body.message)
    if (reason) return reason
  }
  return fallback
}

export function StudyWorkbench() {
  const [title, setTitle] = useState('')
  const [industryId, setIndustryId] = useState('')
  const [geography, setGeography] = useState('')
  const [objectives, setObjectives] = useState('')
  const [runState, setRunState] = useState<RunState>('idle')
  const [status, setStatus] = useState<string | null>(null)
  const [studyId, setStudyId] = useState<string | null>(null)
  const [runId, setRunId] = useState<string | null>(null)
  const [reportId, setReportId] = useState<string | null>(null)
  const [findings, setFindings] = useState<Finding[]>([])
  const [reportTrace, setReportTrace] = useState<ReportTrace | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [progress, setProgress] = useState<Progress | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const clearTimer = useCallback(() => {
    if (timer.current) {
      clearTimeout(timer.current)
      timer.current = null
    }
  }, [])

  useEffect(() => () => clearTimer(), [clearTimer])

  const loadFindings = useCallback(async (id: string) => {
    const res = await fetch(`/api/intelligence/studies/runs/${encodeURIComponent(id)}/findings`, { cache: 'no-store' })
    const body = await readJson(res)
    if (!res.ok) throw new Error(errorReason(body, 'Findings could not be loaded.'))
    if (Array.isArray(body)) return body.filter(isRecord) as Finding[]
    if (isRecord(body) && Array.isArray(body.findings)) return body.findings.filter(isRecord) as Finding[]
    return []
  }, [])

  const loadReport = useCallback(async (id: string) => {
    const res = await fetch(`/api/intelligence/studies/runs/${encodeURIComponent(id)}/report`, { cache: 'no-store' })
    const body = await readJson(res)
    if (!res.ok) throw new Error(errorReason(body, 'Report could not be loaded.'))
    return { reportId: pickReportId(body), trace: pickReportContent(body) }
  }, [])

  const poll = useCallback(async (id: string) => {
    try {
      const res = await fetch(`/api/intelligence/studies/runs/${encodeURIComponent(id)}`, { cache: 'no-store' })
      const body = await readJson(res)
      if (!res.ok) {
        setRunState('error')
        setError(errorReason(body, 'Study progress could not be read.'))
        return
      }
      const record = isRecord(body) ? body : {}
      const nextStatus = asString(record.status) ?? asString(record.state) ?? asString(record.phase)
      setStatus(nextStatus)
      setProgress({
        status: nextStatus ?? undefined,
        phase: asString(record.phase) ?? undefined,
        message: asString(record.message) ?? undefined,
        state: asString(record.state) ?? undefined,
      })

      if (isTerminal(nextStatus)) {
        setRunState('terminal')
        try {
          const [nextFindings, report] = await Promise.all([loadFindings(id), loadReport(id)])
          setFindings(nextFindings)
          setReportId(report.reportId)
          setReportTrace(report.trace)
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Study results could not be loaded.')
        }
        return
      }

      timer.current = setTimeout(() => { void poll(id) }, 1200)
    } catch {
      setRunState('error')
      setError('The local studies API is unavailable. No result is invented in its place.')
    }
  }, [loadFindings, loadReport])

  const start = useCallback(async () => {
    clearTimer()
    setError(null)
    setFindings([])
    setReportId(null)
    setReportTrace(null)
    setProgress(null)
    setStatus(null)
    setRunId(null)
    setStudyId(null)

    if (!title.trim() || !industryId.trim() || !geography.trim() || !objectives.trim()) {
      setError('Title, industry, geography, and objectives are required.')
      return
    }

    setRunState('creating')
    try {
      const createRes = await fetch('/api/intelligence/studies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          scope: `${industryId.trim()} / ${geography.trim()}`,
          objectives: objectives.trim(),
        }),
      })
      const createBody = await readJson(createRes)
      if (!createRes.ok) {
        setRunState('error')
        setError(errorReason(createBody, 'The study could not be created.'))
        return
      }
      const newStudyId = pickStudyId(createBody)
      if (!newStudyId) {
        setRunState('error')
        setError('The local studies API did not return a study id.')
        return
      }
      setStudyId(newStudyId)

      setRunState('executing')
      const execRes = await fetch(`/api/intelligence/studies/${encodeURIComponent(newStudyId)}/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ acknowledgeLimitations: true }),
      })
      const execBody = await readJson(execRes)
      if (!execRes.ok) {
        setRunState('error')
        setError(errorReason(execBody, 'The study could not be executed.'))
        return
      }
      const newRunId = pickRunId(execBody) ?? pickRunId(createBody)
      if (!newRunId) {
        setRunState('error')
        setError('The local studies API did not return a run id.')
        return
      }
      setRunId(newRunId)
      setRunState('polling')
      void poll(newRunId)
    } catch {
      setRunState('error')
      setError('The local studies API is unavailable. No result is invented in its place.')
    }
  }, [clearTimer, geography, industryId, objectives, poll, title])

  const busy = runState === 'creating' || runState === 'executing' || runState === 'polling'

  return (
    <div className="space-y-4">
      <Callout tone="info" title="Local study workflow">
        This runs a governed research study through the local studies API. It is not a hosted worker report, not a
        capability, and not a governed write to merchant systems.
      </Callout>

      <div className="panel p-5 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="label">Study title</span>
            <input className="input mt-2 w-full" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Dental implant demand scan" />
          </label>
          <label className="block">
            <span className="label">Industry</span>
            <input className="input mt-2 w-full" value={industryId} onChange={(e) => setIndustryId(e.target.value)} placeholder="dentistry" />
          </label>
          <label className="block">
            <span className="label">Geography</span>
            <input className="input mt-2 w-full" value={geography} onChange={(e) => setGeography(e.target.value)} placeholder="India" />
          </label>
          <label className="block sm:col-span-2">
            <span className="label">Objectives</span>
            <textarea className="input mt-2 min-h-[110px] w-full py-3" value={objectives} onChange={(e) => setObjectives(e.target.value)} placeholder="Identify demand signals, constraints, and evidence gaps." />
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button type="button" className="btn btn-primary" onClick={() => void start()} disabled={busy}>
            {busy ? 'Running study...' : 'Create and run study'}
          </button>
          {runId ? <p className="text-[12px] text-bone-faint">Run {runId}</p> : null}
          {studyId ? <p className="text-[12px] text-bone-faint">Study {studyId}</p> : null}
        </div>

        {error ? <Callout tone="warning" title="Study unavailable">{error}</Callout> : null}

        {runState !== 'idle' ? (
          <div className="rounded-xl border border-ink-line bg-ink/30 p-4">
            <p className="label">Progress</p>
            <p className="mt-2 text-[13px] text-bone">{status ?? runState}</p>
            {progress?.message ? <p className="mt-1 text-[12px] text-bone-dim">{progress.message}</p> : null}
          </div>
        ) : null}

        {reportTrace ? (
          <div className="rounded-xl border border-ink-line bg-ink/20 p-4 space-y-3">
            <p className="label">Evidence &amp; traceability</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <p className="text-[12px] text-bone-dim">AI interpretation</p>
                <p className="mt-1 text-[13px] text-bone">
                  {reportTrace.executionSummary?.aiInterpretationUsed ? `Used (${reportTrace.executionSummary.interpretationMode ?? 'configured'})` : 'Not used (deterministic/calculated only)'}
                </p>
              </div>
              <div>
                <p className="text-[12px] text-bone-dim">Publication</p>
                <p className="mt-1 text-[13px] text-bone">{reportTrace.qualityAssessment?.publicationOutcome ?? 'unknown'}</p>
              </div>
            </div>
            {reportTrace.executionSummary?.gaps?.length ? (
              <div>
                <p className="text-[12px] text-bone-dim">Gaps / limitations</p>
                <ul className="mt-1 list-disc space-y-1 pl-5 text-[12px] text-bone-dim">
                  {reportTrace.executionSummary.gaps.map((g, i) => <li key={i}>{g}</li>)}
                </ul>
              </div>
            ) : null}
            {reportTrace.sourceRegistrySnapshot?.length ? (
              <div>
                <p className="text-[12px] text-bone-dim">Source permission/status</p>
                <ul className="mt-1 space-y-1 text-[12px] text-bone-dim">
                  {reportTrace.sourceRegistrySnapshot.map((s) => (
                    <li key={s.sourceKey}><span className="font-mono text-[10px] uppercase tracking-[0.08em] text-bone-faint">{s.status}</span> <span className="text-bone">{s.sourceKey}</span>{s.reason ? ` — ${s.reason}` : ''}</li>
                  ))}
                </ul>
              </div>
            ) : null}
            {reportTrace.executionSummary?.questionCoverage?.length ? (
              <div>
                <p className="text-[12px] text-bone-dim">Question coverage</p>
                <ul className="mt-1 space-y-1 text-[12px] text-bone-dim">
                  {reportTrace.executionSummary.questionCoverage.map((q) => (
                    <li key={q.questionKey}><span className="font-mono text-[10px] uppercase tracking-[0.08em] text-bone-faint">{q.coverageStatus ?? 'unknown'}</span> {q.questionKey}{q.coverageNotes ? ` — ${q.coverageNotes}` : ''}</li>
                  ))}
                </ul>
              </div>
            ) : null}
            <p className="text-[11px] text-bone-faint">
              Evidence refs: {reportTrace.evidenceRefs?.length ?? 0} · appendix: {reportTrace.evidenceAppendix?.length ?? 0} · version: {reportTrace.version ?? 'unknown'}
            </p>
          </div>
        ) : null}

        {findings.length > 0 ? (
          <div className="space-y-2">
            <p className="label">Findings</p>
            <ul className="space-y-2">
              {findings.map((finding, index) => {
                const evidenceCount = Array.isArray(finding.evidenceRefs) ? finding.evidenceRefs.length : 0
                const metricCount = Array.isArray(finding.metricIds) ? finding.metricIds.length : 0
                return (
                <li key={finding.id ?? String(index)} className="rounded-xl border border-ink-line bg-ink/20 p-4">
                  <p className="text-[13px] font-medium text-bone">{finding.title ?? `Finding ${index + 1}`}</p>
                  {finding.summary ? <p className="mt-1 text-[12px] leading-relaxed text-bone-dim">{finding.summary}</p> : null}
                  <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.12em] text-bone-faint">
                    {finding.severity ?? 'finding'}{typeof finding.confidence === 'number' ? ` · confidence ${finding.confidence.toFixed(2)}` : ''}{evidenceCount ? ` · ${evidenceCount} evidence refs` : ''}{metricCount ? ` · ${metricCount} metrics` : ''}
                  </p>
                </li>
              )})}
            </ul>
          </div>
        ) : null}

        {reportId ? (
          <div className="rounded-xl border border-ink-line bg-ink/20 p-4">
            <p className="label">Report</p>
            <div className="mt-2 flex flex-wrap gap-3 text-[13px]">
              <a className="text-moss underline underline-offset-4" href={`/api/intelligence/studies/reports/${encodeURIComponent(reportId)}?kind=json`} target="_blank" rel="noreferrer">JSON</a>
              <a className="text-moss underline underline-offset-4" href={`/api/intelligence/studies/reports/${encodeURIComponent(reportId)}?kind=html`} target="_blank" rel="noreferrer">HTML</a>
              <a className="text-moss underline underline-offset-4" href={`/api/intelligence/studies/reports/${encodeURIComponent(reportId)}?kind=pdf`} target="_blank" rel="noreferrer">PDF</a>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  )
}
