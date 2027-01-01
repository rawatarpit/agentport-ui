'use client'

import { useState } from 'react'

export function PasswordField({
  id, label, autoComplete, errorId, minLength,
}: {
  id: string
  label: string
  autoComplete: 'current-password' | 'new-password'
  errorId?: string
  minLength?: number
}) {
  const [visible, setVisible] = useState(false)
  return (
    <div>
      <label className="field-label" htmlFor={id}>{label}</label>
      <div className="relative">
        <input id={id} name={id} type={visible ? 'text' : 'password'} className="input pr-20"
          required minLength={minLength} autoComplete={autoComplete} spellCheck={false}
          autoCapitalize="none" aria-invalid={Boolean(errorId)} aria-describedby={errorId} />
        <button type="button" className="absolute inset-y-0 right-0 px-4 text-sm font-medium text-ring"
          aria-controls={id} aria-label={(visible ? 'Hide ' : 'Show ') + label.toLowerCase()}
          onClick={() => setVisible(show => !show)}>
          {visible ? 'Hide' : 'Show'}
        </button>
      </div>
    </div>
  )
}
