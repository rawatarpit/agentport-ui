'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { CONSOLE_NAV, sectionForPath } from '@/lib/console-nav'
import { AgentPortLogo } from '@/components/brand/agentport-logo'
import { StatusPill } from '@/components/ui/status-pill'

/**
 * Navigation is grouped by the merchant's decision, not by the database.
 * Every href is a literal route in CONSOLE_NAV: a dead link would imply a
 * capability we do not have. One group opens at a time so the shell stays
 * small; the open group's description appears only there.
 */
export function Sidebar({
  businessName,
  published,
}: {
  businessName: string
  published: boolean | null
}) {
  const path = usePathname()
  const currentSection = sectionForPath(path).id

  const item = (href: string, label: string, hint: string) => {
    const active = href === '/' ? path === '/' : path === href || path.startsWith(`${href}/`)
    return (
      <Link
        key={href}
        href={href}
        title={hint}
        aria-current={active ? 'page' : undefined}
        className={`group relative flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-[13px] transition-[background-color,color] duration-200 ease-quint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/70 ${
          active
            ? 'bg-surface-muted text-bone before:absolute before:inset-y-1.5 before:left-0 before:w-0.5 before:rounded-full before:bg-accent'
            : 'text-bone-dim hover:bg-surface-muted/70 hover:text-bone'
        }`}
      >
        <span className="min-w-0 truncate">{label}</span>
        {href === '/go-live' && published === false ? (
          <span className="font-sans text-[10px] font-medium uppercase tracking-[0.12em] text-bone-faint">not applied</span>
        ) : null}
        {href === '/go-live' && published === true ? (
          <span className="font-sans text-[10px] font-medium uppercase tracking-[0.12em] text-ring">applied</span>
        ) : null}
        {href === '/go-live' && published === null ? (
          <span className="font-sans text-[10px] font-medium uppercase tracking-[0.12em] text-bone-faint">unknown</span>
        ) : null}
      </Link>
    )
  }

  const body = () => (
    <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto">
      <Link href="/" className="flex items-center gap-2 px-1">
        <AgentPortLogo size={30} markOnly />
        <span className="font-display text-[17px] font-semibold leading-tight tracking-[-0.04em] text-bone">Console</span>
      </Link>

      <nav aria-label="Console" className="space-y-0.5">
        {CONSOLE_NAV.map((group) => (
          <details
            key={group.id}
            open={group.id === currentSection}
            className="rounded-[14px] border border-transparent open:border-ink-line/60 open:bg-surface-muted/30"
          >
            <summary className="cursor-pointer list-none px-2 py-1.5 [&::-webkit-details-marker]:hidden">
              <span className="label">{group.label}</span>
            </summary>
            <div className="px-1 pb-1.5">
              <p className="px-2 pb-1 text-[11px] leading-snug text-bone-faint/70">{group.description}</p>
              <ul className="space-y-0.5">
                {group.items.map((link) => (
                  <li key={link.href}>{item(link.href, link.label, link.hint)}</li>
                ))}
              </ul>
            </div>
          </details>
        ))}
      </nav>

      <div className="mt-auto border-t border-ink-line px-1 pt-3">
        <p className="truncate text-[11px] text-bone-faint" title={businessName}>{businessName}</p>
        <div className="mt-2">
          {published === null ? (
            <StatusPill tone="unknown">Unknown</StatusPill>
          ) : (
            <StatusPill tone={published ? 'ready' : 'neutral'}>
              {published ? 'Applied' : 'Not applied'}
            </StatusPill>
          )}
        </div>
      </div>
    </div>
  )

  return (
    <>
      <aside className="sticky top-0 hidden h-screen w-56 shrink-0 flex-col border-r border-ink-line bg-surface-muted/20 px-2.5 py-5 md:flex">
        {body()}
      </aside>
      <div className="border-b border-ink-line px-4 py-3 md:hidden">
        <details>
          <summary className="btn w-full cursor-pointer justify-center">Menu</summary>
          <div className="mt-3 max-h-[70vh] overflow-y-auto">{body()}</div>
        </details>
      </div>
    </>
  )
}
