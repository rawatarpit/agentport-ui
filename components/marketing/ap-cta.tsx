/**
 * AgentPort marketing CTA block.
 * Primary + secondary CTA with consistent button language. Named action +
 * what the person gets; no vague defaults. Rectangular buttons, not pills.
 */
import Link from 'next/link'
import { TrackedCta } from '@/components/landing/tracked-cta'
import type { FunnelEventType } from '@/lib/funnel-event-types'

export function APCTA({
  primaryHref = '/intelligence',
  primaryEvent,
  primaryLabel = 'Get your Industry Intelligence Report',
  secondaryHref = '#retrieval',
  secondaryEvent,
  secondaryLabel = 'Explore AgentPort',
}: {
  primaryHref?: string
  primaryEvent: FunnelEventType
  primaryLabel?: string
  secondaryHref?: string
  secondaryEvent: FunnelEventType
  secondaryLabel?: string
}) {
  return (
    <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
      <TrackedCta
        href={primaryHref}
        event={primaryEvent}
        className="ap-btn ap-press ap-btn-primary"
      >
        {primaryLabel}
      </TrackedCta>
      <Link href={secondaryHref} className="ap-btn ap-press ap-btn-secondary">
        {secondaryLabel}
      </Link>
    </div>
  )
}

export function APCTADark({
  primaryHref = '/intelligence',
  primaryEvent,
  primaryLabel = 'Get your Industry Intelligence Report',
  secondaryHref = '#retrieval',
  secondaryEvent,
  secondaryLabel = 'Explore AgentPort',
}: {
  primaryHref?: string
  primaryEvent: FunnelEventType
  primaryLabel?: string
  secondaryHref?: string
  secondaryEvent: FunnelEventType
  secondaryLabel?: string
}) {
  return (
    <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
      <TrackedCta
        href={primaryHref}
        event={primaryEvent}
        className="ap-btn ap-press ap-btn-primary-dark"
      >
        {primaryLabel}
      </TrackedCta>
      <Link
        href={secondaryHref}
        className="ap-btn ap-press border border-white/25 bg-transparent text-white hover:border-white/50 hover:bg-white/10 hover:text-white"
      >
        {secondaryLabel}
      </Link>
    </div>
  )
}
