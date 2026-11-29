import type { Metadata } from 'next'
import Link from 'next/link'
import { LINKS, SiteNav } from '@/components/site-nav'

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
    <div className="min-h-screen">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:border focus:border-verdant focus:bg-ink-soft focus:px-3 focus:py-2 focus:font-mono focus:text-[12px] focus:text-bone"
      >
        Skip to content
      </a>
      <SiteNav />
      <main
        id="main"
        tabIndex={-1}
        className="mx-auto w-full max-w-[1200px] px-5 pb-24 pt-12 focus:outline-none sm:px-8 sm:pt-20"
      >
        {children}
      </main>
      <footer className="border-t border-ink-line bg-ink">
        <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-10 px-5 py-14 sm:flex-row sm:items-start sm:justify-between sm:px-8">
          <div className="max-w-sm">
            <p className="label">AgentPort</p>
            <p className="mt-4 font-display text-[clamp(1.5rem,3vw,2rem)] leading-[1.05] tracking-[-0.02em] text-bone">
              Decisions, reasons and outcomes for the agent operations you connect.
            </p>
            <p className="mt-4 text-[13px] leading-relaxed text-bone-faint">
              Discovery is advisory; the hosted governor decides.
            </p>
          </div>
          <nav
            aria-label="Footer navigation"
            className="grid gap-x-8 gap-y-3 font-mono text-[12px] sm:grid-cols-2"
          >
            {LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-bone-dim transition-colors duration-200 ease-quint hover:text-bone"
              >
                {link.label}
              </Link>
            ))}
            <Link href="/signup" className="text-bone-dim transition-colors duration-200 ease-quint hover:text-bone">
              Get started
            </Link>
            <Link href="/login" className="text-bone-dim transition-colors duration-200 ease-quint hover:text-bone">
              Sign in
            </Link>
            <Link href="/intelligence" className="text-bone transition-colors duration-200 ease-quint hover:text-bone-faint">
              Open the preview
            </Link>
          </nav>
        </div>
        <div className="mx-auto flex w-full max-w-[1200px] flex-wrap items-center justify-between gap-3 border-t border-ink-line/70 px-5 py-6 font-mono text-[11px] uppercase tracking-[0.12em] text-bone-faint sm:px-8">
          <p>© 2026 AgentPort</p>
          <p>Draft is never live · unknown is never healthy</p>
        </div>
      </footer>
    </div>
  )
}
