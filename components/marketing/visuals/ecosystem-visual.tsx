/**
 * AgentPort ecosystem visual (hero).
 * Signature graphic: external AI agents → AgentPort gateway → business
 * information and selected capabilities. Directional paths show the flow;
 * nothing moves without the business's configuration.
 * Pure SVG/React - no stock imagery, no decorative orbs.
 */
export function EcosystemVisual() {
  return (
    <div className="relative h-[520px] sm:h-[640px] rounded-[24px] border border-ap-line bg-ap-bone overflow-hidden shadow-card">
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 900 560"
        fill="none"
        role="img"
        aria-label="External AI agents connect through AgentPort to business information and selected capabilities"
      >
        <defs>
          <linearGradient id="ap-gateway" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="rgb(var(--ap-brand-soft))" stopOpacity="0.5" />
            <stop offset="100%" stopColor="rgb(var(--ap-brand-soft))" stopOpacity="0.15" />
          </linearGradient>
          <marker
            id="ap-arrow"
            markerWidth="10"
            markerHeight="10"
            refX="9"
            refY="5"
            orient="auto"
            markerUnits="strokeWidth"
          >
            <path d="M0,0 L0,10 L10,5 Z" fill="rgb(var(--ap-brand))" />
          </marker>
        </defs>

        {/* Soft background zones */}
        <rect x="0" y="0" width="300" height="560" fill="rgb(var(--ap-brand-soft))" opacity="0.35" />
        <rect x="600" y="0" width="300" height="560" fill="rgb(var(--ap-ink-soft))" opacity="0.5" />

        {/* Zone labels */}
        <text x="150" y="46" fontFamily="var(--font-ap-body)" fontSize="11" fill="rgb(var(--ap-text-faint))" letter-spacing="0.14em" style={{ textTransform: 'uppercase' }} textAnchor="middle">External AI agents</text>
        <text x="450" y="46" fontFamily="var(--font-ap-body)" fontSize="11" fill="rgb(var(--ap-brand-dark))" letter-spacing="0.14em" style={{ textTransform: 'uppercase' }} textAnchor="middle">AgentPort</text>
        <text x="750" y="46" fontFamily="var(--font-ap-body)" fontSize="11" fill="rgb(var(--ap-text-faint))" letter-spacing="0.14em" style={{ textTransform: 'uppercase' }} textAnchor="middle">Your business</text>

        {/* ---------- LEFT: External AI agents ---------- */}
        <g transform="translate(60, 100)">
          <text x="0" y="-14" fontFamily="var(--font-ap-body)" fontSize="12" fontWeight="600" fill="rgb(var(--ap-text))">Discovering businesses</text>
          {/* Agent 1 */}
          <g transform="translate(0, 30)">
            <rect x="0" y="0" width="150" height="100" rx="10" fill="rgb(var(--ap-bone))" stroke="rgb(var(--ap-line))" />
            <circle cx="24" cy="34" r="14" fill="rgb(var(--ap-brand))" />
            <circle cx="24" cy="34" r="6" fill="rgb(var(--ap-bone))" />
            <text x="52" y="36" fontFamily="var(--font-ap-mono)" fontSize="11" fill="rgb(var(--ap-text-dim))">shopping assistant</text>
            <text x="52" y="54" fontFamily="var(--font-ap-mono)" fontSize="10" fill="rgb(var(--ap-text-faint))">finds your business</text>
            <rect x="52" y="72" width="94" height="4" rx="2" fill="rgb(var(--ap-line))" opacity="0.5" />
          </g>
          {/* Agent 2 */}
          <g transform="translate(0, 160)">
            <rect x="0" y="0" width="150" height="100" rx="10" fill="rgb(var(--ap-bone))" stroke="rgb(var(--ap-line))" />
            <circle cx="24" cy="34" r="14" fill="rgb(var(--ap-link))" opacity="0.9" />
            <circle cx="24" cy="34" r="6" fill="rgb(var(--ap-bone))" />
            <text x="52" y="36" fontFamily="var(--font-ap-mono)" fontSize="11" fill="rgb(var(--ap-text-dim))">research agent</text>
            <text x="52" y="54" fontFamily="var(--font-ap-mono)" fontSize="10" fill="rgb(var(--ap-text-faint))">compares your services</text>
            <rect x="52" y="72" width="94" height="4" rx="2" fill="rgb(var(--ap-line))" opacity="0.5" />
          </g>
          {/* Agent 3 */}
          <g transform="translate(0, 290)">
            <rect x="0" y="0" width="150" height="100" rx="10" fill="rgb(var(--ap-bone))" stroke="rgb(var(--ap-line))" />
            <circle cx="24" cy="34" r="14" fill="rgb(var(--ap-amber))" opacity="0.9" />
            <circle cx="24" cy="34" r="6" fill="rgb(var(--ap-bone))" />
            <text x="52" y="36" fontFamily="var(--font-ap-mono)" fontSize="11" fill="rgb(var(--ap-text-dim))">booking agent</text>
            <text x="52" y="54" fontFamily="var(--font-ap-mono)" fontSize="10" fill="rgb(var(--ap-text-faint))">requests an action</text>
            <rect x="52" y="72" width="94" height="4" rx="2" fill="rgb(var(--ap-line))" opacity="0.5" />
          </g>
        </g>

        {/* ---------- CENTRE: AgentPort gateway ---------- */}
        <g transform="translate(380, 110)">
          <rect x="0" y="0" width="140" height="340" rx="14" fill="url(#ap-gateway)" stroke="rgb(var(--ap-brand-line))" strokeWidth="2" strokeDasharray="8 6" />
          <rect x="0" y="0" width="140" height="340" rx="14" fill="rgb(var(--ap-bone))" opacity="0.06" />
          <path
            d="M70 30 L70 310"
            stroke="rgb(var(--ap-brand-line))" strokeWidth="1.5" strokeDasharray="5 5"
          />
          <circle cx="70" cy="40" r="16" fill="rgb(var(--ap-brand))" />
          <circle cx="70" cy="40" r="7" fill="rgb(var(--ap-bone))" />
          <text x="70" y="170" fontFamily="var(--font-ap-mono)" fontSize="10" fill="rgb(var(--ap-brand-dark))" letter-spacing="0.1em" textAnchor="middle" transform="rotate(90 70 170)">the governed connection</text>
          <text x="70" y="290" fontFamily="var(--font-ap-body)" fontSize="11" fill="rgb(var(--ap-text-faint))" textAnchor="middle">configured by you</text>
        </g>

        {/* ---------- RIGHT: Your business ---------- */}
        <g transform="translate(660, 100)">
          <text x="0" y="-14" fontFamily="var(--font-ap-body)" fontSize="12" fontWeight="600" fill="rgb(var(--ap-text))">Information &amp; capabilities you expose</text>
          {/* Information panel */}
          <g transform="translate(0, 30)">
            <rect x="0" y="0" width="150" height="110" rx="10" fill="rgb(var(--ap-bone))" stroke="rgb(var(--ap-line))" />
            <rect x="0" y="0" width="150" height="34" rx="10" fill="rgb(var(--ap-line))" opacity="0.12" />
            <text x="14" y="24" fontFamily="var(--font-ap-mono)" fontSize="10" fill="rgb(var(--ap-brand-dark))" fontWeight="600">Business information</text>
            <text x="14" y="46" fontFamily="var(--font-ap-mono)" fontSize="9.5" fill="rgb(var(--ap-text-faint))">• Profile &amp; hours</text>
            <text x="14" y="62" fontFamily="var(--font-ap-mono)" fontSize="9.5" fill="rgb(var(--ap-text-faint))">• Service details</text>
            <text x="14" y="78" fontFamily="var(--font-ap-mono)" fontSize="9.5" fill="rgb(var(--ap-text-faint))">• Availability</text>
            <text x="14" y="94" fontFamily="var(--font-ap-mono)" fontSize="9.5" fill="rgb(var(--ap-text-faint))">• Policies</text>
          </g>
          {/* Capabilities panel */}
          <g transform="translate(0, 170)">
            <rect x="0" y="0" width="150" height="110" rx="10" fill="rgb(var(--ap-bone))" stroke="rgb(var(--ap-line))" />
            <rect x="0" y="0" width="150" height="34" rx="10" fill="rgb(var(--ap-line))" opacity="0.12" />
            <text x="14" y="24" fontFamily="var(--font-ap-mono)" fontSize="10" fill="rgb(var(--ap-brand-dark))" fontWeight="600">Available capabilities</text>
            <text x="14" y="46" fontFamily="var(--font-ap-mono)" fontSize="9.5" fill="rgb(var(--ap-text-faint))">• Request consultation</text>
            <text x="14" y="62" fontFamily="var(--font-ap-mono)" fontSize="9.5" fill="rgb(var(--ap-text-faint))">• Check availability</text>
            <text x="14" y="78" fontFamily="var(--font-ap-mono)" fontSize="9.5" fill="rgb(var(--ap-text-faint))">• Submit enquiry</text>
            <text x="14" y="94" fontFamily="var(--font-ap-mono)" fontSize="9.5" fill="rgb(var(--ap-text-faint))">• Create booking</text>
          </g>
          <text x="0" y="300" fontFamily="var(--font-ap-body)" fontSize="10" fill="rgb(var(--ap-text-faint))" style={{ lineHeight: 1.4 }}>You choose what is exposed. Nothing is public by default.</text>
        </g>

        {/* ---------- Directional paths ---------- */}
        {/* Agents → AgentPort */}
        <path d="M210 140 Q330 120 390 130" stroke="rgb(var(--ap-brand))" strokeWidth="2.5" fill="none" marker-end="url(#ap-arrow)" opacity="0.9" />
        <path d="M210 270 Q330 290 390 280" stroke="rgb(var(--ap-brand))" strokeWidth="2.5" fill="none" marker-end="url(#ap-arrow)" opacity="0.7" />
        <path d="M210 400 Q330 420 390 410" stroke="rgb(var(--ap-brand))" strokeWidth="2.5" fill="none" marker-end="url(#ap-arrow)" opacity="0.5" />
        {/* AgentPort → Business */}
        <path d="M520 150 Q640 140 670 145" stroke="rgb(var(--ap-brand))" strokeWidth="2.5" fill="none" marker-end="url(#ap-arrow)" opacity="0.8" />
        <path d="M520 280 Q640 300 670 310" stroke="rgb(var(--ap-brand-line))" strokeWidth="2" fill="none" marker-end="url(#ap-arrow)" opacity="0.6" />
        <path d="M520 420 Q640 440 670 450" stroke="rgb(var(--ap-brand-line))" strokeWidth="2" fill="none" marker-end="url(#ap-arrow)" opacity="0.4" />
        {/* Capability request path (amber) */}
        <path d="M210 400 Q430 470 520 440 Q590 450 670 460" stroke="rgb(var(--ap-amber))" strokeWidth="2.5" fill="none" marker-end="url(#ap-arrow)" strokeDasharray="7 5" opacity="0.9" />
      </svg>

      <p className="mt-6 text-[12px] leading-relaxed text-ap-text-faint font-ap-mono text-center max-w-[62ch] mx-auto">
        External agents find your business, retrieve the information you exposed,
        and request only the capabilities you configured - each under your rules.
      </p>
    </div>
  )
}
