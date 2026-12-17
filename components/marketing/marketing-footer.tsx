/**
 * MarketingFooter — minimal site footer.
 * Logo, description, minimal navigation, and copyright.
 */
import Link from 'next/link'
import { AgentPortLogo } from '@/components/brand/agentport-logo'

export const LINKS: ReadonlyArray<{ href: string; label: string }> = [
  { href: '#actions', label: 'Product' },
  { href: '/intelligence', label: 'Industry Intelligence' },
] as const

export function MarketingFooter() {
  return (
    <footer className="border-t border-ink-line bg-ink">
      <div className="mx-auto flex w-full max-w-[1320px] flex-col gap-10 px-5 py-14 sm:flex-row sm:items-start sm:justify-between sm:px-8">
        <div className="max-w-sm">
          <p className="label">AgentPort</p>
          <p className="mt-4 font-display text-[clamp(1.5rem,3vw,2rem)] leading-[1.05] tracking-[-0.02em] text-bone">
            Make your business accessible to AI agents.
          </p>
          <p className="mt-4 text-[13px] leading-relaxed text-bone-faint">
            Your business information. Your available actions. Your control.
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
            Industry Intelligence
          </Link>
        </nav>
        <div className="mx-auto flex w-full max-w-[1320px] flex-wrap items-center justify-between gap-3 border-t border-ink-line/70 px-5 py-6 font-mono text-[11px] uppercase tracking-[0.12em] text-bone-faint sm:px-8">
          <p>© 2026 AgentPort</p>
          <p>Draft is never live · unknown is never healthy</p>
        </div>
      </div>
    </footer>
  )
}
