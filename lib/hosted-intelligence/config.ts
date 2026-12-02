import 'server-only'

const DEFAULT_SUPABASE_URL = ''

function trim(value: string | undefined): string {
  return typeof value === 'string' ? value.trim() : ''
}

export function hostedSupabaseUrl(): string {
  return trim(process.env.SUPABASE_URL) || trim(process.env.NEXT_PUBLIC_SUPABASE_URL) || DEFAULT_SUPABASE_URL
}

export function hostedAnonKey(): string {
  return trim(process.env.SUPABASE_ANON_KEY) || trim(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
}

export function hostedConsoleHmac(): string {
  return trim(process.env.AGENTPORT_CONSOLE_HMAC)
}

/**
 * Prefer a dedicated prospect-cookie key. The fallback keeps existing
 * deployments working, but the signer domain-separates the derived key so a
 * console-append signature can never double as a cookie signature.
 */
export function hostedProspectCookieHmac(): string {
  return trim(process.env.AGENTPORT_PROSPECT_COOKIE_HMAC) || hostedConsoleHmac()
}

export function hostedFunctionUrl(path: 'intelligence-public' | 'intelligence-api'): string | null {
  const base = hostedSupabaseUrl()
  if (!base) return null
  return `${base.replace(/\/+$/, '')}/functions/v1/${path}`
}

export function hostedConfigError(): string | null {
  if (!hostedFunctionUrl('intelligence-public')) return 'Hosted intelligence is not configured.'
  if (!hostedAnonKey()) return 'Hosted intelligence is not configured.'
  return null
}
