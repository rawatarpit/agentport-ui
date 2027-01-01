'use client'

import Link from 'next/link'
import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import { itemForPath, sectionForPath } from '@/lib/console-nav'

function dynamicLabel(pathname: string): string | null {
  const match = pathname.match(/^\/approvals\/confirm\/[^/]+$/)
  if (match) return 'Confirmation reference'
  if (/^\/insights\/saved\/[^/]+$/.test(pathname)) return 'Saved report'
  return null
}

export function Breadcrumbs() {
  const path = usePathname()
  const tabs = useRef<HTMLElement>(null)
  useEffect(() => {
    const nav = tabs.current
    const active = nav?.querySelector<HTMLElement>('[aria-current="page"]')
    if (nav && active && nav.scrollWidth > nav.clientWidth) {
      active.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    }
  }, [path])

  if (path === '/') return null
  const section = sectionForPath(path)
  const item = itemForPath(section, path)
  const label = dynamicLabel(path) ?? item?.label ?? section.label
  const shortcuts = section.items.filter(link => section.shortcuts?.includes(link.href))

  const showBreadcrumb = section.label !== label && !shortcuts.some(link => link === item)
  if (!showBreadcrumb && !shortcuts.length) return null

  return (
    <div className="mb-5 space-y-3">
      {showBreadcrumb && (
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs font-medium text-bone-dim">
          <Link href={section.items[0].href} className="hover:underline">{section.label}</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{label}</span>
        </nav>
      )}
      {shortcuts.length > 0 && (
        <nav ref={tabs} aria-label={section.label} className="flex gap-1 overflow-x-auto border-b border-ink-line pb-2">
          {shortcuts.map(link => (
            <Link key={link.href} href={link.href} aria-current={link === item ? 'page' : undefined}
              className={`shrink-0 rounded-lg px-3 py-2 text-[13px] font-medium ${link === item
                ? 'bg-[#eaf0ff] text-[#2449bf]' : 'text-bone-dim hover:bg-white hover:text-bone'}`}>
              {link.label}
            </Link>
          ))}
        </nav>
      )}
    </div>
  )
}
