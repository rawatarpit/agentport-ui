'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'
import { CONSOLE_NAV, sectionForPath } from '@/lib/console-nav'
import { AgentPortLogo } from '@/components/brand/agentport-logo'

const icons: Record<string, string> = {
  overview: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  activity: 'M2 12h5l3-8 4 16 3-8h5',
  access: 'M12 2l9 4v6q0 6-9 10Q3 18 3 12V6z M8 12l3 3 5-6',
  changes: 'M4 7h16l-4-4 M20 7l-4 4 M20 17H4l4-4 M4 17l4 4',
  evidence: 'M6 3h9l4 4v14H6z M10 11h5 M10 15h5 M10 7h2',
}

export function Sidebar() {
  const path = usePathname()
  const current = sectionForPath(path)
  const menu = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    menu.current?.close()
    const desktop = window.matchMedia('(min-width: 768px)')
    const close = () => menu.current?.close()
    desktop.addEventListener('change', close)
    return () => desktop.removeEventListener('change', close)
  }, [path])

  const links = (
    <nav aria-label="Console" className="space-y-1">
      {CONSOLE_NAV.map((group) => {
        const landing = group.items[0]
        return (
          <Link key={group.id} href={landing.href} title={landing.hint}
            onClick={() => menu.current?.close()}
            aria-current={group === current ? (path === landing.href ? 'page' : 'location') : undefined}
            className={`flex items-center gap-3 rounded-[10px] px-3 py-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${group === current
              ? 'bg-[#eaf0ff] font-semibold text-[#2449bf]'
              : 'font-medium text-bone-dim hover:bg-surface-muted hover:text-bone'}`}>
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"
              strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d={icons[group.id]} />
            </svg>
            {group.label}
          </Link>
        )
      })}
    </nav>
  )

  return (
    <>
      <aside className="console-sidebar sticky top-0 hidden h-screen w-[224px] shrink-0 flex-col gap-5 border-r border-ink-line px-4 md:flex">
        <Link href="/" className="flex h-[72px] items-center gap-1.5 px-2 text-[20px] font-semibold tracking-[-0.045em]">
          <AgentPortLogo size={34} markOnly aria-hidden="true" />AgentPort
        </Link>
        {links}
      </aside>
      <div className="flex items-center justify-between border-b border-ink-line bg-white px-5 py-2 md:hidden">
        <Link href="/" className="flex items-center gap-1 font-semibold">
          <AgentPortLogo size={30} markOnly aria-hidden="true" />AgentPort
        </Link>
        <button className="btn btn-sm" type="button" aria-haspopup="dialog" onClick={() => menu.current?.showModal()}>Menu</button>
      </div>
      <dialog ref={menu} aria-label="Console menu"
        className="m-0 w-full max-w-none rounded-b-2xl bg-white p-4 text-bone backdrop:bg-black/30 md:hidden"
        onClick={event => { if (event.target === event.currentTarget) menu.current?.close() }}>
        <div className="mb-2 flex items-center justify-between px-3">
          <strong>AgentPort</strong>
          <button type="button" className="btn btn-sm" onClick={() => menu.current?.close()}>Close</button>
        </div>
        {links}
      </dialog>
    </>
  )
}
