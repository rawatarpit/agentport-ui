'use client'

import { useEffect, useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { newPasswordError, passwordUpdateError } from '@/lib/password-recovery'
import { AuthShell, FieldError } from '@/components/auth-shell'
import { PasswordField } from '@/components/password-field'
import { sanitizeNextPath } from '@/lib/redirect'

type Mode = 'checking' | 'request' | 'sent' | 'set' | 'updated'

export default function ResetPasswordPage() {
  const params = useSearchParams()
  const expired = params.get('error') === 'expired'
  const next = sanitizeNextPath(params.get('next'), '/')
  const loginHref = next === '/' ? '/login' : '/login?next=' + encodeURIComponent(next)
  const [mode, setMode] = useState<Mode>(expired ? 'request' : 'checking')
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(expired ? 'This link has expired or was already used. Request a new one.' : null)

  useEffect(() => {
    if (expired) return
    const controller = new AbortController()
    fetch('/api/auth/session', { cache: 'no-store', signal: controller.signal })
      .then(async response => {
        if (!response.ok) throw new Error()
        const body = await response.json()
        setMode(body.signedIn ? 'set' : 'request')
      })
      .catch(() => {
        if (!controller.signal.aborted) setMode('request')
      })
    return () => controller.abort()
  }, [expired])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const form = new FormData(event.currentTarget)
    const password = String(form.get('rp-password') ?? '')
    const changing = mode === 'set'
    if (changing) {
      const validation = newPasswordError(password, String(form.get('rp-confirm') ?? ''))
      if (validation) {
        setErr(validation)
        return
      }
    }
    setBusy(true)
    setErr(null)
    try {
      const response = await fetch(changing ? '/api/auth/password' : '/api/auth/reset', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(changing ? { password } : { email: email.trim() }),
      })
      const body = await response.json()
      if (!response.ok || body.status !== 'ok') {
        if (changing && response.status === 401) setMode('request')
        setErr(changing ? passwordUpdateError(body.reason ?? '') : body.reason ?? 'Could not send the link. Try again.')
        return
      }
      setMode(changing ? 'updated' : 'sent')
    } catch {
      setErr('Could not reach AgentPort. Check your connection and try again.')
    } finally {
      setBusy(false)
    }
  }

  const title = {
    checking: 'Reset password',
    request: 'Reset password',
    sent: 'Check your inbox',
    set: 'Choose a new password',
    updated: 'Password updated',
  }[mode]
  const lede = {
    checking: 'Checking your session…',
    request: 'Enter your email and we’ll send you a link to reset your password.',
    sent: 'If an account exists for that email, a recovery link is on its way. Check your spam folder too.',
    set: 'Use at least 8 characters.',
    updated: 'You can now return to your workspace.',
  }[mode]

  return (
    <AuthShell title={title} lede={lede}
      footer={mode !== 'updated' && <Link className="auth-link" href={loginHref}>Back to sign in</Link>}>
      {mode === 'sent' && <button type="button" className="auth-link" onClick={() => setMode('request')}>Try another email or resend</button>}
      {mode === 'updated' && <Link href={next} className="btn btn-primary w-full">Continue to workspace</Link>}
      {(mode === 'set' || mode === 'request') && (
        <form key={mode} method="post" onSubmit={submit} aria-busy={busy} className="space-y-5">
          {mode === 'set' ? (
            <>
              <PasswordField id="rp-password" label="New password" autoComplete="new-password" minLength={8} errorId={err ? 'reset-error' : undefined} />
              <PasswordField id="rp-confirm" label="Confirm new password" autoComplete="new-password" minLength={8} errorId={err ? 'reset-error' : undefined} />
            </>
          ) : (
            <div>
              <label className="field-label" htmlFor="rp-email">Email</label>
              <input id="rp-email" name="email" type="email" className="input" required autoComplete="email"
                placeholder="you@company.com" value={email} onChange={event => setEmail(event.target.value)} />
            </div>
          )}
          {err && <FieldError id="reset-error">{err}</FieldError>}
          <button type="submit" className="btn btn-primary w-full" disabled={busy}>
            {mode === 'set' ? (busy ? 'Updating…' : 'Save password') : (busy ? 'Sending…' : 'Send recovery link')}
          </button>
        </form>
      )}
    </AuthShell>
  )
}
