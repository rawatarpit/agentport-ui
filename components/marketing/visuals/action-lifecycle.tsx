/**
 * AgentPort action lifecycle.
 * Agent request -> Policy check -> Required confirmation -> Execution -> Outcome.
 * Write operations require the applicable confirmation; an approval is not
 * automatically a successful completion.
 */
export function ActionLifecycle() {
  const stages = [
    { n: '01', label: 'Agent request', detail: 'A compatible agent asks to carry out an operation.' },
    { n: '02', label: 'Policy check', detail: 'The hosted governor evaluates the request against configured rules.' },
    { n: '03', label: 'Required confirmation', detail: 'A state-changing action is held until confirmed; it does not run while pending.' },
    { n: '04', label: 'Execution', detail: 'Only after confirmation does the governed write run.' },
    { n: '05', label: 'Outcome', detail: 'The result is recorded separately from the decision.' },
  ]

  return (
    <div className="ap-panel overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-ink-line px-5 py-4">
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ap-text-faint">
          action lifecycle
        </span>
        <span className="rounded-full border border-ink-line px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-ap-text-faint">
          Sample flow
        </span>
      </div>

      <ol className="p-5 sm:p-6">
        {stages.map((stage, i) => (
          <div key={stage.n} className="flex items-start gap-4 py-5 border-b border-ink-line/60 last:border-0">
            <span className="mt-0.5 shrink-0 font-mono text-[11px] font-semibold text-ap-brand">
              {stage.n}
            </span>
            <div>
              <p className="font-mono text-[12px] font-semibold text-ap-ink">{stage.label}</p>
              <p className="mt-1 ap-body">{stage.detail}</p>
            </div>
            {i < stages.length - 1 ? (
              <span
                aria-hidden="true"
                className="mx-auto mt-2 shrink-0 h-[1px] w-[160px] bg-ink-line/40 self-center sm:mx-0 sm:mt-0 sm:self-start"
              />
            ) : null}
          </div>
        ))}
      </ol>

      <p className="border-t border-ink-line bg-ink/5 px-5 py-3 text-[11px] leading-relaxed text-ap-text-faint mt-4">
        Read operations return information. Write operations pass confirmation and
        governance first. An allowed decision is not proof the downstream call succeeded.
      </p>
    </div>
  )
}
