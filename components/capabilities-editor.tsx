'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Badge } from '@/components/stat'
import { Select } from '@/components/ui/select'
import type { DataClass } from '@/lib/contracts'
import { ConfigReviewPanel, type ConfigReview } from '@/components/config-review'
import { capabilityPathFromInput, suggestCapabilityName } from '@/lib/capability-name'
import { supportsBody, type BodySchema } from '@/lib/capability-body'
import { documentId } from '@/lib/storage-source'
import { CapabilityRequest } from '@/components/capability-request'
import { BackendToken, WorkspaceTokens } from '@/components/backend-token'
import { AgentAccess } from '@/components/agent-access'
import type { TokenBinding } from '@/lib/backend-token'

/**
 * What agents may see.
 *
 * Split from the rules screen on purpose. The owner of a small shop changes what
 * an agent is allowed to know long before they think about limits — "don't show
 * them my supplier cost" is an instinct, and "cap orders at ₹250" is a policy
 * decision that arrives later, usually after something went wrong. One screen
 * asking for both gets the first one answered late.
 *
 * Every row here is a **draft**. Hiding a field changes the manifest the agent
 * reads, which is advisory; it does not change what the ledger records, and it
 * does not change enforcement. TASKS.md 3.4: a saved capability that has not
 * merged is `not deployed`, and this screen must never imply otherwise.
 */

type Cap = {
  name: string
  kind: 'read' | 'write'
  fields: string[]
  hidden: string[]
  description: string
}

/**
 * A route-backed capability saved from Map routes. The server normalises
 * `kind` from the HTTP method and defaults writes to held; the UI only
 * displays that decision, it does not re-derive it.
 */
type ExtraCap = {
  backendTokenId?: string
  input?: BodySchema
  name: string
  method: string
  path: string
  kind: 'read' | 'write'
  allowUnattended?: boolean
  orderAmountExempt: boolean
  dataClass: DataClass
  autoIssue: boolean
}

const DATA_CLASSES: DataClass[] = ['public', 'internal', 'pii', 'payment']
const DATA_CLASS_HELP: Record<DataClass, string> = {
  public: 'Already published; safe to auto-issue to agents.',
  internal: 'Business data. Requires a human grant.',
  pii: 'Personal data. Requires a human grant and is redacted in the ledger.',
  payment: 'Payment data. Requires a human grant.',
}

/** An approved execution blueprint, written by publish approval. */
export type InventoryCap = {
  name: string
  method: string
  path: string
  kind: 'read' | 'write'
  origin: string
  dataClass: DataClass
}

const CAPS: Cap[] = [
  {
    name: 'searchProducts',
    kind: 'read',
    fields: ['q', 'maxPriceMinor'],
    hidden: [],
    description: 'Search the catalogue by query, size or price band.',
  },
  {
    name: 'checkInventory',
    kind: 'read',
    fields: ['sku'],
    hidden: [],
    description: 'Check stock for a SKU.',
  },
  {
    name: 'createOrder',
    kind: 'write',
    fields: ['items', 'amountMinor'],
    hidden: ['amountMinor'],
    description: 'Create an order. Always held for human approval.',
  },
  {
    name: 'requestRefund',
    kind: 'write',
    fields: ['orderId'],
    hidden: [],
    description: 'Refund an order. Forbidden to external agents.',
  },
]

