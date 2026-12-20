'use client'

import { useState } from 'react'

const DETAILS = [
  {
    title: 'Connect your business',
    body: 'Bring the sources and systems that define your business into one controlled setup.',
    points: ['Website and service details', 'Business systems you choose', 'A single access point'],
  },
  {
    title: 'Select information',
    body: 'Choose which facts agents can read when they answer questions about your business.',
    points: ['Services and pricing', 'Locations and hours', 'Policies and support details'],
  },
  {
    title: 'Expose capabilities',
    body: 'Define the supported actions an agent can request on a person’s behalf.',
    points: ['Check availability', 'Request a booking', 'Request a service'],
  },
  {
    title: 'Define access rules',
    body: 'Set the rules that decide what is allowed, what needs confirmation, and what is refused.',
    points: ['Allowed requests', 'Confirmation required', 'Refused requests'],
  },
  {
    title: 'Monitor interactions',
    body: 'Review what agents asked for and how each request was handled.',
    points: ['Information requests', 'Capability requests', 'Decisions and outcomes'],
  },
] as const

export function HowItWorksVisual({ steps }: { steps: readonly string[] }) {
  const [active, setActive] = useState(0)
  const current = DETAILS[active]

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)]">
      <div className="rounded-[24px] border border-[#DCE4F1] bg-white p-4 sm:p-5">
        <ol className="space-y-2">
          {steps.map((step, index) => {
            const selected = index === active
            return (
              <li key={step}>
                <button
                  type="button"
                  onClick={() => setActive(index)}
                  aria-pressed={selected}
                  className={`flex w-full items-start gap-4 rounded-[16px] border px-4 py-4 text-left transition-colors duration-200 ${
                    selected
                      ? 'border-[#3157D5] bg-[#F5F8FF]'
                      : 'border-[#E3E8EF] bg-white hover:border-[#C9D8F7] hover:bg-[#FAFCFF]'
                  }`}
                >
                  <span className={`font-ap-mono text-[12px] leading-6 ${selected ? 'text-[#3157D5]' : 'text-[#64748B]'}`}>
                    0{index + 1}
                  </span>
                  <span className={`text-[15px] leading-6 ${selected ? 'text-[#101827]' : 'text-[#172B50]'}`}>{step}</span>
                </button>
              </li>
            )
          })}
        </ol>
      </div>

      <div className="rounded-[24px] border border-[#DCE4F1] bg-white p-6 sm:p-8">
        <div className="flex items-center justify-between gap-4 border-b border-[#E3E8EF] pb-5">
          <div>
            <p className="font-ap-mono text-[11px] uppercase tracking-[0.16em] text-[#3157D5]">Step 0{active + 1}</p>
            <h3 className="mt-3 font-ap-display text-[30px] font-semibold tracking-[-0.03em] text-[#101827]">{current.title}</h3>
          </div>
          <span className="hidden rounded-full border border-[#E3E8EF] bg-[#F7F8FA] px-3 py-1 text-[11px] text-[#64748B] sm:inline-flex">
            Selected view
          </span>
        </div>
        <p className="mt-6 max-w-[620px] text-[16px] leading-[1.8] text-[#64748B]">{current.body}</p>
        <div className="mt-8 grid gap-3 sm:grid-cols-3">
          {current.points.map((point) => (
            <div key={point} className="rounded-[16px] border border-[#E3E8EF] bg-[#F7F8FA] px-4 py-4">
              <div className="mb-3 h-1.5 w-8 rounded-full bg-[#3157D5]" aria-hidden="true" />
              <p className="text-[14px] leading-6 text-[#172B50]">{point}</p>
            </div>
          ))}
        </div>
        <div className="mt-8 rounded-[18px] border border-[#E3E8EF] bg-[#FBFCFE] p-4">
          <div className="flex flex-wrap items-center gap-3 text-[12px] text-[#64748B]">
            <span className="font-ap-mono uppercase tracking-[0.14em] text-[#64748B]">Flow</span>
            {steps.map((step, index) => (
              <span key={step} className={`inline-flex items-center gap-3 ${index === active ? 'text-[#3157D5]' : ''}`}>
                <span>{index + 1}</span>
                {index < steps.length - 1 ? <span aria-hidden="true" className="h-px w-5 bg-[#D5DEEA]" /> : null}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
