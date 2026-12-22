import type { ReactNode } from 'react'

type Tone = 'default' | 'good' | 'warn' | 'bad'

const COLOURS: Record<Tone, string> = {
  default: 'text-bone',
  good: 'text-verdant',
  warn: 'text-amber',
  bad: 'text-rust',
}

/**
 * One KPI tile. The value is the number the merchant came for; the hint is the
 * honesty label underneath it. A null value is unread, so it renders `unknown`
 * in neutral ink — never a healthy zero, and never in a success colour.
 */
export function KpiCard({
  label,
  value,
  hint,
  tone = 'default',
  action,
}: {
  label: string
  value: string | number | null
  hint: string
  tone?: Tone
  action?: ReactNode
}) {
  const display = value === null ? 'unknown' : value
  const colour = value === null ? 'text-bone-faint' : COLOURS[tone]
  return (
    <div className="panel console-kpi p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="label">{label}</p>
        {action}
      </div>
      <p className={`tabular mt-3 font-display text-[32px] font-semibold leading-none tracking-[-0.05em] ${colour}`}>
        {display}
      </p>
      <p className="mt-2 text-[12px] leading-snug text-bone-faint">{hint}</p>
    </div>
  )
}
