'use client'

import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'
import { Select } from '@/components/ui/select'

type Installation = { installationId: number; accountLogin: string; receivedAt: string }
type Repo = { id: number; fullName: string; defaultBranch: string; private: boolean }

/**
 * GitHub onboarding, end to end: install → pick repo → open PR → watch it.
 *
 * Each step renders what the server can prove. No App credentials: the exact
 * shopping list, no button that cannot work. Installed but no repo picked:
 * the picker. PR opened: live branch, CI rollup, merge state, and the link —
 * refreshed on demand, never implied. The merge stays the merchant's.
 */
export function GithubPanel({
  canManage = false,
  prBlockedReason = 'Set your starter rules first — the discovery package is generated from them.',
}: {
  canManage?: boolean
  prBlockedReason?: string | null
}) {
  const router = useRouter()
  const [installations, setInstallations] = useState<Installation[] | null>(null)
  const [installationId, setInstallationId] = useState<number | null>(null)
  const [repos, setRepos] = useState<Repo[] | null>(null)
  const [picked, setPicked] = useState<string[]>([])
  const [opened, setOpened] = useState<Array<{ repo: string; url: string; number: number }>>([])
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)

  const loadInstallations = useCallback(async () => {
    try {
      const res = await fetch('/api/github/installations')
      const body = await res.json()
      if (body.status !== 'ok') throw new Error('Could not read installations.')
      setInstallations(body.installations)
      if (body.installations.length === 1) setInstallationId(body.installations[0].installationId)
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Could not read installations.')
    }
  }, [])

  const loadRepos = useCallback(async (id: number) => {
    setRepos(null)
    setPicked([])
    try {
      const res = await fetch(`/api/github/repos?installation=${id}`)
      const body = await res.json()
      if (body.status !== 'ok') throw new Error(body.reason ?? 'Could not list repositories.')
      setRepos(body.repos)
      if (body.repos.length === 1) setPicked([body.repos[0].fullName])
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Could not list repositories.')
    }
  }, [])

  // Start installation through the server so the return carries a one-time
  // state: POST issues it (owner/admin only), GitHub sends it back with the
  // install, the Setup route consumes it exactly once. A bare GitHub link
  // returns stateless and the server refuses to link it — that refusal is
  // the control, so this button is the only way to start.
  const startInstall = useCallback(async () => {
    if (!canManage) {
      setErr('Only the owner or an admin of this business can connect GitHub.')
      return
    }
    // Open the tab synchronously from the user gesture so browsers do not
    // classify the later, async GitHub response as a popup.
    const githubTab = window.open('about:blank', '_blank')
    setBusy(true)
    setErr(null)
    try {
      const res = await fetch('/api/github/install', { method: 'POST' })
      const body = (await res.json()) as { status: string; installUrl?: string; reason?: string }
      if (body.status !== 'ok' || !body.installUrl) {
        throw new Error(body.reason ?? 'Could not start installation.')
      }
      if (githubTab) {
        githubTab.opener = null
        githubTab.location.href = body.installUrl
      } else {
        // Popup blockers should not prevent the connection flow entirely.
        window.location.assign(body.installUrl)
      }
    } catch (e) {
      githubTab?.close()
      setErr(e instanceof Error ? e.message : 'Could not start installation.')
    } finally {
      setBusy(false)
    }
  }, [canManage])



  useEffect(() => {
    void loadInstallations()
  }, [loadInstallations])

  // The install callback redirects with ?installation_id=<n>: adopt it only
  // when the server lists it for this tenant — a URL hint is untrusted and
  // a valid-but-foreign id must never drive repo reads or PR writes.
  useEffect(() => {
    if (!installations) return
    try {
      const id = Number(new URLSearchParams(window.location.search).get('installation_id') ?? '')
      if (Number.isInteger(id) && id > 0 && installations.some((i) => i.installationId === id)) {
        setInstallationId(id)
      }
    } catch {
      // No usable hint — installations list decides.
    }
  }, [installations])

  useEffect(() => {
    if (installationId !== null) void loadRepos(installationId)
  }, [installationId, loadRepos])

  const toggle = (fullName: string) =>
    setPicked((p) => (p.includes(fullName) ? p.filter((r) => r !== fullName) : [...p, fullName]))

  const openPrs = async () => {
    if (installationId === null || picked.length === 0) return
    if (!canManage) {
      setErr('Only the owner or an admin of this business can open the install pull request.')
      return
    }
    if (prBlockedReason) {
      router.push('/setup')
      return
    }
    // Reserve a tab from the click gesture. The API call is asynchronous, and
    // opening GitHub only after it resolves is treated as a popup by browsers.
    const githubPrTab = window.open('about:blank', '_blank')
    setBusy(true)
    setErr(null)
    setOpened([])
    try {
      const done: Array<{ repo: string; url: string; number: number }> = []
      for (const repo of picked) {
        const res = await fetch('/api/github/pr', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ installationId, repo }),
        })
        const body = await res.json()
        if (body.status !== 'ok') throw new Error(`${repo}: ${body.reason ?? 'could not open the pull request.'}`)
        done.push({ repo, url: body.pr.url, number: body.pr.number })
        setOpened([...done])
        if (done.length === 1 && githubPrTab) {
          githubPrTab.opener = null
          githubPrTab.location.href = body.pr.url
        }
      }
      // The dashboard checklist is server-rendered; refresh it after the
      // PR record lands so the next step stops saying "open the PR".
      router.refresh()
    } catch (e) {
      githubPrTab?.close()
      setErr(e instanceof Error ? e.message : 'Could not open the pull request.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="panel space-y-4 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="label">Connect your website</p>
        {opened.length > 0 ? (
          <span className="font-mono text-[11px] text-verdant">
            {opened.length} pull request{opened.length === 1 ? '' : 's'} opened
          </span>
        ) : (
          <span className="font-mono text-[11px] text-bone-faint">no pull request yet</span>
        )}
      </div>

      {!canManage ? (
        <p className="text-[13px] leading-relaxed text-bone-dim">
          Only the owner or an admin of this business can connect GitHub. Ask them
          to finish this step.
        </p>
      ) : null}
      {prBlockedReason ? (
        <p className="text-[13px] leading-relaxed text-amber">
          <a href="/go-live" className="text-bone underline underline-offset-4">Finish the earlier steps</a>{' '}
          first — the install PR adds a discovery package generated from your rules and mapped routes.
        </p>
      ) : null}

      {!installations ? (
        <p className="text-[13px] text-bone-faint">Reading installations…</p>
      ) : installations.length === 0 && installationId === null ? (
        <>
          <p className="text-[13px] leading-relaxed text-bone-dim">
            Your website&apos;s code lives on GitHub, so this happens there:
            connect your GitHub repo — you pick the repo, we
            never see your password. Until then there is nothing to show, and
            this screen will not pretend otherwise.
          </p>
          <button type="button" className="btn btn-primary" disabled={busy || !canManage} onClick={() => void startInstall()}>
            {busy ? 'Starting…' : 'Connect a GitHub repo'}
          </button>
          <p className="font-mono text-[11px] text-bone-faint">
            installs through GitHub with a one-time link to your business — after installing you land on the dashboard
          </p>
          <button type="button" className="btn" onClick={() => void loadInstallations()}>
            Check again
          </button>
        </>
      ) : (
        <>
          <div className="space-y-4">
            <div>
              <label className="field-label" htmlFor="gh-install">Installed on</label>
              <Select
                id="gh-install"
                value={installationId === null ? '' : String(installationId)}
                onChange={(value) => setInstallationId(value === '' ? null : Number(value))}
                placeholder="Choose…"
                options={installations.map((i, index) => ({
                  value: String(i.installationId),
                  // An installation with no account login would otherwise be
                  // indistinguishable from its siblings. An ordinal is not an id.
                  label: i.accountLogin || `GitHub installation ${index + 1}`,
                }))}
              />
            </div>
            <div>
              <p className="field-label">Repositories</p>
              {!repos ? (
                <p className="text-[13px] text-bone-faint">Pick an installation first.</p>
              ) : repos.length === 0 ? (
                <p className="text-[13px] text-bone-dim">No repositories on this installation — add some in the App settings, then check again.</p>
              ) : (
                <ul className="space-y-1.5">
                  {repos.map((r) => (
                    <li key={r.id}>
                      <label className="flex cursor-pointer items-center gap-3 text-[13px]">
                        <input
                          type="checkbox"
                          checked={picked.includes(r.fullName)}
                          onChange={() => toggle(r.fullName)}
                          aria-label={`Select ${r.fullName}`}
                        />
                        <span className="font-mono text-bone">{r.fullName}</span>
                        <span className="text-[12px] text-bone-faint">
                          {r.private ? 'private' : 'public'} · {r.defaultBranch}
                        </span>
                      </label>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              className="btn btn-primary"
              disabled={busy || installationId === null || picked.length === 0 || !canManage}
              onClick={openPrs}
            >
              {busy ? 'Opening…' : prBlockedReason ? 'Set starter rules first' : `Open install PR${picked.length > 1 ? `s (${picked.length})` : ''}`}
            </button>
            {prBlockedReason ? (
              <span className="font-mono text-[11px] text-amber">opens the starter rules step</span>
            ) : picked.length === 0 && (repos?.length ?? 0) > 0 ? (
              <span className="font-mono text-[11px] text-bone-faint">pick at least one repo — the button stays off until then</span>
            ) : (
              <span className="font-mono text-[11px] text-bone-faint">one PR per repo · an open PR is updated; after a merge, a new one opens</span>
            )}
          </div>
          {opened.length > 0 ? (
            <ul className="space-y-1.5">
              {opened.map((o) => (
                <li key={o.repo} className="text-[13px]">
                  <span className="font-mono text-[12px] text-bone">{o.repo}</span>
                  {' → '}
                  <a href={o.url} target="_blank" rel="noreferrer" className="font-mono text-[12px] text-verdant underline underline-offset-4">
                    PR #{o.number}
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </>
      )}

      {err ? <p className="text-[13px] text-rust" role="alert">{err}</p> : null}
      <p className="text-[12px] leading-relaxed text-bone-faint">
        The PR adds <span className="font-mono text-bone">agentport/</span> and the
        discovery files your site serves. It is not a runtime, SDK, or binary: it
        carries no policy engine, ledger, approval queue, credential, or execution
        path. The hosted Agent Port governor decides every call.
      </p>
      <p className="text-[12px] leading-relaxed text-bone-faint">
        You merge. That merge is your signature — nothing here can merge for you,
        and review happens in your repo under protections you already own. Your
        normal CI/CD still deploys it; merge alone is not live.
      </p>
    </div>
  )
}
