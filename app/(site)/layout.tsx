import type { Metadata } from 'next'
import Link from 'next/link'
import { AgentPortLogo } from '@/components/brand/agentport-logo'
import { SiteNav } from '@/components/site-nav'

export const metadata: Metadata = {
  metadataBase: new URL('https://agentport.relayforge.in'),
  title: {
    default: 'AgentPort: Infrastructure for the AI Agent Economy',
    template: '%s · AgentPort',
  },
  description:
    'AI agent infrastructure for business. Publish structured capabilities, apply rules through a hosted governor, and read decisions, reasons, and outcomes from your own rows.',
  openGraph: {
    type: 'website',
    siteName: 'AgentPort',
    title: 'AgentPort: Infrastructure for the AI Agent Economy',
    description:
      'Industry intelligence, structured access, and governed operations with decisions, reasons, and outcomes you can read back.',
    url: '/home',
  },
  twitter: {
    card: 'summary',
    title: 'AgentPort: Infrastructure for the AI Agent Economy',
    description:
      'Industry intelligence, structured access, and governed operations with proof attached.',
  },
}

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div data-public className="min-h-screen bg-ap-bone text-ap-text">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:border focus:border-ap-brand focus:bg-white focus:px-3 focus:py-2 focus:font-mono focus:text-[12px] focus:text-ap-text"
      >
        Skip to content
      </a>
      <SiteNav />
      <main id="main" tabIndex={-1} className="focus:outline-none">
        {children}
      </main>
      <footer className="ap-surface-navy">
        <div className="ap-container grid gap-8 py-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:py-12">
          <div className="max-w-xl">
            <AgentPortLogo size={30} tone="dark" />
            <p className="mt-4 text-[14px] leading-relaxed text-white/70">
              Make your business information accessible to AI agents, choose the capabilities they can
              request, and see what actually happened.
            </p>
            <p className="mt-2 text-[12px] leading-relaxed text-white/45">
              Discovery is advisory; the hosted governor decides.
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2">
            <nav aria-label="Footer navigation" className="flex flex-col gap-2">
              <p className="ap-label text-white/45">Navigate</p>
              <Link href="/home#access-layer" className="text-[14px] text-white/75 transition-colors hover:text-white">
                Product
              </Link>
              <Link href="/home#how-it-works" className="text-[14px] text-white/75 transition-colors hover:text-white">
                How it works
              </Link>
              <Link href="/intelligence" className="text-[14px] text-white/75 transition-colors hover:text-white">
                Industry Intelligence
              </Link>
              <Link href="/login" className="text-[14px] text-white/75 transition-colors hover:text-white">
                Sign in
              </Link>
            </nav>
            <nav aria-label="Company" className="flex flex-col gap-2">
              <p className="ap-label text-white/45">AgentPort</p>
              <Link href="/home" className="text-[14px] text-white/75 transition-colors hover:text-white">
                Home
              </Link>
              <span className="text-[13px] leading-relaxed text-white/45">
                Row-level security is the control. The dashboard is convenience.
              </span>
            </nav>
          </div>
        </div>
        <div className="ap-container flex flex-wrap items-center justify-between gap-3 border-t border-white/15 py-4 font-ap-mono text-[11px] uppercase tracking-[0.12em] text-white/45">
          <p>© 2026 AgentPort</p>
          <p>Draft is never live · unknown is never healthy</p>
        </div>
      </footer>
    </div>
  )
}
