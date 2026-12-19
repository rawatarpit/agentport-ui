'use client'

import { useState } from 'react'

const STEPS = [
  { n: '01', label: 'Connect your business.', detail: 'Bring the sources an agent should be able to read into one profile.' },
  { n: '02', label: 'Select information.', detail: 'Choose which facts, policies and documents are available.' },
  { n: '03', label: 'Expose capabilities.', detail: 'Describe the supported actions and how each one is accessed.' },
  { n: '04', label: 'Define access rules.', detail: 'Decide which requests are allowed, held or refused.' },
  { n: '05', label: 'Monitor interactions.', detail: 'Read the decisions and outcomes recorded for your business.' },
] as const

function StepVisual({ step }: { step: number }) {
  if (step === 0) {
    return (
      <div className="ap-demo-composition">
        <div className="ap-demo-list">
          <span className="ap-demo-row">Website pages</span>
          <span className="ap-demo-row">Service documents</span>
          <span className="ap-demo-row">Policies</span>
        </div>
        <span className="ap-demo-arrow" aria-hidden="true" />
        <div className="ap-demo-focus">
          <span className="ap-demo-focus-label">Business connection</span>
          <span className="ap-demo-focus-value">One profile</span>
          <span className="ap-demo-focus-note">Draft until approved and served.</span>
        </div>
      </div>
    )
  }

  if (step === 1) {
    return (
      <div className="ap-demo-composition">
        <div className="ap-demo-list">
          <span className="ap-demo-row ap-demo-row-on">Selected: service catalogue</span>
          <span className="ap-demo-row ap-demo-row-on">Selected: policies</span>
          <span className="ap-demo-row">Not selected: internal notes</span>
        </div>
        <span className="ap-demo-arrow" aria-hidden="true" />
        <div className="ap-demo-focus">
          <span className="ap-demo-focus-label">Available to agents</span>
          <span className="ap-demo-focus-value">Only what you choose</span>
          <span className="ap-demo-focus-note">Categories not selected stay outside the access layer.</span>
        </div>
      </div>
    )
  }

  if (step === 2) {
    return (
      <div className="ap-demo-composition">
        <div className="ap-demo-list">
          <span className="ap-demo-row ap-demo-row-on">Read: service enquiry</span>
          <span className="ap-demo-row ap-demo-row-hold">Write: book a consultation</span>
          <span className="ap-demo-row">Write: account changes</span>
        </div>
        <span className="ap-demo-arrow" aria-hidden="true" />
        <div className="ap-demo-focus">
          <span className="ap-demo-focus-label">Capability catalogue</span>
          <span className="ap-demo-focus-value">Described, not assumed</span>
          <span className="ap-demo-focus-note">Only supported capabilities are discoverable.</span>
        </div>
      </div>
    )
  }

  if (step === 3) {
    return (
      <div className="ap-demo-composition">
        <div className="ap-demo-list">
          <span className="ap-demo-row ap-demo-row-on">Allowed</span>
          <span className="ap-demo-row ap-demo-row-hold">Requires confirmation</span>
          <span className="ap-demo-row ap-demo-row-off">Refused</span>
        </div>
        <span className="ap-demo-arrow" aria-hidden="true" />
        <div className="ap-demo-focus">
          <span className="ap-demo-focus-label">Business rules</span>
          <span className="ap-demo-focus-value">Evaluated per request</span>
          <span className="ap-demo-focus-note">Approval is a hold, not proof the downstream call succeeded.</span>
        </div>
      </div>
    )
  }

  return (
    <div className="ap-demo-composition">
      <div className="ap-demo-list">
        <span className="ap-demo-row">Information retrieval</span>
        <span className="ap-demo-row">Decisions and refusals</span>
        <span className="ap-demo-row">Execution outcomes</span>
      </div>
      <span className="ap-demo-arrow" aria-hidden="true" />
      <div className="ap-demo-focus">
        <span className="ap-demo-focus-label">Your private view</span>
        <span className="ap-demo-focus-value">Observed rows only</span>
        <span className="ap-demo-focus-note">Unknown until a push. Metrics report rows, never inference.</span>
      </div>
    </div>
  )
}

export function HowItWorksWalkthrough() {
  const [active, setActive] = useState(0)
  const [direction, setDirection] = useState<'right' | 'left'>('right')

  const select = (index: number) => {
    setDirection(index < active ? 'left' : 'right')
    setActive(index)
  }

  return (
    <div className="ap-walk-grid">
      <ol className="ap-walk-steps">
        {STEPS.map((step, index) => (
          <li key={step.n}>
            <button
              type="button"
              className={`ap-walk-step ${index === active ? 'ap-walk-step-active' : ''}`}
              aria-pressed={index === active}
              onClick={() => select(index)}
            >
              <span className="ap-walk-number">{step.n}</span>
              <span className="ap-walk-copy">
                <span className="ap-walk-label">{step.label}</span>
                <span className="ap-walk-detail">{step.detail}</span>
              </span>
            </button>
          </li>
        ))}
      </ol>

      <div className="ap-walk-panel">
        <div className="ap-walk-panel-head">
          <span>Step {STEPS[active].n}</span>
          <span>Illustration only</span>
        </div>
        <div key={active} className={`ap-walk-panel-body ap-swap-${direction}`}>
          <p className="ap-walk-panel-title">{STEPS[active].label}</p>
          <StepVisual step={active} />
        </div>
      </div>
    </div>
  )
}
