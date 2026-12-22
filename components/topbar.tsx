'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { AgentPortLogo } from '@/components/brand/agentport-logo'
import { ThemeToggle } from '@/components/theme-toggle'
import { StatusPill } from '@/components/ui/status-pill'
function externalHref(url: string): string {
  return /^https?:\/\//i.test(url) ? url : `https://${url}`
}

/**
 * Slim topbar: the workspace, its honest state, and the one action that moves
 * it forward. The page owns the detail; the topbar never repeats a checklist.
 * Sign-out stays visible because it is the action people need fastest when
 * something is wrong. Publish state shows once here, never as a health claim.
 */
export function Topbar({
  email,
  businessName,
  published,
  role,
  siteUrl,
}: {
  email: string | null
  businessName: string
  published: boolean | null
  role: string
  siteUrl: string | null
}) {
  const router = useRouter()

  const signOut = async () => {
    await fetch('/api/auth/signout', { method: 'POST' })
    router.push('/login')
    router.refresh()
  }

  return (
    <div className="sticky top-0 z-30 flex min-h-16 items-center justify-between gap-4 border-b border-ink-line bg-ink/90 py-3 backdrop-blur-xl">
      <div className="flex min-w-0 items-center gap-3">
        <span className="shrink-0 md:hidden">
          <AgentPortLogo size={28} markOnly />
        </span>
        <div className="min-w-0">
          <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-bone-faint">Workspace</p>
          <div className="mt-0.5 flex min-w-0 items-center gap-2"><p className="truncate text-[14px] font-medium text-bone">{businessName}</p><span className="hidden rounded-full border border-ink-line px-2 py-0.5 font-sans text-[9px] font-semibold uppercase tracking-[0.12em] text-bone-faint sm:inline-flex">{role}</span></div>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
        <span className="hidden sm:inline-flex">
          {published === null ? (
            <StatusPill tone="unknown">Unknown</StatusPill>
          ) : (
            <StatusPill tone={published ? 'ready' : 'neutral'}>
              {published ? 'Applied' : 'Not applied'}
            </StatusPill>
          )}
        </span>
        <div className="hidden w-20 sm:block">
          <ThemeToggle />
        </div>
        {email ? (
          <>
            {published === null ? (
              <Link href="/go-live" className="btn btn-sm btn-primary">
                Check status
              </Link>
            ) : published && siteUrl ? (
              <a href={externalHref(siteUrl)} target="_blank" rel="noreferrer" className="btn btn-sm">
                Open site
              </a>
            ) : published ? (
              <Link href="/go-live#verify" className="btn btn-sm btn-primary">
                Verify
              </Link>
            ) : (
              <Link href="/go-live" className="btn btn-sm btn-primary">
                Go live
              </Link>
            )}
            <Link href="/select-workspace" className="btn btn-sm btn-quiet hidden lg:inline-flex">
              Switch workspace
            </Link>
            <button type="button" className="btn btn-sm btn-quiet px-2.5 sm:px-3.5" onClick={signOut} title={email ?? undefined}>
              <span className="hidden sm:inline">Sign out</span><span className="sm:hidden" aria-hidden="true">↪</span>
            </button>
          </>
        ) : (
          <Link href="/login" className="btn btn-sm btn-primary">
            Sign in
          </Link>
        )}
      </div>
    </div>
  )
}
