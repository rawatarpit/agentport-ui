import { describe, expect, it } from 'vitest'
import {
  WAITING_FOOTNOTE,
  WAITING_STAGES,
  formatElapsed,
  isWaitingStatus,
  stageIndexFor,
  waitingDetail,
  waitingHeadline,
  waitingPhase,
  type WaitingStatus,
} from './waiting'

describe('research waiting view', () => {
  it('maps only the three active statuses onto rail stages', () => {
    expect(stageIndexFor('queued')).toBe(0)
    expect(stageIndexFor('claimed')).toBe(1)
    expect(stageIndexFor('running')).toBe(2)
    for (const status of ['connecting', 'completed', 'failed', 'exhausted', 'unknown'] as WaitingStatus[]) {
      expect(stageIndexFor(status)).toBe(-1)
    }
  })

  it('keeps polling only while the job is active or connecting', () => {
    for (const status of ['connecting', 'queued', 'claimed', 'running'] as WaitingStatus[]) {
      expect(isWaitingStatus(status)).toBe(true)
    }
    for (const status of ['completed', 'failed', 'exhausted', 'unknown'] as WaitingStatus[]) {
      expect(isWaitingStatus(status)).toBe(false)
    }
  })

  it('separates a stopped job from an unreadable one', () => {
    expect(waitingPhase('connecting')).toBe('connecting')
    expect(waitingPhase('queued')).toBe('waiting')
    expect(waitingPhase('running')).toBe('waiting')
    expect(waitingPhase('failed')).toBe('halted')
    expect(waitingPhase('exhausted')).toBe('halted')
    expect(waitingPhase('unknown')).toBe('unknown')
  })

  it('never lets an unfinished status read as a finished report', () => {
    for (const status of ['connecting', 'queued', 'claimed', 'running', 'failed', 'exhausted', 'unknown'] as WaitingStatus[]) {
      expect(waitingHeadline(status)).not.toMatch(/complete/i)
    }
    expect(waitingHeadline('completed')).toBe('Research complete')
  })

  it('gives every status a headline and a detail', () => {
    for (const status of [
      'connecting',
      'queued',
      'claimed',
      'running',
      'completed',
      'failed',
      'exhausted',
      'unknown',
    ] as WaitingStatus[]) {
      expect(waitingHeadline(status).length).toBeGreaterThan(0)
      expect(waitingDetail(status).length).toBeGreaterThan(0)
    }
  })

  it('does not promise a completion estimate or partial data', () => {
    expect(WAITING_FOOTNOTE).toMatch(/No completion estimate/i)
    expect(WAITING_FOOTNOTE).toMatch(/no partial report is invented/i)
    for (const stage of WAITING_STAGES) {
      expect(stage.detail).not.toMatch(/\d+\s?%/)
    }
  })

  it('formats elapsed time without inventing progress', () => {
    expect(formatElapsed(0)).toBe('0:00')
    expect(formatElapsed(7)).toBe('0:07')
    expect(formatElapsed(62)).toBe('1:02')
    expect(formatElapsed(3601)).toBe('60:01')
    expect(formatElapsed(-5)).toBe('0:00')
    expect(formatElapsed(Number.NaN)).toBe('0:00')
  })
})
