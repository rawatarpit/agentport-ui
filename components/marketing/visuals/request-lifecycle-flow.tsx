'use client'

import { useState } from 'react'

const STAGES = [
  { n: '01', label: 'Request', note: 'An agent submits a structured request.' },
  { n: '02', label: 'Policy evaluation', note: 'Your business rules are checked.' },
  { n: '03', label: 'Decision', note: 'Allow, hold or refuse.' },
  { n: '04', label: 'Confirmation where required', note: 'A person reviews held requests.' },
  { n: '05', label: 'Execution attempt', note: 'A supported action is attempted.' },
  { n: '06', label: 'Outcome', note: 'Result and decision are recorded apart.' },
] as const

type Scenario = 'allowed' | 'confirm' | 'refused'

const SCENARIOS: Record<Scenario, { label: string; detail: string }> = {
  allowed: {
    label: 'Allowed',
    detail: 'The request proceeds through the governed path where supported. The outcome is recorded after the attempt.',
  },
  confirm: {
    label: 'Requires confirmation',
    detail: 'The request is held for a person. Nothing runs until the hosted confirmation path records a decision.',
  },
  refused: {
    label: 'Refused',
    detail: 'Your rules stop the request. No execution is attempted, and the refusal is recorded for review.',
  },
}

function stopIndex(scenario: Scenario): number {
  if (scenario === 'refused') return 2
  if (scenario === 'confirm') return 3
  return 5
}

export function RequestLifecycleFlow() {
  const [scenario, setScenario] = useState<Scenario>('confirm')
  const stop = stopIndex(scenario)

  return (
    <div className="ap-lifecycle">
      <div className="ap-lifecycle-toolbar" role="group" aria-label="Explain a request outcome">
        {(Object.keys(SCENARIOS) as Scenario[]).map((key) => (
          <button
            key={key}
            type="button"
            className={`ap-lifecycle-choice ${scenario === key ? 'ap-lifecycle-choice-active' : ''}`}
            aria-pressed={scenario === key}
            onClick={() => setScenario(key)}
          >
            {SCENARIOS[key].label}
          </button>
        ))}
      </div>

      <div className="ap-lifecycle-rail">
        {STAGES.map((stage, index) => (
          <div
            key={stage.n}
            className={`ap-lifecycle-stage ${index <= stop ? 'ap-stage-reached' : 'ap-stage-idle'}`}
          >
            <span className="ap-stage-number">{stage.n}</span>
            <span className="ap-stage-label">{stage.label}</span>
            <span className="ap-stage-note">{stage.note}</span>
          </div>
        ))}
      </div>

      <div className="ap-lifecycle-result ap-swap" key={scenario}>
        <span className="ap-lifecycle-result-label">Selected path</span>
        <p>{SCENARIOS[scenario].detail}</p>
      </div>
    </div>
  )
}
