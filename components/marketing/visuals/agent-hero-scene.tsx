/**
 * AgentPortHeroScene — immersive hero visual.
 * External AI agents → AgentPort gateway → business information and
 * selected capabilities. Layered browser-like interface panels, green
 * connection lines, directional paths.
 * Pure SVG/React — no stock imagery, no decorative orbs.
 */
export function AgentHeroScene() {
  return (
    <div className="relative h-[720px] sm:h-[860px] rounded-[32px] border border-ap-line bg-ap-bone overflow-hidden shadow-card">
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 1200 820"
        fill="none"
        role="img"
        aria-label="External AI agents connect through AgentPort to business information and selected capabilities"
      >
        <defs>
          <linearGradient id="hero-gateway" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="rgb(var(--ap-brand-soft))" stopOpacity="0.5" />
            <stop offset="100%" stopColor="rgb(var(--ap-brand-soft))" stopOpacity="0.1" />
          </linearGradient>
          <marker
            id="hero-arrow"
            markerWidth="12"
            markerHeight="12"
            refX="11"
            refY="6"
            orient="auto"
            markerUnits="strokeWidth"
          >
            <path d="M0,0 L0,12 L12,6 Z" fill="rgb(var(--ap-brand))" />
          </marker>
        </defs>

        {/* Background zones */}
        <rect x="0" y="0" width="400" height="820" fill="rgb(var(--ap-brand-soft))" opacity="0.35" />
        <rect x="800" y="0" width="400" height="820" fill="rgb(var(--ap-ink-soft))" opacity="0.5" />

        {/* Zone labels */}
        <text x="200" y="62" fontFamily="var(--font-ap-body)" fontSize="13" fill="rgb(var(--ap-text-faint))" letter-spacing="0.14em" style={{ textTransform: 'uppercase' }} textAnchor="middle">External AI agents</text>
        <text x="600" y="62" fontFamily="var(--font-ap-body)" fontSize="13" fill="rgb(var(--ap-brand-dark))" letter-spacing="0.14em" style={{ textTransform: 'uppercase' }} textAnchor="middle">AgentPort</text>
        <text x="1000" y="62" fontFamily="var(--font-ap-body)" fontSize="13" fill="rgb(var(--ap-text-faint))" letter-spacing="0.14em" style={{ textTransform: 'uppercase' }} textAnchor="middle">Your business</text>

        {/* ---------- LEFT: External AI agents ---------- */}
        <g transform="translate(60, 120)">
          <text x="0" y="-18" fontFamily="var(--font-ap-body)" fontSize="15" fontWeight="600" fill="rgb(var(--ap-text))">Discovering businesses</text>
          <g transform="translate(0, 50)">
            <rect x="0" y="0" width="260" height="150" rx="14" fill="rgb(var(--ap-bone))" stroke="rgb(var(--ap-line))" />
            <circle cx="30" cy="48" r="18" fill="rgb(var(--ap-brand))" />
            <circle cx="30" cy="48" r="8" fill="rgb(var(--ap-bone))" />
            <text x="64" y="46" fontFamily="var(--font-ap-mono)" fontSize="13" fill="rgb(var(--ap-text-dim))">Shopping assistant</text>
            <text x="64" y="66" fontFamily="var(--font-ap-mono)" fontSize="12" fill="rgb(var(--ap-text-faint))">Finds your business</text>
            <rect x="64" y="88" width="150" height="6" rx="3" fill="rgb(var(--ap-line))" opacity="0.5" />
          </g>
          <g transform="translate(0, 230)">
            <rect x="0" y="0" width="260" height="150" rx="14" fill="rgb(var(--ap-bone))" stroke="rgb(var(--ap-line))" />
            <circle cx="30" cy="48" r="18" fill="rgb(var(--ap-link))" opacity="0.9" />
            <circle cx="30" cy="48" r="8" fill="rgb(var(--ap-bone))" />
            <text x="64" y="46" fontFamily="var(--font-ap-mono)" fontSize="13" fill="rgb(var(--ap-text-dim))">Research agent</text>
            <text x="64" y="66" fontFamily="var(--font-ap-mono)" fontSize="12" fill="rgb(var(--ap-text-faint))">Compares services</text>
            <rect x="64" y="88" width="150" height="6" rx="3" fill="rgb(var(--ap-line))" opacity="0.5" />
          </g>
          <g transform="translate(0, 410)">
            <rect x="0" y="0" width="260" height="150" rx="14" fill="rgb(var(--ap-bone))" stroke="rgb(var(--ap-line))" />
            <circle cx="30" cy="48" r="18" fill="rgb(var(--ap-amber))" opacity="0.9" />
            <circle cx="30" cy="48" r="8" fill="rgb(var(--ap-bone))" />
            <text x="64" y="46" fontFamily="var(--font-ap-mono)" fontSize="13" fill="rgb(var(--ap-text-dim))">Booking agent</text>
            <text x="64" y="66" fontFamily="var(--font-ap-mono)" fontSize="12" fill="rgb(var(--ap-text-faint))">Requests actions</text>
            <rect x="64" y="88" width="150" height="6" rx="3" fill="rgb(var(--ap-line))" opacity="0.5" />
          </g>
        </g>

        {/* ---------- CENTRE: AgentPort gateway ---------- */}
        <g transform="translate(470, 130)">
          <rect x="0" y="0" width="260" height="560" rx="20" fill="url(#hero-gateway)" stroke="rgb(var(--ap-brand-line))" strokeWidth="2" strokeDasharray="10 6" />
          <rect x="0" y="0" width="260" height="560" rx="20" fill="rgb(var(--ap-bone))" opacity="0.08" />
          <path d="M130 50 L130 510" stroke="rgb(var(--ap-brand-line))" strokeWidth="1.5" strokeDasharray="6 6" />
          <circle cx="130" cy="70" r="20" fill="rgb(var(--ap-brand))" />
          <circle cx="130" cy="70" r="9" fill="rgb(var(--ap-bone))" />
          <text x="130" y="280" fontFamily="var(--font-ap-mono)" fontSize="12" fill="rgb(var(--ap-brand-dark))" letter-spacing="0.1em" textAnchor="middle" transform="rotate(90 130 280)">The governed connection</text>
          <text x="130" y="470" fontFamily="var(--font-ap-body)" fontSize="13" fill="rgb(var(--ap-text-faint))" textAnchor="middle">Configured by you</text>
        </g>

        {/* ---------- RIGHT: Your business ---------- */}
        <g transform="translate(880, 120)">
          <text x="0" y="-18" fontFamily="var(--font-ap-body)" fontSize="15" fontWeight="600" fill="rgb(var(--ap-text))">Information &amp; capabilities you expose</text>
          <g transform="translate(0, 50)">
            <rect x="0" y="0" width="260" height="170" rx="14" fill="rgb(var(--ap-bone))" stroke="rgb(var(--ap-line))" />
            <rect x="0" y="0" width="260" height="44" rx="14" fill="rgb(var(--ap-line))" opacity="0.12" />
            <text x="24" y="30" fontFamily="var(--font-ap-mono)" fontSize="13" fill="rgb(var(--ap-brand-dark))" fontWeight="600">Business information</text>
            <text x="24" y="56" fontFamily="var(--font-ap-mono)" fontSize="12" fill="rgb(var(--ap-text-faint))">• Profile &amp; hours</text>
            <text x="24" y="74" fontFamily="var(--font-ap-mono)" fontSize="12" fill="rgb(var(--ap-text-faint))">• Service details</text>
            <text x="24" y="92" fontFamily="var(--font-ap-mono)" fontSize="12" fill="rgb(var(--ap-text-faint))">• Availability</text>
            <text x="24" y="110" fontFamily="var(--font-ap-mono)" fontSize="12" fill="rgb(var(--ap-text-faint))">• Policies</text>
            <text x="24" y="128" fontFamily="var(--font-ap-mono)" fontSize="12" fill="rgb(var(--ap-text-faint))">• Pricing</text>
          </g>
          <g transform="translate(0, 250)">
            <rect x="0" y="0" width="260" height="200" rx="14" fill="rgb(var(--ap-bone))" stroke="rgb(var(--ap-line))" />
            <rect x="0" y="0" width="260" height="44" rx="14" fill="rgb(var(--ap-line))" opacity="0.12" />
            <text x="24" y="30" fontFamily="var(--font-ap-mono)" fontSize="13" fill="rgb(var(--ap-brand-dark))" fontWeight="600">Available capabilities</text>
            <text x="24" y="56" fontFamily="var(--font-ap-mono)" fontSize="12" fill="rgb(var(--ap-text-faint))">• Request consultation</text>
            <text x="24" y="74" fontFamily="var(--font-ap-mono)" fontSize="12" fill="rgb(var(--ap-text-faint))">• Check availability</text>
            <text x="24" y="92" fontFamily="var(--font-ap-mono)" fontSize="12" fill="rgb(var(--ap-text-faint))">• Submit enquiry</text>
            <text x="24" y="110" fontFamily="var(--font-ap-mono)" fontSize="12" fill="rgb(var(--ap-text-faint))">• Create booking</text>
            <text x="24" y="128" fontFamily="var(--font-ap-mono)" fontSize="12" fill="rgb(var(--ap-text-faint))">• Reindex catalog</text>
            <text x="24" y="146" fontFamily="var(--font-ap-mono)" fontSize="12" fill="rgb(var(--ap-text-faint))">• Publish post</text>
          </g>
          <text x="0" y="470" fontFamily="var(--font-ap-body)" fontSize="12" fill="rgb(var(--ap-text-faint))" style={{ lineHeight: 1.5 }} textAnchor="middle">You choose what is exposed. Nothing is public by default.</text>
        </g>

        {/* ---------- Directional paths ---------- */}
        <path d="M320 190 Q500 140 490 190" stroke="rgb(var(--ap-brand))" strokeWidth="3" fill="none" marker-end="url(#hero-arrow)" opacity="0.9" />
        <path d="M320 370 Q500 400 490 380" stroke="rgb(var(--ap-brand))" strokeWidth="3" fill="none" marker-end="url(#hero-arrow)" opacity="0.7" />
        <path d="M320 550 Q500 580 490 560" stroke="rgb(var(--ap-brand))" strokeWidth="3" fill="none" marker-end="url(#hero-arrow)" opacity="0.5" />
        <path d="M730 240 Q820 220 890 230" stroke="rgb(var(--ap-brand))" strokeWidth="3" fill="none" marker-end="url(#hero-arrow)" opacity="0.9" />
        <path d="M730 420 Q820 440 890 450" stroke="rgb(var(--ap-brand-line))" strokeWidth="2.5" fill="none" marker-end="url(#hero-arrow)" opacity="0.7" />
        <path d="M730 600 Q820 620 890 630" stroke="rgb(var(--ap-brand-line))" strokeWidth="2.5" fill="none" marker-end="url(#hero-arrow)" opacity="0.5" />
        <path d="M320 550 Q560 630 730 580 Q860 590 890 600" stroke="rgb(var(--ap-amber))" strokeWidth="3" fill="none" marker-end="url(#hero-arrow)" strokeDasharray="8 5" opacity="0.9" />
      </svg>

      <p className="mt-8 text-[13px] leading-relaxed text-ap-text-faint font-ap-mono text-center max-w-[72ch] mx-auto">
        External agents find your business, retrieve the information you exposed,
        and request only the capabilities you configured — each under your rules.
      </p>
    </div>
  )
}
