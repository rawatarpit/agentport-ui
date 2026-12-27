'use client'

import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'
import { ConfigReviewPanel, type ConfigReview } from '@/components/config-review'
import { Badge } from '@/components/stat'
import { matchesBusinessName } from '@/lib/publish-ceremony'

/**
 * Publishing, where the merchant can see the exact policy and capability set
 * they are about to enact. The panel is embedded in /go-live; /rules links
 * here rather than owning a second publish flow.
 *
 * Shows the plain-language summary of what applying would enact next to the
 * applied version. On approval the dashboard writes one append-only config row
 * and advances the runtime pointer. There is no artifact to sign: the hosted
 * governor reads the applied config on its next registry poll. A stored row is
 * not proof the governor serves it.
 */

type Status = {
  tenantId: string
  businessName: string | null
  live: { version: number; publishedAt: string } | null
  draft: { summary: string[] } | null
  draftError: string | null
  nextVersion: number
}

type ApplyResponse = {
  status: string
  reason?: string
  tier?: string
  version?: number
  next?: string
}

export function GolivePanel() {
  const router = useRouter()
  const [s, setS] = useState<Status | null>(null)
  const [busy, setBusy] = useState(false)
  const [phase, setPhase] = useState<string | null>(null)
  const [msg, setMsg] = useState<string | null>(null)
  const [err, setErr] = useState<string | null>(null)
  const [typedChallenge, setTypedChallenge] = useState<(ConfigReview & { fromVersion?: number }) | null>(null)
  const [typedName, setTypedName] = useState('')

  const load = useCallback(async () => {
    setErr(null)
    try {
      const res = await fetch('/api/publish/status')
      const body = (await res.json()) as Status & { status: string }
      if (body.status !== 'ok') throw new Error('Could not read publish state.')
      setS(body)
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Could not read publish state.')
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const apply = async (payload: { confirm?: boolean | string; fromVersion?: number; preview?: boolean; reviewDigest?: string }): Promise<ApplyResponse> => {
    const res = await fetch('/api/publish/apply', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
    })
    return (await res.json()) as ApplyResponse
  }

  const applyConfig = async (payload: { confirm?: boolean | string; fromVersion?: number; preview?: boolean; reviewDigest?: string }) => {
    if (!s) return
    setBusy(true)
    setErr(null)
    setMsg(null)
    setPhase('Applying…')
    try {
      const body = await apply(payload)
      if (body.status === 'review') {
        setTypedChallenge({ ...body as ConfigReview, fromVersion: payload.fromVersion })
        setTypedName('')
        return
      }
      if (body.status !== 'ok') throw new Error(body.reason ?? 'Apply refused.')
      setTypedChallenge(null)
      setTypedName('')
      const applied =
        body.next ??
        `Applied version ${body.version}. The hosted governor reads it on its next registry poll.`
      setMsg(
        `${applied} Refresh the discovery files your site serves: your next build fetches the live manifest, or re-open the install PR from step 04.`,
      )
      await load()
      await loadVersions()
      router.refresh()
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Apply refused.')
    } finally {
      setPhase(null)
      setBusy(false)
    }
  }

  const downloadFile = async () => {
    if (!s) return
    setBusy(true)
    setErr(null)
    setMsg(null)
    try {
      const res = await fetch('/api/golive/file')
      const body = (await res.json()) as { status: string; reason?: string; filename?: string; content?: string }
      if (body.status !== 'ok' || typeof body.content !== 'string') {
        throw new Error(body.reason ?? 'Install package not ready — finish your answers first.')
      }
      const blob = new Blob([body.content], { type: 'text/javascript' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = body.filename ?? 'agentport-install.mjs'
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(url)
      setMsg('Downloaded. Run `node agentport-install.mjs` at your repo root, review the diff, then commit.')
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Download refused.')
    } finally {
      setBusy(false)
    }
  }

  const [versions, setVersions] = useState<Array<{
    version: number
    approverRole: string
    riskTier: string
    approvedAt: string
    active: boolean
  }> | null>(null)

  const loadVersions = useCallback(async () => {
    try {
      const res = await fetch('/api/publish/versions')
      const body = (await res.json()) as { status: string; versions?: typeof versions }
      if (body.status === 'ok' && Array.isArray(body.versions)) setVersions(body.versions)
    } catch {
      // Versions are history, not the apply path — a failed read hides the list, never the button.
    }
  }, [])

  useEffect(() => {
    void loadVersions()
  }, [loadVersions])

  const rollback = async (version: number) => {
    // Rollback is a new apply of an old config (append-only friendly).
    // Narrowing-or-equal content usually clears light ceremony; anything
    // widening asks typed.
    await applyConfig({ fromVersion: version, preview: true })
  }

  const canPublish = s !== null

  return (
    <div className="panel-strong space-y-4 p-6 shadow-card transition-colors duration-200 ease-quint">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="label">Publish</p>
        {s?.live ? (
          <span className="font-mono text-[11px] text-bone-faint">
            Applied version {s.live.version}
          </span>
        ) : err ? (
          <Badge tone="idle">unknown</Badge>
        ) : s ? (
          <Badge tone="idle">not published</Badge>
        ) : (
          <Badge tone="idle">checking…</Badge>
        )}
      </div>

      {!s ? (
        err ? (
          <p className="text-[13px] text-rust" role="alert">
            The publish state could not be read. This is unknown — not unpublished.
          </p>
        ) : (
          <p className="text-[13px] text-bone-faint">Reading publish state…</p>
        )
      ) : !s.businessName ? (
        <p className="prose-bone">
          No account yet — create one on the <a className="link" href="/setup">setup screen</a>, then come back. Publishing always happens as your business.
        </p>
      ) : s.draft ? (
        <>
          <p className="text-[13px] leading-relaxed text-bone-dim">
            Read this carefully — applying records exactly this policy and capability set:
          </p>
          <ul className="space-y-1.5 text-[13px] leading-relaxed text-bone-dim">
            {s.draft.summary.map((line) => (
              <li key={line}>· {line}</li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              className="btn btn-primary"
              disabled={busy || !canPublish}
              onClick={() => void applyConfig({ preview: true })}
            >
              {busy ? (phase ?? 'Working…') : 'Review changes'}
            </button>
            <button type="button" className="btn btn-secondary" disabled={busy} onClick={downloadFile}>
              {busy ? 'Preparing…' : 'Download install package'}
            </button>
            <span className="font-mono text-[11px] text-bone-faint">
              review above — approval covers exactly this content
            </span>
          </div>
          {typedChallenge ? (
            <div className="space-y-3 rounded-xl border border-bone/15 p-4">
              <ConfigReviewPanel review={typedChallenge} />
              {typedChallenge.tier === 'typed' && <>
              <p className="text-[13px] leading-relaxed text-bone-dim">
                This change widens what agents may do. To apply version {typedChallenge.version},
                type your business name exactly as shown: <strong>{s.businessName}</strong>.
              </p>
              <label htmlFor="publish-business-name" className="label">Business name confirmation</label>
              <input
                id="publish-business-name"
                className="input w-full"
                autoComplete="off"
                value={typedName}
                onChange={(event) => setTypedName(event.target.value)}
              />
              </>}
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={busy || (typedChallenge.tier === 'typed' && !matchesBusinessName(typedName, s.businessName))}
                  onClick={() => void applyConfig({ confirm: typedChallenge.tier === 'typed' ? typedName : true, fromVersion: typedChallenge.fromVersion, reviewDigest: typedChallenge.reviewDigest })}
                >
                  {typedChallenge.tier === 'typed' ? 'Confirm business name & apply' : 'Apply reviewed changes'}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  disabled={busy}
                  onClick={() => { setTypedChallenge(null); setTypedName(''); setErr(null) }}
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : null}
          <p className="font-mono text-[11px] leading-relaxed text-bone-faint">
            Applying writes one append-only config version and advances the runtime pointer. The hosted
            governor reads it on its next registry poll. Until then, this is an Applied row, not served proof.
          </p>
          <p className="font-mono text-[11px] leading-relaxed text-bone-faint">
            The discovery files your site serves refresh from the governor: `publish.mjs` runs from
            `prebuild` on framework sites. Static sites run `npm run agentport:publish`, or re-open the
            install PR from step 04 — an open PR is updated, not duplicated.
          </p>
          <p className="font-mono text-[11px] leading-relaxed text-bone-faint">
            No GitHub App on your repo yet? Download{' '}
            <span className="text-bone">agentport-install.mjs</span>, run it at the repo root, review
            the diff, then commit — same discovery package the PR would carry.
          </p>
        </>
      ) : (
        <p className="text-[13px] leading-relaxed text-bone-dim">{s.draftError}</p>
      )}

      {msg ? <p className="text-[13px] text-bone">{msg}</p> : null}
      {err ? (
        <p className="text-[13px] text-rust" role="alert">
          {err}
        </p>
      ) : null}
      <p className="font-mono text-[11px] text-bone-faint">
        nothing runs until the config is applied and the hosted governor loads it
      </p>
      {versions && versions.length > 0 ? (
        <div className="mt-2 border-t border-ink-line pt-3">
          <p className="label">Applied versions</p>
          <ul className="mt-2 space-y-1.5">
            {versions.map((v) => (
              <li key={v.version} className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px]">
                <span className="font-mono text-bone">v{v.version}</span>
                <span className="font-mono text-[11px] text-bone-faint">{v.riskTier} · {v.approverRole}</span>
                <span className={`font-mono text-[11px] ${v.active ? 'text-verdant' : 'text-bone-faint'}`}>
                  {v.active ? 'active' : 'history'}
                </span>
                <button type="button" className="underline underline-offset-4 text-bone-dim" disabled={busy || v.active} onClick={() => void rollback(v.version)}>
                  restore as new
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  )
}
