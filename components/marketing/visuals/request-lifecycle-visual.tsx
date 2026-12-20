'use client'

import { useState } from 'react'

const STAGES = [
  'Request received.',
  'Policy evaluation.',
  'Decision.',
  'Confirmation if required.',
  'Execution attempt.',
  'Outcome.',
] as const

type StateKey = 'allowed' | 'confirmation' | 'refused'

const STATES: Record<StateKey, { label: string; note: string; activeThrough: number; outcome: string }> = {
  allowed: {
    label: 'Allowed.',
    note: 'The request matches the rules and can continue.',
    activeThrough: 5,
    outcome: 'Outcome recorded after the action is attempted.',
  },
  confirmation: {
    label: 'Confirmation required.',
    note: 'The request is paused until the required confirmation is recorded.',
    activeThrough: 3,
    outcome: 'No execution until confirmation is recorded.',
  },
  refused: {
    label: 'Refused.',
    note: 'The request stops at the decision stage.',
    activeThrough: 2,
    outcome: 'No execution attempt. The refusal is recorded.',
  },
}

export function RequestLifecycleVisual() {
  const [state, setState] = useState<StateKey>('confirmation')
  const current = STATES[state]

  return (
    <div className="rounded-[28px] border border-[#DCE4F1] bg-[#F7F8FA] p-5 sm:p-7">
      <div className="flex flex-wrap gap-2">
        {(Object.keys(STATES) as StateKey[]).map((key) => {
          const selected = key === state
          return (
            <button
              key={key}
              type="button"
              aria-pressed={selected}
              onClick={() => setState(key)}
              className={`rounded-full border px-4 py-2 text-[13px] transition-colors duration-200 ${
                selected
                  ? 'border-[#3157D5] bg-[#3157D5] text-white'
                  : 'border-[#D5DEEA] bg-white text-[#172B50] hover:border-[#9CB4F0]'
              }`}
            >
              {STATES[key].label}
            </button>
          )
        })}
      </div>

      <div className="mt-8 grid gap-3 md:grid-cols-2 xl:grid-cols-6">
        {STAGES.map((stage, index) => {
          const active = index <= current.activeThrough
          const currentStep = index === current.activeThrough
          return (
            <div
              key={stage}
              className={`rounded-[18px] border px-4 py-4 transition-colors duration-200 ${
                active ? 'border-[#C9D8F7] bg-white' : 'border-[#E3E8EF] bg-[#F3F5F8]'
              } ${currentStep ? 'ring-1 ring-[#3157D5]/30' : ''}`}
            >
              <p className={`font-ap-mono text-[11px] uppercase tracking-[0.14em] ${active ? 'text-[#3157D5]' : 'text-[#94A3B8]'}`}>
                0{index + 1}
              </p>
              <p className={`mt-3 text-[14px] leading-6 ${active ? 'text-[#101827]' : 'text-[#94A3B8]'}`}>{stage}</p>
            </div>
          )
        })}
      </div>

      <div className="mt-6 grid gap-4 border-t border-[#DCE4F1] pt-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="rounded-[18px] border border-[#E3E8EF] bg-white p-5">
          <p className="font-ap-mono text-[11px] uppercase tracking-[0.16em] text-[#64748B]">Selected state</p>
          <p className="mt-3 font-ap-display text-[24px] font-semibold tracking-[-0.02em] text-[#101827]">{current.label}</p>
          <p className="mt-3 text-[14px] leading-7 text-[#64748B]">{current.note}</p>
        </div>
        <div className="rounded-[18px] border border-[#E3E8EF] bg-white p-5">
          <p className="font-ap-mono text-[11px] uppercase tracking-[0.16em] text-[#64748B]">What this means</p>
          <p className="mt-3 text-[15px] leading-7 text-[#172B50]">{current.outcome}</p>
          <p className="mt-4 text-[13px] leading-6 text-[#64748B]">
            The decision and the outcome are recorded separately.
          </p>
        </div>
      </div>
    </div>
  )
}
