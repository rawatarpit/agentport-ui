import {
  checkRateLimit,
  rateLimitKey,
  rateLimitResponse,
  type RateLimitOptions,
} from '@/lib/rate-limit'

/**
 * Every state-changing route runs this before reading the body or touching
 * the session. Two independent refusals, one shared implementation:
 *
 * 1. Same-origin. The browser supplies `Origin` on cross-site and same-origin
 *    POST/PUT/PATCH/DELETE; older clients fall back to `Referer`. A request
 *    with neither header is refused, because "no evidence of origin" is not
 *    the same thing as "same origin". This is what stops a third-party page
 *    from riding the merchant's session cookie into a mutation.
 * 2. Rate limit. Fixed-window, keyed by client IP + route bucket. The limits
 *    are named here, next to the routes they protect, so budgets are not
 *    scattered as magic numbers.
 *
 * The GitHub webhook (/api/github/webhook) skips the Origin check: it
 * authenticates the request itself with an HMAC, not a cookie, and GitHub
 * does not send a browser Origin. It still uses the limiter below its
 * signature check, so a valid-delivery flood is bounded.
 */

export const RATE_LIMITS = {
  'auth:login': { limit: 10, windowMs: 15 * 60_000 },
  'auth:signup': { limit: 5, windowMs: 60 * 60_000 },
  'auth:reset': { limit: 5, windowMs: 15 * 60_000 },
  'auth:password': { limit: 10, windowMs: 15 * 60_000 },
  'auth:signout': { limit: 30, windowMs: 60_000 },
  workspace: { limit: 60, windowMs: 60_000 },
  drafts: { limit: 120, windowMs: 60_000 },
  me: { limit: 60, windowMs: 60_000 },
  team: { limit: 60, windowMs: 60_000 },
  'github:install': { limit: 20, windowMs: 60_000 },
  'github:read': { limit: 120, windowMs: 60_000 },
  'github:webhook': { limit: 300, windowMs: 60_000 },
  'github:disconnect': { limit: 20, windowMs: 60_000 },
  'github:pr': { limit: 20, windowMs: 60_000 },
  contact: { limit: 5, windowMs: 10 * 60_000 },
  'map:crawl': { limit: 5, windowMs: 5 * 60_000 },
  // An assessment fans out to seven bounded GETs, so it gets the same small
  // budget as a crawl rather than a cheaper one that hides the real cost.
  'assessment:website': { limit: 5, windowMs: 5 * 60_000 },
  'identity:write': { limit: 30, windowMs: 60_000 },
  'publish:apply': { limit: 30, windowMs: 60_000 },
  // Legacy artifact publish path, retained only until the old routes are
  // removed; the dashboard now calls publish:apply.
  'publish:approve': { limit: 30, windowMs: 60_000 },
  'publish:artifact': { limit: 30, windowMs: 60_000 },
  'tenant-metadata:write': { limit: 30, windowMs: 60_000 },
  'storage:write': { limit: 10, windowMs: 60_000 },
  'backend-token:write': { limit: 10, windowMs: 60_000 },
  'agent-access:write': { limit: 10, windowMs: 60_000 },
  'research:saved-reports:write': { limit: 30, windowMs: 60_000 },
  'intelligence:run': { limit: 10, windowMs: 60_000 },
  'intelligence:public-research': { limit: 10, windowMs: 60_000 },
  // Anonymous taxonomy reads fan out to the hosted worker just like writes.
  'intelligence:public-taxonomy': { limit: 30, windowMs: 60_000 },
  'intelligence:member-taxonomy': { limit: 60, windowMs: 60_000 },
  'intelligence:public-session': { limit: 30, windowMs: 60_000 },
  // Polling is client-driven, so it is metered like any other upstream fan-out.
  // 120/min leaves room for a 2.5s poll without letting one tab hammer the worker.
  'intelligence:public-job': { limit: 120, windowMs: 60_000 },
  'intelligence:member-job': { limit: 120, windowMs: 60_000 },
  'intelligence:member-research': { limit: 10, windowMs: 60_000 },
  'intelligence:member-interpretation': { limit: 20, windowMs: 60_000 },
  'intelligence:member-saved-report': { limit: 30, windowMs: 60_000 },
  'intelligence:claim-saved-report': { limit: 10, windowMs: 60_000 },
  'intelligence:studies:create': { limit: 20, windowMs: 60_000 },
  'intelligence:studies:execute': { limit: 20, windowMs: 60_000 },
  'funnel:events': { limit: 120, windowMs: 60_000 },
} as const satisfies Record<string, RateLimitOptions>

export type RateLimitBucket = keyof typeof RATE_LIMITS

export function requestOrigin(req: Request): string | null {
  const origin = req.headers.get('origin')
  if (origin) {
    try {
      return new URL(origin).origin
    } catch {
      return null
    }
  }
  const referer = req.headers.get('referer')
  if (referer) {
    try {
      return new URL(referer).origin
    } catch {
      return null
    }
  }
  return null
}

/**
 * The host(s) this request actually arrived on.
 *
 * `new URL(req.url).origin` alone is not trustworthy behind a serverless
 * adapter: on Netlify the URL can carry an internal or deploy-specific host
 * while the public request was for the custom domain, which made every
 * same-origin POST (sign-in included) fail closed with a 403. The `Host`
 * header is what the edge routed on; `X-Forwarded-Host` is the fallback when
 * a proxy rewrites Host. Comparing hosts — not schemes — is enough: a browser
 * cannot forge `Host` or `Origin`, and a non-browser client has no session
 * cookie to ride.
 */
function requestHosts(req: Request): string[] {
  const hosts = new Set<string>()
  const host = req.headers.get('host')
  if (host) {
    hosts.add(host.trim().toLowerCase())
  } else {
    // Only when the proxy hid the Host header: a client-supplied
    // X-Forwarded-Host must never widen the set while a real Host exists.
    const forwarded = req.headers.get('x-forwarded-host')
    if (forwarded) hosts.add(forwarded.split(',')[0]!.trim().toLowerCase())
  }
  try {
    hosts.add(new URL(req.url).host.toLowerCase())
  } catch {
    // A malformed req.url adds no candidate; the header still decides.
  }
  return [...hosts]
}

export function isSameOrigin(req: Request): boolean {
  const supplied = requestOrigin(req)
  if (supplied === null) return false
  let suppliedUrl: URL
  try {
    suppliedUrl = new URL(supplied)
  } catch {
    return false
  }
  if (suppliedUrl.protocol !== 'https:' && suppliedUrl.protocol !== 'http:') return false
  return requestHosts(req).includes(suppliedUrl.host.toLowerCase())
}

export function crossOriginResponse(): Response {
  return Response.json(
    {
      status: 'error',
      reason: 'Cross-origin request refused — state changes must come from this console.',
    },
    { status: 403 },
  )
}

export function enforceRateLimit(req: Request, bucket: RateLimitBucket): Response | null {
  const options = RATE_LIMITS[bucket]
  const result = checkRateLimit(rateLimitKey(req, bucket), options)
  if (result.allowed) return null
  return rateLimitResponse(result, options)
}

/**
 * The one call a state-changing route makes. Returns a refusal when the
 * request must not proceed, otherwise `null`.
 */
export function guardStateChange(req: Request, bucket: RateLimitBucket): Response | null {
  if (!isSameOrigin(req)) return crossOriginResponse()
  return enforceRateLimit(req, bucket)
}
