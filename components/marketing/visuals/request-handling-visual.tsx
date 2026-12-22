'use client'

import { useState } from 'react'
import { useViewportCycle } from '@/components/marketing/use-viewport-cycle'

const STEPS = [
  { id: '01', title: 'Request received.', body: 'A person asks an agent for information or a supported action.' },
  { id: '02', title: 'Policy evaluation.', body: 'AgentPort checks the request against the rules the business defined.' },
  { id: '03', title: 'Decision.', body: 'The request is allowed, requires confirmation, or is refused.' },
  { id: '04', title: 'Confirmation where required.', body: 'If required, the request waits for confirmation through the configured path.' },
  { id: '05', title: 'Execution attempt.', body: 'If allowed, the supported action is attempted.' },
  { id: '06', title: 'Outcome.', body: 'The result is recorded separately after the attempt.' },
] as const

const OUTCOMES = [
  { title: 'Allowed.', tone: 'border-[#CFE0D4] bg-[#F7FAF8] text-[#2F6B49]', dot: 'bg-[#3E8B5A]', body: 'The request can continue under the rules.' },
  { title: 'Confirmation required.', tone: 'border-[#E8DCC6] bg-[#FBF8F2] text-[#8A5A12]', dot: 'bg-[#C98A2A]', body: 'The request pauses until confirmation is recorded.' },
  { title: 'Refused.', tone: 'border-[#E8D6D6] bg-[#FCF8F8] text-[#8E4B4B]', dot: 'bg-[#C98D8D]', body: 'The request stops. No unsupported action is taken.' },
] as const

export function RequestHandlingVisual() {
  const [activeStep, setActiveStep] = useState(2)
  const [activeOutcome, setActiveOutcome] = useState(0)
  const rootRef = useViewportCycle(() => {
    setActiveStep((value) => (value + 1) % STEPS.length)
    setActiveOutcome((value) => (value + 1) % OUTCOMES.length)
  }, 3200)

  return (
    <div ref={rootRef} className="ap-auto-visual ap-policy-visual rounded-[24px] border border-[#DCE4EE] bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E8EDF3] pb-4">
        <div>
          <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-[#64748B]">Request lifecycle</p>
          <p className="mt-2 text-[14px] leading-7 text-[#64748B]">Each step is checked before an action continues.</p>
        </div>
        <div className="rounded-full border border-[#DCE4EE] bg-[#F8FAFC] px-3 py-1.5 font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#64748B]">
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
            className={`relative rounded-[18px] border p-4 text-left transition-colors duration-200 ${activeStep === index ? 'border-[#B9CBE8] bg-[#F8FAFF]' : 'border-[#E3E8EF] bg-white hover:border-[#CBD8EA]'}`}
          >
            {index < STEPS.length - 1 ? <div className="absolute -right-3 top-8 z-10 h-px w-3 bg-[#C8D6E8]" aria-hidden="true" /> : null}
            <div className="flex items-center justify-between gap-2">
              <p className="font-ap-mono text-[11px] text-[#3157D5]">{step.id}</p>
              <span className={`h-1.5 w-1.5 rounded-full ${activeStep === index ? 'bg-[#4F7DF0]' : 'bg-[#D1D9E3]'}`} aria-hidden="true" />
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
            className={`relative w-full rounded-[16px] border p-4 pl-5 text-left transition-colors duration-200 ${activeStep === index ? 'border-[#B9CBE8] bg-[#F8FAFF]' : 'border-[#E3E8EF] bg-white'}`}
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

      <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_0.9fr]">
        <div className="rounded-[20px] border border-[#E3E8EF] bg-[#F8FAFC] p-5">
          <div className="flex flex-wrap items-center gap-3">
            <p className="font-ap-mono text-[10px] uppercase tracking-[0.12em] text-[#64748B]">Decision outcomes</p>
            <span className="hidden h-px w-8 bg-[#D5DDE7] sm:block" aria-hidden="true" />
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
                className={`rounded-[14px] border px-4 py-4 text-left transition-colors duration-200 ${outcome.tone} ${activeOutcome === i ? 'ring-1 ring-[#CBD5E1]' : ''}`}
              >
                <div className="flex items-center gap-2">
                  <span className={`h-2 w-2 rounded-full ${outcome.dot}`} aria-hidden="true" />
                  <p className="font-ap-mono text-[10px] uppercase tracking-[0.08em]">{outcome.title}</p>
                </div>
                <p className="mt-3 text-[13px] leading-6 opacity-90">{outcome.body}</p>
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-[20px] border border-[#DCE5F2] bg-[#F8FAFF] p-5">
          <p className="font-ap-mono text-[10px] uppercase tracking-[0.1em] text-[#3157D5]">Selected step</p>
          <p className="mt-3 text-[20px] font-medium tracking-[-0.02em] text-[#101827]">{STEPS[activeStep].title}</p>
          <p className="mt-3 text-[14px] leading-7 text-[#5F7396]">{STEPS[activeStep].body}</p>
          <div className="mt-5 border-t border-[#DCE7F5] pt-4">
            <p className="font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#64748B]">Rule</p>
            <p className="mt-2 text-[13px] leading-6 text-[#64748B]">Each request follows the rules the business defines.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
