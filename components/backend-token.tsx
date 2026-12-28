'use client'

import { useEffect, useRef, useState } from 'react'
import { matchesBinding, supportsToken, tokenBase, type TokenBinding } from '@/lib/backend-token'

type Props = {
  route: { name: string; method: string; path: string; backendTokenId?: string; autoIssue: boolean }
  base: string | null
  disabled: boolean
  onSelect: (id?: string) => void
  bindings: TokenBinding[] | null
  onConnect: (binding: TokenBinding) => void
}

export function BackendToken({ route, base, disabled, onSelect, bindings, onConnect }: Props) {
  const [generated, setGenerated] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const input = useRef<HTMLInputElement>(null)

  async function connect(mode: 'generate' | 'import') {
    if (!bindings || !base || busy) return
    setBusy(true)
    setError('')
    const token = mode === 'import' ? input.current?.value : undefined
    if (input.current) input.current.value = ''
    try {
      const res = await fetch('/api/backend-tokens', {
        method: 'POST', cache: 'no-store', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ name: route.name, method: route.method, path: route.path, base, mode, token }),
      })
      const result = await res.json()
      if (!res.ok || !result.id) {
        setError(result.reason ?? 'Could not connect the token.')
        return
      }
      onConnect({ id: result.id, capability: route.name, base_url: base, method: route.method,
        path: route.path, created_at: new Date().toISOString() })
      setGenerated(result.token ?? '')
      onSelect(result.id)
    } catch {
      setError('Connection interrupted. Reload to check whether the token was saved.')
    } finally {
      setBusy(false)
    }
  }

  const matching = bindings?.filter(item => matchesBinding(item, route, base)) ?? []
  const supported = base && tokenBase.test(base) && supportsToken(route.path)
  return <div className="mt-3 space-y-3 rounded-xl border border-ink-line p-4 text-sm">
    <h4 className="font-semibold text-bone">Merchant API · Bearer token</h4>
    <p className="break-words text-bone-dim">{route.method} {base}{route.path}</p>
    <p className="text-xs text-bone-dim">Save the draft and review changes to activate a selected token. The governor adds it to the Authorization header after approval checks.</p>
    {error && <p role="alert" className="text-rust">{error}</p>}
    {!bindings && <p>Check Backend tokens above for the connection status.</p>}
    {bindings && route.backendTokenId && !matching.some(item => item.id === route.backendTokenId) &&
      <p role="alert" className="text-rust">The selected token is missing or belongs to another endpoint. Choose a replacement or remove it from the draft.</p>}
    {generated && <div className="space-y-2 rounded-lg bg-surface-muted p-3">
      <p className="font-medium">Copy this token into your backend now. It’s shown once.</p>
      <code className="block select-all break-all text-xs">{generated}</code>
      <button type="button" className="btn btn-sm" onClick={() => setGenerated('')}>Done</button>
    </div>}
    {matching.map(item => <div key={item.id} className="flex flex-wrap items-center gap-2">
      <span className="font-mono text-xs">Ref {item.id.slice(-8)}</span>
      {item.id === route.backendTokenId ? <span className="text-xs">Selected in draft</span> :
        <button type="button" className="btn btn-sm" disabled={disabled || busy || route.autoIssue || !!generated}
          onClick={() => onSelect(item.id)}>Use in draft</button>}
    </div>)}
    {route.backendTokenId && <button type="button" className="link text-xs" disabled={disabled || busy || !!generated}
      onClick={() => onSelect(undefined)}>Remove authentication from draft</button>}
    {!supported ? <p>Use a fixed HTTPS endpoint to connect a token.</p> : route.autoIssue ?
      <p>Turn off automatic public access and save the draft before connecting a token.</p> :
      bindings && !generated && <div className="flex flex-wrap items-end gap-2">
        <label className="min-w-0 flex-1 space-y-1">
          <span className="label">Existing token</span>
          <input ref={input} type="password" className="input w-full" autoComplete="new-password" spellCheck={false}
            placeholder="Paste without Bearer" maxLength={4096} disabled={disabled || busy} />
        </label>
        <button type="button" className="btn btn-sm" disabled={disabled || busy} onClick={() => void connect('import')}>Connect</button>
        <button type="button" className="btn btn-sm" disabled={disabled || busy} onClick={() => void connect('generate')}>Generate token</button>
      </div>}
  </div>
}

export function WorkspaceTokens({ bindings, setBindings, disabled, busy, setBusy, onRevoke }: {
  bindings: TokenBinding[] | null
  setBindings: React.Dispatch<React.SetStateAction<TokenBinding[] | null>>
  disabled: boolean
  busy: boolean
  setBusy: (busy: boolean) => void
  onRevoke: () => void
}) {
  const [error, setError] = useState('')
  const [revoke, setRevoke] = useState<string>()
  useEffect(() => {
    const controller = new AbortController()
    fetch('/api/backend-tokens', { cache: 'no-store', signal: controller.signal })
      .then(async res => {
        const body = await res.json()
        if (!res.ok || !Array.isArray(body.bindings)) throw new Error()
        setBindings(body.bindings)
      })
      .catch(() => { if (!controller.signal.aborted) setError('Could not verify tokens. Reload before making changes.') })
    return () => controller.abort()
  }, [setBindings])

  async function revokeToken(id: string) {
    if (disabled || busy) return
    setBusy(true)
    setError('')
    try {
      const res = await fetch('/api/backend-tokens?id=' + id, { method: 'DELETE' })
      if (!res.ok) throw new Error()
      setBindings(current => current?.filter(item => item.id !== id) ?? null)
      setRevoke(undefined)
      onRevoke()
    } catch {
      setError('Could not verify revocation. Reload to check the token status.')
    } finally {
      setBusy(false)
    }
  }

  return <details className="panel space-y-3 p-4 text-sm">
    <summary className="cursor-pointer font-semibold">Backend tokens{bindings && ` · ${bindings.length}`}</summary>
    <p className="text-bone-dim">All tokens in this workspace, including previous endpoints. To connect one, open Request body and authorization on a saved capability.</p>
    {error && <p role="alert" className="text-rust">{error}</p>}
    {!bindings && !error && <p>Checking token status…</p>}
    {bindings?.map(item => <div key={item.id} className="flex flex-wrap items-center justify-between gap-2 border-t border-ink-line pt-3">
      <div className="min-w-0 break-words">
        <p className="font-medium">{item.capability} · Ref {item.id.slice(-8)}</p>
        <p className="text-xs text-bone-dim">{item.method} {item.base_url}{item.path}</p>
      </div>
      {revoke === item.id ? <>
        <p className="w-full text-xs text-rust">Revoking immediately blocks new calls using this token, including published calls.</p>
        <button type="button" className="btn btn-sm" disabled={disabled || busy} onClick={() => void revokeToken(item.id)}>Revoke now</button>
        <button type="button" className="btn btn-sm" disabled={busy} onClick={() => setRevoke(undefined)}>Cancel</button>
      </> : <button type="button" className="btn btn-sm" disabled={disabled || busy} onClick={() => setRevoke(item.id)}>Revoke</button>}
    </div>)}
  </details>
}
