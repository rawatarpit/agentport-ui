import 'server-only'

import { hostedAnonKey, hostedFunctionUrl } from './config'
import type { HostedErrorBody } from './types'

const STABLE_ERROR_MESSAGES: Record<string, string> = {
  invalid_request: 'The request was invalid.',
  unauthorized: 'Authentication is required.',
  forbidden: 'You do not have access to this resource.',
  not_found: 'The requested resource was not found.',
  conflict: 'The request could not be completed.',
  rate_limited: 'Too many requests. Try again later.',
  unavailable: 'Hosted intelligence is unavailable.',
  upstream_unavailable: 'Hosted intelligence is unavailable.',
}

export class HostedHttpError extends Error {
  status: number
  code: string
  safeMessage: string

  constructor(status: number, code: string, safeMessage: string) {
    super(safeMessage)
    this.status = status
    this.code = code
    this.safeMessage = safeMessage
  }
}

function safeErrorMessage(code: unknown, status: number): string {
  if (typeof code === 'string' && STABLE_ERROR_MESSAGES[code]) return STABLE_ERROR_MESSAGES[code]
  if (status === 401) return STABLE_ERROR_MESSAGES.unauthorized
  if (status === 403) return STABLE_ERROR_MESSAGES.forbidden
  if (status === 404) return STABLE_ERROR_MESSAGES.not_found
  if (status === 409) return STABLE_ERROR_MESSAGES.conflict
  if (status === 429) return STABLE_ERROR_MESSAGES.rate_limited
  return STABLE_ERROR_MESSAGES.unavailable
}

function parseErrorCode(body: unknown, status: number): string {
  if (status === 404 && isRecord(body) && body.error === 'report_not_ready') {
    return typeof body.detail === 'string' && /\b(?:failed|exhausted)\b/.test(body.detail) ? 'report_exhausted' : 'report_not_ready'
  }
  const record = body as HostedErrorBody | null
  if (record && record.ok === false && typeof record.error === 'string') return record.error
  return status >= 500 ? 'unavailable' : 'invalid_request'
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** Exported for the guard test: alias expansion must not launder prototype keys. */
export function withCamelAliases(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(withCamelAliases)
  if (!isRecord(value)) return value
  const out: Record<string, unknown> = {}
  for (const [key, child] of Object.entries(value)) {
    // Dropping these before alias expansion stops a worker payload from
    // creating an own `_Proto__` marker that later ownership scans can read.
    if (key === '__proto__' || key === 'constructor' || key === 'prototype') continue
    const normalized = withCamelAliases(child)
    out[key] = normalized
    if (key.includes('_')) {
      const camel = key.replace(/_([a-z])/g, (_, c: string) => c.toUpperCase())
      if (!(camel in out)) out[camel] = normalized
    }
  }
  return out
}

export async function hostedFetchJson<T>(args: {
  service: 'intelligence-public' | 'intelligence-api'
  path: string
  method?: 'GET' | 'POST' | 'DELETE'
  bearer?: string
  query?: Record<string, string | undefined>
  body?: unknown
}): Promise<T> {
  const base = hostedFunctionUrl(args.service)
  const anon = hostedAnonKey()
  if (!base || !anon) {
    throw new HostedHttpError(503, 'unavailable', STABLE_ERROR_MESSAGES.unavailable)
  }

  const url = new URL(base)
  const suffix = args.path.startsWith('/') ? args.path : `/${args.path}`
  url.pathname = `${url.pathname.replace(/\/+$/, '')}${suffix}`
  if (args.query) {
    for (const [key, value] of Object.entries(args.query)) {
      if (typeof value === 'string' && value.length > 0) url.searchParams.set(key, value)
    }
  }

  const headers = new Headers({ apikey: anon })
  if (args.bearer) headers.set('Authorization', `Bearer ${args.bearer}`)
  if (args.body !== undefined) headers.set('Content-Type', 'application/json')

  let response: Response
  try {
    response = await fetch(url, {
      method: args.method ?? 'GET',
      headers,
      body: args.body === undefined ? undefined : JSON.stringify(args.body),
      cache: 'no-store',
    })
  } catch {
    throw new HostedHttpError(503, 'unavailable', STABLE_ERROR_MESSAGES.unavailable)
  }

  const text = await response.text()
  let parsed: unknown = null
  if (text.length > 0) {
    try {
      parsed = JSON.parse(text)
    } catch {
      parsed = null
    }
  }

  if (!response.ok) {
    const code = parseErrorCode(parsed, response.status)
    throw new HostedHttpError(response.status, code, safeErrorMessage(code, response.status))
  }

  return withCamelAliases(parsed) as T
}

export function hostedErrorResponse(err: unknown): Response {
  if (err instanceof HostedHttpError) {
    return Response.json({ status: 'error', reason: err.safeMessage }, { status: err.status })
  }
  return Response.json({ status: 'error', reason: STABLE_ERROR_MESSAGES.unavailable }, { status: 503 })
}
