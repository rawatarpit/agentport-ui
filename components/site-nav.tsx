'use client'

import Link from 'next/link'
import { useEffect, useRef } from 'react'
import { AgentPortLogo } from '@/components/brand/agentport-logo'

export function SiteNav() {
  const headerRef = useRef<HTMLElement | null>(null)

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

  return (
    <header ref={headerRef} data-scrolled="false" className="site-nav sticky top-0 z-40">
      <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="site-nav-pill rounded-[24px] border border-[#E3E8EF] bg-white/96 px-4 py-3 sm:rounded-full sm:px-5 lg:px-6">
          <div className="flex items-center justify-between gap-3 sm:gap-5">
            <Link href="/home" aria-label="AgentPort home" className="flex shrink-0 items-center">
              <AgentPortLogo size={34} tone="light" />
            </Link>

            <div className="flex items-center gap-3 sm:gap-5">
              <Link href="/login" className="font-ap-body text-[13px] font-medium text-[#64748B] transition-colors duration-200 ease-quint hover:text-[#101827] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3157D5]/50 focus-visible:ring-offset-2 focus-visible:ring-offset-white hidden sm:inline-flex">
                Sign in
              </Link>
              <Link
                href="/intelligence"
                className="ap-btn ap-press ap-btn-primary min-h-0 whitespace-nowrap rounded-full px-4 py-2.5 text-[12px] sm:px-5 sm:text-[13px]"
              >
                <span className="sm:hidden">Get report</span>
                <span className="hidden sm:inline">Get your report</span>
              </Link>
            </div>
          </div>

          {/* Main navigation links removed per user request. The primary navigation (Product, How it works, Industry Intelligence) has been removed per user request. */}
        </div>
      </div>
    </header>
  )
}
