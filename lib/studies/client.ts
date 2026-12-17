import 'server-only'

export type StudyActor = {
  userId: string
  tenantId: string
  role: 'owner' | 'admin' | 'editor' | 'viewer'
}

export class StudiesHttpError extends Error {
  status: number
  code: string
  safeMessage: string

  constructor(status: number, code: string, safeMessage: string) {
    super(safeMessage)
    this.name = 'StudiesHttpError'
    this.status = status
    this.code = code
    this.safeMessage = safeMessage
  }
}

type StudiesFetchArgs = {
  path: string
  method?: 'GET' | 'POST'
  body?: unknown
  query?: Record<string, string | undefined>
  actor: StudyActor
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function hasPrototypeKey(value: unknown): boolean {
  if (Array.isArray(value)) return value.some(hasPrototypeKey)
  if (!isRecord(value)) return false
  for (const [key, child] of Object.entries(value)) {
    if (key === '__proto__' || key === 'constructor' || key === 'prototype') return true
    if (hasPrototypeKey(child)) return true
  }
  return false
}

function baseUrl(): string {
  return (process.env.AGENTPORT_STUDIES_API_URL ?? 'http://127.0.0.1:8790').replace(/\/+$/, '')
}

function bearerToken(): string {
  return process.env.AGENTPORT_STUDIES_API_TOKEN ?? ''
}

function safeError(status: number, code: unknown, message: unknown): StudiesHttpError {
  const safeCode = typeof code === 'string' && code.trim() ? code.trim().slice(0, 120) : 'unavailable'
  const safeMessage =
    typeof message === 'string' && message.trim()
      ? message.trim().slice(0, 300)
      : status === 400
        ? 'The request was invalid.'
        : status === 401
          ? 'Authentication is required.'
          : status === 403
            ? 'You do not have access to this resource.'
            : status === 404
              ? 'The requested resource was not found.'
              : status === 409
                ? 'The request could not be completed.'
                : 'The local studies API is unavailable.'
  return new StudiesHttpError(status, safeCode, safeMessage)
}

export async function studiesFetch<T>({ path, method = 'GET', body, query, actor }: StudiesFetchArgs): Promise<T> {
  if (hasPrototypeKey(actor) || hasPrototypeKey(body) || hasPrototypeKey(query)) {
    throw new StudiesHttpError(400, 'invalid_request', 'The request was invalid.')
  }

  const url = new URL(baseUrl())
  const suffix = path.startsWith('/') ? path : `/${path}`
  url.pathname = `${url.pathname.replace(/\/+$/, '')}${suffix}`
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (key === '__proto__' || key === 'constructor' || key === 'prototype') {
        throw new StudiesHttpError(400, 'invalid_request', 'The request was invalid.')
      }
      if (typeof value === 'string' && value.length > 0) url.searchParams.set(key, value)
    }
  }

  const headers = new Headers({
    Authorization: `Bearer ${bearerToken()}`,
    'x-agentport-study-actor': JSON.stringify(actor),
  })
  if (body !== undefined) headers.set('Content-Type', 'application/json')

  let response: Response
  try {
    response = await fetch(url, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: 'no-store',
    })
  } catch {
    throw new StudiesHttpError(503, 'unavailable', 'The local studies API is unavailable.')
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
    const record = isRecord(parsed) ? parsed : null
    throw safeError(response.status, record?.code ?? record?.error, record?.safeMessage ?? record?.reason ?? record?.message)
  }

  return parsed as T
}

export function studiesErrorResponse(err: unknown): Response {
  if (err instanceof StudiesHttpError) {
    return Response.json({ status: 'error', reason: err.safeMessage, code: err.code }, { status: err.status })
  }
  return Response.json(
    { status: 'error', reason: 'The local studies API is unavailable.', code: 'unavailable' },
    { status: 503 },
  )
}
