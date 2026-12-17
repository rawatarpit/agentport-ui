import { describe, expect, it, vi } from 'vitest'

vi.mock('server-only', () => ({}))
vi.mock('@/lib/tenant-server', () => ({
  resolveRequestTenant: vi.fn(),
  tenantRefusalResponse: vi.fn(),
}))

import { StudiesHttpError, studiesErrorResponse } from './client'
import { assertNoPrototypeKeys } from './actor'

describe('studies client helpers', () => {
  it('returns stable safe error responses', async () => {
    const res = studiesErrorResponse(new StudiesHttpError(503, 'unavailable', 'The local studies API is unavailable.'))
    expect(res.status).toBe(503)
    await expect(res.json()).resolves.toEqual({
      status: 'error',
      reason: 'The local studies API is unavailable.',
      code: 'unavailable',
    })
  })

  it('refuses prototype-key payloads', async () => {
    const payload = JSON.parse('{"__proto__":{"polluted":true},"ok":true}')
    const res = assertNoPrototypeKeys(payload)
    expect(res?.status).toBe(400)
    await expect(res?.json()).resolves.toEqual({
      status: 'error',
      reason: 'The request was invalid.',
      code: 'invalid_request',
    })
  })
})
