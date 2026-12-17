/**
 * AgentPort marketing section head.
 * Reusable section pattern: index chip, brand divider, eyebrow label,
 * heading, optional lede. Keeps every section reading as one designed piece.
 * Intentionally static: motion is reserved for specific storytelling moments
 * (hero, installation, retrieval, actions, governance, analytics), not every
 * section.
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
      <div className="flex items-center gap-4 border-t border-ink-line pt-6">
        <span className="font-mono text-[12px] uppercase tracking-[0.12em] text-ap-text-faint">
          {index}
        </span>
        <span className="h-px w-8 bg-ap-brand" aria-hidden="true" />
        <span className="ap-label">{eyebrow}</span>
      </div>
      <div className="mt-8 grid gap-6 sm:grid-cols-[1.08fr_0.92fr] sm:items-end sm:gap-14">
        <h2 className="text-balance font-ap-display text-[clamp(1.9rem,3.6vw,2.75rem)] font-semibold leading-[1.02] tracking-[-0.035em] text-ap-ink">
          {title}
        </h2>
        {lede ? <p className="ap-body sm:pb-1">{lede}</p> : null}
      </div>
    </div>
  )
}
