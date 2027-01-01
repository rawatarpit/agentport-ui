'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { AuthShell, FieldError } from '@/components/auth-shell'
import { PasswordField } from '@/components/password-field'
import { sanitizeNextPath } from '@/lib/redirect'

export default function LoginPage() {
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const router = useRouter()
  const searchParams = useSearchParams()
  const requestedNext = searchParams.get('next')
  const safeNext = sanitizeNextPath(requestedNext, '/')
  const signupHref = requestedNext ? `/signup?next=${encodeURIComponent(safeNext)}` : '/signup'
  const resetHref = requestedNext ? `/reset-password?next=${encodeURIComponent(safeNext)}` : '/reset-password'
  const errorId = err ? 'login-error' : undefined

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const form = new FormData(event.currentTarget)
    const email = String(form.get('email')).trim()
    const password = String(form.get('login-password'))
    setBusy(true)
    setErr(null)
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const body = (await res.json()) as { status: string; reason?: string }
      if (!res.ok || body.status !== 'ok') {
        setErr(res.status === 401 ? 'Check your email and password, or reset your password.' : body.reason ?? 'Sign-in failed. Try again.')
        return
      }
      router.replace(safeNext)
      router.refresh()
    } catch {
      setErr('Could not reach AgentPort. Check your connection and try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthShell title="Sign in" lede="Use your work email to open your AgentPort workspace."
      footer={<>New to AgentPort? <Link className="auth-link" href={signupHref}>Request access</Link></>}>
      {searchParams.get('error') === 'confirmation' && !err && (
        <FieldError>That confirmation link could not be used. Try signing in or request a new link.</FieldError>
      )}
      <form method="post" onSubmit={submit} className="space-y-5" aria-busy={busy}>
        <div>
          <label className="field-label" htmlFor="login-email">Email</label>
          <input id="login-email" name="email" type="email" className="input" required
            autoComplete="username" placeholder="you@company.com" aria-invalid={!!err} aria-describedby={errorId} />
        </div>
        <PasswordField id="login-password" label="Password" autoComplete="current-password" errorId={errorId} />
        <div className="flex justify-end"><Link className="auth-link" href={resetHref}>Forgot password?</Link></div>
        {err && <FieldError id={errorId}>{err}</FieldError>}
        <button type="submit" className="btn btn-primary w-full" disabled={busy}>
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </AuthShell>
  )
}
