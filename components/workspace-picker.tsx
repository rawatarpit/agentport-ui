'use client'

import { useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'

export type WorkspaceChoice = {
  tenantId: string
  role: string
  displayName: string | null
}

/**
 * The explicit tenant decision. Nothing is preselected: the server refuses to
 * guess between memberships, so the picker asks once and writes the choice to
 * an httpOnly cookie through the same server-side membership check.
 */
export function WorkspacePicker({
  workspaces,
  activeTenantId,
  notice,
  nextPath = '/',
}: {
  workspaces: WorkspaceChoice[]
  activeTenantId: string | null
  notice: string | null
  nextPath?: string
}) {
  const router = useRouter()
  const [busy, setBusy] = useState<string | null>(null)
  const [err, setErr] = useState<string | null>(null)

  const choose = async (tenantId: string) => {
    setBusy(tenantId)
    setErr(null)
    try {
      const res = await fetch('/api/workspace', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ tenantId }),
      })
      const body = (await res.json()) as { status: string; reason?: string }
      if (!res.ok || body.status !== 'ok') throw new Error(body.reason ?? 'Could not select that workspace.')
      router.push(nextPath)
      router.refresh()
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Could not select that workspace.')
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="space-y-4">
      {notice ? (
        <p className="rounded-md border border-amber/40 bg-amber/10 px-3 py-2 text-[13px] leading-relaxed text-bone" role="status">
          {notice}
        </p>
      ) : null}

      <ul className="space-y-2">
        {workspaces.map((w, index) => {
          const selected = w.tenantId === activeTenantId
          return (
            <li key={w.tenantId}>
              <button
                type="button"
                className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-colors ${
                  selected ? 'border-ring/50 bg-ring/[0.05]' : 'border-ink-line hover:border-ring/50'
                }`}
                aria-current={selected ? 'true' : undefined}
                disabled={busy !== null}
                onClick={() => void choose(w.tenantId)}
                aria-pressed={selected}
              >
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium text-bone">
                    {w.displayName || `Unnamed workspace ${index + 1}`}
                  </span>
                  <span className="mt-0.5 block text-xs text-bone-dim">
                    {w.role}
                  </span>
                </span>
                <span className="shrink-0 text-xs text-bone-dim">
                  {busy === w.tenantId ? 'Selecting…' : selected ? 'Current' : 'Open →'}
                </span>
              </button>
            </li>
          )
        })}
      </ul>

      {err ? (
        <p className="rounded-md border border-rust/40 bg-rust/10 px-3 py-2 text-[13px] leading-relaxed text-bone" role="alert">
          {err}
        </p>
      ) : null}
    </div>
  )
}

export function CreateWorkspace() {
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const res = await fetch('/api/workspace/create', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ businessName: name.trim() }),
      })
      const body = await res.json()
      if (res.ok && body.status === 'ok') {
        window.location.assign('/setup')
        return
      }
      setError(body.reason ?? 'Could not create the workspace.')
    } catch {
      setError('Could not confirm creation. Reload to check your workspace.')
    }
    setBusy(false)
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className="field-label" htmlFor="business-name">Business name</label>
        <input id="business-name" autoComplete="organization" className="input" required maxLength={120}
          value={name} onChange={event => setName(event.target.value)} />
      </div>
      <button className="btn btn-primary w-full py-2.5" disabled={busy || !name.trim()}>
        {busy ? 'Creating…' : 'Create workspace'}
      </button>
      {error && <p role="alert">{error}</p>}
    </form>
  )
}
