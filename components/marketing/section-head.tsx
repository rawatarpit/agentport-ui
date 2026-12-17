/**
 * AgentPort marketing section head.
 * Reusable section pattern: index chip, brand divider, eyebrow label,
 * heading, optional lede. Keeps every section reading as one designed piece.
 * Intentionally static: motion is reserved for specific storytelling moments,
 * not every section.
 */
export function SectionHead({
  index,
  eyebrow,
  title,
  lede,
}: {
  index: string
  eyebrow: string
  title: string
  lede?: string
}) {
  return (
    <div className="scroll-mt-24">
      <div className="flex items-center gap-4 border-t border-ap-line pt-6">
        <span className="font-ap-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ap-text-faint">
          {index}
        </span>
        <span className="h-px w-8 bg-ap-brand" aria-hidden="true" />
        <span className="ap-label">{eyebrow}</span>
      </div>
      <div className="mt-8 grid gap-5 sm:grid-cols-[1.1fr_0.9fr] sm:items-end sm:gap-12">
        <h2 className="text-balance font-ap-display text-[clamp(1.8rem,3.4vw,2.6rem)] font-semibold leading-[1.02] tracking-[-0.03em] text-ap-ink">
          {title}
        </h2>
        {lede ? <p className="ap-body sm:pb-1">{lede}</p> : null}
      </div>
    </div>
  )
}
