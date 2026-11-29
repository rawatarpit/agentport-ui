import type { ReactNode } from 'react'

export type StatusTone =
  | 'live'
  | 'ready'
  | 'draft'
  | 'blocked'
  | 'unknown'
  | 'neutral'
  | 'held'
  | 'denied'
  | 'expired'
  | 'disconnected'

/*
 * Green is reserved for a live fact. An applied version, a ready workflow and
 * an unheard read must never borrow that colour: `ready` is quiet blue and
 * `unknown` stays neutral even when the caller has no word for it.
 */
const TONES: Record<StatusTone, string> = {
  live: 'border-verdant/40 bg-verdant/10 text-verdant',
  ready: 'border-ring/30 bg-ring/[0.07] text-ring',
  draft: 'border-amber/40 bg-amber/[0.08] text-amber',
  blocked: 'border-rust/40 bg-rust/10 text-rust',
  unknown: 'border-ink-line bg-surface-muted/70 text-bone-faint',
  neutral: 'border-ink-line bg-surface-muted/70 text-bone-dim',
  held: 'border-amber/40 bg-amber/[0.08] text-amber',
  denied: 'border-rust/40 bg-rust/10 text-rust',
  expired: 'border-rust/40 bg-rust/10 text-rust',
  disconnected: 'border-rust/40 bg-rust/10 text-rust',
}

/**
 * A status is never just a colour. The dot carries the tone, the word carries
 * the meaning, and the same word appears in the checklist and the overview.
 */
export function StatusPill({
  tone,
  children,
  className = '',
}: {
  tone: StatusTone
  children: ReactNode
  className?: string
}) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 font-sans text-[11px] font-medium uppercase tracking-[0.12em] ${TONES[tone]} ${className}`}
    >
      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />
      {children}
    </span>
  )
}
