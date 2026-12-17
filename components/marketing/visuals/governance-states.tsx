/**
 * AgentPort governance states.
 * Allowed / Requires review / Refused. Shows the difference between approval
 * and successful execution. No browser approve button.
 */
export function GovernanceStates() {
  const states = [
    {
      tone: 'allow' as const,
      label: 'Allowed',
      detail: 'Passes policy. Executes through the governed path.',
      badge: 'ALLOW',
    },
    {
      tone: 'held' as const,
      label: 'Requires review',
      detail: 'Held for confirmation. Does not run while approval is pending.',
      badge: 'HELD',
    },
    {
      tone: 'deny' as const,
      label: 'Refused',
      detail: 'Blocked with a reason, recorded and checked before holds.',
      badge: 'REFUSED',
    },
  ]

  return (
    <div className="ap-panel overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-ink-line px-5 py-4">
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ap-text-faint">
          permission and approval
        </span>
        <span className="rounded-full border border-ink-line px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-ap-text-faint">
          Sample policy
        </span>
      </div>

      <div className="grid gap-4 p-5 sm:p-6 sm:grid-cols-3">
        {states.map((state) => (
          <div key={state.label} className="border border-ink-line/60 rounded-[22px] p-4">
            <div className="flex items-center gap-2">
              <span className={`rounded-full px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] ${state.tone === 'allow' ? 'border-verdant/40 bg-verdant/10 text-verdant' : state.tone === 'held' ? 'border-amber/40 bg-amber/10 text-amber' : 'border-rust/40 bg-rust/10 text-rust'}`}>
                {state.badge}
              </span>
            </div>
            <p className="mt-3 font-mono text-[12px] font-semibold text-ap-ink">{state.label}</p>
            <p className="mt-1 ap-body">{state.detail}</p>
          </div>
        ))}
      </div>

      <p className="border-t border-ink-line bg-ink/5 px-5 py-3 text-[11px] leading-relaxed text-ap-text-faint mt-4">
        Approvals are decided through the hosted path where the credential lives.
        The console shows the queue; it has no browser approve button. A held
        request has not run, and an allowed decision is not proof of success.
      </p>
    </div>
  )
}
