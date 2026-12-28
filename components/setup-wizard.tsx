'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { Select } from '@/components/ui/select'
import { setupIndustryValue, setupSectorValue } from '@/lib/intelligence/sectors'
import { profileFromParams } from '@/lib/intelligence/types'

/**
 * Setup: four questions, then one line.
 *
 * The person who needs a policy change is often a non-technical operator, so
 * the wizard exists to end. Every question is answerable without a technical term, and the output is a
 * single copyable command rather than a file to edit — a merchant who cannot get
 * from this screen to a running runtime has not been onboarded, however good the
 * rest of the console looks.
 *
 * Amounts are collected in major units and converted to minor units here, once,
 * in one place. The SDK renamed `amount` to `minor` because `amount: 100_000,
 * currency: 'INR'` reads as one lakh rupees while the engine compares 90,000
 * *paise* — both round numbers, 100x apart. A UI that collected "₹100,000" into
 * an `amount` field would reintroduce exactly that bug one layer up.
 *
 * Industry and sector are collected once during onboarding. They are stored
 * per-tenant and used only for sector-wise benchmark aggregates — never for
 * cross-tenant reads, never for enforcement.
 */

type Answers = {
  ceiling: string
  hardCeiling: string
  alwaysAsk: boolean
  forbidden: boolean
}

const DEFAULT_ANSWERS: Answers = {
  ceiling: '250',
  hardCeiling: '1000',
  alwaysAsk: true,
  forbidden: true,
}

type TenantMeta = {
  industry: string
  sector: string
}

const DEFAULT_META: TenantMeta = {
  industry: '',
  sector: '',
}

const INDUSTRY_OPTIONS: Array<{ value: string; label: string }> = [
  { value: 'retail', label: 'Retail' },
  { value: 'healthcare', label: 'Healthcare' },
  { value: 'finance', label: 'Financial Services' },
  { value: 'education', label: 'Education' },
  { value: 'hospitality', label: 'Hospitality' },
  { value: 'manufacturing', label: 'Manufacturing' },
  { value: 'technology', label: 'Technology' },
  { value: 'logistics', label: 'Logistics' },
  { value: 'other', label: 'Other' },
]

const SECTOR_OPTIONS: Array<{ value: string; label: string }> = [
  { value: 'e-commerce', label: 'E-commerce' },
  { value: 'clinic', label: 'Clinics' },
  { value: 'bank', label: 'Banks' },
  { value: 'school', label: 'Schools' },
  { value: 'hotel', label: 'Hotels' },
  { value: 'factory', label: 'Factories' },
  { value: 'saas', label: 'SaaS' },
  { value: 'warehouse', label: 'Warehousing' },
  { value: 'other', label: 'Other' },
]

const STEPS = [
  {
    key: 'ceiling' as const,
    question: 'Above what order value should we ask you first?',
    help: 'Anything below this runs on its own. Above it, nothing happens until you approve it.',
    placeholder: '250',
  },
  {
    key: 'hardCeiling' as const,
    question: 'And above what value should we always say no?',
    help: 'This is the line we never cross, even if an agent asks nicely. Nothing is held for you here — it is simply refused.',
    placeholder: '1000',
  },
]

