/**
 * Business connection / installation visual.
 * Three connected panels: repository connection → AgentPort installation →
 * configuration of information and capabilities. Realistic, business-facing;
 * no invented code or fake credentials.
 */
export function InstallVisual() {
  const panels = [
    {
      n: '01',
      title: 'Connect your repository',
      body: 'Install the AgentPort GitHub App on a selected repository with least-privilege scopes: repository contents and pull requests (write), plus checks and metadata (read). Merchant-revocable at any time.',
      tag: 'GitHub',
    },
    {
      n: '02',
      title: 'Install AgentPort',
      body: 'One pull request lands the discovery package. Your merge is review and adoption, not enforcement. The installed package makes no decisions.',
      tag: 'Install PR',
    },
    {
      n: '03',
      title: 'Configure access',
      body: 'Choose the business information and selected capabilities compatible AI agents can request. Drafts stay drafts until approved through the hosted path.',
      tag: 'Configure',
    },
  ] as const

  return (
    <div className="rounded-[24px] border border-ap-line bg-ap-bone shadow-card overflow-hidden p-8 sm:p-12">
      <div className="flex items-center gap-3 sm:flex-col sm:items-start gap-8">
        {panels.map((panel, i) => (
          <div key={panel.n} className="flex items-start gap-4 sm:flex-col sm:items-start w-full sm:w-1/3">
            <div className="shrink-0 w-10 h-10 rounded-[8px] flex items-center justify-center font-ap-mono text-[13px] font-semibold border-2 bg-ap-brand-soft text-ap-brand-dark border-ap-brand flex-none">
              {panel.n}
            </div>
            <div>
              <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-ap-text-faint">{panel.tag}</p>
              <h3 className="mt-1 font-ap-display text-[19px] font-semibold leading-tight tracking-[-0.02em] text-ap-ink">{panel.title}</h3>
              <p className="mt-2 ap-body">{panel.body}</p>
            </div>
            {i < panels.length - 1 ? (
              <div className="w-[40px] h-[2px] bg-ap-line mx-2 sm:mx-0 sm:my-3 sm:w-full sm:h-[2px] relative">
                <div className="absolute left-0 top-0 h-full w-full bg-ap-brand" />
              </div>
            ) : null}
          </div>
        ))}
      </div>

      {/* Configuration preview panel */}
      <div className="mt-10 rounded-[20px] border border-ap-line bg-ap-ink p-7">
        <div className="flex items-center justify-between mb-5">
          <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-ap-text-faint">Configuration preview</p>
          <span className="w-2 h-2 rounded-full bg-ap-brand" />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { label: 'Business information', state: 'Exposed', tone: 'text-ap-brand', chip: 'bg-ap-brand/10 border-ap-brand/30 text-ap-brand-dark' },
            { label: 'Consultation requests', state: 'Requires confirmation', tone: 'text-ap-amber', chip: 'bg-ap-amber-soft border-ap-amber/30 text-ap-amber' },
            { label: 'Account actions', state: 'Not exposed', tone: 'text-ap-text-faint', chip: 'border-ap-line/40 bg-ap-ink/10 text-ap-text-faint' },
          ].map((item) => (
            <div key={item.label} className="rounded-[14px] border p-4">
              <div className="flex justify-between items-baseline mb-2">
                <p className="font-ap-mono text-[12px] font-semibold text-ap-ink">{item.label}</p>
                <span className={`rounded-full px-2.5 py-0.5 font-ap-mono text-[10px] ${item.chip}`}>{item.state}</span>
              </div>
              <p className="text-[11px] text-ap-text-dim">{item.tone === 'text-ap-brand' ? 'Readable by compatible agents' : item.tone === 'text-ap-amber' ? 'Held until confirmed' : 'Not available to agents'}</p>
            </div>
          ))}
        </div>
        <p className="mt-6 text-[11px] leading-relaxed text-ap-text-faint font-ap-mono">
          You choose what is exposed. Nothing is public by default. Write
          operations require confirmation before they run.
        </p>
      </div>
    </div>
  )
}
