import 'server-only'

import { createHmac, timingSafeEqual } from 'node:crypto'
import { cookies } from 'next/headers'
import { hardenedCookieOptions } from '@/lib/cookie-options'
import { hostedProspectCookieHmac } from './config'

export const PROSPECT_SESSION_COOKIE = 'agentport_prospect_intel'
// The hosted prospect session expires in 30 minutes. A longer browser cookie
// would leave an unusable bearer on disk and invite stale retry loops.
export const PROSPECT_SESSION_TTL_SECONDS = 60 * 30

type ProspectCookiePayload = {
  v: 1
  token: string
  exp: number
}

function b64urlEncode(value: string): string {
  return Buffer.from(value, 'utf8').toString('base64url')
}

function b64urlDecode(value: string): string | null {
  try {
    return Buffer.from(value, 'base64url').toString('utf8')
  } catch {
    return null
  }
}

function isProspectToken(value: unknown): value is string {
  return typeof value === 'string' && /^prospect_[a-f0-9]{32}$/i.test(value)
}

function sign(payloadB64: string, secret: string): string {
  // Domain separation: even if an operator reuses the console HMAC, the bytes
  // signed here are unique to prospect cookies.
  return createHmac('sha256', `agentport-prospect-cookie:${secret}`).update(payloadB64).digest('base64url')
}

export function signProspectCookie(token: string, now = Date.now(), secret = hostedProspectCookieHmac()): string | null {
  if (!isProspectToken(token) || !secret) return null
  const payload: ProspectCookiePayload = { v: 1, token, exp: now + PROSPECT_SESSION_TTL_SECONDS * 1000 }
  const payloadB64 = b64urlEncode(JSON.stringify(payload))
  const sig = sign(payloadB64, secret)
  return `${payloadB64}.${sig}`
}

export type ProspectCookieState =
  | { status: 'valid'; token: string }
  | { status: 'missing' }
  | { status: 'expired' }
  | { status: 'invalid' }

/**
 * Keep the reason a prospect bearer cannot be used separate from the token.
 * A mutation route may tell the caller whether the browser link expired, but
 * never returns the bearer itself or treats a malformed value as absent.
 */
export function inspectProspectCookieValue(
  value: string | undefined,
  now = Date.now(),
  secret = hostedProspectCookieHmac(),
): ProspectCookieState {
  if (!value) return { status: 'missing' }
  if (!secret) return { status: 'invalid' }
  const [payloadB64, sig] = value.split('.')
  if (!payloadB64 || !sig) return { status: 'invalid' }
  const expected = sign(payloadB64, secret)
  const sigBuf = Buffer.from(sig)
  const expectedBuf = Buffer.from(expected)
  if (sigBuf.length !== expectedBuf.length || !timingSafeEqual(sigBuf, expectedBuf)) {
    return { status: 'invalid' }
  }
  const decoded = b64urlDecode(payloadB64)
  if (!decoded) return { status: 'invalid' }
  try {
    const parsed = JSON.parse(decoded) as Partial<ProspectCookiePayload>
    if (parsed.v !== 1 || !isProspectToken(parsed.token)) return { status: 'invalid' }
    if (typeof parsed.exp !== 'number' || !Number.isFinite(parsed.exp)) return { status: 'invalid' }
    if (parsed.exp <= now) return { status: 'expired' }
    return { status: 'valid', token: parsed.token }
  } catch {
    return { status: 'invalid' }
  }
}

export function readProspectCookieValue(value: string | undefined, now = Date.now(), secret = hostedProspectCookieHmac()): string | null {
  const state = inspectProspectCookieValue(value, now, secret)
  return state.status === 'valid' ? state.token : null
}

export function readProspectTokenState(): ProspectCookieState {
  try {
    return inspectProspectCookieValue(cookies().get(PROSPECT_SESSION_COOKIE)?.value)
  } catch {
    return { status: 'invalid' }
  }
}

export function readProspectToken(): string | null {
  const state = readProspectTokenState()
  return state.status === 'valid' ? state.token : null
}

export function setProspectTokenCookie(token: string): boolean {
  const value = signProspectCookie(token)
  if (!value) return false
  cookies().set({
    name: PROSPECT_SESSION_COOKIE,
    value,
    ...hardenedCookieOptions({ maxAge: PROSPECT_SESSION_TTL_SECONDS }),
  })
  return true
}

export function clearProspectTokenCookie(): void {
  cookies().set({
    name: PROSPECT_SESSION_COOKIE,
    value: '',
    ...hardenedCookieOptions({ maxAge: 0 }),
  })
}
