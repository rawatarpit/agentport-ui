/**
 * Closing CTA panel: a wide light panel with concentric ring decoration, the
 * same composition the reference uses to close the page.
 *
 * The rings are decoration only. They carry no meaning and no data.
 */
export function ClosingCtaPanel({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative isolate overflow-hidden rounded-[20px] border border-ap-line bg-ap-bone px-6 py-14 sm:px-10 sm:py-20">
      <div className="pointer-events-none absolute inset-0 -z-10 flex items-center justify-center" aria-hidden="true">
        <span className="absolute h-[560px] w-[560px] rounded-full border border-ap-line/70" />
        <span className="absolute h-[780px] w-[780px] rounded-full border border-ap-line/60" />
        <span className="absolute h-[1000px] w-[1000px] rounded-full border border-ap-line/50" />
      </div>
      <div className="relative mx-auto max-w-[64ch] text-center">{children}</div>
    </div>
  )
}
