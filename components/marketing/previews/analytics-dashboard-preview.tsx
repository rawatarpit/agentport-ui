'use client'

import { useState } from 'react'
import { Reveal } from '@/components/marketing/reveal'

/**
 * Analytics dashboard preview (marketing preview).
 *
 * Shows the structure of the AgentPort analytics dashboard — KPI cards,
 * activity trend, capability breakdown, decision outcomes and recent activity
 * — using real product terminology. No tenant data is read and no metric
 * values are fabricated. Empty states describe what each measurement covers
 * instead of presenting invented figures as results.
 *
 * Interactivity: switch time periods and analytics views. All switching is
 * local and safe.
 */
export function AnalyticsDashboardPreview() {
  const [range, setRange] = useState<'4w' | '12w' | '26w'>('12w')
  const [view, setView] = useState<'overview' | 'capabilities' | 'outcomes'>(
    'overview',
  )

  return (
    <div className="flex flex-col gap-10">
      <div>
        <p className="font-ap-mono text-[10px] uppercase tracking-[0.14em] text-ap-text-faint">
          Analytics and visibility
        </p>
        <h3 className="mt-2 font-ap-display text-[20px] font-medium text-ap-ink sm:text-[24px]">
          Understand how agents interact with your business
        </h3>
        <p className="mt-4 max-w-[46ch] text-[14px] leading-relaxed text-ap-text-dim sm:text-[15px]">
          Track what agents discover, which information they retrieve, which
          capabilities they request and how your business rules handle those
          requests. All figures come from the hosted governor&apos;s ledger
          projection for your tenant; nothing is inferred.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
        <div className="flex items-center gap-2">
          <p className="font-ap-mono text-[10px] uppercase tracking-[0.12em] text-ap-text-faint">
            Evidence window
          </p>
          <p key={range} className="ap-swap-soft font-ap-mono text-[12px] font-medium text-ap-ink">
            {range === '4w' ? 'Last 4 weeks' : range === '12w' ? 'Last 12 weeks' : 'Last 26 weeks'}
          </p>
        </div>
        <div className="flex items-center gap-1 rounded-[8px] border border-ap-line bg-ap-bone p-1">
          {(['4w', '12w', '26w'] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRange(r)}
              aria-pressed={range === r}
              className={`ap-press ap-tab rounded-md px-3 py-1.5 text-[12px] transition-colors ${
                range === r
                  ? 'border-ap-brand bg-ap-brand text-white'
                  : 'border-transparent bg-transparent text-ap-text-dim hover:border-ap-brand-line/60'
              }`}
            >
              {r === '4w' ? '4w' : r === '12w' ? '12w' : '26w'}
            </button>
          ))}
        </div>
      </div>

      {/* Switching a breakdown changes the explanation, never a value. */}
      <div className="-mt-4 flex flex-wrap items-center gap-3">
        <p className="font-ap-mono text-[10px] uppercase tracking-[0.12em] text-ap-text-faint">
          Breakdown
        </p>
        <div className="flex items-center gap-1 rounded-[8px] border border-ap-line bg-ap-bone p-1">
          {(['overview', 'capabilities', 'outcomes'] as const).map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setView(v)}
              aria-pressed={view === v}
              className={`ap-press ap-tab rounded-md px-3 py-1.5 text-[12px] transition-colors ${
                view === v
                  ? 'border-ap-brand bg-ap-brand text-white'
                  : 'border-transparent bg-transparent text-ap-text-dim hover:border-ap-brand-line/60'
              }`}
            >
              {v === 'overview' ? 'Overview' : v === 'capabilities' ? 'Capabilities' : 'Outcomes'}
            </button>
          ))}
        </div>
      </div>

      {/* KPI cards — empty states describing what each measures. */}
      <Reveal variant="stagger" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
        {[
          { label: 'Asked', desc: 'Every governed request in the window.' },
          { label: 'Refused', desc: 'Blocked by your rules before execution.' },
          { label: 'Held', desc: 'Waiting on a human decision.' },
          { label: 'Executed', desc: 'Allowed requests that completed.' },
          { label: 'Agents', desc: 'Distinct agent identities seen.' },
          { label: 'Sources', desc: 'Where traffic comes from.' },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-[10px] border border-ap-line bg-white p-5 sm:p-6"
          >
            <p className="font-ap-mono text-[10px] uppercase tracking-[0.12em] text-ap-text-faint">
              {kpi.label}
            </p>
            <div className="mt-2 rounded-[8px] border border-ap-line bg-ap-bone p-4 flex items-center justify-between">
              <p className="font-ap-mono text-[10px] font-semibold text-ap-text-faint">
                No data yet
              </p>
              <p className="font-ap-mono text-[10px] text-ap-text-faint">—</p>
            </div>
            <p className="mt-3 text-[12px] leading-relaxed text-ap-text-dim">
              {kpi.desc}
            </p>
          </div>
        ))}
      </Reveal>

      <div className="grid gap-8 lg:grid-cols-[1fr_400px]">
        <div className="space-y-8">
          {/* Weekly trend — empty state. */}
          <div className="rounded-[14px] border border-ap-line bg-white p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4 mb-5">
              <div>
                <p className="font-ap-mono text-[10px] uppercase tracking-[0.12em] text-ap-text-faint">
                  Activity trend
                </p>
                <p className="mt-1 font-ap-display text-[16px] font-medium text-ap-ink">
                  Requests by week
                </p>
              </div>
              <p className="font-ap-mono text-[11px] uppercase tracking-[0.12em] text-ap-text-faint">
                Empty state
              </p>
            </div>
            <div className="rounded-[10px] border border-ap-line bg-ap-bone h-[200px] flex items-center justify-center">
              <p className="text-[13px] leading-relaxed text-ap-text-dim">
                No weekly activity recorded yet. Each week with governed
                requests appears here as a dated series. Empty periods are not
                shown as zero.
              </p>
            </div>
          </div>

          {/* Decision outcomes — empty state. */}
          <div className="rounded-[14px] border border-ap-line bg-white p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4 mb-5">
              <div>
                <p className="font-ap-mono text-[10px] uppercase tracking-[0.12em] text-ap-text-faint">
                  Decision outcomes
                </p>
                <p className="mt-1 font-ap-display text-[16px] font-medium text-ap-ink">
                  Allowed / held / refused
                </p>
              </div>
              <p className="font-ap-mono text-[11px] uppercase tracking-[0.12em] text-ap-text-faint">
                Empty state
              </p>
            </div>
            <div className="rounded-[10px] border border-ap-line bg-ap-bone p-5">
              <div className="space-y-3">
                {[
                  { label: 'Allowed', tone: 'text-ap-brand-dark' },
                  { label: 'Held for confirmation', tone: 'text-ap-text-dim' },
                  { label: 'Refused', tone: 'text-ap-text-dim' },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between gap-3"
                  >
                    <span className={`font-ap-mono text-[12px] ${row.tone}`}>
                      {row.label}
                    </span>
                    <span className="font-ap-mono text-[12px] text-ap-text-faint">
                      No decisions yet
                    </span>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-[12px] leading-relaxed text-ap-text-dim">
                Outcomes appear here once requests are evaluated. Approval is
                a hold — it does not imply the downstream call succeeded.
              </p>
            </div>
          </div>
        </div>

        <aside className="space-y-8 lg:hidden">
          <div className="rounded-[14px] border border-ap-line bg-ap-bone p-6 sm:p-8">
            <p className="font-ap-mono text-[10px] uppercase tracking-[0.14em] text-ap-text-faint">
              What analytics measures
            </p>
            <ul className="mt-4 space-y-4">
              {[
                'Information retrieval — which information agents requested.',
                'Capability discovery — which capabilities agents found.',
                'Read and write requests — governed by your access rules.',
                'Allowed and refused requests — your policy decisions.',
                'Confirmation activity — human approvals required.',
                'Execution attempts and outcomes — recorded separately.',
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-ap-brand" />
                  <p className="text-[13px] leading-relaxed text-ap-text-dim">
                    {item}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>

      {view !== 'overview' && (
        <div key={view} className="ap-swap rounded-[14px] border border-ap-line bg-white p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4 mb-6">
            <div>
              <p className="font-ap-mono text-[10px] uppercase tracking-[0.12em] text-ap-text-faint">
                {view === 'capabilities' ? 'Capability breakdown' : 'Outcome breakdown'}
              </p>
              <p className="mt-1 font-ap-display text-[16px] font-medium text-ap-ink">
                {view === 'capabilities' ? 'Requests by capability' : 'Allowed / held / refused'}
              </p>
            </div>
            <p className="font-ap-mono text-[11px] uppercase tracking-[0.12em] text-ap-text-faint">
              Empty state
            </p>
          </div>
          <div className="rounded-[10px] border border-ap-line bg-ap-bone p-5">
            <p className="text-[13px] leading-relaxed text-ap-text-dim">
              {view === 'capabilities'
                ? 'Capability-level breakdowns appear here once requests are evaluated. Each row shows asked, refused, held and executed counts per capability — counts only, never amounts or detail.'
                : 'Outcome breakdowns appear here once requests are evaluated. An allowed decision is not proof the downstream call succeeded; the outcome is recorded separately.'}
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
