/**
 * Personalized to Each Business — four-panel product visual.
 * Panel 1: Business information the business chooses to expose.
 * Panel 2: Information retrieval — assistant answering from configured info.
 * Panel 3: Business actions — agent requesting an available capability.
 * Panel 4: Business control — Allowed / Requires confirmation / Refused.
 */
export function PersonalizedVisual() {
  return (
    <div className="rounded-[24px] border border-ap-line bg-ap-bone shadow-card overflow-hidden p-8 sm:p-10">
      <div className="mb-8">
        <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-ap-text-faint mb-2">
          Your business. Your information. Your rules.
        </p>
        <h3 className="font-ap-display text-[20px] font-semibold leading-tight tracking-[-0.02em] text-ap-ink">
          One product, four ways it works for you
        </h3>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {/* Panel 1 — Business information */}
        <div className="rounded-[18px] border border-ap-line bg-ap-brand-soft p-6">
          <div className="flex items-center gap-2 mb-4">
            <span className="w-2 h-2 rounded-full bg-ap-brand" />
            <span className="font-ap-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ap-brand-dark">
              Business information
            </span>
          </div>
          <p className="ap-body mb-6 flex-1">
            The business chooses what to expose — profile, services,
            availability, policies and pricing. Nothing is public by default.
          </p>
          <div className="space-y-3 font-ap-mono text-[12px]">
            <div className="flex justify-between items-center border-b border-ap-brand/30 pb-2 last:border-b-0 last:pb-0">
              <span className="text-ap-text-dim">Business profile</span>
              <span className="flex items-center gap-1.5 text-ap-brand-dark">
                <span className="w-2 h-2 rounded-full bg-ap-brand" /> Exposed
              </span>
            </div>
            <div className="flex justify-between items-center border-b border-ap-brand/30 pb-2 last:border-b-0 last:pb-0">
              <span className="text-ap-text-dim">Services &amp; availability</span>
              <span className="flex items-center gap-1.5 text-ap-brand-dark">
                <span className="w-2 h-2 rounded-full bg-ap-brand" /> Exposed
              </span>
            </div>
            <div className="flex justify-between items-center border-b border-ap-brand/30 pb-2 last:border-b-0 last:pb-0">
              <span className="text-ap-text-dim">Policies</span>
              <span className="flex items-center gap-1.5 text-ap-brand-dark">
                <span className="w-2 h-2 rounded-full bg-ap-brand" /> Exposed
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-ap-text-dim">Account actions</span>
              <span className="text-ap-text-faint">Not exposed</span>
            </div>
          </div>
        </div>

        {/* Panel 2 — Information retrieval */}
        <div className="rounded-[18px] border border-ap-line bg-ap-bone p-6">
          <div className="flex items-center gap-2 mb-4">
            <span className="w-2 h-2 rounded-full bg-ap-brand" />
            <span className="font-ap-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ap-brand-dark">
              Information retrieval
            </span>
          </div>
          <div className="rounded-[14px] border border-ap-line bg-surface-muted p-4 mb-4">
            <p className="text-sm leading-relaxed text-ap-text mb-2">
              Can you tell me whether the company offers enterprise onboarding
              and what the usual process looks like?
            </p>
            <p className="text-[11px] text-ap-text-faint font-ap-mono text-right">You · just now</p>
          </div>
          <div className="rounded-[14px] border border-ap-brand/30 bg-ap-brand/10 p-4 text-ap-bone">
            <p className="text-sm leading-relaxed mb-2">
              I found the enterprise onboarding information made available by
              the business. Enterprise onboarding includes an initial
              requirements discussion, a solution review, a proposed plan, and
              team coordination.
            </p>
            <p className="text-[10px] text-ap-brand font-ap-mono uppercase tracking-[0.14em] mb-1">
              AgentPort
            </p>
            <p className="text-[10px] text-ap-text-faint font-ap-mono">
              Retrieved from configured business information
            </p>
          </div>
        </div>

        {/* Panel 3 — Business actions */}
        <div className="rounded-[18px] border border-ap-line bg-ap-bone p-6">
          <div className="flex items-center gap-2 mb-4">
            <span className="w-2 h-2 rounded-full bg-ap-brand" />
            <span className="font-ap-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ap-brand-dark">
              Business actions
            </span>
          </div>
          <div className="rounded-[14px] border border-ap-line bg-surface-muted p-4 mb-4">
            <p className="text-sm leading-relaxed text-ap-text mb-2">
              Can you arrange a product consultation?
            </p>
            <p className="text-[11px] text-ap-text-faint font-ap-mono text-right">You · just now</p>
          </div>
          <div className="rounded-[14px] border border-ap-brand/30 bg-ap-brand/10 p-4 text-ap-bone">
            <p className="text-sm leading-relaxed mb-2">
              I can submit a consultation request using the available business
              capability.
            </p>
            <div className="mt-4 rounded-[12px] border border-ap-amber/30 bg-ap-amber-soft p-3">
              <p className="font-ap-mono text-[11px] font-semibold text-ap-amber mb-1">
                Action: Request consultation
              </p>
              <p className="font-ap-mono text-[11px] text-ap-text-dim mb-1">
                Requested date: Illustrative
              </p>
              <p className="font-ap-mono text-[11px] text-ap-text-dim">
                Status: Awaiting required confirmation
              </p>
            </div>
          </div>
        </div>

        {/* Panel 4 — Business control */}
        <div className="rounded-[18px] border border-ap-line bg-ap-bone p-6">
          <div className="flex items-center gap-2 mb-4">
            <span className="w-2 h-2 rounded-full bg-ap-brand" />
            <span className="font-ap-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ap-brand-dark">
              Business control
            </span>
          </div>
          <div className="space-y-3 font-ap-mono text-[12px]">
            <div className="flex items-center gap-2 border-b border-ap-line/40 pb-3 last:border-b-0 last:pb-0">
              <span className="w-2 h-2 rounded-full bg-ap-brand" />
              <span className="text-ap-brand-dark">Allowed</span>
              <span className="ml-auto text-[10px] text-ap-text-faint">Passes configured rules</span>
            </div>
            <div className="flex items-center gap-2 border-b border-ap-line/40 pb-3 last:border-b-0 last:pb-0">
              <span className="w-2 h-2 rounded-full bg-ap-amber" />
              <span className="text-ap-amber">Requires confirmation</span>
              <span className="ml-auto text-[10px] text-ap-text-faint">Held until confirmed</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-ap-text-faint" />
              <span className="text-ap-text-faint">Refused</span>
              <span className="ml-auto text-[10px] text-ap-text-faint">Not permitted under rules</span>
            </div>
          </div>
          <p className="mt-5 ap-body text-[12px]">
            The business defines what is available, which capabilities can be
            requested, and where confirmation is required.
          </p>
          <div className="mt-6 rounded-[14px] border border-ap-line bg-ap-ink/5 p-4">
            <ul className="space-y-3 font-ap-mono text-[12px]">
              <li className="flex items-start gap-2">
                <span className="shrink-0 mt-0.5 text-ap-brand">-</span>
                <div>
                  <p className="font-semibold text-ap-text-dim">Shared tier</p>
                  <p className="mt-0.5 text-ap-text">Payloads are in transit</p>
                </div>
              </li>
              <li className="flex items-start gap-2">
                <span className="shrink-0 mt-0.5 text-ap-text-faint">-</span>
                <div>
                  <p className="font-semibold text-ap-text-dim">Enterprise tier</p>
                  <p className="mt-0.5 text-ap-text">aggregates only</p>
                </div>
              </li>
            </ul>
            <p className="mt-3 text-[11px] leading-relaxed text-ap-text-faint">
              {`Never persisted in either tier: CVV, passwords, API keys, raw credentials.`}
            </p>
            <p className="mt-2 text-[11px] leading-relaxed text-ap-text-faint">
              Activity is read from your own rows through row-level security.
              With no push, the answer is unknown, not zero. Approvals are
              decided through the hosted path where the credential lives; the
              console has no browser approve button.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
