'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { CONSOLE_NAV, isConsoleMenuItemVisible, sectionForPath } from '@/lib/console-nav'
import { AgentPortLogo } from '@/components/brand/agentport-logo'
import { StatusPill } from '@/components/ui/status-pill'

/**
 * The shell keeps the primary path short and analytics-led: Overview,
 * Analytics, Insights and Configure. Low-level implementation screens remain
 * routable but do not compete with the product's main story.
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
  const primaryHrefs = ['/', '/activity', '/approvals', '/business', '/capabilities', '/storage', '/insights', '/go-live']
  const isPrimaryPath = primaryHrefs.some((href) => href === '/' ? path === '/' : path === href)

  const item = (href: string, label: string, hint: string) => {
    const active = href === '/' ? path === '/' : path === href || path.startsWith(`${href}/`)
    return (
      <Link
        key={href}
        href={href}
        title={hint}
        aria-current={active ? 'page' : undefined}
        className={`group relative flex items-center justify-between gap-2 rounded-[11px] px-3 py-2 text-[13px] transition-[background-color,color,transform] duration-200 ease-quint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/70 ${
          active
            ? 'bg-ink-soft text-bone shadow-[0_1px_0_rgb(var(--bone)/0.03)_inset] before:absolute before:inset-y-2 before:left-0 before:w-0.5 before:rounded-full before:bg-accent'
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
    <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto">
      <Link href="/" className="group flex items-center gap-2.5 px-2">
        <AgentPortLogo size={30} markOnly />
        <span>
          <span className="block font-display text-[17px] font-semibold leading-tight tracking-[-0.04em] text-bone">AgentPort</span>
          <span className="mt-0.5 block font-mono text-[9px] uppercase tracking-[0.14em] text-bone-faint">Console</span>
        </span>
      </Link>

      <nav aria-label="Console" className="space-y-1">
        <p className="px-3 pb-1 font-sans text-[10px] font-semibold uppercase tracking-[0.14em] text-bone-faint">Workspace</p>
        <ul className="space-y-0.5">
          <li>{item('/', 'Overview', 'Agent demand and the next decision')}</li>
          <li>{item('/activity', 'Activity', 'Recent governed requests and outcomes')}</li>
          <li>{item('/approvals', 'Approvals', 'Review held requests')}</li>
          <li>{item('/insights', 'Insights', 'Opportunities derived from agent behavior')}</li>
        </ul>
        <p className="px-3 pb-1 pt-4 font-sans text-[10px] font-semibold uppercase tracking-[0.14em] text-bone-faint">Agent access</p>
        <ul className="space-y-0.5">
          <li>{item('/business', 'Business information', 'Edit public descriptions and links')}</li>
          <li>{item('/capabilities', 'Capabilities', 'Manage what agents can do')}</li>
          <li>{item('/storage', 'Storage', 'Manage public storage connections')}</li>
          <li>{item('/go-live', 'Launch', 'Connect, publish, and verify the site')}</li>
        </ul>

        <details open={!isPrimaryPath} className="group mt-3 rounded-[14px] border border-transparent open:border-ink-line/70 open:bg-surface-muted/35">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-[12px] px-3 py-2.5 transition-colors hover:bg-surface-muted/60 [&::-webkit-details-marker]:hidden">
            <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-bone-faint">Configure & manage</span>
            <span className="font-mono text-[10px] text-bone-faint/60 transition-transform group-open:rotate-90" aria-hidden="true">›</span>
          </summary>
          <div className="space-y-2 px-1 pb-2">
            {CONSOLE_NAV.map((group) => {
              const visibleItems = group.items.filter((link) => isConsoleMenuItemVisible(link.href) && !primaryHrefs.includes(link.href))
              if (visibleItems.length === 0) return null
              return (
              <details key={group.id} open={group.id === currentSection} className="group/section rounded-[12px] border border-transparent open:border-ink-line/70 open:bg-surface-muted/35">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-[11px] px-2.5 py-2 transition-colors hover:bg-surface-muted/60 [&::-webkit-details-marker]:hidden">
                  <span className="font-sans text-[10px] font-semibold uppercase tracking-[0.13em] text-bone-faint">{group.label}</span>
                  <span className="font-mono text-[10px] text-bone-faint/60 transition-transform group-open/section:rotate-90" aria-hidden="true">›</span>
                </summary>
                <div className="px-1 pb-1">
                  <p className="px-2.5 pb-1 text-[11px] leading-relaxed text-bone-faint">{group.description}</p>
                  <ul className="space-y-0.5">
                    {visibleItems.map((link) => (
                      <li key={link.href}>{item(link.href, link.label, link.hint)}</li>
                    ))}
                  </ul>
                </div>
              </details>
              )
            })}
          </div>
        </details>
      </nav>

      <div className="mt-auto rounded-[14px] border border-ink-line bg-ink-soft/40 p-3">
        <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-bone-faint">Workspace</p>
        <p className="mt-1 truncate text-[12px] font-medium text-bone" title={businessName}>{businessName}</p>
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
      <aside className="console-sidebar sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-ink-line bg-surface-muted/20 px-3 py-5 md:flex">
        {body()}
      </aside>
      <div className="border-b border-ink-line bg-surface-muted/20 px-4 py-3 md:hidden">
        <details>
          <summary className="flex cursor-pointer list-none items-center justify-between rounded-[14px] border border-ink-line bg-ink-soft px-3 py-2.5 [&::-webkit-details-marker]:hidden">
            <span className="flex items-center gap-2"><AgentPortLogo size={24} markOnly /><span className="text-[13px] font-medium text-bone">AgentPort</span></span>
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-bone-faint">Menu　›</span>
          </summary>
          <div className="mt-3 max-h-[70vh] overflow-y-auto rounded-[16px] border border-ink-line bg-ink/95 p-3">{body()}</div>
        </details>
      </div>
    </>
  )
}
