/**
 * Action request lifecycle.
 * Connected progression: request → policy check → confirmation → execution →
 * outcome. Approval is a hold, not successful execution. Amber = awaiting
 * confirmation; green = permitted/completed; red = refused.
 */
export function ActionLifecycle() {
  const stages = [
    {
      n: '01',
      label: 'Agent request',
      detail: 'A compatible agent asks to carry out a configured capability.',
      tone: 'default',
    },
    {
      n: '02',
      label: 'Policy check',
      detail: 'AgentPort evaluates the request against the business&apos;s configured rules.',
      tone: 'default',
    },
    {
      n: '03',
      label: 'Required confirmation',
      detail: 'A write operation is held until confirmed. It does not run while pending.',
      tone: 'amber',
    },
    {
      n: '04',
      label: 'Execution',
      detail: 'Only after confirmation does the governed write run.',
      tone: 'default',
    },
    {
      n: '05',
      label: 'Outcome',
      detail: 'The result is recorded separately from the decision.',
      tone: 'default',
    },
  ] as const

  const toneMap = {
    default: { bg: 'bg-ap-bone', border: 'border-ap-line', dot: 'bg-ap-text-faint', text: 'text-ap-text-faint' },
    amber: { bg: 'bg-ap-amber-soft', border: 'border-ap-amber/30', dot: 'bg-ap-amber', text: 'text-ap-amber' },
  } as const

  return (
    <div className="rounded-[24px] border border-ap-line bg-ap-bone shadow-card overflow-hidden p-8 sm:p-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-ap-text-faint">Action request lifecycle</p>
          <p className="mt-1 text-[11px] text-ap-text-dim">Illustrative sample flow</p>
        </div>
        <span className="rounded-full border border-ap-amber/30 bg-ap-amber-soft px-3 py-1 font-ap-mono text-[10px] uppercase tracking-[0.14em] text-ap-amber">
          Write operations require confirmation
        </span>
      </div>

      <div className="relative">
        <div className="absolute left-3 top-6 bottom-6 w-[2px] bg-ap-line" />
        {stages.map((stage, i) => {
          const t = toneMap[stage.tone]
          const isAmber = stage.tone === 'amber'
          return (
            <div key={stage.n} className="relative z-10 flex items-start gap-4">
              <div className="relative flex-shrink-0">
                <span className={`w-8 h-8 rounded-full flex items-center justify-center font-ap-mono text-[11px] font-semibold border-2 flex-none ${t.bg} ${t.border}`}>
                  {stage.n}
                </span>
                {isAmber && (
                  <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-ap-amber border-2 border-ap-bone-soft" />
                )}
              </div>
              <div className="flex-1">
                <p className="font-ap-mono text-[12px] font-semibold text-ap-ink leading-tight">{stage.label}</p>
                <p className="mt-1 ap-body">{stage.detail}</p>
              </div>
              {i < stages.length - 1 && (
                <div className="absolute -left-3.5 top-8 w-[2px] h-[40px] bg-ap-line" />
              )}
            </div>
          )
        })}
      </div>

      <p className="mt-8 border-t border-ap-line pt-6 text-[11px] leading-relaxed text-ap-text-faint font-ap-mono">
        Read operations return information without changing data. Write
        operations require confirmation before they run. An allowed decision is
        not proof that the downstream call succeeded - the outcome is recorded
        after the call.
      </p>
    </div>
  )
}
