import { Reveal } from '@/components/marketing/reveal'

/**
 * Business bento: four product panels showing control, answers, capabilities, and rules.
 *
 * Illustrative only. No live data and no implied universal support.
 */
export function BusinessBento() {
  return (
    <div className="grid gap-5 md:grid-cols-2">
      <Reveal delay={0} className="min-w-0">
        <article className="h-full rounded-[14px] border border-ap-line bg-white p-6 sm:p-7">
          <p className="font-ap-mono text-[10px] uppercase tracking-[0.14em] text-ap-brand">Information control</p>
          <h3 className="mt-3 font-ap-display text-[22px] font-medium leading-tight tracking-[-0.02em] text-ap-ink">
            Choose what agents can discover.
          </h3>
          <p className="mt-3 max-w-[46ch] text-[14px] leading-relaxed text-ap-text-dim">
            Make selected business information accessible through a structured, controlled interface.
          </p>
          <div className="mt-6 overflow-hidden rounded-[14px] border border-ap-line bg-ap-bone">
            <div className="border-b border-ap-line px-4 py-3">
              <p className="font-ap-mono text-[9px] uppercase tracking-[0.12em] text-ap-text-faint">Business information configuration</p>
            </div>
            <ul className="divide-y divide-ap-line">
              {['Website information', 'Services', 'Product documentation', 'Policies', 'Onboarding material'].map((item, i) => (
                <li key={item} className="flex items-center justify-between gap-3 px-4 py-3">
                  <span className="text-[13px] text-ap-text">{item}</span>
                  <span className={`rounded-[7px] border px-2 py-0.5 font-ap-mono text-[9px] uppercase tracking-[0.08em] ${
                    i < 4 ? 'border-ap-brand-line/40 bg-ap-brand-soft text-ap-brand-dark' : 'border-ap-line bg-white text-ap-text-dim'
                  }`}>
                    {i < 4 ? 'Selected' : 'Optional'}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </article>
      </Reveal>

      <Reveal delay={90} className="min-w-0">
        <article className="h-full rounded-[14px] border border-ap-line bg-white p-6 sm:p-7">
          <p className="font-ap-mono text-[10px] uppercase tracking-[0.14em] text-ap-brand">Structured answers</p>
          <h3 className="mt-3 font-ap-display text-[22px] font-medium leading-tight tracking-[-0.02em] text-ap-ink">
            Give agents structured answers.
          </h3>
          <p className="mt-3 max-w-[46ch] text-[14px] leading-relaxed text-ap-text-dim">
            Allow compatible agents to retrieve relevant business information and supporting sources.
          </p>
          <div className="mt-6 rounded-[14px] border border-ap-line bg-ap-bone p-4">
            <div className="flex justify-end">
              <div className="max-w-[88%] rounded-[12px] rounded-br-[4px] bg-ap-ink px-3 py-2.5 text-[12px] leading-relaxed text-white">
                What does the onboarding process involve?
              </div>
            </div>
            <div className="mt-3 max-w-[92%] rounded-[12px] rounded-bl-[4px] border border-ap-line bg-white px-3 py-3">
              <p className="text-[12px] leading-relaxed text-ap-text">
                Onboarding includes requirements review, implementation setup, and a proposed plan based on the selected service scope.
              </p>
              <div className="mt-3 border-t border-ap-line pt-2">
                <p className="font-ap-mono text-[9px] uppercase tracking-[0.1em] text-ap-text-faint">Source reference</p>
                <p className="mt-1 text-[11px] text-ap-brand-dark">Onboarding material / enterprise-onboarding</p>
              </div>
            </div>
          </div>
        </article>
      </Reveal>

      <Reveal delay={160} className="min-w-0">
        <article className="h-full rounded-[14px] border border-ap-line bg-white p-6 sm:p-7">
          <p className="font-ap-mono text-[10px] uppercase tracking-[0.14em] text-ap-brand">Capabilities</p>
          <h3 className="mt-3 font-ap-display text-[22px] font-medium leading-tight tracking-[-0.02em] text-ap-ink">
            Expose the capabilities you choose.
          </h3>
          <p className="mt-3 max-w-[46ch] text-[14px] leading-relaxed text-ap-text-dim">
            Let agents discover available business capabilities and submit supported requests.
          </p>
          <div className="mt-6 overflow-hidden rounded-[14px] border border-ap-line">
            <div className="border-b border-ap-line bg-ap-bone px-4 py-3">
              <p className="font-ap-mono text-[9px] uppercase tracking-[0.12em] text-ap-text-faint">Capability catalogue</p>
            </div>
            <ul className="divide-y divide-ap-line bg-white">
              {[
                { name: 'Consultation request', status: 'Available' },
                { name: 'Service enquiry', status: 'Available' },
                { name: 'Availability check', status: 'Available' },
                { name: 'Account changes', status: 'Not exposed' },
              ].map((item) => (
                <li key={item.name} className="flex items-center justify-between gap-3 px-4 py-3">
                  <span className="min-w-0 truncate text-[13px] text-ap-text">{item.name}</span>
                  <span className={`shrink-0 rounded-[7px] border px-2 py-0.5 font-ap-mono text-[9px] uppercase tracking-[0.08em] ${
                    item.status === 'Available'
                      ? 'border-ap-brand-line/40 bg-ap-brand-soft text-ap-brand-dark'
                      : 'border-ap-line bg-ap-bone text-ap-text-dim'
                  }`}>
                    {item.status}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <p className="mt-3 text-[11px] leading-relaxed text-ap-text-faint">
            Only the capabilities you publish are available for request.
          </p>
        </article>
      </Reveal>

      <Reveal delay={230} className="min-w-0">
        <article className="h-full rounded-[14px] border border-ap-line bg-white p-6 sm:p-7">
          <p className="font-ap-mono text-[10px] uppercase tracking-[0.14em] text-ap-brand">Rules and control</p>
          <h3 className="mt-3 font-ap-display text-[22px] font-medium leading-tight tracking-[-0.02em] text-ap-ink">
            Stay in control of every request.
          </h3>
          <p className="mt-3 max-w-[46ch] text-[14px] leading-relaxed text-ap-text-dim">
            Apply business-defined rules to what agents may access or request.
          </p>
          <div className="mt-6 overflow-hidden rounded-[14px] border border-ap-line">
            {[
              { label: 'Retrieve published service information', value: 'Allowed', tone: 'brand' },
              { label: 'Submit consultation request', value: 'Requires confirmation', tone: 'amber' },
              { label: 'Change account settings', value: 'Refused', tone: 'neutral' },
            ].map((row, i) => (
              <div key={row.label} className={`flex flex-wrap items-center justify-between gap-3 px-4 py-4 ${i === 0 ? '' : 'border-t border-ap-line'} bg-white`}>
                <span className="min-w-0 text-[13px] text-ap-text">{row.label}</span>
                <span className={`shrink-0 rounded-[7px] border px-2.5 py-1 font-ap-mono text-[9px] uppercase tracking-[0.08em] ${
                  row.tone === 'brand'
                    ? 'border-ap-brand-line/40 bg-ap-brand-soft text-ap-brand-dark'
                    : row.tone === 'amber'
                      ? 'border-ap-amber/30 bg-ap-amber-soft text-ap-amber'
                      : 'border-ap-line bg-ap-bone-dim text-ap-text-dim'
                }`}>
                  {row.value}
                </span>
              </div>
            ))}
          </div>
          <p className="mt-3 text-[11px] leading-relaxed text-ap-text-faint">
            Rules are set by the business. Requests can be allowed, held for confirmation, or refused.
          </p>
        </article>
      </Reveal>
    </div>
  )
}
