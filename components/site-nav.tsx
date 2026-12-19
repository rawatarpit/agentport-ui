'use client'

import Link from 'next/link'
import { useEffect, useRef } from 'react'
import { AgentPortLogo } from '@/components/brand/agentport-logo'

/** Canonical public IA: one product destination, one research destination. */
export const LINKS = [
  { href: '/home#access-layer', label: 'Product' },
  { href: '/home#how-it-works', label: 'How it works' },
  { href: '/intelligence', label: 'Industry Intelligence' },
] as const

const LINK_CLASS =
  'ap-nav-link font-ap-body text-[13px] font-medium text-ap-text-dim transition-colors duration-200 ease-quint hover:text-ap-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ap-brand/50 focus-visible:ring-offset-2 focus-visible:ring-offset-white'

/** One compact row: gateway + wordmark on the left, the four public actions on the right. */
export function SiteNav() {
  const headerRef = useRef<HTMLElement | null>(null)

  // Scroll depth only changes the bar's translucency. It is never system
  // state: no destination becomes "active" or "enforcing" by scrolling.
  useEffect(() => {
    const node = headerRef.current
    if (!node) return
    const sync = () => {
      node.dataset.scrolled = window.scrollY > 8 ? 'true' : 'false'
    }
    sync()
    window.addEventListener('scroll', sync, { passive: true })
    return () => window.removeEventListener('scroll', sync)
  }, [])

  return (
    <header ref={headerRef} data-scrolled="false" className="site-nav sticky top-0 z-40">
      <div className="ap-container flex h-[76px] items-center justify-between gap-4 lg:h-[80px]">
        <Link href="/home" aria-label="AgentPort home" className="flex shrink-0 items-center">
          <AgentPortLogo size={36} tone="light" />
        </Link>

        <div className="flex items-center gap-6">
          <nav aria-label="Main navigation" className="hidden items-center gap-7 sm:flex">
            {LINKS.map((link) => (
              <Link key={link.href} href={link.href} className={LINK_CLASS}>
                {link.label}
              </Link>
            ))}
            <Link href="/login" className={LINK_CLASS}>
              Sign in
            </Link>
          </nav>

          <Link
            href="/intelligence"
            className="ap-btn ap-press ap-btn-primary hidden min-h-0 px-5 py-2.5 text-[13px] sm:inline-flex"
          >
            Get Industry Report
          </Link>

          <details className="relative sm:hidden">
            <summary
              aria-label="Open navigation menu"
              className="inline-flex cursor-pointer list-none items-center gap-2 rounded-[7px] border border-ap-line px-3 py-2 font-ap-body text-[13px] font-medium text-ap-text [&::-webkit-details-marker]:hidden"
            >
              <span className="flex flex-col gap-[3px]" aria-hidden="true">
                <span className="block h-px w-4 bg-ap-ink" />
                <span className="block h-px w-4 bg-ap-ink" />
                <span className="block h-px w-4 bg-ap-ink" />
              </span>
              Menu
            </summary>
            <nav
              aria-label="Mobile navigation"
              className="absolute right-0 top-full z-50 mt-2 w-[min(19rem,calc(100vw-2.5rem))] rounded-[12px] border border-ap-line bg-white p-2"
            >
              <ul className="space-y-0.5">
                {LINKS.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className={`${LINK_CLASS} block rounded-[7px] px-3 py-2.5 hover:bg-ap-bone-dim`}
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link
                    href="/login"
                    className={`${LINK_CLASS} block rounded-[7px] px-3 py-2.5 hover:bg-ap-bone-dim`}
                  >
                    Sign in
                  </Link>
                </li>
                <li className="border-t border-ap-line pt-2">
                  <Link href="/intelligence" className="ap-btn ap-press ap-btn-primary flex w-full justify-center">
                    Get Industry Report
                  </Link>
                </li>
              </ul>
            </nav>
          </details>
        </div>
      </div>
    </header>
  )
}
