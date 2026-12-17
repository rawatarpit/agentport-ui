/**
 * ControlledActionShowcase — section 4 visual.
 * Alternating editorial layout: copy on the left, large action-request
 * interface + lifecycle on the right.
 * Distinguishes: request → policy check → confirmation → execution → outcome.
 * Approval is a hold, not successful execution.
 */
export function ControlledActionShowcase() {
  return (
    <div className="relative rounded-[32px] border border-ap-line bg-ap-bone shadow-card overflow-hidden p-10 sm:p-16">
      <div className="relative z-10 grid gap-16 sm:flex items-start">
        {/* Left column */}
        <div className="sm:w-1/2">
          <p className="font-ap-mono text-[12px] font-semibold uppercase tracking-[0.14em] text-ap-text-faint mb-4">
            Controlled business actions
          </p>
          <h3 className="font-ap-display text-[clamp(2rem,4vw,3rem)] font-semibold leading-tight tracking:[-0.02em] text-ap-ink mb-6">
            Let agents do more than find information.
          </h3>
          <p className="ap-body text-lg leading-relaxed text-ap-text-dim mb-10 max-w-[52ch]">
            Make selected business capabilities available to compatible AI
            agents, with the permissions and confirmation requirements you
            define.
          </p>
          <div className="space-y-5 font-ap-mono text-[13px]">
            <div className="flex items-start gap-3">
              <span className="shrink-0 mt-0.5 text-ap-brand">-</span>
              <span className="text-ap-text-dim">Expose selected business capabilities.</span>
            </div>
            <div className="flex items-start gap-3">
              <span className="shrink-0 mt-0.5 text-ap-brand">-</span>
              <span className="text-ap-text-dim">Define which requests are allowed.</span>
            </div>
            <div className="flex items-start gap-3">
              <span className="shrink-0 mt-0.5 text-ap-brand">-</span>
              <span className="text-ap-text-dim">Keep required confirmation checkpoints.</span>
            </div>
          </div>
          <p className="mt-8 text-[12px] leading-relaxed text-ap-text-faint max-w-[52ch]">
            Read operations return information without changing data. Write
            operations require confirmation before they run. An allowed
            decision is not proof that the downstream call succeeded.
          </p>
        </div>

        {/* Right column */}
        <div className="sm:w-1/2">
          {/* Action request card */}
          <div className="rounded-[20px] border border-ap-line bg-ap-bone p-6 mb-8">
            <div className="flex items-start gap-3 mb-4">
              <span className="shrink-0 mt-0.5 text-ap-brand">-</span>
              <span className="font-ap-mono text-[12px] font-semibold text-ap-ink">User asks</span>
            </div>
            <p className="text-[14px] leading-relaxed text-ap-text mb-4">
              Can you arrange a product consultation?
            </p>
            <div className="flex items-start gap-3 mb-4">
              <span className="shrink-0 mt-0.5 text-ap-brand-dark">-</span>
              <span className="font-ap-mono text-[12px] font-semibold text-ap-brand-dark">Assistant responds</span>
            </div>
            <div className="rounded-[14px] border border-ap-brand/30 bg-ap-brand/10 p-4 text-ap-bone">
              <p className="text-sm leading-relaxed mb-3">
                I can submit a consultation request using the available business capability.
              </p>
              <div className="rounded-[12px] border border-ap-amber/30 bg-ap-amber-soft p-3">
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

          {/* Lifecycle */}
          <div className="rounded-[20px] border border-ap-line bg-ap-ink p-6">
            <div className="flex items-center justify-between mb-5">
              <p className="font-ap-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ap-text-faint">
                Request lifecycle
              </p>
              <span className="rounded-full border border-ap-amber/30 bg-ap-amber-soft px-2 py-0.5 font-ap-mono text-[10px] uppercase tracking-[0.14em] text-ap-amber">
                Approval is a hold, not execution
              </span>
            </div>
            <div className="relative">
              <div className="absolute left-3 top-6 bottom-6 w-[2px] bg-ap-line" />
              {[
                { n: '01', label: 'Request', detail: 'Agent asks to carry out a capability.', tone: 'default' },
                { n: '02', label: 'Policy evaluation', detail: 'Governor checks configured rules.', tone: 'default' },
                { n: '03', label: 'Confirmation required', detail: 'Write operation is held until confirmed.', tone: 'amber' },
                { n: '04', label: 'Execution attempt', detail: 'Write runs only after confirmation.', tone: 'default' },
                { n: '05', label: 'Outcome recorded', detail: 'Result is recorded separately from the decision.', tone: 'default' },
              ].map((step, i) => {
                const toneColors = {
                  default: { bg: 'bg-ap-bone', border: 'border-ap-line', dot: 'bg-ap-text-faint' },
                  amber: { bg: 'bg-ap-amber-soft', border: 'border-ap-amber/30', dot: 'bg-ap-amber' },
                } as const
                const t = toneColors[step.tone as keyof typeof toneColors]
                const isAmber = step.tone === 'amber'
                return (
                  <div key={step.n} className="relative z-10 flex items-start gap-4">
                    <div className="relative flex-shrink-0">
                      <span className={`w-8 h-8 rounded-full flex items-center justify-center font-ap-mono text-[11px] font-semibold border-2 flex-none ${t.bg} ${t.border}`}>
                        {step.n}
                      </span>
                      {isAmber && (
                        <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-ap-amber border-2 border-ap-bone-soft" />
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="font-ap-mono text-[12px] font-semibold text-ap-ink leading-tight">{step.label}</p>
                      <p className="mt-1 text-[12px] leading-relaxed text-ap-text-dim">{step.detail}</p>
                    </div>
                    {i < 4 && (
                      <div className="absolute -left-3.5 top-8 w-[2px] h-[40px] bg-ap-line" />
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
