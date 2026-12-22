export function Stat({
  label,
  value,
  hint,
  tone = 'default',
}: {
  label: string
  value: string | number
  hint?: string
  tone?: 'default' | 'good' | 'warn' | 'bad'
}) {
  const colour =
    tone === 'good'
      ? 'text-verdant'
      : tone === 'warn'
        ? 'text-amber'
        : tone === 'bad'
          ? 'text-rust'
          : 'text-bone'
  return (
    <div className="panel console-metric-card p-5">
      <p className="label">{label}</p>
      <p className={`tabular mt-3 font-display text-[32px] font-semibold leading-none tracking-[-0.06em] ${colour}`}>
        {value}
      </p>
      {hint ? <p className="mt-2 text-[12px] leading-snug text-bone-faint">{hint}</p> : null}
    </div>
  )
}

export function Badge({ children, tone }: { children: React.ReactNode; tone: 'allow' | 'deny' | 'held' | 'idle' }) {
  const map = {
    allow: 'border-verdant/40 bg-verdant/10 text-verdant',
    deny: 'border-rust/40 bg-rust/10 text-rust',
    held: 'border-amber/40 bg-amber/10 text-amber',
    idle: 'border-ink-line bg-surface-muted text-bone-faint',
  } as const
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 font-sans text-[11px] font-medium uppercase tracking-[0.12em] ${map[tone]}`}
    >
      {children}
    </span>
  )
}
