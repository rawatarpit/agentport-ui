import type { Metadata } from 'next'
import Link from 'next/link'
import { AgentPortLogo } from '@/components/brand/agentport-logo'
import { SiteNav } from '@/components/site-nav'

export const metadata: Metadata = {
  metadataBase: new URL('https://agentport.relayforge.in'),
  title: {
    default: 'AgentPort',
    template: '%s · AgentPort',
  },
  description:
    'AgentPort gives businesses a controlled way to make selected information accessible to compatible AI agents, expose supported capabilities and define how requests are handled.',
  openGraph: {
    type: 'website',
    siteName: 'AgentPort',
    title: 'AgentPort',
    description:
      'A controlled access point for your business. Selected information, supported capabilities, and rules you define.',
    url: '/home',
  },
  twitter: {
    card: 'summary',
    title: 'AgentPort',
    description:
      'A controlled access point for your business. Selected information, supported capabilities, and rules you define.',
  },
}

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div data-public className="min-h-screen bg-[#F7F8FA] text-[#101827]">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:border focus:border-[#3157D5] focus:bg-white focus:px-3 focus:py-2 focus:font-mono focus:text-[12px] focus:text-[#101827]"
      >
        Skip to content
      </a>
      <SiteNav />
      <main id="main" tabIndex={-1} className="focus:outline-none">
        {children}
      </main>
      <footer className="border-t border-[#22304A] bg-[#101827]">
        <div className="ap-container grid gap-10 py-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:py-14">
          <div className="max-w-md">
            <AgentPortLogo size={30} tone="dark" />
            <p className="mt-5 font-ap-mono text-[11px] uppercase tracking-[0.14em] text-[#7FA0EA]">
              Controlled access layer
            </p>
            <p className="mt-3 text-[15px] leading-7 text-[#CBD5E1]">
              A controlled access layer for businesses making selected information and supported capabilities
              available to compatible AI agents.
            </p>
          </div>
          <div className="grid gap-8 sm:grid-cols-2">
            <nav aria-label="Footer product navigation" className="flex flex-col gap-3">
              <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-[#94A3B8]">Product</p>
              <Link href="/home#product" className="text-[14px] text-[#E2E8F0] transition-colors hover:text-white">
                Product
              </Link>
              <Link href="/home#how-it-works" className="text-[14px] text-[#E2E8F0] transition-colors hover:text-white">
                How it works
              </Link>
              <Link href="/intelligence" className="text-[14px] text-[#E2E8F0] transition-colors hover:text-white">
                Industry Intelligence
              </Link>
              <Link href="/signup" className="text-[14px] text-[#E2E8F0] transition-colors hover:text-white">
                Request access
              </Link>
              <Link href="/login" className="text-[14px] text-[#E2E8F0] transition-colors hover:text-white">
                Sign in
              </Link>
            </nav>
            <div className="flex flex-col gap-3">
              <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-[#94A3B8]">AgentPort</p>
              <p className="max-w-xs text-[14px] leading-7 text-[#94A3B8]">
                Built for controlled agent access.
              </p>
            </div>
          </div>
        </div>
        <div className="border-t border-[#22304A]">
          <div className="ap-container flex flex-wrap items-center justify-between gap-3 py-5 text-[12px] text-[#94A3B8]">
            <p>© 2026 AgentPort</p>
            <p>Built for controlled agent access.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