export function SetupWizard() {
  const [a, setA] = useState<Answers>(DEFAULT_ANSWERS)
  const [m, setM] = useState<TenantMeta>(DEFAULT_META)
  const [step, setStep] = useState(0)
  const [copied, setCopied] = useState(false)
  const [savedAt, setSavedAt] = useState<string | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [loadError, setLoadError] = useState(false)
  const [metaLoaded, setMetaLoaded] = useState(false)
  const [metaSaving, setMetaSaving] = useState(false)
  const [carriedState, setCarriedState] = useState<'idle' | 'saving' | 'saved' | 'already' | 'error'>('idle')
  const searchParams = useSearchParams() as URLSearchParams
  const carriedIndustry = searchParams.get('industry')
  const carriedStarted = useRef(false)

  const minor = useMemo(() => {
    const toMinor = (v: string): number | null => {
      const n = Number(v)
      return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) : null
    }
    return { ceiling: toMinor(a.ceiling), hard: toMinor(a.hardCeiling) }
  }, [a.ceiling, a.hardCeiling])

  /**
   * The validation that matters is the ordering, not the syntax. A hard ceiling
   * below the approval threshold means the approval threshold can never be
   * reached: every order above the hard ceiling is refused before a human is
   * ever asked. That is a coherent policy, but almost never the one meant, and
   * the merchant would discover it from a refused order rather than from here.
   */
  const hardTooLow =
    minor.ceiling !== null && minor.hard !== null && minor.hard <= minor.ceiling

  const generated = useMemo(() => {
    if (minor.ceiling === null || minor.hard === null) return null
    const lines = [
      `export default {`,
      `  policy: {`,
      `    // Above this, a human is asked.`,
      `    maxOrderValue: { minor: ${minor.ceiling}, currency: 'INR' },`,
      `    // Above this, refused outright. Never held.`,
      `    absoluteMaxOrderValue: { minor: ${minor.hard}, currency: 'INR' },`,
    ]
    if (a.alwaysAsk) {
      lines.push(`    // These wait for a person, whatever the amount.`)
      lines.push(`    alwaysRequireApproval: ['createOrder'],`)
    }
    if (a.forbidden) {
      lines.push(`    // Refunds are never available to external agents.`)
      lines.push(`    forbiddenCapabilities: ['requestRefund'],`)
    }
    lines.push(`    // The ceilings live on the policy, which every capability shares.`)
    lines.push(`    // A read that carries no order must not be refused for having no amount.`)
    lines.push(`    ceilingExempt: ['searchProducts', 'checkInventory'],`)
    lines.push(`  },`)
      lines.push(`} as const`)
    return lines.join('\n')
  }, [minor, a.alwaysAsk, a.forbidden])

  const ready = generated !== null && !hardTooLow

  // Answers persist as the setup draft (minor units at the edge, like rules).
  useEffect(() => {
    let live = true
    fetch('/api/drafts/setup')
      .then((r) => r.json())
      .then(
        (body: {
          draft?: { ceilingMinor?: number; hardCeilingMinor?: number; alwaysAsk?: boolean; forbidRefunds?: boolean } | null
        }) => {
          if (!live || !body.draft) return
          const v = body.draft
          setA({
            ceiling: typeof v.ceilingMinor === 'number' ? String(v.ceilingMinor / 100) : DEFAULT_ANSWERS.ceiling,
            hardCeiling: typeof v.hardCeilingMinor === 'number' ? String(v.hardCeilingMinor / 100) : DEFAULT_ANSWERS.hardCeiling,
            alwaysAsk: typeof v.alwaysAsk === 'boolean' ? v.alwaysAsk : DEFAULT_ANSWERS.alwaysAsk,
            forbidden: typeof v.forbidRefunds === 'boolean' ? v.forbidRefunds : DEFAULT_ANSWERS.forbidden,
          })
          setSavedAt('loaded')
        },
      )
      .catch(() => {
        if (live) setLoadError(true)
      })
    return () => {
      live = false
    }
  }, [])

  const [editingProfile, setEditingProfile] = useState(false)
  const [storedProfile, setStoredProfile] = useState<TenantMeta>(DEFAULT_META)
  const [profileError, setProfileError] = useState<string | null>(null)
  useEffect(() => {
    let live = true
    const rawIndustry = searchParams.get('setupIndustry') ?? searchParams.get('industry')
    const rawSector = searchParams.get('setupSector') ?? searchParams.get('subIndustry')
    const industry = rawIndustry ? setupIndustryValue(rawIndustry, rawSector) : ''
    const sector = rawSector || rawIndustry ? setupSectorValue(rawIndustry, rawSector) : ''
    fetch('/api/tenant-metadata')
      .then(r => r.json())
      .then((body: { status?: string; industry?: string | null; sector?: string | null }) => {
        if (!live) return
        if (body.status !== 'ok') throw new Error()
        const stored = { industry: body.industry ?? '', sector: body.sector ?? '' }
        const profile = { industry: stored.industry || industry, sector: stored.sector || sector }
        setStoredProfile(stored)
        setM(profile)
        if (profile.industry && profile.sector) setStep(1)
        setMetaLoaded(true)
      })
      .catch(() => {
        if (live) setProfileError('Could not load your business profile. Reload to try again.')
      })
    return () => { live = false }
  }, [searchParams])

  // The public preview cannot write. Once a tenant exists, carry its answers
  // into the one durable place already approved for a whole profile: the
  // tenant-scoped saved-reports row. The reviewed tenant metadata columns stay
  // limited to industry + sector; no new column is invented here.
  useEffect(() => {
    if (!carriedIndustry || carriedStarted.current) return
    carriedStarted.current = true
    let live = true
    const params = new URLSearchParams(searchParams.toString())

    const run = async () => {
      setCarriedState('saving')
      const listRes = await fetch('/api/research/saved-reports')
      const list = (await listRes.json().catch(() => ({}))) as { status?: string; reports?: unknown[]; reason?: string }
      if (!listRes.ok || list.status !== 'ok') throw new Error(list.reason ?? 'saved reports unreadable')
      if (Array.isArray(list.reports) && list.reports.length > 0) {
        if (live) setCarriedState('already')
        return
      }

      const profile = profileFromParams(params)
      const saveRes = await fetch('/api/research/saved-reports', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ profile }),
      })
      const saveBody = (await saveRes.json().catch(() => ({}))) as { status?: string; reason?: string }
      if (!saveRes.ok || saveBody.status !== 'ok') throw new Error(saveBody.reason ?? 'report snapshot refused')
      if (live) setCarriedState('saved')
      // The carried website stays in the saved report profile. A signup link
      // is untrusted input, so it never silently writes tenants.website_url —
      // that is the public discovery origin and must be set explicitly in
      // Go live / assessment.
    }

    void run().catch(() => {
      if (live) setCarriedState('error')
    })
    return () => {
      live = false
    }
  }, [carriedIndustry, searchParams])

  const saveMeta = async () => {
    if (!m.industry.trim() || !m.sector.trim()) return
    setProfileError(null)
    setMetaSaving(true)
    try {
      const res = await fetch('/api/tenant-metadata', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ industry: m.industry.trim(), sector: m.sector.trim() }),
      })
      const body = (await res.json()) as { status: string; reason?: string }
      if (body.status !== 'ok') throw new Error(body.reason ?? 'Save refused.')
      setStoredProfile(m)
      setEditingProfile(false)
      setStep(step === 1 && !editingProfile ? 2 : 1)
    } catch (e) {
      setProfileError(e instanceof Error ? e.message : 'Save refused.')
    } finally {
      setMetaSaving(false)
    }
  }

  // Answers persist as the setup draft (minor units at the edge, like rules).
  const save = async () => {
    if (minor.ceiling === null || minor.hard === null) return
    setSaving(true)
    setSaveError(null)
    try {
      const res = await fetch('/api/drafts/setup', {
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          payload: { ceilingMinor: minor.ceiling, hardCeilingMinor: minor.hard, alwaysAsk: a.alwaysAsk, forbidRefunds: a.forbidden },
        }),
      })
      const body = (await res.json()) as { status: string; reason?: string; errors?: string[]; updatedAt?: string }
      if (body.status !== 'ok') throw new Error(body.errors?.[0] ?? body.reason ?? 'Save refused.')
      setSavedAt(body.updatedAt ?? 'saved')
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : 'Save refused.')
    } finally {
      setSaving(false)
    }
  }

  if (!metaLoaded) return <p role="status">{profileError ?? 'Loading business profile…'}</p>
  const profileChanged = m.industry !== storedProfile.industry || m.sector !== storedProfile.sector
  const metaReady = m.industry.trim().length > 0 && m.sector.trim().length > 0

  return (
    <div className="space-y-6">
      <ol className="flex flex-wrap gap-2" aria-label="Progress">
        {(
          [
            'profile',
            ...STEPS.map((s) => s.key),
            'approval',
            'forbidden',
            'review',
          ] as string[]
        ).map((k, i) => (
          <li key={k}>
            <span
              className={`inline-block rounded px-2 py-0.5 font-mono text-[11px] ${
                i <= step
                  ? 'border border-verdant/40 text-verdant'
                  : 'border border-ink-line text-bone-faint'
              }`}
            >
              {i + 1}
            </span>
          </li>
        ))}
      </ol>

      {profileError && <p role="alert" className="text-rust">{profileError}</p>}
      {step === 1 && !editingProfile && (
        <div className="panel flex flex-wrap items-center justify-between gap-3 p-5">
          <div>
            <p className="label">{profileChanged ? 'From your industry report' : 'Business profile'}</p>
            <p>{INDUSTRY_OPTIONS.find(option => option.value === m.industry)?.label} · {SECTOR_OPTIONS.find(option => option.value === m.sector)?.label}</p>
          </div>
          <button type="button" className="btn" disabled={metaSaving} onClick={() => setEditingProfile(true)}>Edit profile</button>
        </div>
      )}
      {(step === 0 || editingProfile) && (
        <div className="panel p-6">
          <h3 className="font-display text-2xl text-bone">What industry are you in?</h3>
          <p className="mt-2 text-[13px] leading-relaxed text-bone-dim">
            This is used only for sector benchmarks — how your agent volume
            compares with similar businesses. It is never shared with other
            merchants and never affects enforcement.
          </p>
          {carriedIndustry ? (
            <p className="mt-2 font-mono text-[11px] text-bone-faint" role="status">
              {carriedState === 'saving'
                ? 'Saving your research answers as a tenant-scoped report snapshot…'
                : carriedState === 'saved'
                  ? 'Research answers saved as your first report snapshot. It is a draft, not a live claim.'
                  : carriedState === 'already'
                    ? 'Your existing report snapshot was kept; the answers were not overwritten.'
                    : carriedState === 'error'
                      ? 'The carried answers could not be saved. You can still continue; nothing was claimed as live.'
                      : 'Research answers found in your signup link.'}
            </p>
          ) : null}
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-700">
                Industry
              </label>
              <Select
                value={m.industry}
                onChange={(value) => setM({ ...m, industry: value })}
                ariaLabel="Industry"
                options={[{ value: '', label: 'Select an industry' }, ...INDUSTRY_OPTIONS]}
              />
              {m.industry === '' && (
                <p className="text-[11px] text-rust mt-1">Please select an industry.</p>
              )}
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-700">
                Sector
              </label>
              <Select
                value={m.sector}
                onChange={(value) => setM({ ...m, sector: value })}
                ariaLabel="Sector"
                options={[{ value: '', label: 'Select a sector' }, ...SECTOR_OPTIONS]}
              />
              {m.sector === '' && (
                <p className="text-[11px] text-rust mt-1">Please select a sector.</p>
              )}
            </div>
          </div>
          <div className="mt-6 flex items-center gap-3">
            <button
              type="button"
              className="btn"
              disabled={metaSaving || !metaReady}
              onClick={saveMeta}
            >
              {metaSaving ? 'Saving…' : 'Save industry & sector'}
            </button>
            {metaLoaded && !metaReady && (
              <span className="font-mono text-[11px] text-rust">
                Both fields are required.
              </span>
            )}
          </div>
        </div>
      )}

      {!editingProfile && step >= 1 && step < STEPS.length + 1 && (
        <div className="panel p-6">
          <h3 className="font-display text-2xl text-bone">{STEPS[step - 1]!.question}</h3>
          <p className="mt-2 text-[13px] leading-relaxed text-bone-dim">{STEPS[step - 1]!.help}</p>
          <div className="mt-4 flex items-center gap-3">
            <span aria-hidden="true" className="font-display text-2xl text-bone-faint">₹</span>
            <input
              className="w-40 border border-ink-line bg-transparent px-3 py-2 font-display text-2xl text-bone outline-none focus:border-verdant focus-visible:ring-2 focus-visible:ring-verdant/60"
              value={a[STEPS[step - 1]!.key]}
              inputMode="decimal"
              placeholder={STEPS[step - 1]!.placeholder}
              onChange={(e) => setA({ ...a, [STEPS[step - 1]!.key]: e.target.value })}
              aria-label={STEPS[step - 1]!.question}
            />
          </div>
        </div>
      )}

      {step === 2 && hardTooLow && (
        <div className="panel border-rust/40 p-5" role="alert">
          <p className="font-mono text-[11px] uppercase tracking-widest text-rust">That can never be reached</p>
          <p className="mt-2 text-[13px] leading-relaxed text-bone-dim">
            Your always-say-no line is at or below your ask-me-first line, so every order
            above it is refused before you are ever asked. You would find out from a
            refused order rather than from here.
          </p>
        </div>
      )}

      {step === 3 && (
        <div className="panel p-6">
          <h3 className="font-display text-2xl text-bone">Should any action always wait for you?</h3>
          <p className="mt-2 text-[13px] leading-relaxed text-bone-dim">
            Pick the actions that should never run unattended, whatever the amount. An
            action an agent wanted but policy would not authorise on its own.
          </p>
          <label className="mt-5 flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              className="mt-1"
              checked={a.alwaysAsk}
              onChange={(e) => setA({ ...a, alwaysAsk: e.target.checked })}
            />
            <span>
              <span className="text-[14px] text-bone">Always ask before placing an order</span>
              <span className="mt-1 block text-[12px] text-bone-faint">
                Held for you, even a small one.
              </span>
            </span>
          </label>
        </div>
      )}

      {step === 4 && (
        <div className="panel p-6">
          <h3 className="font-display text-2xl text-bone">Is there anything no agent may ever do?</h3>
          <p className="mt-2 text-[13px] leading-relaxed text-bone-dim">
            A refusal is permanent and specific. It is better than an approval nobody is
            around to give.
          </p>
          <label className="mt-5 flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              className="mt-1"
              checked={a.forbidden}
              onChange={(e) => setA({ ...a, forbidden: e.target.checked })}
            />
            <span>
              <span className="text-[14px] text-bone">Never let an agent issue a refund</span>
              <span className="mt-1 block text-[12px] text-bone-faint">
                Refused outright, with a reason the agent can read and act on.
              </span>
            </span>
          </label>
        </div>
      )}

      {step >= STEPS.length + 3 && (
        <div className="space-y-4">
          <div className="panel p-6">
            <h3 className="font-display text-2xl text-bone">Your answers, ready</h3>
            <p className="mt-2 text-[13px] leading-relaxed text-bone-dim">
              This is everything you told us. It saves as a draft and changes
              nothing until you publish it — a saved answer is not a live one.
              One thing to know: the rules screen reads the same policy, so
              saving there replaces these answers. Last save wins, whichever
              screen it came from.
            </p>
            <pre tabIndex={0} aria-label="Generated configuration preview" className="mt-4 overflow-x-auto border border-ink-line bg-ink/40 p-4 font-mono text-[12px] leading-relaxed text-bone-dim">
              {generated}
            </pre>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button
                type="button"
                className="btn btn-primary"
                disabled={!ready || saving}
                onClick={save}
              >
                {saving ? 'Saving…' : savedAt ? 'Saved as draft' : 'Save answers as draft'}
              </button>
              <button
                type="button"
                className="btn"
                disabled={!ready}
                onClick={async () => {
                  await navigator.clipboard.writeText(generated ?? '')
                  setCopied(true)
                }}
              >
                {copied ? 'Copied' : 'Copy'}
              </button>
              {saveError ? (
                <span className="text-[13px] text-rust" role="alert">{saveError}</span>
              ) : null}
              {loadError ? (
                <span className="text-[12px] text-rust" role="alert">Saved answers would not load — starting fresh. Saving still works.</span>
              ) : null}
              {!ready && (
                <span className="font-mono text-[11px] text-rust">
                  Answer the first two questions to finish.
                </span>
              )}
            </div>
          </div>

          <div className="panel p-6">
            <p className="label">Next — two ways forward</p>
            <ol className="mt-3 space-y-2 text-[13px] leading-relaxed text-bone-dim">
              <li>1. <span className="text-bone">Stay here:</span> keep answering on the capabilities and rules screens, then publish when the summary looks right.</li>
              <li>2. <span className="text-bone">Install the discovery package:</span> open the install PR from the connect screen, or download <span className="font-mono text-bone">agentport-install.mjs</span> and run it at your repo root. It publishes discovery files only — the hosted governor still makes every decision.</li>
            </ol>
            <p className="mt-4 text-[12px] leading-relaxed text-bone-faint">
              Either way, nothing takes effect until it is published and your
              site picks it up. This screen shows drafts; it never runs anything.
            </p>
          </div>
        </div>
      )}

      {step > 0 && !editingProfile && <div className="flex gap-2">
        <button
          type="button"
          className="btn"
          onClick={() => setStep(Math.max(1, step - 1))}
          disabled={step === 1 || metaSaving}
        >
          Back
        </button>
        {step < STEPS.length + 3 && (
          <button type="button" className="btn btn-primary" disabled={metaSaving || (step === 2 && !ready)}
            onClick={async () => {
              if (step === 1 && profileChanged) {
                await saveMeta()
                return
              }
              setStep(step + 1)
            }}>
            {step === 1 && profileChanged ? 'Save profile and continue' : step === STEPS.length + 2 ? 'Review' : 'Next'}
          </button>
        )}
      </div>}
    </div>
  )
}
