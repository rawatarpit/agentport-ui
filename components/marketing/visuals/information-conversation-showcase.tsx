/**
 * InformationConversationShowcase — section 3 visual.
 * Editorial two-column layout: numbered steps on the left, large AI
 * conversation interface on the right.
 */
export function InformationConversationShowcase() {
  const steps = [
    { n: '01', label: 'Business information is configured', detail: 'The business chooses what to expose — profile, services, availability, policies.' },
    { n: '02', label: 'Selected information is made accessible', detail: 'Only configured information is reachable by compatible agents; nothing is public by default.' },
    { n: '03', label: 'An AI agent requests relevant information', detail: 'A compatible agent asks a question using the configured information.' },
    { n: '04', label: 'AgentPort retrieves the configured information', detail: 'The hosted governor checks the request against configured rules before responding.' },
    { n: '05', label: 'The agent receives a grounded response', detail: 'The answer comes from configured business information — nothing private or unconfigured.' },
  ] as const

  return (
    <div className="relative rounded-[32px] border border-ap-line bg-ap-bone shadow-card overflow-hidden p-10 sm:p-16">
      <div className="relative z-10 grid gap-16 sm:flex items-start">
        {/* Left column: steps */}
        <div className="sm:w-1/3">
          <p className="font-ap-mono text-[12px] font-semibold uppercase tracking-[0.14em] text-ap-text-faint mb-4">
            Information discovery
          </p>
          <h3 className="font-ap-display text-[clamp(2rem,4vw,3rem)] font-semibold leading-tight tracking:[-0.02em] text-ap-ink mb-8">
            Give AI agents a clearer way to understand your business.
          </h3>
          <p className="ap-body text-lg leading-relaxed text-ap-text-dim mb-10 max-w-[48ch]">
            Make selected business information available to compatible AI agents,
            so they can retrieve answers directly from the information you choose
            to expose.
          </p>
          <ol className="space-y-6">
            {steps.map((step) => (
              <div key={step.n} className="flex items-start gap-4">
                <span className="shrink-0 w-10 h-10 rounded-[10px] flex items-center justify-center font-ap-mono text-[13px] font-semibold border-2 bg-ap-brand-soft text-ap-brand-dark border-ap-brand">
                  {step.n}
                </span>
                <div>
                  <p className="font-ap-mono text-[13px] font-semibold text-ap-ink leading-tight">{step.label}</p>
                  <p className="mt-2 text-[13px] leading-relaxed text-ap-text-dim">{step.detail}</p>
                </div>
              </div>
            ))}
          </ol>
        </div>

        {/* Right column: conversation */}
        <div className="sm:w-2/3">
          <div className="rounded-[24px] border border-ap-line bg-ap-bone shadow-card overflow-hidden flex flex-col h-[640px]">
            <div className="px-6 py-5 border-b border-ap-line/60 bg-ap-ink/5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-[10px] flex items-center justify-center bg-surface-muted">
                  <span className="text-[11px] font-bold text-ap-text-faint">A</span>
                </div>
                <div>
                  <p className="font-ap-mono text-[12px] font-semibold text-ap-ink leading-none">External AI assistant</p>
                  <p className="mt-0.5 text-[10px] text-ap-text-faint">Compatible agent · read-only access</p>
                </div>
              </div>
              <span className="rounded-full border border-ap-line px-3 py-1 font-ap-mono text-[10px] uppercase tracking-[0.14em] text-ap-text-faint">
                Illustrative demo
              </span>
            </div>

            <div className="flex-1 overflow-y-auto p-6 sm:p-8">
              <div className="flex flex-col gap-6 max-w-[40ch] mx-auto">
                {/* User turn */}
                <div className="flex justify-end">
                  <div className="max-w-[82%] rounded-[16px] rounded-tl-none bg-surface-muted border border-ap-line p-5 text-sm leading-relaxed text-ap-text">
                    Can you tell me whether the company offers enterprise onboarding and what the usual process looks like?
                  </div>
                </div>
                <p className="text-[11px] text-ap-text-faint font-ap-mono text-right">You · just now</p>

                {/* Assistant turn */}
                <div className="flex justify-start">
                  <div className="max-w-[90%] rounded-[16px] rounded-tr-none bg-ap-brand p-6 text-ap-bone leading-relaxed text-sm">
                    <p className="font-medium mb-4">
                      I found the enterprise onboarding information made available by the business.
                    </p>
                    <p className="mb-4">Enterprise onboarding includes:</p>
                    <ul className="list-disc list-inside space-y-3 mb-6 text-ap-bone">
                      <li>An initial requirements discussion.</li>
                      <li>A solution and implementation review.</li>
                      <li>A proposed onboarding plan.</li>
                      <li>Coordination with the relevant team.</li>
                    </ul>
                    Would you like me to submit an onboarding enquiry?
                  </div>
                </div>
                <div className="flex items-end gap-2">
                  <span className="text-[10px] text-ap-brand font-ap-mono">AgentPort</span>
                  <p className="text-[10px] text-ap-text-faint font-ap-mono">Retrieved from configured business information</p>
                </div>

                {/* Status turn */}
                <div className="flex justify-center my-4">
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-ap-line/40 bg-ink/5">
                    <span className="h-2 w-2 rounded-full bg-ap-brand" aria-hidden="true" />
                    <p className="text-[10px] font-ap-mono text-ap-text-faint uppercase tracking-[0.14em]">Read-only access · no private data exposed</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t border-ap-line bg-ap-bone p-5 sm:p-6">
              <div className="rounded-[14px] border border-ap-line bg-ap-ink p-2 sm:p-2.5 flex items-center gap-3">
                <input
                  type="text"
                  placeholder="Ask about your business information…"
                  className="w-full bg-transparent border-none outline-none text-[13px] text-ap-ink placeholder:text-ap-text-faint sm:text-sm"
                  readOnly
                  aria-label="Composer (illustrative, non-functional demo)"
                />
                <button
                  aria-label="Send (illustrative, non-functional demo)"
                  className="shrink-0 rounded-[8px] p-1.5 text-ap-text-faint hover:text-ap-brand transition-colors duration-200 disabled:opacity-50"
                  disabled
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <line x1="22" y1="2" x2="11" y2="13" />
                    <polygon points="22 2 15 22 11 13 2 9 22 2" />
                  </svg>
                </button>
              </div>
              <p className="mt-3 text-[11px] leading-relaxed text-ap-text-faint font-ap-mono">
                The assistant receives only what this business configured for
                access through AgentPort. Nothing private or unconfigured is
                automatically available.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
