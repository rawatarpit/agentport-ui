import type { ReactNode } from 'react'

/**
 * Closing CTA panel: minimal dark navy wrapper with restrained gateway geometry.
 *
 * Decorative lines are low-contrast and aria-hidden.
 */
export function ClosingCtaPanel({ children }: { children: ReactNode }) {
  return (
    <div className="relative isolate overflow-hidden rounded-[14px] border border-ap-ink-soft bg-ap-ink px-6 py-14 sm:px-10 sm:py-20">
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div className="absolute left-1/2 top-0 h-full w-[min(860px,140%)] -translate-x-1/2">
          <div className="absolute inset-x-[18%] top-[12%] bottom-[12%] border-l border-r border-ap-brand/20" />
          <div className="absolute inset-x-[32%] top-[20%] bottom-[20%] border-l border-r border-ap-brand/15" />
          <div className="absolute inset-x-[44%] top-[28%] bottom-[28%] border-l border-r border-ap-brand/10" />
          <div className="absolute left-[10%] right-[10%] top-1/2 border-t border-ap-brand/15" />
          <div className="absolute left-[20%] right-[20%] top-[28%] border-t border-white/5" />
          <div className="absolute left-[20%] right-[20%] bottom-[28%] border-t border-white/5" />
        </div>
      </div>
      <div className="relative mx-auto max-w-[64ch] text-center">{children}</div>
    </div>
  )
}
