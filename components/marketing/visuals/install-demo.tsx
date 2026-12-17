/**
 * AgentPort GitHub installation demonstration.
 * Three steps: connect repository, install AgentPort, configure what to expose.
 * Business-facing language; no manifest/schema/adapter jargon.
 */
export function InstallDemo() {
  const steps = [
    {
      n: '01',
      title: 'Connect your repository',
      body: 'Install AgentPort on GitHub with least-privilege scopes: repository contents and pull requests, plus checks and metadata read.',
    },
    {
      n: '02',
      title: 'Install AgentPort',
      body: 'One pull request lands the discovery package. Your merge is review and adoption, not enforcement.',
    },
    {
      n: '03',
      title: 'Configure access',
      body: 'Choose the business information and selected operations you want AI agents to be able to request.',
    },
  ]

  return (
    <div className="ap-panel-strong overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-ink-line px-5 py-4">
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ap-text-faint">
          installation demonstration
        </span>
        <span className="rounded-full border border-ink-line px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-ap-text-faint">
          Sample flow
        </span>
      </div>

      <ol className="grid gap-0 divide-y divide-ink-line/70 p-5 sm:p-6">
        {steps.map((step, i) => (
          <li key={step.n} className="p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="font-display text-[28px] font-semibold leading-none tracking-[-0.04em] text-ap-text-faint">
                {step.n}
              </span>
              <span className="font-mono text-[11px] text-ap-brand">Step {i + 1}</span>
            </div>
            <p className="mt-4 font-ap-display text-[19px] font-semibold tracking-[-0.02em] text-ap-ink leading-tight">
              {step.title}
            </p>
            <p className="mt-2 ap-body">{step.body}</p>
            {i < steps.length - 1 ? (
              <span
                aria-hidden="true"
                className="mt-6 block h-[1px] w-[40px] bg-ink-line sm:mt-8 sm:w-[60px]"
              />
            ) : null}
          </li>
        ))}
      </ol>

      <p className="border-t border-ink-line bg-ink/5 px-5 py-3 text-[11px] leading-relaxed text-ap-text-faint mt-4">
        A published discovery file grants no permission and guarantees no discovery. Drafts stay drafts until
        approved and served through the hosted path. Revocation is immediate and silent.
      </p>
    </div>
  )
}
