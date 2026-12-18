'use client'

import { useState } from 'react'
import { Reveal } from '@/components/marketing/reveal'

/**
 * Full AgentPort dashboard showcase (marketing preview).
 *
 * Renders the shape of the real dashboard — sidebar, header, overview,
 * capability activity and recent activity — using real product terminology.
 * No tenant data is read and no numbers are fabricated. Empty states describe
 * what each area measures without presenting invented values as results.
 *
 * Interactivity: switch between the Overview, Capabilities and Ledger views.
 * All switching is local and safe.
 */
export function DashboardShowcase() {
  const [view, setView] = useState<'overview' | 'capabilities' | 'ledger'>(
    'overview',
  )

  return (
    <div data-visual-layer="3" className="flex flex-col gap-8">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-[10px] border border-ap-line bg-ap-bone flex items-center justify-center">
            <svg
              width="20"
              height="20"
              viewBox="0 0 256 256"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                fill="#174BE8"
                d="M40 76 128 28v54l-40 22v65l-48 26V76Z"
              />
              <path
                fill="#4F86F7"
                d="m128 28 88 48v119l-48-26v-65l-40-22V28Z"
              />
              <path
                fill="#2F68EF"
                d="m40 76 88-48v54L88 104 40 76Z"
              />
              <path
                fill="#78A2FA"
                d="m128 28 88 48-48 28-40-22V28Z"
              />
            </svg>
          </div>
          <div>
            <p className="font-ap-display text-[17px] font-medium text-ap-ink">
              Your business
            </p>
            <p className="font-ap-mono text-[11px] uppercase tracking-[0.12em] text-ap-text-faint">
              AgentPort dashboard preview
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setView('overview')}
            aria-pressed={view === 'overview'}
            className={`ap-btn ap-press ap-tab ${
              view === 'overview'
                ? 'ap-btn-primary'
                : 'ap-btn-secondary border border-ap-line text-ap-text'
            }`}
          >
            Overview
          </button>
          <button
            type="button"
            onClick={() => setView('capabilities')}
            aria-pressed={view === 'capabilities'}
            className={`ap-btn ap-press ap-tab ${
              view === 'capabilities'
                ? 'ap-btn-primary'
                : 'ap-btn-secondary border border-ap-line text-ap-text'
            }`}
          >
            Capabilities
          </button>
          <button
            type="button"
            onClick={() => setView('ledger')}
            aria-pressed={view === 'ledger'}
            className={`ap-btn ap-press ap-tab ${
              view === 'ledger'
                ? 'ap-btn-primary'
                : 'ap-btn-secondary border border-ap-line text-ap-text'
            }`}
          >
            Ledger
          </button>
        </div>
      </div>

      <div key={view} className="ap-swap-soft">
      {view === 'overview' && (
        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <Reveal variant="stagger" className="space-y-6">
            <div className="rounded-[14px] border border-ap-line bg-ap-bone p-6 sm:p-8">
              <p className="font-ap-mono text-[10px] uppercase tracking-[0.14em] text-ap-text-faint">
                What this shows
              </p>
              <h3 className="mt-3 font-ap-display text-[20px] font-medium text-ap-ink sm:text-[24px]">
                A complete business access dashboard
              </h3>
              <p className="mt-4 max-w-[46ch] text-[14px] leading-relaxed text-ap-text-dim sm:text-[15px]">
                This is the structure of the AgentPort dashboard a merchant
                sees after connecting. Every panel maps to a real product
                capability: what agents discovered, what they requested, and
                how your rules handled each interaction.
              </p>
              <p className="mt-5 font-ap-mono text-[11px] leading-relaxed text-ap-text-faint">
                No live tenant data is shown here. Values appear only after the
                first governed capability call reaches the hosted governor.
              </p>
            </div>

            <div className="rounded-[14px] border border-ap-line bg-white p-6 sm:p-8">
              <div className="flex items-start justify-between gap-4 mb-5">
                <div>
                  <p className="font-ap-mono text-[10px] uppercase tracking-[0.12em] text-ap-text-faint">
                    Capability activity
                  </p>
                  <p className="mt-1 font-ap-display text-[16px] font-medium text-ap-ink">
                    Requests by capability
                  </p>
                </div>
                <p className="font-ap-mono text-[11px] uppercase tracking-[0.12em] text-ap-text-faint">
                  Empty state
                </p>
              </div>
              <div className="rounded-[10px] border border-ap-line bg-ap-bone p-5">
                <p className="text-[13px] leading-relaxed text-ap-text-dim">
                  No capability calls recorded yet. When an agent requests a
                  supported capability, each request appears here with its
                  decision — allowed, held for confirmation, or refused — and
                  the execution outcome where supported.
                </p>
              </div>
            </div>

            <div className="rounded-[14px] border border-ap-line bg-white p-6 sm:p-8">
              <div className="flex items-start justify-between gap-4 mb-5">
                <div>
                  <p className="font-ap-mono text-[10px] uppercase tracking-[0.12em] text-ap-text-faint">
                    Recent activity
                  </p>
                  <p className="mt-1 font-ap-display text-[16px] font-medium text-ap-ink">
                    Governed events
                  </p>
                </div>
                <p className="font-ap-mono text-[11px] uppercase tracking-[0.12em] text-ap-text-faint">
                  Empty state
                </p>
              </div>
              <div className="rounded-[10px] border border-ap-line bg-ap-bone p-5">
                <p className="text-[13px] leading-relaxed text-ap-text-dim">
                  The ledger records every agent interaction after the hosted
                  governor evaluates your business rules. Counts, agent names
                  and decision outcomes only — parameters, amounts and detail
                  are never projected. Until the first interaction lands, this
                  list stays empty.
                </p>
              </div>
            </div>
          </Reveal>

          <aside className="space-y-6">
            <div className="rounded-[14px] border border-ap-line bg-ap-bone p-6 sm:p-8">
              <p className="font-ap-mono text-[10px] uppercase tracking-[0.14em] text-ap-text-faint">
                What the dashboard measures
              </p>
              <ul className="mt-4 space-y-4">
                {[
                  {
                    label: 'Asked',
                    desc: 'Every governed request an agent submitted.',
                  },
                  {
                    label: 'Refused',
                    desc: 'Requests blocked by your business rules before execution.',
                  },
                  {
                    label: 'Held',
                    desc: 'Requests waiting on human confirmation.',
                  },
                  {
                    label: 'Executed',
                    desc: 'Allowed requests that completed where supported.',
                  },
                ].map((item) => (
                  <li key={item.label} className="flex items-start gap-3">
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-ap-brand" />
                    <div>
                      <p className="font-ap-mono text-[12px] font-semibold text-ap-ink">
                        {item.label}
                      </p>
                      <p className="mt-1 text-[12px] text-ap-text-dim">
                        {item.desc}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      )}

      {view === 'capabilities' && (
        <div className="rounded-[14px] border border-ap-line bg-white p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4 mb-6">
            <div>
              <p className="font-ap-mono text-[10px] uppercase tracking-[0.12em] text-ap-text-faint">
                Capability catalogue
              </p>
              <p className="mt-1 font-ap-display text-[16px] font-medium text-ap-ink">
                Supported capabilities
              </p>
            </div>
            <p className="font-ap-mono text-[11px] uppercase tracking-[0.12em] text-ap-text-faint">
              Empty state
            </p>
          </div>
          <div className="rounded-[10px] border border-ap-line bg-ap-bone p-5">
            <p className="text-[13px] leading-relaxed text-ap-text-dim">
              Supported capabilities appear here once they are defined and
              applied. Each entry shows the capability name, type (read or
              write), availability and the access rules that govern it. Until a
              capability is configured, this list stays empty.
            </p>
          </div>
        </div>
      )}

      {view === 'ledger' && (
        <div className="rounded-[14px] border border-ap-line bg-white p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4 mb-6">
            <div>
              <p className="font-ap-mono text-[10px] uppercase tracking-[0.12em] text-ap-text-faint">
                Ledger
              </p>
              <p className="mt-1 font-ap-display text-[16px] font-medium text-ap-ink">
                Governed events
              </p>
            </div>
            <p className="font-ap-mono text-[11px] uppercase tracking-[0.12em] text-ap-text-faint">
              Empty state
            </p>
          </div>
          <div className="rounded-[10px] border border-ap-line bg-ap-bone p-5">
            <p className="text-[13px] leading-relaxed text-ap-text-dim">
              Every governed interaction is recorded here: who asked, what
              capability, what your rules decided, and the outcome. Rows come
              from the hosted governor&apos;s ledger projection read through
              row-level security. Counts, agent names and decision outcomes
              only — parameters, amounts and detail are never projected.
            </p>
          </div>
        </div>
      )}
      </div>
    </div>
  )
}
