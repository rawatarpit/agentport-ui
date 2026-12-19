'use client'

import { useState } from 'react'
import { Reveal } from '@/components/marketing/reveal'

/**
 * Marketing preview of the merchant control panel.
 *
 * This is a visual explanation, not a data surface. It uses plain business
 * language, keeps empty states honest, and shows no values, status badges or
 * browser decisions.
 */
export function DashboardShowcase() {
  const [view, setView] = useState<'overview' | 'access' | 'activity'>(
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
              AgentPort control panel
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
            onClick={() => setView('access')}
            aria-pressed={view === 'access'}
            className={`ap-btn ap-press ap-tab ${
              view === 'access'
                ? 'ap-btn-primary'
                : 'ap-btn-secondary border border-ap-line text-ap-text'
            }`}
          >
            Access
          </button>
          <button
            type="button"
            onClick={() => setView('activity')}
            aria-pressed={view === 'activity'}
            className={`ap-btn ap-press ap-tab ${
              view === 'activity'
                ? 'ap-btn-primary'
                : 'ap-btn-secondary border border-ap-line text-ap-text'
            }`}
          >
            Activity
          </button>
        </div>
      </div>

      <div key={view} className="ap-swap-soft">
        {view === 'overview' && (
          <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
            <Reveal variant="stagger" className="space-y-6">
              <div className="rounded-[14px] border border-ap-line bg-ap-bone p-6 sm:p-8">
                <p className="font-ap-mono text-[10px] uppercase tracking-[0.14em] text-ap-text-faint">
                  Your control panel
                </p>
                <h3 className="mt-3 font-ap-display text-[20px] font-medium text-ap-ink sm:text-[24px]">
                  You decide what agents can reach.
                </h3>
                <p className="mt-4 max-w-[46ch] text-[14px] leading-relaxed text-ap-text-dim sm:text-[15px]">
                  Choose what information and actions AI agents can use. See
                  what was asked, what your rules decided, and what happened.
                </p>
                <p className="mt-5 font-ap-mono text-[11px] leading-relaxed text-ap-text-faint">
                  Preview only. Your own activity appears here after you
                  connect.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                {[
                  {
                    label: 'Ask',
                    title: 'What they requested',
                    body: 'The request appears in plain words.',
                  },
                  {
                    label: 'Decision',
                    title: 'What your rules said',
                    body: 'Allowed, held, or refused, with the reason kept with the record.',
                  },
                  {
                    label: 'Outcome',
                    title: 'What happened next',
                    body: 'A completed action is recorded apart from the decision.',
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-[12px] border border-ap-line bg-white p-5"
                  >
                    <p className="font-ap-mono text-[10px] uppercase tracking-[0.14em] text-ap-text-faint">
                      {item.label}
                    </p>
                    <p className="mt-3 font-ap-display text-[15px] font-medium text-ap-ink">
                      {item.title}
                    </p>
                    <p className="mt-2 text-[12px] leading-relaxed text-ap-text-dim">
                      {item.body}
                    </p>
                  </div>
                ))}
              </div>

              <div className="rounded-[14px] border border-ap-line bg-white p-6 sm:p-8">
                <p className="font-ap-mono text-[10px] uppercase tracking-[0.14em] text-ap-text-faint">
                  Privacy built in
                </p>
                <h3 className="mt-3 font-ap-display text-[18px] font-medium text-ap-ink">
                  Sensitive values stay hidden.
                </h3>
                <p className="mt-3 text-[13px] leading-relaxed text-ap-text-dim">
                  You see who asked, what was decided, and what happened.
                  Amounts and private details stay out of this view.
                </p>
              </div>
            </Reveal>

            <aside className="space-y-6">
              <div className="rounded-[14px] border border-ap-line bg-ap-bone p-6 sm:p-8">
                <p className="font-ap-mono text-[10px] uppercase tracking-[0.14em] text-ap-text-faint">
                  At a glance
                </p>
                <h3 className="mt-3 font-ap-display text-[18px] font-medium text-ap-ink">
                  Four questions you can answer
                </h3>
                <ul className="mt-5 space-y-4">
                  {[
                    {
                      label: 'Asked',
                      desc: 'What an agent requested.',
                    },
                    {
                      label: 'Held',
                      desc: 'Paused for your approval. Nothing runs yet.',
                    },
                    {
                      label: 'Refused',
                      desc: 'Blocked by your rules, with the reason recorded.',
                    },
                    {
                      label: 'Carried out',
                      desc: 'Completed requests, recorded apart from the decision.',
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

        {view === 'access' && (
          <div className="rounded-[14px] border border-ap-line bg-white p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-ap-mono text-[10px] uppercase tracking-[0.12em] text-ap-text-faint">
                  Access
                </p>
                <h3 className="mt-1 font-ap-display text-[18px] font-medium text-ap-ink">
                  What agents can ask for
                </h3>
              </div>
              <p className="font-ap-mono text-[11px] uppercase tracking-[0.12em] text-ap-text-faint">
                Set up first
              </p>
            </div>
            <div className="mt-6 rounded-[10px] border border-ap-line bg-ap-bone p-5">
              <p className="text-[13px] leading-relaxed text-ap-text-dim">
                Choose what is available and what needs your approval. Nothing
                appears here until you set it up. A saved draft is not active.
              </p>
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              {[
                {
                  label: 'Information',
                  body: 'Share what helps the agent answer well. Keep the rest closed.',
                },
                {
                  label: 'Actions',
                  body: 'Let an agent ask. Keep the final step with your business.',
                },
                {
                  label: 'Limits',
                  body: 'Set what stays off limits before anything is available.',
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-[10px] border border-ap-line bg-white p-5"
                >
                  <p className="font-ap-mono text-[11px] font-semibold text-ap-ink">
                    {item.label}
                  </p>
                  <p className="mt-2 text-[12px] leading-relaxed text-ap-text-dim">
                    {item.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {view === 'activity' && (
          <div className="rounded-[14px] border border-ap-line bg-white p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-ap-mono text-[10px] uppercase tracking-[0.12em] text-ap-text-faint">
                  Activity
                </p>
                <h3 className="mt-1 font-ap-display text-[18px] font-medium text-ap-ink">
                  A record of every request
                </h3>
              </div>
              <p className="font-ap-mono text-[11px] uppercase tracking-[0.12em] text-ap-text-faint">
                Waiting for first request
              </p>
            </div>
            <div className="mt-6 rounded-[10px] border border-ap-line bg-ap-bone p-5">
              <p className="text-[13px] leading-relaxed text-ap-text-dim">
                See what was asked, what your rules decided, and what happened.
                Amounts and private details stay out of this view. No activity
                is shown until the first real request arrives.
              </p>
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              {[
                {
                  label: 'Asked',
                  body: 'The question or action an agent brought to your business.',
                },
                {
                  label: 'Decided',
                  body: 'The choice your rules made, kept with its reason.',
                },
                {
                  label: 'Happened',
                  body: 'The result, recorded separately from the decision.',
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-[10px] border border-ap-line bg-white p-5"
                >
                  <p className="font-ap-mono text-[11px] font-semibold text-ap-ink">
                    {item.label}
                  </p>
                  <p className="mt-2 text-[12px] leading-relaxed text-ap-text-dim">
                    {item.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
