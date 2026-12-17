/**
 * Business information panel — part of the Personalized to Each Business
 * four-panel visual. Shows configured business information and what the
 * business chooses to expose.
 */
export function BusinessInfoPanel() {
  return (
    <div className="rounded-[18px] border border-ap-line bg-ap-bone p-6 h-full flex flex-col">
      <div className="flex items-center gap-2 mb-4">
        <span className="w-2 h-2 rounded-full bg-ap-brand" />
        <h4 className="font-ap-display text-[16px] font-semibold leading-tight tracking-[-0.02em] text-ap-ink">
          Business information
        </h4>
      </div>
      <p className="ap-body mb-6 flex-1">
        The business chooses what to expose — profile, services, availability,
        policies and pricing. Nothing is public by default.
      </p>
      <div className="space-y-3 font-ap-mono text-[12px]">
        <div className="flex justify-between items-center border-b border-ap-line/40 pb-2 last:border-b-0 last:pb-0">
          <span className="text-ap-text-dim">Business profile</span>
          <span className="text-ap-text">Exposed</span>
        </div>
        <div className="flex justify-between items-center border-b border-ap-line/40 pb-2 last:border-b-0 last:pb-0">
          <span className="text-ap-text-dim">Services &amp; availability</span>
          <span className="text-ap-text">Exposed</span>
        </div>
        <div className="flex justify-between items-center border-b border-ap-line/40 pb-2 last:border-b-0 last:pb-0">
          <span className="text-ap-text-dim">Policies</span>
          <span className="text-ap-text">Exposed</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-ap-text-dim">Account actions</span>
          <span className="text-ap-text-faint">Not exposed</span>
        </div>
      </div>
    </div>
  )
}
