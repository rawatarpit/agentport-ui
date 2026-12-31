import { describe, expect, it } from 'vitest'
import { summarizeWeeks, sumNullableCounts } from './analytics-counts'

describe('sumNullableCounts', () => {
  it('returns null for an empty window — no rows is not a zero', () => {
    expect(sumNullableCounts([])).toBeNull()
  })

  it('sums a fully observed window', () => {
    expect(sumNullableCounts([3, 0, 7])).toBe(10)
  })

  it('returns null for an all-null window', () => {
    expect(sumNullableCounts([null, null, null])).toBeNull()
  })

  it('returns null when any contributing value is unknown', () => {
    expect(sumNullableCounts([3, null, 7])).toBeNull()
  })

  it('refuses non-finite values instead of coercing them to zero', () => {
    expect(sumNullableCounts([3, Number.NaN])).toBeNull()
    expect(sumNullableCounts([Number.POSITIVE_INFINITY, 1])).toBeNull()
  })
})

describe('weekly activity', () => {
  it('groups capability records by week and keeps a partial metric unknown', () => {
    const row = { capability: 'read', window_start: '2026-12-21', asked: 4, denied: 1, held: 0, executed: 3, approved: 3 }
    expect(summarizeWeeks([
      row,
      { ...row, capability: 'write', denied: null },
      { ...row, window_start: '2026-12-14' },
    ])).toEqual([
      { week: '2026-12-14', requests: 4, executed: 3, held: 0, refused: 1 },
      { week: '2026-12-21', requests: 8, executed: 6, held: 0, refused: null },
    ])
  })
})
