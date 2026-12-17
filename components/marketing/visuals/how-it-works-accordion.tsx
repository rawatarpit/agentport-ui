/**
 * HowItWorksAccordion — section 3 left column.
 * Vertically stacked accordion: five steps explaining how AgentPort works.
 */
export function HowItWorksAccordion() {
  const steps = [
    {
      n: '01',
      label: 'Connect your business',
      detail: 'Configure the business information and capabilities you want to expose.',
    },
    {
      n: '02',
      label: 'Define what agents can access',
      detail: 'Choose which information can be retrieved and which capabilities can be requested.',
    },
    {
      n: '03',
      label: 'Receive agent requests',
      detail: 'Compatible agents discover configured access points and request information or actions.',
    },
    {
      n: '04',
      label: 'Apply your business rules',
      detail: 'Requests are evaluated against your configured policies — allow, hold, or refuse.',
    },
    {
      n: '05',
      label: 'Measure what happens',
      detail: 'Understand retrieval, discovery, read/write requests, approvals, refusals and outcomes.',
    },
  ] as const

  return (
    <div className="sm:w-1/3">
      <p className="font-ap-mono text-[12px] font-semibold uppercase tracking-[0.14em] text-ap-text-faint mb-4">
        How it works
      </p>
      <h3 className="font-ap-display text-[clamp(2rem,4vw,3rem)] font-semibold leading-tight tracking:[-0.02em] text-ap-ink mb-8">
        A business access layer for AI agents.
      </h3>
      <p className="ap-text-lg leading-relaxed text-ap-text-dim mb-10 max-w-[48ch]">
        AgentPort gives compatible AI agents a structured way to discover
        selected business information and request available capabilities.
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
  )
}
