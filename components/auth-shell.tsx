import type { ReactNode } from 'react'
import Link from 'next/link'
import { AgentPortLogo } from '@/components/brand/agentport-logo'

export function AuthFrame({ children }: { children: ReactNode }) {
  return (
    <main className="auth-frame grid min-h-dvh bg-white lg:grid-cols-[minmax(0,1fr)_minmax(480px,1fr)]">
      <div className="auth-art hidden lg:block" aria-hidden="true" />
      <div className="flex min-w-0 flex-col px-6 sm:px-12">
        <header className="flex items-center justify-between gap-4 py-6 sm:py-8">
          <Link href="/home" aria-label="AgentPort home"><AgentPortLogo size={38} /></Link>
          <Link href="/home" className="text-sm font-medium text-bone-dim hover:text-ring">Back to site</Link>
        </header>
        {children}
      </div>
    </main>
  )
}

export function AuthShell({
  title, lede, children, footer,
}: {
  title: string
  lede?: string
  children: ReactNode
  footer?: ReactNode
}) {
  return (
    <div className="mx-auto flex w-full max-w-[400px] flex-1 flex-col justify-center pb-16 pt-8 sm:pb-24">
      <h1 className="text-[32px] font-semibold leading-tight tracking-[-0.045em] sm:text-[38px]">{title}</h1>
      {lede && <p className="mt-3 text-[15px] leading-relaxed text-bone-dim">{lede}</p>}
      <div className="mt-8 space-y-5">{children}</div>
      {footer && <div className="mt-7 border-t border-ink-line pt-5 text-sm text-bone-dim">{footer}</div>}
    </div>
  )
}

export function FieldError({ children, id }: { children: ReactNode; id?: string }) {
  return (
    <p id={id} role="alert" className="rounded-lg border border-error/20 bg-error/[0.05] px-4 py-3 text-sm text-error">
      {children}
    </p>
  )
}
