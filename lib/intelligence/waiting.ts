import type { PublicHostedJobStatus } from './hosted-public'

/**
 * The status shown on the report page. `connecting` covers the first poll
 * before the worker has answered; `unknown` is an unreadable job, which is not
 * the same thing as "queued".
 */
export type WaitingStatus = PublicHostedJobStatus | 'connecting' | 'unknown'

export type WaitingPhase = 'connecting' | 'waiting' | 'halted' | 'unknown'

export type WaitingStageId = 'accepted' | 'claimed' | 'researching'

export type WaitingStage = {
  id: WaitingStageId
  label: string
  detail: string
}

/**
 * The three states a hosted job passes through before `completed`. The rail is
 * driven by the authoritative status the worker returns, never by a timer, so
 * it cannot imply progress that has not happened. There is deliberately no
 * fourth "almost done" stage and no percentage: the worker does not report one.
 */
export const WAITING_STAGES: WaitingStage[] = [
  {
    id: 'accepted',
    label: 'Request accepted',
    detail: 'The hosted worker received the brief and placed it in the queue.',
  },
  {
    id: 'claimed',
    label: 'Worker claimed it',
    detail: 'A worker has taken the brief and is preparing the research.',
  },
  {
    id: 'researching',
    label: 'Reading public sources',
    detail: 'The worker is reading public providers and drafting the brief. Sections without a source stay unknown.',
  },
]

const STAGE_BY_STATUS: Partial<Record<PublicHostedJobStatus, number>> = {
  queued: 0,
  claimed: 1,
  running: 2,
}

/** Index of the stage a status is currently on, or -1 for a non-active status. */
export function stageIndexFor(status: WaitingStatus): number {
  return STAGE_BY_STATUS[status as PublicHostedJobStatus] ?? -1
}

/** True while the page should keep polling and show the waiting view. */
export function isWaitingStatus(status: WaitingStatus): boolean {
  return (
    status === 'connecting' ||
    status === 'queued' ||
    status === 'claimed' ||
    status === 'running'
  )
}

export function waitingPhase(status: WaitingStatus): WaitingPhase {
  if (status === 'connecting') return 'connecting'
  if (status === 'queued' || status === 'claimed' || status === 'running') return 'waiting'
  if (status === 'failed' || status === 'exhausted') return 'halted'
  return 'unknown'
}

export function waitingHeadline(status: WaitingStatus): string {
  switch (status) {
    case 'connecting':
      return 'Contacting the hosted worker'
    case 'queued':
      return 'Brief queued'
    case 'claimed':
      return 'Worker claimed the brief'
    case 'running':
      return 'Researching public sources'
    case 'completed':
      return 'Research complete'
    case 'failed':
    case 'exhausted':
      return 'Research stopped'
    default:
      return 'Research status is unknown'
  }
}

export function waitingDetail(status: WaitingStatus): string {
  switch (status) {
    case 'connecting':
      return 'Opening the research job. Nothing is shown until the worker returns a real status.'
    case 'queued':
      return 'The hosted worker accepted the brief and placed it in the queue. It has not started reading public sources yet.'
    case 'claimed':
      return 'A worker has taken the request and is preparing the research. No partial brief is shown while it works.'
    case 'running':
      return 'The worker is reading public providers and drafting the brief. Sections without a source stay unknown.'
    case 'failed':
      return 'The hosted worker could not complete this research. No partial result is shown.'
    case 'exhausted':
      return 'The hosted worker stopped retrying this research. No partial result is shown.'
    case 'completed':
      return 'The worker returned a completed report.'
    default:
      return 'The job could not be read. No result is invented in its place.'
  }
}

/** mm:ss for the reader, counted from when this page opened the job. */
export function formatElapsed(totalSeconds: number): string {
  const safe = Number.isFinite(totalSeconds) && totalSeconds > 0 ? Math.floor(totalSeconds) : 0
  const minutes = Math.floor(safe / 60)
  const seconds = safe % 60
  return `${minutes}:${String(seconds).padStart(2, '0')}`
}

/**
 * The honesty line that stays on screen for every non-report state. It is the
 * promise the rest of the copy is written to keep.
 */
export const WAITING_FOOTNOTE =
  'No completion estimate is shown and no partial report is invented. The brief appears only when the worker returns a completed report.'
