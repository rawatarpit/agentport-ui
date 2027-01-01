'use client'

import { useEffect, useState } from 'react'
import { documentId } from '@/lib/storage-source'
import { Select } from '@/components/ui/select'

type Capability = { name: string; kind: string; method: string; path: string; requiresApproval: boolean }
type Grant = { credential_id: string; agent_label: string | null; scopes: string[]; expires_at: string }
type Access = { tenantId: string; mcp: string; version: number; capabilities: Capability[]; grants: Grant[] }

export function AgentAccess() {
  const [access, setAccess] = useState<Access>()
  const [name, setName] = useState('')
  const [label, setLabel] = useState('')
  const [days, setDays] = useState('1')
  const [secret, setSecret] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [revoke, setRevoke] = useState<string>()
  useEffect(() => {
    const controller = new AbortController()
    fetch('/api/agent-access', { cache: 'no-store', signal: controller.signal })
      .then(async res => {
        if (!res.ok) throw new Error()
        setAccess(await res.json())
      })
      .catch(() => { if (!controller.signal.aborted) setMessage('Could not load agent access. Refresh to try again.') })
    return () => controller.abort()
  }, [])

  const selected = access?.capabilities.find(cap => cap.name === name)
  async function change(id?: string) {
    if (!access || busy) return
    setBusy(true)
    setMessage('')
    try {
      const res = await fetch('/api/agent-access', {
        method: 'POST', cache: 'no-store', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ tenantId: access.tenantId, ...(id ? { action: 'revoke', id } : { action: 'issue', name, label: label.trim(), days: Number(days), version: access.version }) }),
      })
      const result = await res.json()
      if (!res.ok) {
        setMessage(result.reason ?? 'Could not update agent access.')
        return
      }
      if (id) {
        setAccess({ ...access, grants: access.grants.filter(grant => grant.credential_id !== id) })
        setRevoke(undefined)
        setMessage('Revoked. The governor will reject the credential after its next refresh.')
      } else {
        setSecret(result.secret)
        setAccess({ ...access, grants: [{ credential_id: result.id, agent_label: label, scopes: ['capability:' + name], expires_at: result.expiresAt }, ...access.grants] })
      }
    } catch {
      setMessage('Connection interrupted. Refresh to check whether the change was saved.')
    } finally {
      setBusy(false)
    }
  }

  return <details className="panel space-y-3 p-4 text-sm">
    <summary className="cursor-pointer font-semibold">Connect a chatbot{access && ` · ${access.grants.length} active`}</summary>
    {message && <p role="status">{message}</p>}
    {access && <>
      <p className="text-bone-dim">Use a connector that supports remote MCP and bearer credentials. Enter the credential in its secure settings, never in a chat.</p>
      <p className="text-bone-dim">Publishing a new configuration revokes credentials issued here. Reconnect your agents after publishing.</p>
      <p className="break-all font-mono text-xs">{access.mcp}</p>
      {access.capabilities.length === 0 ? <p>Publish a capability to connect an agent.</p> : secret ?
        <div className="space-y-2 rounded-xl bg-surface-muted p-4">
          <p>Copy this credential now. It is shown once and grants access to {name} only.</p>
          <code className="block select-all break-all text-xs">{secret}</code>
          <button type="button" className="btn btn-sm" disabled={busy} onClick={() => setSecret('')}>Done</button>
        </div> : <div className="grid gap-3 sm:grid-cols-2">
          <label className="space-y-1"><span className="label">Connector name</span>
            <input className="input w-full" placeholder="e.g. Support assistant" value={label} maxLength={60}
              onChange={event => setLabel(event.target.value)} /></label>
          <div><p className="label">Published capability</p>
            <Select ariaLabel="Published capability" value={name} onChange={setName}
              options={[{ value: '', label: 'Choose one capability' }, ...access.capabilities.map(cap => ({ value: cap.name, label: cap.name }))]} /></div>
          <div><p className="label">Expires in</p>
            <Select ariaLabel="Credential lifetime" value={days} onChange={setDays}
              options={['1','7','30'].map(value => ({ value, label: value === '1' ? '1 day' : value + ' days' }))} /></div>
          {selected && <p className="break-words text-bone-dim">{documentId(selected.path) ? 'Public document' : `${selected.method} ${selected.path} · ${selected.kind}`} · {selected.requiresApproval ? 'Approval required' : 'No per-route approval'}</p>}
          <button type="button" className="btn btn-primary sm:col-span-2" disabled={!selected || !label.trim() || busy}
            onClick={() => void change()}>Issue agent credential</button>
        </div>}
      {access.grants.map(grant => <div key={grant.credential_id} className="flex flex-wrap items-center justify-between gap-2 border-t border-ink-line pt-3">
        <div className="min-w-0 break-words"><p>{grant.agent_label ?? 'Agent'} · {grant.scopes.join(', ')}</p>
          <p className="text-xs text-bone-dim">Expires {new Date(grant.expires_at).toLocaleString()}</p></div>
        {revoke === grant.credential_id ? <>
          <button type="button" className="btn btn-sm" disabled={busy} onClick={() => void change(grant.credential_id)}>Confirm revocation</button>
          <button type="button" className="btn btn-sm" disabled={busy} onClick={() => setRevoke(undefined)}>Cancel</button>
        </> : <button type="button" className="btn btn-sm" disabled={busy || !!secret} onClick={() => setRevoke(grant.credential_id)}>Revoke access</button>}
      </div>)}
    </>}
  </details>
}
