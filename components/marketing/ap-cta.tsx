import Link from 'next/link'
import { TrackedCta, type TrackedCtaEvent } from '@/components/landing/tracked-cta'

/**
 * AgentPort marketing CTA block.
 * Primary + secondary CTA with consistent button language. Named action +
 * what the person gets; no vague defaults.
 */
export function APCTA({
  primaryHref = '/intelligence',
  primaryEvent,
  primaryLabel = 'Get your Industry Intelligence Report',
  secondaryHref = '/intelligence',
  secondaryEvent,
  secondaryLabel = 'Explore AgentPort',
}: {
  primaryHref?: string
  primaryEvent: TrackedCtaEvent
  primaryLabel?: string
  secondaryHref?: string
  secondaryEvent: TrackedCtaEvent
  secondaryLabel?: string
}) {
  return (
    <div className="mt-10 flex flex-wrap items-center justify-center gap-3 sm:justify-start">
      <TrackedCta
        href={primaryHref}
        event={primaryEvent}
        className="ap-btn ap-btn-primary"
      >
        {primaryLabel}
      </TrackedCta>
      <Link href={secondaryHref} className="ap-btn ap-btn-secondary">
        {secondaryLabel}
      </Link>
    </div>
  )
}
