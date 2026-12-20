'use client'

import Link from 'next/link'
import { useEffect, useRef } from 'react'
import { AgentPortLogo } from '@/components/brand/agentport-logo'

export const LINKS = [
  { href: '/home#product', label: 'Product' },
  { href: '/home#how-it-works', label: 'How it works' },
  { href: '/intelligence', label: 'Industry Intelligence' },
] as const

const LINK_CLASS =
  'ap-nav-link font-ap-body text-[13px] font-medium text-[#64748B] transition-colors duration-200 ease-quint hover:text-[#101827] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3157D5]/50 focus-visible:ring-offset-2 focus-visible:ring-offset-white'

/** Floating pill navigation: centred, with page margins on both sides. */
export function SiteNav() {
  const headerRef = useRef<HTMLElement | null>(null)
  const mobileMenuRef = useRef<HTMLDetailsElement | null>(null)

  // Scroll depth only changes the pill surface treatment. It never changes
  // destination meaning or implies system state.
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

  const closeMobileMenu = () => {
    if (mobileMenuRef.current) mobileMenuRef.current.open = false
  }

  return (
    <header ref={headerRef} data-scrolled="false" className="site-nav sticky top-0 z-40">
      <div className="mx-auto w-full max-w-[1360px] px-4 sm:px-6 lg:px-8">
        <div className="site-nav-pill mx-auto flex min-h-[68px] max-w-[1200px] items-center justify-between gap-4 rounded-full border border-[#E3E8EF] bg-white/96 px-5 py-3 sm:px-7">
          <Link href="/home" aria-label="AgentPort home" className="flex shrink-0 items-center" onClick={closeMobileMenu}>
            <AgentPortLogo size={34} tone="light" />
          </Link>

          <nav aria-label="Main navigation" className="hidden items-center gap-8 lg:flex">
            {LINKS.map((link) => (
              <Link key={link.href} href={link.href} className={LINK_CLASS}>
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="hidden items-center gap-5 lg:flex">
            <Link href="/login" className={LINK_CLASS}>
              Sign in
            </Link>
            <Link
              href="/intelligence"
              className="ap-btn ap-press ap-btn-primary min-h-0 rounded-full px-5 py-2.5 text-[13px]"
            >
              Get your report
            </Link>
          </div>

          <details ref={mobileMenuRef} className="relative lg:hidden">
            <summary
              aria-label="Open navigation menu"
              className="inline-flex min-h-[44px] cursor-pointer list-none items-center gap-2 rounded-full border border-[#E3E8EF] bg-white px-4 py-2 font-ap-body text-[13px] font-medium text-[#101827] transition-colors hover:border-[#CBD5E1] [&::-webkit-details-marker]:hidden"
            >
              <span className="flex flex-col gap-[3px]" aria-hidden="true">
                <span className="block h-px w-4 bg-[#101827]" />
                <span className="block h-px w-4 bg-[#101827]" />
                <span className="block h-px w-4 bg-[#101827]" />
              </span>
              Menu
            </summary>
            <nav
              aria-label="Mobile navigation"
              className="absolute right-0 top-[calc(100%+10px)] z-50 w-[min(20rem,calc(100vw-2rem))] rounded-[20px] border border-[#E3E8EF] bg-white p-3"
            >
              <ul className="space-y-1">
                {LINKS.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      onClick={closeMobileMenu}
                      className="block rounded-[10px] px-3 py-2.5 font-ap-body text-[14px] font-medium text-[#172B50] transition-colors hover:bg-[#F7F8FA] hover:text-[#101827]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link
                    href="/login"
                    onClick={closeMobileMenu}
                    className="block rounded-[10px] px-3 py-2.5 font-ap-body text-[14px] font-medium text-[#172B50] transition-colors hover:bg-[#F7F8FA] hover:text-[#101827]"
                  >
                    Sign in
                  </Link>
                </li>
                <li className="border-t border-[#E3E8EF] pt-3">
                  <Link href="/intelligence" onClick={closeMobileMenu} className="ap-btn ap-press ap-btn-primary flex w-full justify-center rounded-full">
                    Get your report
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