export function CapabilitiesEditor({
  websiteUrl = null,
  canManage = true,
  initialAdd,
  inventory = [],
  activeNames = null,
  appliedVersion: initialAppliedVersion = null,
}: {
  canManage?: boolean
  websiteUrl?: string | null
  initialAdd?: boolean
  inventory?: InventoryCap[]
  /** Names the active config serves. Null/absent means unknown, not empty. */
  activeNames?: string[] | null
  /** The applied config version. Null with a known empty active set means no config yet. */
  appliedVersion?: number | null
}) {
  const router = useRouter()
  const activeRead = activeNames !== null
  const activeSet = activeNames === null ? null : new Set(activeNames)
  const activeInventory = activeSet === null ? inventory : inventory.filter((e) => activeSet.has(e.name))
  const retainedInventory =
    activeSet === null ? [] : inventory.filter((e) => !activeSet.has(e.name))
  // Start with nothing hidden. The old default pre-hid createOrder.amountMinor,
  // which made the unsaved screen claim a field was already hidden from
  // agents. Only a saved draft may say that.
  const [hidden, setHidden] = useState<Record<string, string[]>>(
    Object.fromEntries(CAPS.map((c) => [c.name, []])),
  )
  // Kept in state so saving field visibility cannot silently drop the
  // merchant's mapped routes. The PUT replaces the whole draft section.
  const [extra, setExtra] = useState<ExtraCap[]>([])
  const [bindings, setBindings] = useState<TokenBinding[] | null>(null)
  const [savedAt, setSavedAt] = useState<string | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [loadError, setLoadError] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const [revision, setRevision] = useState<string | null>(null)

  // The form edits a copy; the API holds truth. Unknown capabilities in a
  // saved draft are ignored rather than rendered — the known list is the UI.
  useEffect(() => {
    let live = true
    fetch('/api/drafts/capabilities')
      .then((r) => {
        if (!r.ok) throw new Error('Draft unavailable')
        return r.json()
      })
      .then((body: { updatedAt?: string | null; draft?: { hidden?: Record<string, string[]>; extra?: ExtraCap[] } | null }) => {
        if (!live) return
        if (body.updatedAt === undefined || body.draft === undefined) throw new Error('Draft unavailable')
        setRevision(body.updatedAt)
        if (!body.draft) return
        if (body.draft.hidden) {
          const savedHidden = body.draft.hidden
          setHidden((h) => {
            const next = { ...h }
            for (const [cap, fields] of Object.entries(savedHidden)) {
              if (Array.isArray(fields)) next[cap] = fields.filter((f) => typeof f === 'string')
            }
            return next
          })
        }
        if (Array.isArray(body.draft.extra)) {
          setExtra(
            body.draft.extra.map((e) => ({
              ...e,
              dataClass: e.dataClass ?? 'internal',
              autoIssue: e.autoIssue === true,
              orderAmountExempt: e.orderAmountExempt === true,
            })),
          )
        }
        setSavedAt('loaded')
      })
      .catch(() => {
        if (live) setLoadError(true)
      })
      .finally(() => {
        if (live) setLoaded(true)
      })
    return () => {
      live = false
    }
  }, [])

  const save = async () => {
    setTypedChallenge(null)
    setTypedName('')
    if (!loaded || loadError) {
      setSaveError(
        'Reload the page before saving — the current draft could not be read, so saving could overwrite mapped routes.',
      )
      return
    }
    setSaving(true)
    setSaveError(null)
    try {
      const res = await fetch('/api/drafts/capabilities', {
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ payload: { hidden, extra }, expectedUpdatedAt: revision }),
      })
      const body = (await res.json()) as { status: string; reason?: string; errors?: string[]; updatedAt?: string }
      if (body.status !== 'ok') throw new Error(body.errors?.[0] ?? body.reason ?? 'Save refused.')
      setSavedAt(body.updatedAt ?? 'saved')
      setRevision(body.updatedAt ?? null)
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : 'Save refused.')
    } finally {
      setSaving(false)
    }
  }

  const toggle = (cap: string, field: string) => {
    setTypedChallenge(null)
    setTypedName('')
    setHidden((h) => ({
      ...h,
      [cap]: h[cap]!.includes(field) ? h[cap]!.filter((f) => f !== field) : [...h[cap]!, field],
    }))
  }

  const updateExtra = (key: string, patch: Partial<ExtraCap>) => {
    setTypedChallenge(null)
    setTypedName('')
    setExtra((rows) =>
      rows.map((row) => {
        if (`${row.method} ${row.path}` !== key) return row
        const next = { ...row, ...patch }
        // Auto-issue is only legal for a public read. Changing the class or
        // method away from that must not leave a stale true behind.
        if (next.kind !== 'read' || next.dataClass !== 'public') next.autoIssue = false
        if (next.kind !== 'write') next.orderAmountExempt = false
        return next
      }),
    )
  }

  const totalHidden = Object.values(hidden).reduce((n, f) => n + f.length, 0)

  const [addOpen, setAddOpen] = useState(canManage && Boolean(initialAdd))
  const [customName, setCustomName] = useState(false)
  const [newName, setNewName] = useState('')
  const [newMethod, setNewMethod] = useState('GET')
  const [newInput, setNewInput] = useState<BodySchema>()
  const [nonOrder, setNonOrder] = useState(false)
  const [autoIssue, setAutoIssue] = useState(false)
  const [newPath, setNewPath] = useState('')
  const [search, setSearch] = useState('')
  const [newDataClass, setNewDataClass] = useState<DataClass>('internal')
  const [addError, setAddError] = useState<string | null>(null)
  const [publishing, setApplying] = useState(false)
  const [revoking, setRevoking] = useState(false)
  const applying = publishing || revoking
  const [applyMsg, setApplyMsg] = useState<string | null>(null)
  const [applyError, setApplyError] = useState<string | null>(null)
  const [typedChallenge, setTypedChallenge] = useState<ConfigReview | null>(null)
  const [typedName, setTypedName] = useState('')
  // A successful apply is live; a draft is not. The old screen only knew
  // `saved`, so it claimed "not published" after a real activation.
  const [appliedVersion, setAppliedVersion] = useState<number | null>(initialAppliedVersion)

  const applyConfig = async (payload: { confirm?: boolean | string; preview?: boolean; reviewDigest?: string }): Promise<{
    status: string
    reason?: string
    tier?: string
    version?: number
  }> => {
    const res = await fetch('/api/publish/apply', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
    })
    return (await res.json()) as { status: string; reason?: string; tier?: string; version?: number }
  }

  const commit = async (nextExtra: ExtraCap[], draftOnly = false) => {
    if (applying) return
    setTypedChallenge(null)
    setTypedName('')
    if (!loaded || loadError) {
      setApplyError('Reload the page before changing capabilities — the current draft could not be read.')
      return
    }
    setApplying(true)
    setApplyError(null)
    setApplyMsg(null)
    try {
      const put = await fetch('/api/drafts/capabilities', {
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ payload: { hidden, extra: nextExtra }, expectedUpdatedAt: revision }),
      })
      const putBody = (await put.json()) as { status: string; reason?: string; errors?: string[]; updatedAt?: string }
      if (putBody.status !== 'ok') {
        throw new Error(putBody.errors?.[0] ?? putBody.reason ?? 'Draft rejected.')
      }
      setExtra(nextExtra)
      setRevision(putBody.updatedAt ?? null)
      setSearch('')
      setSavedAt('draft')
      setNewName('')
      setNewPath('')
      setNewInput(undefined)
      setNonOrder(false)
      setAutoIssue(false)
      setCustomName(false)
      setAddOpen(false)
      if (draftOnly) {
        setApplyMsg('Draft saved. Review the changes in Launch when you’re ready to publish.')
        return
      }
      const res = await applyConfig({ preview: true })
      if (res.status !== 'review') throw new Error(res.reason ?? 'Review unavailable.')
      setTypedChallenge(res as ConfigReview)
      setApplyMsg('Saved as draft. The current version remains active until you confirm this change.')
    } catch (e) {
      setApplyError(e instanceof Error ? e.message : 'Could not apply the change.')
    } finally {
      setApplying(false)
    }
  }

  const confirmTypedApply = async () => {
    if (applying) return
    if (!typedChallenge || (typedChallenge.tier === 'typed' && !typedName.trim())) return
    setApplying(true)
    setApplyError(null)
    try {
      const res = await applyConfig({
        confirm: typedChallenge.tier === 'typed' ? typedName : true,
        reviewDigest: typedChallenge.reviewDigest,
      })
      if (res.status !== 'ok') throw new Error(res.reason ?? 'Apply refused.')
      setTypedChallenge(null)
      setTypedName('')
      setAppliedVersion(typeof res.version === 'number' ? res.version : null)
      setApplyMsg(`Active in version ${res.version}. The hosted governor serves it on its next poll.`)
      setSavedAt('applied')
      router.refresh()
    } catch (e) {
      setApplyError(e instanceof Error ? e.message : 'Could not apply the change.')
    } finally {
      setApplying(false)
    }
  }

  const path = capabilityPathFromInput(newPath, websiteUrl)
  const isRead = newMethod === 'GET' || newMethod === 'HEAD'
  const publicRead = isRead && newDataClass === 'public' && autoIssue
  const changeMethod = (method: string) => {
    setNewMethod(method)
    setAutoIssue(false)
    setNonOrder(false)
    if (!supportsBody(method, path ?? '')) setNewInput(undefined)
  }
  const suggestedName = suggestCapabilityName(newMethod, path ?? '')
  const visibleRoutes = extra.filter(route =>
    [route.name, route.path, route.method].some(value => value.toLowerCase().includes(search.trim().toLowerCase())))
  const addCapability = async (draftOnly = false) => {
    setAddError(null)
    const name = customName ? newName.trim() : suggestedName
    if (!path) {
      setAddError('Use a path or a URL on your connected website. Remove query strings and fragments.')
      return
    }
    if (!/^[A-Za-z][A-Za-z0-9_]{2,63}$/.test(name)) {
      setAddError('Name must start with a letter and be 3–64 characters (letters, digits, underscore).')
      return
    }
    if (extra.some((e) => e.name === name) || CAPS.some(cap => cap.name === name)) {
      setAddError(`"${name}" already exists in this draft.`)
      return
    }
    if (extra.some((e) => e.method === newMethod && e.path === path)) {
      setAddError('That method and path is already mapped.')
      return
    }
    const kind: 'read' | 'write' = newMethod === 'GET' || newMethod === 'HEAD' ? 'read' : 'write'
    const next: ExtraCap[] = [
      ...extra,
      { name, method: newMethod, path, kind, dataClass: newDataClass, autoIssue: publicRead,
        orderAmountExempt: !isRead && nonOrder, input: supportsBody(newMethod, path) ? newInput : undefined },
    ]
    await commit(next, draftOnly)
  }

  const removeCapability = async (key: string) => {
    await commit(extra.filter((e) => `${e.method} ${e.path}` !== key), true)
  }

  return (
    <div className="space-y-4">
      <div className="panel flex flex-wrap items-center justify-between gap-3 p-4">
        <div>
          <p className="label">{appliedVersion !== null ? 'Active' : activeRead ? 'Draft' : 'Unknown'}</p>
          <p className="mt-1 text-[13px] text-bone-dim">
            {!loaded
              ? 'Reading your saved draft…'
              : appliedVersion !== null
                ? `Active in version ${appliedVersion}. The hosted governor serves it on its next poll.`
                : !activeRead
                  ? 'The applied config could not be read. The draft below is not a live claim.'
                  : totalHidden === 0
                    ? 'The current draft hides no fields. Nothing has been applied yet.'
                    : `${totalHidden} field${totalHidden === 1 ? '' : 's'} hidden in the current draft only.`}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {appliedVersion !== null ? (
            <Badge tone="allow">active v{appliedVersion}</Badge>
          ) : activeRead ? (
            <Badge tone="idle">not published yet</Badge>
          ) : (
            <Badge tone="idle">publication unknown</Badge>
          )}
          {canManage && <button type="button" className="btn" disabled={saving || !loaded || loadError} onClick={save}>
            {saving ? 'Saving…' : !loaded ? 'Reading draft…' : 'Save as draft'}
          </button>}
          <button
            type="button"
            className="btn btn-primary"
            disabled={!canManage || applying || !loaded || loadError}
            onClick={() => void commit(extra)}
          >
            {applying ? 'Saving…' : 'Review changes'}
          </button>
        </div>
      </div>
      {canManage && <AgentAccess key={appliedVersion} />}
      {canManage && <WorkspaceTokens bindings={bindings} setBindings={setBindings} disabled={saving || applying}
        busy={revoking} setBusy={setRevoking}
        onRevoke={() => {
          setTypedChallenge(null)
          setTypedName('')
          setApplyError(null)
          setApplyMsg('Token revoked. Replace any references before reviewing the draft again.')
        }} />}
      {saveError ? (
        <p className="text-[13px] text-rust" role="alert">{saveError}</p>
      ) : null}
      {loadError ? (
        <p className="text-[12px] text-rust" role="alert">
          Could not load your saved draft. Reload before saving — saving now could overwrite mapped routes.
        </p>
      ) : null}
      {applyMsg ? (
        <p className="text-[13px] text-verdant" role="status">{applyMsg}</p>
      ) : null}
      {applyError ? (
        <p className="text-[13px] text-rust" role="alert">{applyError}</p>
      ) : null}
      {typedChallenge !== null ? (
        <div className="panel-strong space-y-3 p-5" role="group" aria-label="Confirm capability change">
          <p className="label">Review before applying version {typedChallenge.version}</p>
          <ConfigReviewPanel review={typedChallenge} />
          {typedChallenge.tier === 'typed' && <label className="block text-sm">
            Type your business name to confirm wider access
            <input className="input max-w-sm" value={typedName} onChange={event => setTypedName(event.target.value)} autoComplete="off" />
          </label>}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="btn btn-primary"
              disabled={applying || (typedChallenge.tier === 'typed' && !typedName.trim())}
              onClick={() => void confirmTypedApply()}
            >
              {applying ? 'Applying…' : typedChallenge.tier === 'typed' ? 'Confirm business name & apply' : 'Apply reviewed changes'}
            </button>
            <button
              type="button"
              className="btn"
              disabled={applying}
              onClick={() => {
                setTypedChallenge(null)
                setTypedName('')
                setApplyMsg('Saved as draft. The current version remains active.')
              }}
            >
              Keep as draft
            </button>
          </div>
        </div>
      ) : null}

      <div className="panel p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="label">Capabilities</p>
            <p className="mt-1 text-[13px] text-bone-dim">
              Choose an endpoint on your website. Save a draft or review the full configuration before applying.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {canManage && <button
              type="button"
              className="btn btn-primary"
              disabled={applying}
              onClick={() => {
                setAddOpen((v) => !v)
                setAddError(null)
              }}
            >
              {addOpen ? 'Close' : '+ Add capability'}
            </button>}
            <Link href="/map" className="btn">
              Scan site
            </Link>
          </div>
        </div>

        {addOpen ? (
          <div id="add-capability" className="mt-4 scroll-mt-6 rounded-lg border border-ink-line bg-ink/30 p-4">
            <p className="mb-4 text-sm text-bone-dim">Choose what agents can do, then paste the page or endpoint. We’ll suggest a name.</p>
            <div className="mb-4 flex flex-wrap gap-2">
              {['GET', 'POST'].map(method => <button key={method} type="button" aria-pressed={newMethod === method}
                className={newMethod === method ? 'btn btn-primary btn-sm' : 'btn btn-sm'}
                onClick={() => changeMethod(method)}>{method === 'GET' ? 'Read information' : 'Submit an action'}</button>)}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="flex flex-col gap-1 text-[11px] text-bone-faint sm:col-span-2">
                <span className="label">{websiteUrl ? 'Page URL or path' : 'Path'}</span>
                <input
                  className="input font-mono text-[12px]"
                  value={newPath}
                  onChange={(e) => {
                    setNewPath(e.target.value)
                    if (!supportsBody(newMethod, e.target.value)) setNewInput(undefined)
                    setAddError(null)
                  }}
                  placeholder={newMethod === 'GET' ? '/products' : '/contact/api'}
                />
                {websiteUrl && <span className="break-all">{websiteUrl}</span>}
                {newPath && path && path !== newPath.trim() && <span>Using {path}</span>}
              </label>
              <label className="flex flex-col gap-1 text-[11px] text-bone-faint">
                <span className="label">Capability name</span>
                <input
                  className="input font-mono text-[12px]"
                  value={customName ? newName : suggestedName}
                  onChange={(e) => { setNewName(e.target.value); setCustomName(Boolean(e.target.value)) }}
                  placeholder="Generated from path"
                />
              </label>
              <label className="flex flex-col gap-1 text-[11px] text-bone-faint">
                <span className="label">Method</span>
                <Select
                  value={newMethod}
                  onChange={changeMethod}
                  ariaLabel="Method"
                  options={['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE'].map((m) => ({
                    value: m,
                    label: m,
                  }))}
                />
              </label>
              <label className="flex flex-col gap-1 text-[11px] text-bone-faint sm:col-span-2">
                <span className="label">Data class</span>
                <Select
                  value={newDataClass}
                  onChange={(value) => { setNewDataClass(value as DataClass); setAutoIssue(false) }}
                  ariaLabel="Data class"
                  options={DATA_CLASSES.map((value) => ({ value, label: value }))}
                />
                <span className="max-w-72 text-[11px] leading-snug text-bone-faint">
                  {DATA_CLASS_HELP[newDataClass]}
                </span>
              </label>
            </div>
            {isRead && newDataClass === 'public' && <label className="mt-3 flex items-center gap-2 text-sm">
              <input type="checkbox" checked={autoIssue} onChange={event => setAutoIssue(event.target.checked)} />
              Allow agents to request a token for this public read
            </label>}
            {!isRead && <label className="mt-3 flex items-start gap-2 text-sm">
              <input type="checkbox" className="mt-1" checked={nonOrder} onChange={event => setNonOrder(event.target.checked)} />
              <span>Non-order action <span className="block text-xs text-bone-dim">For contact forms and similar requests without an order amount. Approval is still required.</span></span>
            </label>}
            <CapabilityRequest method={newMethod} path={path ?? ''} input={newInput} onChange={setNewInput}
              disabled={applying || saving} autoIssue={publicRead} requiresApproval={!isRead} />
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button type="button" className="btn btn-primary btn-sm" disabled={applying || !loaded || loadError}
                onClick={() => void addCapability(true)}>Save draft</button>
              <button
                type="button"
                className="btn btn-sm"
                disabled={applying || !loaded || loadError}
                onClick={() => void addCapability()}
              >
                {applying ? 'Saving…' : 'Save & review'}
              </button>
              <span className="text-[11px] text-bone-faint">
                Applying publishes the full draft. Wider access requires business name confirmation.
              </span>
            </div>
            {addError ? (
              <p className="mt-2 text-[12px] text-rust" role="alert">{addError}</p>
            ) : null}
          </div>
        ) : null}
        {extra.length > 0 && <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <label className="text-sm font-medium text-bone" htmlFor="capability-search">Draft capabilities · {extra.length}</label>
          <input id="capability-search" className="input max-w-sm" type="search" placeholder="Search by name, path or method"
            value={search} onChange={event => setSearch(event.target.value)} />
        </div>}
        {extra.length === 0 ? (
          <div className="mt-4 rounded-lg border border-dashed border-ink-line bg-ink/30 p-4 text-[13px] text-bone-dim">
            No capabilities in this draft. Use <span className="text-bone">+ Add capability</span> above, or{' '}
            <Link href="/map" className="text-bone underline">scan your site</Link> to pick routes.
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-ink-line/60">
            {visibleRoutes.length === 0 && <li className="py-4 text-sm text-bone-dim">No matching capabilities.</li>}
            {visibleRoutes.map((e) => {
              const key = `${e.method} ${e.path}`
              const isDocument = Boolean(documentId(e.path))
              const canAutoIssue = e.kind === 'read' && e.dataClass === 'public' && !e.backendTokenId
              return (
                <li key={key} className="py-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-mono text-[12px] text-bone">{e.name}</p>
                      <p className="mt-0.5 font-mono text-[11px] text-bone-faint">
                        {isDocument ? <Link className="underline" href="/storage">Public document</Link> : `${e.method} ${e.path}`}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge tone={e.kind === 'write' ? 'held' : 'allow'}>{e.kind}</Badge>
                      <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-bone-faint">
                        {e.kind === 'read' || e.allowUnattended ? 'unattended' : 'held'}
                      </span>
                      {canManage && <button
                        type="button"
                        className="btn btn-sm"
                        disabled={applying}
                        onClick={() => void removeCapability(key)}
                      >
                        Remove from draft
                      </button>}
                    </div>
                  </div>
                  {!isDocument && (
                    <>
                      <details className="mt-3">
                        <summary className="cursor-pointer text-sm font-medium">Request body and authorization{e.input ? ` · ${Object.keys(e.input.properties).length} fields` : ''}</summary>
                        <CapabilityRequest method={e.method} path={e.path} input={e.input} backendTokenId={e.backendTokenId}
                          onChange={input => updateExtra(key, { input })} disabled={!canManage || applying || saving}
                          autoIssue={e.autoIssue} requiresApproval={e.kind === 'write' && !e.allowUnattended} />
                        {canManage && <BackendToken route={e} base={websiteUrl} disabled={applying || saving || !loaded || loadError}
                          bindings={bindings} onConnect={binding => setBindings(current => [binding, ...(current ?? [])])}
                          onSelect={backendTokenId => updateExtra(key, { backendTokenId })} />}
                      </details>
                      <div className="mt-3 flex flex-wrap items-end gap-4">
                        <label className="flex flex-col gap-1 text-[11px] text-bone-faint">
                          <span className="label">Data class</span>
                          <Select
                            className="min-w-36"
                            value={e.dataClass}
                            onChange={(value) => updateExtra(key, { dataClass: value as DataClass })}
                            ariaLabel={`Data class for ${e.name}`}
                            options={DATA_CLASSES.map((value) => ({ value, label: value }))}
                          />
                          <span className="max-w-72 text-[11px] leading-snug text-bone-faint">
                            {DATA_CLASS_HELP[e.dataClass]}
                          </span>
                        </label>
                        {e.kind === 'write' ? (
                          <label className="flex max-w-72 items-start gap-2 text-[12px] text-bone-dim">
                            <input
                              type="checkbox"
                              className="mt-0.5"
                              checked={e.orderAmountExempt}
                              disabled={applying}
                              onChange={(event) => updateExtra(key, { orderAmountExempt: event.target.checked })}
                              aria-label={`Non-order write ${e.name}`}
                            />
                            <span>
                              This is not an order
                              <span className="block text-[11px] text-bone-faint">
                                An order amount is not required. This route stays held for approval; supplied figures still face order limits.
                              </span>
                            </span>
                          </label>
                        ) : null}
                        <label className="flex max-w-72 items-start gap-2 text-[12px] text-bone-dim">
                          <input
                            type="checkbox"
                            className="mt-0.5"
                            checked={e.autoIssue}
                            disabled={!canAutoIssue}
                            onChange={(event) => updateExtra(key, { autoIssue: event.target.checked })}
                            aria-label={`Auto-issue ${e.name}`}
                          />
                          <span>
                            Auto-issue this read
                            <span className="block text-[11px] text-bone-faint">
                              Only public reads can be auto-issued. Writes and private reads require a
                              human grant.
                            </span>
                          </span>
                        </label>
                      </div>
                    </>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </div>

      {activeInventory.length > 0 || retainedInventory.length > 0 ? (
        <div className="panel p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="label">Active inventory</p>
              <p className="mt-1 text-[13px] text-bone-dim">
                {activeSet === null
                  ? 'Routes with an execution blueprint in this workspace. The active config could not be read, so this is the full inventory — not a claim that every route is live.'
                  : 'Routes the active config serves. The governor executes these and denies everything else.'}
              </p>
            </div>
            <Badge tone={activeSet === null ? 'idle' : 'allow'}>
              {activeSet === null ? 'unknown' : 'active'}
            </Badge>
          </div>
          {activeInventory.length === 0 ? (
            <p className="mt-4 text-[13px] text-bone-faint">
              The active config serves no capabilities.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-ink-line/60">
              {activeInventory.map((e) => (
                <li key={e.name} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="font-mono text-[12px] text-bone">{e.name}</p>
                    <p className="mt-0.5 font-mono text-[11px] text-bone-faint">
                      {documentId(e.path) ? <Link href="/storage" className="underline">Public document</Link> : `${e.method} ${e.path}`}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge tone={e.kind === 'write' ? 'held' : 'allow'}>{e.kind}</Badge>
                    <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-bone-faint">
                      {e.origin} · {e.dataClass}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}

      {retainedInventory.length > 0 ? (
        <div className="panel p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="label">Retained blueprints</p>
              <p className="mt-1 text-[13px] text-bone-dim">
                Removed from the active config. The row is kept so re-adding the capability
                keeps its classification. The governor does not serve these.
              </p>
            </div>
            <Badge tone="idle">not active</Badge>
          </div>
          <ul className="mt-4 divide-y divide-ink-line/60">
            {retainedInventory.map((e) => (
              <li key={e.name} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="font-mono text-[12px] text-bone-faint">{e.name}</p>
                  <p className="mt-0.5 font-mono text-[11px] text-bone-faint">
                    {documentId(e.path) ? <Link href="/storage" className="underline">Public document</Link> : `${e.method} ${e.path}`}
                  </p>
                </div>
                <Badge tone="idle">{e.kind}</Badge>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="panel p-5">
        <p className="label">Discovery catalogue — field names only</p>
        <p className="mt-1 text-[13px] leading-relaxed text-bone-dim">
          These are the standard capability names an agent may be told about. They are
          <span className="text-bone"> descriptions, not execution paths</span> — only the
          mapped routes and active inventory above can run.
        </p>
      </div>

      {CAPS.map((c) => (
        <div key={c.name} className="panel p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[13px] text-bone">{c.name}</span>
                <Badge tone={c.kind === 'write' ? 'held' : 'allow'}>{c.kind}</Badge>
              </div>
              <p className="mt-2 text-[13px] text-bone-dim">{c.description}</p>
            </div>
          </div>

          <div className="mt-4 border-t border-ink-line/60 pt-4">
            <p className="label">Fields</p>
            <ul className="mt-2 space-y-1.5">
              {c.fields.map((f) => {
                const isHidden = hidden[c.name]!.includes(f)
                return (
                  <li key={f}>
                    <label className="flex cursor-pointer items-center gap-3 text-[13px]">
                      <input
                        type="checkbox"
                        checked={!isHidden}
                        onChange={() => toggle(c.name, f)}
                      />
                      <span className={isHidden ? 'text-bone-faint line-through' : 'text-bone'}>
                        <span className="font-mono">{f}</span>
                      </span>
                      <span className="text-[12px] text-bone-faint">
                        {isHidden ? 'hidden from agents' : 'visible to agents'}
                      </span>
                    </label>
                  </li>
                )
              })}
            </ul>
          </div>
        </div>
      ))}

      {/*
        The distinction that keeps this screen honest. Hiding a field changes
        what an agent is told exists. It does not stop the field arriving, does
        not change the record, and does not change a single decision. Anyone
        who believes hiding a field makes it safe has been told something
        false by the absence of a warning here.
      */}
      <div className="panel border-amber/30 p-5">
        <p className="font-mono text-[11px] uppercase tracking-widest text-amber">What hiding does not do</p>
        <ul className="mt-3 space-y-2 text-[13px] leading-relaxed text-bone-dim">
          <li>
            Hiding a field changes what an agent is told about. It does not stop
            the field being sent, and it is not a security measure.
          </li>
          <li>
            The record still keeps the full request. What an agent was allowed
            to see and what it sent are different questions — the record
            answers the second.
          </li>
          <li>
            {appliedVersion !== null ? (
              <>Version {appliedVersion} is active. Further edits stay a draft until you apply again.</>
            ) : activeRead ? (
              <>No version is applied. A saved draft is not live. <span className="text-bone">Apply changes</span> updates the hosted governor.</>
            ) : (
              <>The applied version is unknown. A saved draft is not live, and this screen does not claim one is.</>
            )}
          </li>
        </ul>
      </div>
    </div>
  )
}
