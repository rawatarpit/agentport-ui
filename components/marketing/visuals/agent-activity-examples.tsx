/**
 * AgentActivityExamples — section 2 visual.
 * Two-column layout: copy on left, large question-activity cards on right.
 * Illustrative questions — not live metrics.
 */
export function AgentActivityExamples() {
  const questions = [
    {
      q: 'Does this business offer enterprise onboarding?',
      a: 'What services are available?',
    },
    {
      q: 'Can I request a consultation?',
      a: 'How does the onboarding process work?',
    },
    {
      q: 'What information is needed to get started?',
      a: 'Are you open on weekends?',
    },
  ] as const

  return (
    <div className="relative rounded-[32px] border border-ap-line bg-ap-bone shadow-card overflow-hidden p-10 sm:p-14">
      <div className="relative z-10 grid gap-24 sm:flex items-start">
        {/* Left: copy */}
        <div className="sm:w-1/2">
          <p className="font-ap-display text-[clamp(2rem,4vw,3rem)] font-semibold leading-tight tracking:[-0.02em] text-ap-ink mb-6">
            AI agents are starting to interact with businesses.
          </p>
          <p className="ap-text-lg leading-relaxed text-ap-text-dim mb-8 max-w-[52ch]">
            People are using AI assistants to discover businesses, compare
            services, retrieve information and make requests. AgentPort gives
            businesses a way to participate in these interactions.
          </p>
          <p className="ap-text-sm text-ap-text-faint">
            Your business information should be understandable and accessible
            when an AI agent comes looking for it.
          </p>
          <p className="mt-8 font-ap-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ap-text-faint">
            Illustrative examples - not live metrics
          </p>
        </div>

        {/* Right: question cards */}
        <div className="sm:w-1/2 grid gap-6 sm:grid-cols-2">
          {questions.map((qa, i) => (
            <div key={i} className="rounded-[20px] border border-ap-line bg-ap-ink p-6 group hover:bg-ap-ink/5 transition-colors duration-200">
              <div className="flex items-start gap-3 mb-4">
                <span className="shrink-0 w-8 h-8 rounded-[10px] flex items-center justify-center font-ap-mono text-[11px] font-semibold border-2 bg-ap-brand-soft text-ap-brand-dark border-ap-brand">
                  Q{i + 1}
                </span>
                <span className="font-ap-mono text-[12px] font-semibold text-ap-ink">
                  Agent asks
                </span>
              </div>
              <p className="text-[14px] leading-relaxed text-ap-text mb-3">{qa.q}</p>
              <div className="rounded-[12px] border border-ap-brand/30 bg-ap-brand/10 p-3">
                <p className="text-[12px] leading-relaxed text-ap-bone">{qa.a}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
