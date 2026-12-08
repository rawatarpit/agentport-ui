import type { ReactNode } from 'react'
import { StatusPill, type StatusTone } from '@/components/ui/status-pill'
import {
  WAITING_FOOTNOTE,
  WAITING_STAGES,
  formatElapsed,
  stageIndexFor,
  waitingDetail,
  waitingHeadline,
  waitingPhase,
  type WaitingStatus,
} from '@/lib/intelligence/waiting'

type RailState = 'done' | 'current' | 'todo' | 'blocked'

const DOT: Record<RailState, string> = {
  done: 'border-verdant bg-verdant text-ink',
  current:
    'border-ring bg-ring/[0.08] text-ring animate-pulse motion-reduce:animate-none motion-reduce:opacity-100',
  todo: 'border-ink-line bg-ink text-bone-faint',
  blocked: 'border-rust bg-rust/10 text-rust',
}

const LABEL: Record<RailState, string> = {
  done: 'done',
  current: 'now',
  todo: 'next',
  blocked: 'stopped',
}

function statusPill(status: WaitingStatus): { tone: StatusTone; label: string } {
  switch (status) {
    case 'connecting':
      return { tone: 'neutral', label: 'Connecting' }
    case 'queued':
      return { tone: 'ready', label: 'Queued' }
    case 'claimed':
      return { tone: 'ready', label: 'Claimed' }
    case 'running':
      return { tone: 'ready', label: 'Running' }
    case 'failed':
    case 'exhausted':
      return { tone: 'blocked', label: 'Stopped' }
    case 'completed':
      return { tone: 'live', label: 'Complete' }
    default:
      return { tone: 'unknown', label: 'Unknown' }
  }
}

/**
 * The waiting surface for a hosted brief. It reports only the status the worker
 * actually returned: there is a named stage per authoritative status, and no
 * progress bar, because the worker does not report a completion percentage.
 *
 * `furthestStage` remembers how far a job got before it stopped, so a failed
 * brief still shows the work that really happened instead of resetting to zero.
 */
export function ResearchWaitingPanel({
  requestId,
  status,
  elapsedSeconds,
  furthestStage = -1,
  children,
}: {
  requestId: string
  status: WaitingStatus
  elapsedSeconds: number
  furthestStage?: number
  children?: ReactNode
}) {
  const phase = waitingPhase(status)
  const current = stageIndexFor(status)
  const { tone, label } = statusPill(status)

  const railState = (index: number): RailState => {
    if (phase === 'waiting') {
      if (index < current) return 'done'
      if (index === current) return 'current'
      return 'todo'
    }
    if (phase === 'halted') {
      if (index <= furthestStage) return 'done'
      if (index === furthestStage + 1) return 'blocked'
      return 'todo'
    }
    return 'todo'
  }

  const elapsedLine =
    phase === 'halted'
      ? `Stopped after ${formatElapsed(elapsedSeconds)}`
      : phase === 'unknown'
        ? 'No status was returned'
        : `Waiting ${formatElapsed(elapsedSeconds)} · re-checking automatically`

  return (
    <section
      className="panel overflow-hidden p-6 sm:p-8"
      aria-busy={phase === 'connecting' || phase === 'waiting'}
    >
      <p aria-live="polite" className="sr-only">
        {waitingHeadline(status)}. {waitingDetail(status)}
      </p>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="label">Hosted research</p>
          <h1 className="mt-3 font-display text-[26px] leading-tight text-bone">{waitingHeadline(status)}</h1>
        </div>
        <StatusPill tone={tone}>{label}</StatusPill>
      </div>
      <p className="mt-3 max-w-[72ch] text-[13px] leading-relaxed text-bone-dim">{waitingDetail(status)}</p>

      <ol className="mt-7 space-y-4" aria-label="Research progress">
        {WAITING_STAGES.map((stage, index) => {
          const state = railState(index)
          const expanded = state === 'current' || state === 'blocked'
          return (
            <li key={stage.id} className="flex items-start gap-3">
              <span
                aria-hidden="true"
                className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border font-mono text-[10px] ${DOT[state]}`}
              >
                {state === 'done' ? '✓' : String(index + 1).padStart(2, '0')}
              </span>
              <span className="min-w-0">
                <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className={`text-[13px] leading-snug ${state === 'todo' ? 'text-bone-faint' : 'text-bone'}`}>
                    {stage.label}
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-bone-faint">
                    {LABEL[state]}
                  </span>
                </span>
                {expanded ? (
                  <span className="mt-0.5 block text-[12px] leading-relaxed text-bone-dim">{stage.detail}</span>
                ) : null}
              </span>
            </li>
          )
        })}
      </ol>

      <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] text-bone-faint">
        <span>{elapsedLine}</span>
        <span className="break-all">Request {requestId}</span>
      </div>
      <p className="mt-2 max-w-[80ch] font-mono text-[11px] leading-relaxed text-bone-faint">{WAITING_FOOTNOTE}</p>

      {children ? <div className="mt-6 space-y-4">{children}</div> : null}
    </section>
  )
}
