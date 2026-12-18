import { Reveal } from '@/components/marketing/reveal'

/**
 * Request lifecycle (Section 06).
 *
 * Shows how AgentPort evaluates an agent request against business rules:
 *   1. Request received
 *   2. Policy decision
 *   3. Confirmation
 *   4. Execution attempt
 *   5. Execution outcome
 *
 * Each stage is visually distinct. Approval is a hold — it does not imply
 * execution success.
 */
export function RequestLifecycle() {
  const stages = [
    {
      n: '01',
      label: 'Request received',
      detail: 'An external AI agent submits a request through AgentPort.',
      state: 'Received',
    },
    {
      n: '02',
      label: 'Policy decision',
      detail: 'AgentPort evaluates the request against your business rules.',
      state: 'Evaluating',
    },
    {
      n: '03',
      label: 'Confirmation',
      detail: 'Allowed, refused, or held for human confirmation.',
      state: 'Hold',
    },
    {
      n: '04',
      label: 'Execution attempt',
      detail: 'Where supported, an approved request is attempted.',
      state: 'Attempted',
    },
    {
      n: '05',
      label: 'Execution outcome',
      detail: 'The result is recorded separately from the decision.',
      state: 'Recorded',
    },
  ] as const

  const stateTone = (state: string) => {
    switch (state) {
      case 'Received':
        return 'border-ap-brand-line/40 bg-ap-brand-soft text-ap-brand-dark'
      case 'Evaluating':
        return 'border-ap-line bg-white text-ap-ink'
      case 'Hold':
        return 'border-ap-amber/30 bg-ap-amber-soft text-ap-amber'
      case 'Attempted':
        return 'border-ap-line/60 bg-ap-bone/50 text-ap-text-dim'
      case 'Recorded':
        return 'border-ap-line bg-white text-ap-text-dim'
      default:
        return 'border-ap-line bg-white text-ap-text-dim'
    }
  }

  return (
    <div className="space-y-10">
      <div className="flex items-start justify-between gap-6 sm:flex-row sm:items-center">
        <div>
          <p className="font-ap-mono text-[10px] uppercase tracking-[0.14em] text-ap-text-faint">
            Request lifecycle
          </p>
          <h3 className="mt-2 font-ap-display text-[20px] font-bold leading-tight tracking-[-0.02em] text-ap-ink sm:text-[24px]">
            A request is not permission. A permission is not execution.
          </h3>
          <p className="mt-4 max-w-[46ch] text-[14px] leading-relaxed text-ap-text-dim sm:text-[15px]">
            AgentPort gives businesses a way to define how requests are
            evaluated, when confirmation is required, and what happens after a
            request is approved. Approval is a hold, not proof the downstream
            call succeeded.
          </p>
        </div>
        <p className="hidden sm:block text-[13px] leading-relaxed text-ap-text-dim italic">
          Approval does not guarantee execution success.
        </p>
      </div>

      <div className="mt-10 grid gap-5 sm:grid-cols-5">
        {stages.map((stage, i) => (
          <div key={stage.n} className="min-w-0">
            <Reveal delay={i * 90}>
              <article className="rounded-[12px] border border-ap-line bg-white p-5 sm:p-6">
                <div className="flex items-start justify-between gap-3 mb-3">
                  <span className="shrink-0 rounded-[6px] border border-ap-line bg-ap-brand-soft px-2.5 py-1 font-ap-mono text-[8px] uppercase tracking-[0.1em] text-ap-brand-dark">
                    {stage.n}
                  </span>
                  <span className={`font-ap-mono text-[8px] uppercase tracking-[0.12em] ${stateTone(stage.state)}`}>
                    {stage.state}
                  </span>
                </div>
                <p className="font-ap-display text-[13px] font-bold leading-snug text-ap-ink sm:text-[15px]">
                  {stage.label}
                </p>
                <p className="mt-2.5 max-w-[34ch] text-[12px] leading-relaxed text-ap-text-dim sm:text-[13px]">
                  {stage.detail}
                </p>
              </article>
            </Reveal>
          </div>
        ))}
      </div>
    </div>
  )
}
