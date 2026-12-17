/**
 * AgentPortHeroScene — immersive hero visual.
 * External AI agents → AgentPort gateway → business information and
 * selected capabilities. Layered browser-like interface panels, green
 * connection lines, directional paths.
 * Pure SVG/React — no stock imagery, no decorative orbs.
 */
export function AgentPortHeroScene() {
  return (
    <div className="relative h-[720px] sm:h-[900px] rounded-[32px] border border-ap-line bg-ap-bone overflow-hidden shadow-card">
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 1400 800"
        fill="none"
        role="img"
        aria-label="External AI agents connect through AgentPort to business information and selected capabilities"
      >
        <defs>
          <linearGradient id="hero-gateway" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="rgb(var(--ap-brand-soft))" stopOpacity="0.5" />
            <stop offset="100%" stopColor="rgb(var(--ap-brand-soft))" stopOpacity="0.1" />
          </linearGradient>
          <linearGradient id="hero-panel" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="rgb(var(--ap-bone))" stopOpacity="0.95" />
            <stop offset="100%" stopColor="rgb(var(--ap-bone))" stopOpacity="0.7" />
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
          <filter id="hero-shadow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur in="SourceAlpha" stdDeviation="10" />
            <feOffset dx="0" dy="6" result="offsetblur" />
            <feComponentTransfer>
              <feFuncA type="linear" slope="0.3" />
            </feComponentTransfer>
            <feMerge>
              <feMergeNode />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Background zones */}
        <rect x="0" y="0" width="500" height="800" fill="rgb(var(--ap-brand-soft))" opacity="0.35" />
        <rect x="900" y="0" width="500" height="800" fill="rgb(var(--ap-ink-soft))" opacity="0.5" />

        {/* Zone labels */}
        <text x="250" y="72" fontFamily="var(--font-ap-body)" fontSize="14" fill="rgb(var(--ap-text-faint))" letterSpacing="0.14em" style={{ textTransform: 'uppercase' }} textAnchor="middle">External AI agents</text>
        <text x="700" y="72" fontFamily="var(--font-ap-body)" fontSize="14" fill="rgb(var(--ap-brand-dark))" letterSpacing="0.14em" style={{ textTransform: 'uppercase' }} textAnchor="middle">AgentPort</text>
        <text x="1150" y="72" fontFamily="var(--font-ap-body)" fontSize="14" fill="rgb(var(--ap-text-faint))" letterSpacing="0.14em" style={{ textTransform: 'uppercase' }} textAnchor="middle">Your business</text>

        {/* ---------- LEFT: External AI agents ---------- */}
        <g transform="translate(80, 140)">
          <text x="0" y="-22" fontFamily="var(--font-ap-body)" fontSize="16" fontWeight="600" fill="rgb(var(--ap-text))">Discovering businesses</text>
          {/* Agent 1 */}
          <g transform="translate(0, 60)">
            <rect x="0" y="0" width="320" height="170" rx="18" fill="rgb(var(--ap-bone))" stroke="rgb(var(--ap-line))" />
            <circle cx="36" cy="58" r="20" fill="rgb(var(--ap-brand))" />
            <circle cx="36" cy="58" r="9" fill="rgb(var(--ap-bone))" />
            <text x="76" y="56" fontFamily="var(--font-ap-mono)" fontSize="14" fill="rgb(var(--ap-text-dim))">Shopping assistant</text>
            <text x="76" y="76" fontFamily="var(--font-ap-mono)" fontSize="13" fill="rgb(var(--ap-text-faint))">Finds your business</text>
            <rect x="76" y="96" width="180" height="7" rx="3.5" fill="rgb(var(--ap-line))" opacity="0.5" />
          </g>
          {/* Agent 2 */}
          <g transform="translate(0, 260)">
            <rect x="0" y="0" width="320" height="170" rx="18" fill="rgb(var(--ap-bone))" stroke="rgb(var(--ap-line))" />
            <circle cx="36" cy="58" r="20" fill="rgb(var(--ap-link))" opacity="0.9" />
            <circle cx="36" cy="58" r="9" fill="rgb(var(--ap-bone))" />
            <text x="76" y="56" fontFamily="var(--font-ap-mono)" fontSize="14" fill="rgb(var(--ap-text-dim))">Research agent</text>
            <text x="76" y="76" fontFamily="var(--font-ap-mono)" fontSize="13" fill="rgb(var(--ap-text-faint))">Compares services</text>
            <rect x="76" y="96" width="180" height="7" rx="3.5" fill="rgb(var(--ap-line))" opacity="0.5" />
          </g>
          {/* Agent 3 */}
          <g transform="translate(0, 460)">
            <rect x="0" y="0" width="320" height="170" rx="18" fill="rgb(var(--ap-bone))" stroke="rgb(var(--ap-line))" />
            <circle cx="36" cy="58" r="20" fill="rgb(var(--ap-amber))" opacity="0.9" />
            <circle cx="36" cy="58" r="9" fill="rgb(var(--ap-bone))" />
            <text x="76" y="56" fontFamily="var(--font-ap-mono)" fontSize="14" fill="rgb(var(--ap-text-dim))">Booking agent</text>
            <text x="76" y="76" fontFamily="var(--font-ap-mono)" fontSize="13" fill="rgb(var(--ap-text-faint))">Requests actions</text>
            <rect x="76" y="96" width="180" height="7" rx="3.5" fill="rgb(var(--ap-line))" opacity="0.5" />
          </g>
        </g>

        {/* ---------- CENTRE: AgentPort gateway ---------- */}
        <g transform="translate(560, 150)">
          <rect x="0" y="0" width="280" height="500" rx="24" fill="url(#hero-gateway)" stroke="rgb(var(--ap-brand-line))" strokeWidth="2" strokeDasharray="10 6" />
          <rect x="0" y="0" width="280" height="500" rx="24" fill="rgb(var(--ap-bone))" opacity="0.08" />
          <path d="M140 60 L140 440" stroke="rgb(var(--ap-brand-line))" strokeWidth="1.5" strokeDasharray="6 6" />
          <circle cx="140" cy="80" r="22" fill="rgb(var(--ap-brand))" />
          <circle cx="140" cy="80" r="10" fill="rgb(var(--ap-bone))" />
          <text x="140" y="300" fontFamily="var(--font-ap-mono)" fontSize="13" fill="rgb(var(--ap-brand-dark))" letterSpacing="0.1em" textAnchor="middle" transform="rotate(90 140 300)">The governed connection</text>
          <text x="140" y="460" fontFamily="var(--font-ap-body)" fontSize="14" fill="rgb(var(--ap-text-faint))" textAnchor="middle">Configured by you</text>
        </g>

        {/* ---------- RIGHT: Your business ---------- */}
        <g transform="translate(1060, 140)">
          <text x="0" y="-22" fontFamily="var(--font-ap-body)" fontSize="16" fontWeight="600" fill="rgb(var(--ap-text))">Information &amp; capabilities you expose</text>
          {/* Information panel */}
          <g transform="translate(0, 60)">
            <rect x="0" y="0" width="280" height="200" rx="18" fill="rgb(var(--ap-bone))" stroke="rgb(var(--ap-line))" />
            <rect x="0" y="0" width="280" height="54" rx="18" fill="rgb(var(--ap-line))" opacity="0.12" />
            <text x="28" y="36" fontFamily="var(--font-ap-mono)" fontSize="14" fill="rgb(var(--ap-brand-dark))" fontWeight="600">Business information</text>
            <text x="28" y="62" fontFamily="var(--font-ap-mono)" fontSize="13" fill="rgb(var(--ap-text-faint))">• Profile &amp; hours</text>
            <text x="28" y="80" fontFamily="var(--font-ap-mono)" fontSize="13" fill="rgb(var(--ap-text-faint))">• Service details</text>
            <text x="28" y="98" fontFamily="var(--font-ap-mono)" fontSize="13" fill="rgb(var(--ap-text-faint))">• Availability</text>
            <text x="28" y="116" fontFamily="var(--font-ap-mono)" fontSize="13" fill="rgb(var(--ap-text-faint))">• Policies</text>
            <text x="28" y="134" fontFamily="var(--font-ap-mono)" fontSize="13" fill="rgb(var(--ap-text-faint))">• Pricing</text>
          </g>
          {/* Capabilities panel */}
          <g transform="translate(0, 290)">
            <rect x="0" y="0" width="280" height="240" rx="18" fill="rgb(var(--ap-bone))" stroke="rgb(var(--ap-line))" />
            <rect x="0" y="0" width="280" height="54" rx="18" fill="rgb(var(--ap-line))" opacity="0.12" />
            <text x="28" y="36" fontFamily="var(--font-ap-mono)" fontSize="14" fill="rgb(var(--ap-brand-dark))" fontWeight="600">Available capabilities</text>
            <text x="28" y="62" fontFamily="var(--font-ap-mono)" fontSize="13" fill="rgb(var(--ap-text-faint))">• Request consultation</text>
            <text x="28" y="80" fontFamily="var(--font-ap-mono)" fontSize="13" fill="rgb(var(--ap-text-faint))">• Check availability</text>
            <text x="28" y="98" fontFamily="var(--font-ap-mono)" fontSize="13" fill="rgb(var(--ap-text-faint))">• Submit enquiry</text>
            <text x="28" y="116" fontFamily="var(--font-ap-mono)" fontSize="13" fill="rgb(var(--ap-text-faint))">• Create booking</text>
            <text x="28" y="134" fontFamily="var(--font-ap-mono)" fontSize="13" fill="rgb(var(--ap-text-faint))">• Reindex catalog</text>
            <text x="28" y="152" fontFamily="var(--font-ap-mono)" fontSize="13" fill="rgb(var(--ap-text-faint))">• Publish post</text>
          </g>
          <text x="0" y="550" fontFamily="var(--font-ap-body)" fontSize="13" fill="rgb(var(--ap-text-faint))" style={{ lineHeight: 1.5 }} textAnchor="middle">You choose what is exposed. Nothing is public by default.</text>
        </g>

        {/* ---------- Directional paths ---------- */}
        {/* Agents → AgentPort */}
        <path d="M400 200 Q620 150 570 200" stroke="rgb(var(--ap-brand))" strokeWidth="3" fill="none" marker-end="url(#hero-arrow)" opacity="0.9" />
        <path d="M400 380 Q620 420 570 390" stroke="rgb(var(--ap-brand))" strokeWidth="3" fill="none" marker-end="url(#hero-arrow)" opacity="0.7" />
        <path d="M400 560 Q620 590 570 570" stroke="rgb(var(--ap-brand))" strokeWidth="3" fill="none" marker-end="url(#hero-arrow)" opacity="0.5" />
        {/* AgentPort → Business */}
        <path d="M840 280 Q930 260 1070 270" stroke="rgb(var(--ap-brand))" strokeWidth="3" fill="none" marker-end="url(#hero-arrow)" opacity="0.9" />
        <path d="M840 460 Q930 480 1070 490" stroke="rgb(var(--ap-brand-line))" strokeWidth="2.5" fill="none" marker-end="url(#hero-arrow)" opacity="0.7" />
        <path d="M840 640 Q930 660 1070 670" stroke="rgb(var(--ap-brand-line))" strokeWidth="2.5" fill="none" marker-end="url(#hero-arrow)" opacity="0.5" />
        {/* Capability request path (amber) */}
        <path d="M400 560 Q680 650 840 600 Q1040 610 1070 620" stroke="rgb(var(--ap-amber))" strokeWidth="3" fill="none" marker-end="url(#hero-arrow)" strokeDasharray="8 5" opacity="0.9" />
      </svg>

      <p className="mt-10 text-[14px] leading-relaxed text-ap-text-faint font-ap-mono text-center max-w-[80ch] mx-auto">
        External agents find your business, retrieve the information you exposed,
        and request only the capabilities you configured — each under your rules.
      </p>
    </div>
  )
}
