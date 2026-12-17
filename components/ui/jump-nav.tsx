/** Anchored page map for long public pages. No new routes, no JS. */
export const JUMP_NAV_ITEMS = [
  { href: '#start', label: 'Get ready' },
  { href: '#intelligence', label: 'Industry intelligence' },
  { href: '#connection', label: 'Connect your business' },
  { href: '#actions', label: 'Governed actions' },
  { href: '#governance', label: 'Control and custody' },
  { href: '#analytics', label: 'Agent activity' },
] as const

export function JumpNav({
  label,
  items = JUMP_NAV_ITEMS,
}: {
  label: string
  items?: ReadonlyArray<{ href: string; label: string }>
}) {
  return (
    <nav
      aria-label={label}
      className="sticky top-[64px] z-30 -mx-5 flex flex-wrap items-center gap-2 border-y border-ink-line/70 bg-ink/90 px-5 py-3 backdrop-blur-xl sm:-mx-8 sm:px-8"
    >
      <span className="label mr-1 hidden sm:inline">{label}</span>
      {items.map((item) => (
        <a
          key={item.href}
          href={item.href}
          className="rounded-full border border-ink-line px-3 py-1.5 font-sans text-[12px] text-bone-dim transition-[background-color,border-color,color] duration-200 ease-quint hover:border-bone-faint/60 hover:bg-surface-muted hover:text-bone"
        >
          {item.label}
        </a>
      ))}
    </nav>
  )
}
