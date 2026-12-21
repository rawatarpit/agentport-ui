'use client'

import { useState } from 'react'

const STEPS = [
  { id: '01', title: 'Request received.', body: 'A person asks an agent for information or a supported action.' },
  { id: '02', title: 'Policy evaluation.', body: 'AgentPort checks the request against the rules the business defined.' },
  { id: '03', title: 'Decision.', body: 'The request is allowed, requires confirmation, or is refused.' },
  { id: '04', title: 'Confirmation where required.', body: 'If required, the request waits for confirmation through the configured path.' },
  { id: '05', title: 'Execution attempt.', body: 'If allowed, the supported action is attempted.' },
  { id: '06', title: 'Outcome.', body: 'The result is recorded separately after the attempt.' },
] as const

const OUTCOMES = [
  { title: 'Allowed.', tone: 'border-[#BFD7C8] bg-[#F5FAF7] text-[#2F6B49]', dot: 'bg-[#3E8B5A]', body: 'The request can continue under the rules.' },
  { title: 'Confirmation required.', tone: 'border-[#E7D8BF] bg-[#FBF7F1] text-[#8A5A12]', dot: 'bg-[#C98A2A]', body: 'The request pauses until confirmation is recorded.' },
  { title: 'Refused.', tone: 'border-[#E7D2D2] bg-[#FCF7F7] text-[#8E4B4B]', dot: 'bg-[#C98D8D]', body: 'The request stops. No unsupported action is taken.' },
] as const

export function RequestHandlingVisual() {
  const [activeStep, setActiveStep] = useState(2)
  const [activeOutcome, setActiveOutcome] = useState(0)

  return (
    <div className="rounded-[28px] border border-[#DCE4F0] bg-white p-5 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E3E8EF] pb-5">
        <div>
          <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-[#64748B]">Request lifecycle</p>
          <p className="mt-2 text-[14px] leading-7 text-[#64748B]">Each step is checked before an action continues.</p>
        </div>
        <div className="rounded-full border border-[#E3E8EF] bg-[#F8FAFC] px-3 py-1.5 font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#64748B]">
          Rules applied at every step
        </div>
      </div>

      <div className="mt-6 hidden gap-3 lg:grid lg:grid-cols-6">
        {STEPS.map((step, index) => (
          <button
            key={step.id}
            type="button"
            onMouseEnter={() => setActiveStep(index)}
            onFocus={() => setActiveStep(index)}
            onClick={() => setActiveStep(index)}
            className={`ap-hover-glow relative rounded-[20px] border p-4 text-left ${activeStep === index ? 'border-[#9DB7EE] bg-[#F8FAFF]' : 'border-[#E3E8EF] bg-[#FCFCFD]'}`}
          >
            {index < STEPS.length - 1 ? <div className="absolute -right-3 top-8 z-10 h-px w-3 bg-[#AFC2EE]" aria-hidden="true" /> : null}
            <div className="flex items-center justify-between gap-2">
              <p className="font-ap-mono text-[11px] text-[#3157D5]">{step.id}</p>
              <span className={`h-1.5 w-1.5 rounded-full ${activeStep === index ? 'bg-[#4F7DF0] ap-pulse-soft' : 'bg-[#CBD5E1]'}`} aria-hidden="true" />
            </div>
            <p className="mt-3 text-[14px] font-medium leading-6 text-[#101827]">{step.title}</p>
            <p className="mt-2 text-[12px] leading-6 text-[#64748B]">{step.body}</p>
          </button>
        ))}
      </div>

      <div className="mt-6 space-y-3 lg:hidden">
        {STEPS.map((step, index) => (
          <button
            key={step.id}
            type="button"
            onClick={() => setActiveStep(index)}
            className={`ap-hover-glow relative w-full rounded-[18px] border p-4 pl-5 text-left ${activeStep === index ? 'border-[#9DB7EE] bg-[#F8FAFF]' : 'border-[#E3E8EF] bg-[#FCFCFD]'}`}
          >
            {index < STEPS.length - 1 ? <div className="absolute bottom-[-13px] left-7 h-3 w-px bg-[#CBD5E1]" aria-hidden="true" /> : null}
            <div className="flex items-start gap-3">
              <span className="font-ap-mono text-[11px] text-[#3157D5]">{step.id}</span>
              <div>
                <p className="text-[14px] font-medium text-[#101827]">{step.title}</p>
                <p className="mt-1 text-[12px] leading-6 text-[#64748B]">{step.body}</p>
              </div>
            </div>
          </button>
        ))}
      </div>

      <div className="mt-6 rounded-[22px] border border-[#E3E8EF] bg-[#F8FAFC] p-5">
        <div className="flex flex-wrap items-center gap-3">
          <p className="font-ap-mono text-[10px] uppercase tracking-[0.12em] text-[#64748B]">Decision outcomes</p>
          <span className="hidden h-px w-8 bg-[#CBD5E1] sm:block" aria-hidden="true" />
          <p className="text-[12px] text-[#64748B]">The policy check can lead to one of these results.</p>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {OUTCOMES.map((outcome, i) => (
            <button
              key={outcome.title}
              type="button"
              onMouseEnter={() => setActiveOutcome(i)}
              onFocus={() => setActiveOutcome(i)}
              onClick={() => setActiveOutcome(i)}
              className={`ap-hover-lift rounded-[16px] border px-4 py-4 text-left ${outcome.tone} ${activeOutcome === i ? 'ring-1 ring-[#CBD5E1]' : ''}`}
            >
              <div className="flex items-center gap-2">
                <span className={`h-2 w-2 rounded-full ${outcome.dot} ${activeOutcome === i ? 'ap-pulse-soft' : ''}`} aria-hidden="true" />
                <p className="font-ap-mono text-[10px] uppercase tracking-[0.08em]">{outcome.title}</p>
              </div>
              <p className="mt-3 text-[13px] leading-6 opacity-90">{outcome.body}</p>
            </button>
          ))}
        </div>
      </div>

      <p className="mt-5 border-t border-[#EDF1F5] pt-4 text-[12px] leading-6 text-[#64748B]">
        <span className="font-medium text-[#475569]">{STEPS[activeStep].title}</span> {STEPS[activeStep].body}
      </p>
    </div>
  )
}
