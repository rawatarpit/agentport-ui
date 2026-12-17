import Link from 'next/link'
import { AgentPortLogo } from '@/components/brand/agentport-logo'
import { ThemeToggle } from '@/components/theme-toggle'

/** The canonical public IA — compact: logo, Product, Intelligence, CTA. */
export const LINKS: ReadonlyArray<{ href: string; label: string }> = [
  { href: '#actions', label: 'Product' },
  { href: '/intelligence', label: 'Industry Intelligence' },
] as const

const LINK_CLASS =
  'rounded-[8px] px-3 py-2 font-sans text-[13px] font-medium text-bone-dim transition-[transform,background-color,color] duration-200 ease-quint hover:bg-surface-muted hover:text-bone active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/70'

/**
 * Minimal public header: logo, section links, and the primary CTA.
 * The links are the same two destinations the public IA defines, so the
 * header and the homepage section anchors cannot drift apart.
 */
export function SiteNav() {
  return (
    <header className="sticky top-0 z-40 border-b border-ink-line/60 bg-ink/90 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-[1200px] items-center justify-between gap-3 px-5 py-3 sm:px-8">
        <Link href="/home" aria-label="AgentPort home" className="shrink-0">
          <AgentPortLogo size={28} />
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-1 lg:flex">
          {LINKS.map((link) => (
            <Link key={link.href} href={link.href} className={LINK_CLASS}>
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden w-[92px] sm:block">
            <ThemeToggle />
          </div>
          <Link href="/login" className="btn btn-quiet btn-sm hidden px-3 py-1.5 sm:inline-flex">
            Sign in
          </Link>
          <Link href="/signup" className="btn btn-sm hidden px-3 py-1.5 sm:inline-flex">
            Get started
          </Link>
          <Link href="/intelligence" className="btn btn-primary btn-sm hidden px-3 py-1.5 sm:inline-flex">
            Get your Industry Report
          </Link>

          <details className="relative lg:hidden">
            <summary
              aria-label="Open navigation menu"
              className={`${LINK_CLASS} inline-flex cursor-pointer list-none items-center border border-ink-line [&::-webkit-details-marker]:hidden`}
            >
              Menu
            </summary>
            <nav
              aria-label="Mobile navigation"
              className="absolute right-0 top-full mt-2 w-[min(18rem,calc(100vw-2.5rem))] rounded-[8px] border border-ink-line bg-ink-soft p-2 shadow-card"
            >
              <ul className="space-y-0.5">
                <li className="border-t border-ink-line pt-1.5">
                  <Link href="/login" className={`${LINK_CLASS} block`}>
                    Sign in
                  </Link>
                </li>
                <li>
                  <Link href="/signup" className={`${LINK_CLASS} block`}>
                    Get started
                  </Link>
                </li>
                <li>
                  <Link href="/intelligence" className={`${LINK_CLASS} block text-ring`}>
                    Get your Industry Report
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
