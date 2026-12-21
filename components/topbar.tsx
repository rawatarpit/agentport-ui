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
    <div className="sticky top-0 z-30 flex min-h-14 items-center justify-between gap-3 border-b border-ink-line bg-ink/90 py-2.5 backdrop-blur-xl">
      <div className="flex min-w-0 items-center gap-2.5">
        <span className="shrink-0 md:hidden">
          <AgentPortLogo size={28} markOnly />
        </span>
        <div className="min-w-0">
          <p className="truncate text-[13px] font-medium text-bone">
            {businessName}
            <span className="ml-2 font-sans text-[10.5px] font-semibold uppercase tracking-[0.12em] text-bone-faint">
              {role}
            </span>
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <span className="hidden sm:inline-flex">
          {published === null ? (
            <StatusPill tone="unknown">Unknown</StatusPill>
          ) : (
            <StatusPill tone={published ? 'ready' : 'neutral'}>
              {published ? 'Applied' : 'Not applied'}
            </StatusPill>
          )}
        </span>
        <div className="w-24">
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
            <Link href="/select-workspace" className="btn btn-sm btn-quiet hidden sm:inline-flex">
              Workspace
            </Link>
            <button type="button" className="btn btn-sm btn-quiet" onClick={signOut}>
              Sign out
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
