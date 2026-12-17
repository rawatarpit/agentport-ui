/**
 * Business control - three permission states.
 * Allowed / Requires confirmation / Refused. One unified interface with three
 * distinct states. Colour supports meaning but never carries it alone.
 */
export function GovernanceStates() {
  const states = [
    {
      name: 'Allowed',
      detail: 'Passes the configured rules and proceeds.',
      example: 'Checking availability',
      tone: 'brand',
      chip: 'border-ap-brand/40 bg-ap-brand/10 text-ap-brand-dark',
      dot: 'bg-ap-brand',
    },
    {
      name: 'Requires confirmation',
      detail: 'Held until the required confirmation is received.',
      example: 'Submit consultation request',
      tone: 'amber',
      chip: 'border-ap-amber/40 bg-ap-amber/10 text-ap-amber',
      dot: 'bg-ap-amber',
    },
    {
      name: 'Refused',
      detail: 'Not permitted under the configured rules.',
      example: 'Delete account',
      tone: 'danger',
      chip: 'border-ap-danger/40 bg-ap-danger/10 text-ap-danger',
      dot: 'bg-ap-danger',
    },
  ] as const

  return (
    <div className="rounded-[24px] border border-ap-line bg-ap-bone shadow-card overflow-hidden p-8 sm:p-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-ap-text-faint">Business control</p>
          <p className="mt-1 text-[11px] text-ap-text-dim">Illustrative sample policy</p>
        </div>
        <span className="rounded-full border border-ap-line px-3 py-1 font-ap-mono text-[10px] uppercase tracking-[0.14em] text-ap-text-faint">
          No browser approve button
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {states.map((state) => (
          <div key={state.name} className="rounded-[18px] border border-ap-line p-6">
            <div className="flex items-center gap-2 mb-3">
              <span className={`w-2 h-2 rounded-full ${state.dot}`} aria-hidden="true" />
              <span className={`font-ap-mono text-[11px] font-semibold uppercase tracking-[0.14em] ${state.tone === 'brand' ? 'text-ap-brand-dark' : state.tone === 'amber' ? 'text-ap-amber' : 'text-ap-danger'}`}>
                {state.name}
              </span>
            </div>
            <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-ap-mono text-[10px] ${state.chip}`} aria-hidden="true">
              {state.name}
            </span>
            <h4 className="mt-4 font-ap-display text-[17px] font-semibold leading-tight tracking-[-0.02em] text-ap-ink">{state.detail}</h4>
            <p className="mt-2 text-[12px] text-ap-text-dim">{state.example}</p>
          </div>
        ))}
      </div>

      <p className="mt-8 border-t border-ap-line pt-6 text-[11px] leading-relaxed text-ap-text-faint font-ap-mono max-w-[60ch]">
        Your business defines which information is available, which capabilities
        can be requested, and where confirmation is required. Approvals are
        decided through the hosted path where the credential lives - the
        console shows the queue; it has no browser approve button. A held
        request has not run.
      </p>
    </div>
  )
}
