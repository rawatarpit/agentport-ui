'use client'

import { useEffect, useState } from 'react'
import { Badge } from '@/components/stat'
import { TechnicalDetails } from '@/components/ui/technical-details'
import { ageLabel, type EnforcingState } from '@/lib/enforcing'

/**
 * The anti-blur control for the entire product.
 *
 * Shows the last push the site reported — digest plus when it checked in —
 * fetched from GET /api/enforcing (Supabase `push_batches` via RLS, never
 * process RAM). That observation is advisory: the hosted governor decides
 * each request. Silence reads `unknown`, never a green lie.
 */
export function EnforcingPanel({ draftLabel }: { draftLabel: string }) {
  const [state, setState] = useState<EnforcingState | null>(null)

  useEffect(() => {
    let live = true
    ;(async () => {
      try {
        const res = await fetch('/api/enforcing')
        const body = (await res.json()) as { status: string; enforcing?: EnforcingState }
        if (live && res.ok && body.status === 'ok' && body.enforcing) setState(body.enforcing)
        else if (live) setState({ status: 'unknown', reason: 'Could not read liveness.' })
      } catch {
        if (live) setState({ status: 'unknown', reason: 'Could not read liveness.' })
      }
    })()
    return () => {
      live = false
    }
  }, [])

  if (!state) {
    return (
      <div className="panel-strong p-5 shadow-card transition-colors duration-200 ease-quint">
        <p className="label">Runtime push — advisory</p>
        <p className="mt-3 font-mono text-[12px] text-bone-faint">Reading the last push…</p>
      </div>
    )
  }

  return (
    <div className="panel-strong p-5 shadow-card transition-colors duration-200 ease-quint">
      <p className="label">Runtime push — advisory</p>
      {state.status === 'live' ? (
        <div className="mt-3 space-y-2">
          <p className="font-display text-[19px] font-semibold leading-tight tracking-[-0.025em] text-bone">
            Last runtime push {ageLabel(state.pushedAt)}
          </p>
          <TechnicalDetails label="Reported config fingerprint">
            <span>{state.digest}</span>
          </TechnicalDetails>
          <p className="prose-bone">
            Advisory observation from the site&apos;s last reported push: we checked a push row, not the served
            manifest, and the hosted governor decides each request. This is not the draft typed below. The two
            match only after you Apply and the governor serves it.
          </p>
          <p className="font-mono text-[11px] text-bone-faint">
            editing now: draft — {draftLabel} · <span className="text-bone-faint">not Applied until published</span>
          </p>
        </div>
      ) : (
        <div className="mt-3 space-y-2">
          <div className="flex items-center gap-2">
            <Badge tone="idle">unknown</Badge>
            <span className="font-mono text-[12px] text-bone-faint">
              {state.status === 'unknown' && state.reason.includes('stale')
                ? 'your site has gone quiet'
                : 'waiting for your site to check in'}
            </span>
          </div>
          <p className="prose-bone">
            We have not heard from your site, so nothing here claims to be serving. Your site keeps applying its
            last published rules regardless — this screen simply stops guessing until it hears back.
          </p>
        </div>
      )}
    </div>
  )
}
