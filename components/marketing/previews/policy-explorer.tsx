'use client'

import { useState } from 'react'
import { Reveal } from '@/components/marketing/reveal'

/**
 * Policy explorer + request lifecycle (marketing preview).
 *
 * Communicates AgentPort&apos;s key differentiator: business-defined control
 * over every agent request. Shows three selectable policy states — Allowed,
 * Requires confirmation, Refused — and the six-stage request lifecycle:
 *
 * 1. Request received
 * 2. Policy evaluation
 * 3. Allowed / refused / confirmation required
 * 4. Confirmation where applicable
 * 5. Execution attempt where supported
 * 6. Execution outcome
 *
 * No tenant data is read and no decision counts are fabricated. Selecting a
 * policy state updates the explanation locally and safely.
 */
export function PolicyExplorer() {
  const [policy, setPolicy] = useState<'allowed' | 'confirm' | 'refused'>(
    'allowed',
  )

  const policies = [
    {
      id: 'allowed',
      label: 'Allowed',
      detail:
        'The request is permitted and proceeds through the governed write path where supported.',
      tone: 'border-ap-brand-line/40 bg-ap-brand-soft text-ap-brand-dark',
      outcome:
        'Execution is attempted where the capability supports writes, and the outcome is recorded separately from the decision.',
    },
    {
      id: 'confirm',
      label: 'Requires confirmation',
      detail:
        'The request is held until a person reviews and approves it. Nothing runs automatically.',
      tone: 'border-ap-amber/30 bg-ap-amber-soft text-ap-amber',
      outcome:
        'Only after human confirmation does execution proceed, and the outcome is recorded whether it succeeds or fails.',
    },
    {
      id: 'refused',
      label: 'Refused',
      detail:
        'The request is not permitted by your business rules and does not proceed.',
      tone: 'border-ap-line/60 bg-ap-bone/50 text-ap-text-dim',
      outcome:
        'No execution is attempted. The refusal is recorded in the ledger so the business can review and adjust its rules.',
    },
  ] as const

  const stages = [
    'Request received',
    'Policy evaluation',
    'Decision',
    'Confirmation',
    'Execution attempt',
    'Execution outcome',
  ] as const

  return (
    <div className="flex flex-col gap-10">
      <div>
        <p className="font-ap-mono text-[10px] uppercase tracking-[0.14em] text-ap-text-faint">
          Business control
        </p>
        <h3 className="mt-2 font-ap-display text-[20px] font-medium text-ap-ink sm:text-[24px]">
          A request is not permission. Approval is not execution.
        </h3>
        <p className="mt-4 max-w-[46ch] text-[14px] leading-relaxed text-ap-text-dim sm:text-[15px]">
          AgentPort applies your business-defined rules to every incoming
          request, handles required confirmation, and records execution
          outcomes where supported. Approval is a hold — it does not imply the
          downstream call succeeded.
        </p>
      </div>

      {/* Three policy states. */}
      <div className="grid gap-4 md:grid-cols-3">
        {policies.map((p) => {
          const active = policy === p.id
          return (
            <div
              key={p.id}
              className={`ap-press rounded-[12px] border p-6 sm:p-8 transition-colors ${
                active
                  ? 'border-ap-brand bg-white ring-1 ring-ap-brand'
                  : 'border-ap-line bg-white hover:border-ap-brand-line/60'
              }`}
              onClick={() => setPolicy(p.id)}
              role="button"
              aria-pressed={active}
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  setPolicy(p.id)
                }
              }}
            >
              <div className={`flex items-center justify-between gap-3 mb-4 ${p.tone}`}>
                <span className="font-ap-mono text-[10px] font-bold uppercase tracking-[0.1em]">
                  {p.label}
                </span>
                {active ? (
                  <span className="h-3 w-3 rounded-full bg-ap-brand" />
                ) : (
                  <span className="h-3 w-3 rounded-full border border-ap-line bg-white" />
                )}
              </div>
              <p className="text-[13px] leading-relaxed text-ap-text-dim sm:text-[14px]">
                {p.detail}
              </p>
              <div className="mt-6 rounded-[8px] border border-ap-line bg-ap-bone p-4">
                <p className="font-ap-mono text-[9px] uppercase tracking-[0.14em] text-ap-text-faint">
                  Resulting behaviour
                </p>
                <p className="mt-1 text-[12px] leading-relaxed text-ap-text-dim">
                  {p.outcome}
                </p>
              </div>
            </div>
          )
          })}
      </div>

      {/* Request lifecycle. */}
      <div className="rounded-[14px] border border-ap-line bg-ap-bone p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <p className="font-ap-mono text-[10px] uppercase tracking-[0.14em] text-ap-text-faint">
              Request lifecycle
            </p>
            <p className="mt-1 font-ap-display text-[16px] font-medium text-ap-ink">
              How a request moves through AgentPort
            </p>
          </div>
          <p className="font-ap-mono text-[11px] uppercase tracking-[0.12em] text-ap-text-faint">
            Truthful states only
          </p>
        </div>
        <Reveal variant="stagger" className="grid gap-4 sm:grid-cols-3">
          {stages.map((stage, i) => (
            <div key={stage} className="rounded-[10px] border p-5">
              <div className="flex items-start justify-between gap-3 mb-3">
                <span className="shrink-0 rounded-[6px] border border-ap-line bg-ap-brand-soft px-2.5 py-1 font-ap-mono text-[8px] uppercase tracking-[0.1em] text-ap-brand-dark">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className={`font-ap-mono text-[8px] uppercase tracking-[0.12em] ${policyTone(i)}`}>
                  {stateName(i)}
                </span>
              </div>
              <p className="font-ap-display text-[13px] font-bold leading-snug text-ap-ink sm:text-[14px]">
                {stage}
              </p>
              <p className="mt-2 max-w-[30ch] text-[12px] leading-relaxed text-ap-text-dim sm:text-[13px]">
                {stageDesc(i)}
              </p>
            </div>
          ))}
        </Reveal>
      </div>
    </div>
  )
}

function policyTone(i: number) {
  const map: Record<number, string> = {
    0: 'border-ap-line bg-white text-ap-ink',
    1: 'border-ap-line bg-white text-ap-ink',
    2: 'border-ap-amber/30 bg-ap-amber-soft text-ap-amber',
    3: 'border-ap-line bg-white text-ap-text-dim',
    4: 'border-ap-line/60 bg-ap-bone/50 text-ap-text-dim',
    5: 'border-ap-line bg-white text-ap-text-dim',
  }
  return map[i] ?? 'border-ap-line bg-white text-ap-text-dim'
}

function stateName(i: number) {
  const map: Record<number, string> = {
    0: 'Received',
    1: 'Evaluating',
    2: 'Hold',
    3: 'Pending',
    5: 'Recorded',
  }
  return map[i] ?? '—'
}

function stageDesc(i: number) {
  const map: Record<number, string> = {
    0: 'An external AI agent submits a request through AgentPort.',
    1: 'AgentPort checks the request against your business-defined rules.',
    2: 'Allowed, refused, or held for human confirmation.',
    3: 'A person reviews and approves before anything runs.',
    4: 'Where supported, an approved request is attempted.',
    5: 'The result is recorded separately from the decision.',
  }
  return map[i] ?? ''
}
