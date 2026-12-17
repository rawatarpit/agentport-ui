'use client'

import { useState } from 'react'

/**
 * How it works: five numbered steps on the left, a wide console on the right
 * that shows what that step actually produces.
 *
 * The console is a static illustration of product states. It reads nothing and
 * it approves nothing: the only control is which step is being explained.
 */
const STEPS = [
  {
    n: '01',
    label: 'Connect your business',
    detail: 'Configure the business information and capabilities you want to expose.',
    panel: {
      title: 'Business profile',
      rows: [
        { label: 'Profile and hours', value: 'Published' },
        { label: 'Service details', value: 'Published' },
        { label: 'Availability', value: 'Published' },
        { label: 'Policies', value: 'Published' },
      ],
      note: 'You choose what is exposed. Nothing is public by default.',
    },
  },
  {
    n: '02',
    label: 'Define what agents can access',
    detail: 'Choose which information can be retrieved and which capabilities can be requested.',
    panel: {
      title: 'Configured access',
      rows: [
        { label: 'Information retrieval', value: 'Read' },
        { label: 'Capability discovery', value: 'Read' },
        { label: 'Consultation request', value: 'Write' },
        { label: 'Booking request', value: 'Write' },
      ],
      note: 'Reads return information. Writes are held for the confirmation you configured.',
    },
  },
  {
    n: '03',
    label: 'Receive agent requests',
    detail: 'Compatible agents discover configured access points and request information or actions.',
    panel: {
      title: 'Incoming request',
      rows: [
        { label: 'Question', value: 'Enterprise onboarding' },
        { label: 'Requested capability', value: 'Consultation request' },
        { label: 'Request type', value: 'Write' },
        { label: 'Status', value: 'Awaiting confirmation' },
      ],
      note: 'The request is recorded before anything runs.',
    },
  },
  {
    n: '04',
    label: 'Apply your business rules',
    detail: 'Requests are evaluated against your configured policies: allow, hold, or refuse.',
    panel: {
      title: 'Policy evaluation',
      rows: [
        { label: 'Capability known', value: 'Matched' },
        { label: 'Within your ceiling', value: 'Matched' },
        { label: 'Confirmation required', value: 'Held' },
        { label: 'Decision', value: 'Awaiting review' },
      ],
      note: 'Approval is a hold, not proof that the downstream call succeeded.',
    },
  },
  {
    n: '05',
    label: 'Measure what happens',
    detail: 'Understand retrieval, discovery, read and write requests, approvals, refusals and outcomes.',
    panel: {
      title: 'Observed activity',
      rows: [
        { label: 'Information retrieval', value: 'Your own rows' },
        { label: 'Capability discovery', value: 'Your own rows' },
        { label: 'Approvals', value: 'Your own rows' },
        { label: 'Execution outcomes', value: 'Your own rows' },
      ],
      note: 'Metrics report observed rows, never inference. No push means unknown, not zero.',
    },
  },
] as const

export function HowItWorksConsole() {
  const [active, setActive] = useState(0)
  const step = STEPS[active]
  const panel = step.panel

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,0.42fr)_minmax(0,0.58fr)] lg:gap-12">
      <ol className="space-y-1">
        {STEPS.map((item, i) => {
          const selected = i === active
          return (
            <li key={item.n}>
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-pressed={selected}
                className={`w-full rounded-[14px] border px-4 py-4 text-left transition-colors duration-200 ease-quint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/70 ${
                  selected
                    ? 'border-ap-brand-line bg-ap-brand-soft'
                    : 'border-transparent hover:bg-ap-brand-soft/50'
                }`}
              >
                <div className="flex items-baseline gap-3">
                  <span
                    className={`font-ap-mono text-[12px] font-semibold ${
                      selected ? 'text-ap-brand-dark' : 'text-ap-text-faint'
                    }`}
                  >
                    {item.n}
                  </span>
                  <span
                    className={`font-ap-display text-[16px] font-medium leading-tight ${
                      selected ? 'text-ap-ink' : 'text-ap-text'
                    }`}
                  >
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
      </ol>

      <div className="overflow-hidden rounded-[20px] border border-ap-line bg-ap-bone shadow-card">
        <div className="flex h-9 items-center gap-2 border-b border-ap-line px-4">
          <div className="flex gap-1.5" aria-hidden="true">
            <span className="h-2 w-2 rounded-full bg-ap-brand-line" />
            <span className="h-2 w-2 rounded-full bg-ap-secondary" />
            <span className="h-2 w-2 rounded-full bg-ap-line" />
          </div>
          <span className="ml-2 font-ap-mono text-[10px] uppercase tracking-[0.12em] text-ap-text-faint">
            {panel.title}
          </span>
          <span className="ml-auto rounded-[5px] border border-ap-line px-2 py-0.5 font-ap-mono text-[9px] uppercase tracking-[0.1em] text-ap-text-faint">
            Step {step.n}
          </span>
        </div>
        <div className="p-5 sm:p-7">
          <dl className="divide-y divide-ap-line border-y border-ap-line">
            {panel.rows.map((row) => (
              <div key={row.label} className="flex flex-wrap items-baseline justify-between gap-2 py-3.5">
                <dt className="font-ap-mono text-[12px] text-ap-text-dim">{row.label}</dt>
                <dd className="font-ap-mono text-[12px] font-medium text-ap-ink">{row.value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-5 text-[12px] leading-relaxed text-ap-text-faint">{panel.note}</p>
        </div>
        <p className="border-t border-ap-line px-5 py-4 font-ap-mono text-[10px] uppercase tracking-[0.12em] text-ap-text-faint sm:px-7">
          Illustrative product view. Not live data.
        </p>
      </div>
    </div>
  )
}
