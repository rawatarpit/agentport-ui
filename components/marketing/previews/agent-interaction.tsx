'use client'

import { useState } from 'react'

/**
 * Agent-business interaction viewer (marketing preview).
 *
 * Shows the six stages of how an external AI agent interacts with a business
 * through AgentPort:
 *
 * 1. Agent discovers business information
 * 2. Agent retrieves selected information
 * 3. Agent discovers a supported capability
 * 4. Agent submits an action request
 * 5. AgentPort evaluates business-defined rules
 * 6. Decision is returned (allowed / held for confirmation / refused)
 *
 * No tenant data is read and no interaction counts are fabricated. Visitors
 * step through the flow locally to understand how the business dashboard
 * relates to the external agent experience.
 */
export function AgentInteractionViewer() {
  const [step, setStep] = useState(0)

  const stages = [
    {
      n: '01',
      title: 'Agent discovers the business',
      desc:
        'A compatible AI agent finds the business&apos;s discovery surface and sees which information and capabilities the business has chosen to expose.',
    },
    {
      n: '02',
      title: 'Agent retrieves information',
      desc:
        'The agent asks for selected business information — service catalogue, policies, onboarding material — and receives structured answers with source references.',
    },
    {
      n: '03',
      title: 'Agent discovers a capability',
      desc:
        'The agent sees which business capabilities are supported — for example, booking a consultation or submitting an enquiry — and how each is accessed.',
    },
    {
      n: '04',
      title: 'Agent submits an action request',
      desc:
        'The agent requests a supported capability. The request reaches AgentPort, which holds it until the applicable business rules are evaluated.',
    },
    {
      n: '05',
      title: 'AgentPort evaluates your rules',
      desc:
        'AgentPort checks the request against your defined access rules: is this capability exposed, does this agent have permission, and does this request require human confirmation?',
    },
    {
      n: '06',
      title: 'Decision is returned',
      desc:
        'The request is allowed, refused, or held for confirmation. Approved actions that support execution run through a governed write path, and the outcome is recorded separately.',
    },
  ] as const

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-start justify-between gap-6 sm:flex-row sm:items-center">
        <div>
          <p className="font-ap-mono text-[10px] uppercase tracking-[0.14em] text-ap-text-faint">
            Agent-business interaction
          </p>
          <h3 className="mt-2 font-ap-display text-[20px] font-medium text-ap-ink sm:text-[24px]">
            From discovery to decision
          </h3>
          <p className="mt-4 max-w-[46ch] text-[14px] leading-relaxed text-ap-text-dim sm:text-[15px]">
            Every interaction passes through AgentPort, which applies your
            business rules before anything is exposed, requested or executed.
          </p>
        </div>
        <div className="flex gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => setStep((s) => (s === 0 ? stages.length - 1 : s - 1))}
            aria-label="Previous stage"
            className="ap-btn ap-press ap-btn-secondary border border-ap-line text-ap-text disabled:opacity-50 disabled:pointer-events-none"
          >
            Previous
          </button>
          <button
            type="button"
            onClick={() => setStep((s) => (s === stages.length - 1 ? 0 : s + 1))}
            aria-label="Next stage"
            className="ap-btn ap-press ap-btn-primary"
          >
            Next
          </button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-3">
          {stages.map((stage, i) => (
            <button
              key={stage.n}
              type="button"
              onClick={() => setStep(i)}
              aria-pressed={i === step}
              className={`ap-press w-full rounded-[10px] border px-4 py-4 text-left transition-colors ${
                i === step
                  ? 'border-ap-brand-line bg-ap-brand-soft'
                  : 'border-ap-line bg-white hover:border-ap-brand-line/60 hover:bg-ap-bone'
              }`}
            >
              <div className="flex items-baseline gap-3">
                <span className={`font-ap-mono text-[12px] font-semibold ${
                  i === step ? 'text-ap-brand' : 'text-ap-text-faint'
                }`}>
                  {stage.n}
                </span>
                <span className={`font-ap-display text-[15px] font-medium leading-tight ${
                  i === step ? 'text-ap-ink' : 'text-ap-text'
                }`}>
                  {stage.title}
                </span>
              </div>
              <p className={`mt-2 pl-[30px] text-[12px] leading-relaxed ${
                i === step ? 'text-ap-text-dim' : 'text-ap-text-faint'
              }`}>
                {stage.desc}
              </p>
            </button>
          ))}
        </div>

        <div key={step} className="ap-swap rounded-[14px] border border-ap-line bg-white p-6 sm:p-8 lg:col-span-2">
          <div className="flex items-start justify-between gap-4 mb-5">
            <div>
              <p className="font-ap-mono text-[10px] uppercase tracking-[0.14em] text-ap-text-faint">
                Stage {step + 1} of {stages.length}
              </p>
              <p className="mt-1 font-ap-display text-[16px] font-bold text-ap-ink">
                {stages[step].title}
              </p>
            </div>
            <p className="font-ap-mono text-[11px] uppercase tracking-[0.12em] text-ap-text-faint">
              Interactive preview
            </p>
          </div>
          <p className="text-[14px] leading-relaxed text-ap-text-dim sm:text-[15px]">
            {stages[step].desc}
          </p>
          <div className="mt-6 rounded-[10px] border border-ap-line bg-ap-bone p-5">
            <p className="font-ap-mono text-[10px] uppercase tracking-[0.14em] text-ap-text-faint">
              What happens next
            </p>
            <p className="mt-2 text-[13px] leading-relaxed text-ap-text-dim">
              {step === stages.length - 1
                ? 'The outcome is recorded in the ledger, and the business can review it in the dashboard. No action runs automatically without your defined rules.'
                : 'The agent waits for AgentPort&apos;s evaluation before proceeding. Nothing is exposed or executed until your rules permit it.'}
            </p>
            {step >= 4 && (
              <div key={step} className="ap-swap mt-4">
                <p className="font-ap-mono text-[9px] uppercase tracking-[0.14em] text-ap-text-faint">
                  Decision states
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {['Allowed', 'Requires confirmation', 'Refused'].map((state) => (
                    <span
                      key={state}
                      className="rounded-[6px] border border-ap-line bg-white px-2.5 py-1 font-ap-mono text-[10px] text-ap-text-dim"
                    >
                      {state}
                    </span>
                  ))}
                </div>
                <p className="mt-3 font-ap-mono text-[10px] leading-relaxed text-ap-text-faint">
                  Example request, not a live event. No decision counts or outcomes are shown.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
