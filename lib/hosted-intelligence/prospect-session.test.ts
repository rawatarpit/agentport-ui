import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('server-only', () => ({}))

type CookieWrite = {
  name?: string
  value: string
  maxAge?: number
  httpOnly?: boolean
  sameSite?: string
  secure?: boolean
  path?: string
}
const cookieStore = {
  value: undefined as string | undefined,
  write: null as CookieWrite | null,
}
vi.mock('next/headers', () => ({
  cookies: () => ({
    get: () => (cookieStore.value ? { value: cookieStore.value } : undefined),
    set: (c: CookieWrite) => {
      cookieStore.value = c.value
      cookieStore.write = c
    },
  }),
}))
vi.mock('@/lib/cookie-options', () => ({
  hardenedCookieOptions: (o: Record<string, unknown> = {}) => ({ path: '/', httpOnly: true, secure: false, sameSite: 'lax', ...o }),
}))

import { clearProspectTokenCookie, inspectProspectCookieValue, PROSPECT_SESSION_COOKIE, PROSPECT_SESSION_TTL_SECONDS, readProspectCookieValue, readProspectToken, setProspectTokenCookie, signProspectCookie } from './prospect-session'

const SECRET = 'test-hmac-secret'

describe('prospect session cookie', () => {
  beforeEach(() => {
    cookieStore.value = undefined
    cookieStore.write = null
    vi.stubEnv('AGENTPORT_PROSPECT_COOKIE_HMAC', SECRET)
  })

  it('signs and reads a prospect token without exposing it', () => {
    const token = 'prospect_0123456789abcdef0123456789abcdef'
    const signed = signProspectCookie(token, 1000, SECRET)
    if (!signed) throw new Error('signProspectCookie returned null')
    expect(signed).not.toContain(token)
    expect(readProspectCookieValue(signed, 2000, SECRET)).toBe(token)
  })

  it('rejects forged or tampered cookies', () => {
    const token = 'prospect_0123456789abcdef0123456789abcdef'
    const signed = signProspectCookie(token, 1000, SECRET)!
    const [payload, sig] = signed.split('.')
    expect(readProspectCookieValue(`${payload}.bad`, 2000, SECRET)).toBeNull()
    expect(readProspectCookieValue(`${payload}x.${sig}`, 2000, SECRET)).toBeNull()
    expect(readProspectCookieValue(signed, 2000, 'wrong-secret')).toBeNull()
  })

  it('expires with the hosted prospect session lifetime', () => {
    const token = 'prospect_0123456789abcdef0123456789abcdef'
    const signed = signProspectCookie(token, 1000, SECRET)!
    expect(readProspectCookieValue(signed, 999 + PROSPECT_SESSION_TTL_SECONDS * 1000, SECRET)).toBe(token)
    expect(readProspectCookieValue(signed, 1001 + PROSPECT_SESSION_TTL_SECONDS * 1000, SECRET)).toBeNull()
    expect(PROSPECT_SESSION_TTL_SECONDS).toBe(60 * 30)
  })

  it('separates missing, expired, invalid and valid cookie states', () => {
    const token = 'prospect_0123456789abcdef0123456789abcdef'
    const signed = signProspectCookie(token, 1000, SECRET)!
    expect(inspectProspectCookieValue(undefined, 2000, SECRET)).toEqual({ status: 'missing' })
    expect(inspectProspectCookieValue(signed, 2000, SECRET)).toEqual({ status: 'valid', token })
    expect(inspectProspectCookieValue(signed, 1001 + PROSPECT_SESSION_TTL_SECONDS * 1000, SECRET)).toEqual({
      status: 'expired',
    })
    const [payload] = signed.split('.')
    expect(inspectProspectCookieValue(`${payload}.bad`, 2000, SECRET)).toEqual({ status: 'invalid' })
  })

  it('writes a hardened browser cookie with the hosted session lifetime', () => {
    const token = 'prospect_0123456789abcdef0123456789abcdef'
    expect(setProspectTokenCookie(token)).toBe(true)
    expect(cookieStore.write).toMatchObject({
      name: PROSPECT_SESSION_COOKIE,
      maxAge: PROSPECT_SESSION_TTL_SECONDS,
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
    })
    expect(cookieStore.value).not.toContain(token)
  })

  it('clears cookie on revoke intent', () => {
    cookieStore.value = 'x.y'
    clearProspectTokenCookie()
    expect(cookieStore.value).toBe('')
    expect(readProspectToken()).toBeNull()
  })

  it('has stable cookie name and never stores raw token', () => {
    expect(PROSPECT_SESSION_COOKIE).toBe('agentport_prospect_intel')
  })
})
