'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { AuthShell, FieldError } from '@/components/auth-shell'
import { sanitizeNextPath } from '@/lib/redirect'

/** Email + password login. GoTrue holds the password; this form never sees it twice. */
export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const router = useRouter()
  const searchParams = useSearchParams() as URLSearchParams
  const requestedNext = searchParams.get('next')
  const safeNext = sanitizeNextPath(requestedNext, '/')
  const signupHref = requestedNext ? `/signup?next=${encodeURIComponent(safeNext)}` : '/signup'

  const submit = async () => {
    setBusy(true)
    setErr(null)
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      })
      const body = (await res.json()) as { status: string; reason?: string }
      if (body.status !== 'ok') throw new Error(body.reason ?? 'Sign-in failed.')
      router.push(safeNext)
      router.refresh()
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Sign-in failed.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthShell
      eyebrow="Agent Port · sign in"
      title="Welcome back"
      lede="Your policies, ledger, and approvals are behind this door."
      footer={
        <>
          No account? <Link className="text-bone underline underline-offset-4" href={signupHref}>Request access</Link>
          {' · '}
          <Link className="text-bone underline underline-offset-4" href="/reset-password">Reset password</Link>
        </>
      }
    >
      <div>
        <label className="field-label" htmlFor="login-email">Email</label>
        <input id="login-email" className="input" value={email} inputMode="email" autoComplete="email" placeholder="you@yourshop.in" aria-invalid={!!err} aria-describedby={err ? 'login-error' : undefined} onChange={(e) => setEmail(e.target.value)} />
      </div>
      <div>
        <label className="field-label" htmlFor="login-password">Password</label>
        <input id="login-password" type="password" className="input" value={password} autoComplete="current-password" aria-invalid={!!err} aria-describedby={err ? 'login-error' : undefined} onChange={(e) => setPassword(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') void submit() }} />
      </div>
      <button type="button" className="btn btn-primary w-full py-2.5" disabled={busy || !email || !password} onClick={submit}>
        {busy ? 'Signing in…' : 'Sign in'}
      </button>
      {err ? <span id="login-error"><FieldError>{err}</FieldError></span> : null}
    </AuthShell>
  )
}
