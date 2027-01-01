'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { itemsForSection } from '@/lib/console-nav'
import { StatusPill } from '@/components/ui/status-pill'

export function Topbar({
  email, businessName, published, role, siteUrl,
}: {
  email: string | null
  businessName: string
  published: boolean | null
  role: string
  siteUrl: string | null
}) {
  const router = useRouter()
  const path = usePathname()
  const [signingOut, setSigningOut] = useState(false)
  const [signOutError, setSignOutError] = useState(false)
  const workspace = useRef<HTMLDetailsElement>(null)
  function close() {
    if (workspace.current) workspace.current.open = false
  }

  useEffect(() => {
    close()
    const dismiss = (event: PointerEvent) => {
      if (event.target instanceof Node && !workspace.current?.contains(event.target)) close()
    }
    document.addEventListener('pointerdown', dismiss)
    return () => document.removeEventListener('pointerdown', dismiss)
  }, [path])

  const signOut = async () => {
    if (signingOut) return
    setSigningOut(true)
    setSignOutError(false)
    try {
      const response = await fetch('/api/auth/signout', { method: 'POST' })
      if (!response.ok) throw new Error()
      router.replace('/login')
      router.refresh()
    } catch {
      setSignOutError(true)
    } finally {
      setSigningOut(false)
    }
  }

  return (
    <div className="console-topbar sticky top-0 z-30 flex min-h-[72px] items-center justify-between gap-2 border-b border-ink-line py-3 backdrop-blur-xl">
      <details ref={workspace} className="relative min-w-0"
        onBlur={event => { if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) close() }}
        onKeyDown={event => {
          if (event.key === 'Escape') {
            close()
            workspace.current?.querySelector('summary')?.focus()
          }
        }}>
        <summary className="flex cursor-pointer list-none items-center gap-2 py-2 text-sm font-semibold [&::-webkit-details-marker]:hidden">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#eaf0ff] text-[#2449bf]" aria-hidden="true">
            {businessName.trim().slice(0, 1).toUpperCase()}
          </span>
          <span className="truncate">{businessName}</span>
          <span className="hidden shrink-0 rounded-md bg-white px-2 py-1 text-xs font-medium capitalize text-bone-dim sm:block">{role}</span>
          <span aria-hidden="true" className="text-bone-dim">⌄</span>
          <span className="sr-only">Workspace settings</span>
        </summary>
        <div className="panel absolute left-0 top-full z-40 w-72 max-w-[calc(100vw-2.5rem)] space-y-1 p-3 text-sm">
          <p className="break-words border-b border-ink-line px-2 pb-3 text-xs text-bone-dim">{email} · {role}</p>
          <Link href="/select-workspace" className="block rounded-lg p-2 hover:bg-surface-muted" onClick={close}>Switch workspace</Link>
          {[...itemsForSection('workspace'), itemsForSection('research')[0]].map(item => (
            <Link key={item.href} href={item.href} className="block rounded-lg p-2 hover:bg-surface-muted" onClick={close}>{item.label}</Link>
          ))}
          {siteUrl && (
            <a className="block rounded-lg p-2 hover:bg-surface-muted" target="_blank" rel="noreferrer"
              href={/^https?:\/\//i.test(siteUrl) ? siteUrl : `https://${siteUrl}`} onClick={close}>Open site ↗</a>
          )}
          {email
            ? <button type="button" className="w-full rounded-lg p-2 text-left hover:bg-surface-muted" disabled={signingOut} onClick={signOut}>{signingOut ? 'Signing out…' : 'Sign out'}</button>
            : <Link href="/login" className="block p-2">Sign in</Link>}
          {signOutError && <p role="alert" className="px-2 py-1 text-sm text-error">Could not sign out. Try again.</p>}
        </div>
      </details>
      <Link href="/proof#applied-config" className="shrink-0" title="Check status of the applied configuration">
        <span className="mr-2 hidden text-xs text-bone-dim sm:inline">Configuration</span>
        <StatusPill tone={published === null ? 'unknown' : published ? 'ready' : 'neutral'}>
          {published === null ? 'Unknown' : published ? 'Applied' : 'Not applied'}
        </StatusPill>
      </Link>
    </div>
  )
}
