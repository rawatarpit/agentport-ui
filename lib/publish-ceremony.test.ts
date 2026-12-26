import { describe, expect, it } from 'vitest'
import { matchesBusinessName } from './publish-ceremony'

describe('typed publish confirmation', () => {
  it('accepts only the exact displayed business name', () => {
    expect(matchesBusinessName('SentraZero', 'SentraZero')).toBe(true)
    expect(matchesBusinessName(' SentraZero ', 'SentraZero')).toBe(true)
    expect(matchesBusinessName('sentrazero', 'SentraZero')).toBe(false)
    expect(matchesBusinessName('another tenant', 'SentraZero')).toBe(false)
    expect(matchesBusinessName('', '')).toBe(false)
  })
})
