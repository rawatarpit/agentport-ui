'use client'

import { useState } from 'react'
import { Reveal } from '@/components/marketing/reveal'

/**
 * How it works: five numbered steps with a matching product preview.
 *
 * Illustrative only. No live data, no approval action, no write controls.
 */
const STEPS = [
  {
    n: '01',
    label: 'Connect your business.',
    detail: 'Add the business sources and profile an agent should read from.',
    panel: {
      title: 'Business connection',
      tag: 'Configuration',
      rows: [
        { label: 'Website information', value: 'Connected' },
        { label: 'Service pages', value: 'Selected' },
        { label: 'Policies', value: 'Selected' },
        { label: 'Onboarding material', value: 'Selected' },
      ],
      note: 'Draft until approved and served.',
    },
  },
  {
    n: '02',
    label: 'Select information.',
    detail: 'Choose which information sources compatible agents may retrieve.',
    panel: {
      title: 'Information configuration',
      tag: 'Information selection',
      rows: [
        { label: 'Service catalogue', value: 'Available' },
        { label: 'Product documentation', value: 'Available' },
        { label: 'Policies', value: 'On request' },
        { label: 'Onboarding material', value: 'Available' },
      ],
      note: 'You choose what agents can discover and retrieve.',
    },
  },
  {
    n: '03',
    label: 'Expose capabilities.',
    detail: 'List the business services and actions you support for agents.',
    panel: {
      title: 'Capability configuration',
      tag: 'Capability catalogue',
      rows: [
        { label: 'Consultation request', value: 'Supported' },
        { label: 'Enterprise onboarding', value: 'Supported' },
        { label: 'Service enquiry', value: 'Supported' },
        { label: 'Account changes', value: 'Requires confirmation' },
      ],
      note: 'Only supported capabilities are discoverable by agents.',
    },
  },
  {
    n: '04',
    label: 'Define access rules.',
    detail: 'Set whether each request is allowed, held, or refused.',
    panel: {
      title: 'Policy configuration',
      tag: 'Business rules',
      rows: [
        { label: 'Capability known', value: 'Matched' },
        { label: 'Permission rule', value: 'Confirmation required' },
        { label: 'Decision', value: 'Held for confirmation' },
        { label: 'Execution', value: 'Not run' },
      ],
      note: 'Approval is a hold, not proof the downstream call succeeded.',
    },
  },
  {
    n: '05',
    label: 'Monitor interactions.',
    detail: 'Review observed requests, decisions, and outcomes for your business.',
    panel: {
      title: 'Interaction analytics',
      tag: 'Observed rows',
      rows: [
        { label: 'Information retrieval', value: 'Observed rows only' },
        { label: 'Write requests', value: 'Observed rows only' },
        { label: 'Approvals and refusals', value: 'Observed rows only' },
        { label: 'Activity status', value: 'Unknown until a push' },
      ],
      note: 'Unknown until a push. Metrics report rows, never inference.',
    },
  },
] as const

export function HowItWorksConsole() {
  const [active, setActive] = useState(0)
  const [direction, setDirection] = useState<'left' | 'right'>('right')
  const step = STEPS[active]
  const panel = step.panel

  // Direction follows the visitor's explicit selection, never scroll position.
  // Advancing a step here only changes the explanation; it authors nothing.
  const select = (index: number) => {
    setDirection(index >= active ? 'right' : 'left')
    setActive(index)
  }

  return (
    <div className="grid gap-8 lg:items-start lg:grid-cols-[minmax(0,0.42fr)_minmax(0,0.58fr)] lg:gap-10">
      <Reveal as="ol" variant="stagger" className="space-y-2">
        {STEPS.map((item, i) => {
          const selected = i === active
          return (
            <li key={item.n}>
              <button
                type="button"
                onClick={() => select(i)}
                aria-pressed={selected}
                className={`ap-press w-full rounded-[14px] border px-4 py-4 text-left transition-colors duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ap-brand/40 ${
                  selected
                    ? 'border-ap-brand-line bg-ap-brand-soft'
                    : 'border-ap-line bg-white hover:border-ap-brand-line/60 hover:bg-ap-bone'
                }`}
              >
                <div className="flex items-baseline gap-3">
                  <span className={`font-ap-mono text-[12px] font-semibold ${selected ? 'text-ap-brand' : 'text-ap-text-faint'}`}>
                    {item.n}
                  </span>
                  <span className={`font-ap-display text-[16px] font-medium leading-tight ${selected ? 'text-ap-ink' : 'text-ap-text'}`}>
                    {item.label}
                  </span>
                </div>
                <p className={`mt-2 pl-[30px] text-[13px] leading-relaxed ${selected ? 'text-ap-text-dim' : 'text-ap-text-faint'}`}>
                  {item.detail}
                </p>
              </button>
            </li>
          )
        })}
      </Reveal>

      <div className="overflow-hidden rounded-[14px] border border-ap-line bg-white lg:sticky lg:top-28">
        <div className="flex h-10 items-center gap-2 border-b border-ap-line bg-ap-bone px-4">
          <div className="flex gap-1.5" aria-hidden="true">
            <span className="h-2 w-2 rounded-[2px] bg-ap-line" />
            <span className="h-2 w-2 rounded-[2px] bg-ap-line" />
            <span className="h-2 w-2 rounded-[2px] bg-ap-line" />
          </div>
          <span className="ml-2 min-w-0 truncate font-ap-mono text-[10px] uppercase tracking-[0.12em] text-ap-text-faint">
            {panel.title}
          </span>
          <span className="ml-auto shrink-0 rounded-[7px] border border-ap-brand-line/40 bg-ap-brand-soft px-2 py-0.5 font-ap-mono text-[9px] uppercase tracking-[0.1em] text-ap-brand-dark">
            Step {step.n}
          </span>
        </div>
        <div key={step.n} className={`ap-swap-${direction} p-5 sm:p-7`}>
          <p className="font-ap-mono text-[9px] uppercase tracking-[0.14em] text-ap-text-faint">{panel.tag}</p>
          <dl className="mt-4 divide-y divide-ap-line border-y border-ap-line">
            {panel.rows.map((row) => (
              <div key={row.label} className="flex flex-wrap items-baseline justify-between gap-3 py-3.5">
                <dt className="font-ap-mono text-[12px] text-ap-text-dim">{row.label}</dt>
                <dd className="font-ap-mono text-[12px] font-medium text-ap-ink">{row.value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-5 text-[12px] leading-relaxed text-ap-text-faint">{panel.note}</p>
        </div>
        <p className="border-t border-ap-line bg-ap-bone px-5 py-4 font-ap-mono text-[10px] uppercase tracking-[0.12em] text-ap-text-faint sm:px-7">
          Illustrative product view. Not live data.
        </p>
      </div>
    </div>
  )
}
