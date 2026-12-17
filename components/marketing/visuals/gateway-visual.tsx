/**
 * AgentPort gateway visual (hero).
 * Original SVG composition: a business on the left, an AI agent on the right,
 * and the AgentPort gateway between them. Information and selected operations
 * pass through; nothing else. Labelled illustrative where sample data appears.
 * Pure SVG/CSS composition: no stock photography, no decorative 3D.
 */
export function GatewayVisual() {
  return (
    <div className="relative h-[360px] sm:h-[460px] rounded-[36px] border border-ink-line bg-ap-bone overflow-hidden shadow-card">
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 700 460"
        fill="none"
        role="img"
        aria-label="A business and an AI agent connected through the AgentPort gateway"
      >
        <defs>
          <linearGradient id="ap-gateway" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="rgb(var(--ap-brand-soft))" stopOpacity="0.6" />
            <stop offset="100%" stopColor="rgb(var(--ap-brand-soft))" stopOpacity="0.2" />
          </linearGradient>
        </defs>

        {/* The gateway: a port arch between business and agent. */}
        <path
          d="M300 140 C230 140 230 320 300 320 C370 320 370 140 300 140 Z"
          fill="url(#ap-gateway)"
        />
        <path
          d="M300 140 C230 140 230 320 300 320 C370 320 370 140 300 140 Z"
          stroke="rgb(var(--ap-brand-line))" strokeWidth="2" fill="none" strokeDasharray="8 6"
        />
        <path
          d="M300 140 L300 320"
          stroke="rgb(var(--ap-brand-line) / 0.5)" strokeWidth="1" fill="none" strokeDasharray="4 4"
        />

        {/* Business side: a building mark. */}
        <g transform="translate(130, 200)">
          <rect x="0" y="40" width="90" height="120" rx="12" fill="rgb(var(--ink))" />
          <rect x="20" y="40" width="50" height="40" rx="6" fill="rgb(var(--bone-faint))" />
          <rect x="30" y="95" width="12" height="16" rx="2" fill="rgb(var(--ink-line))" opacity="0.5" />
          <rect x="48" y="95" width="12" height="16" rx="2" fill="rgb(var(--ink-line))" opacity="0.5" />
          <path
            d="M45 40 L70 10 L95 40"
            stroke="rgb(var(--ink))" strokeWidth="3" fill="none" strokeLinejoin="round"
          />
        </g>

        {/* Agent side: a node with incoming calls. */}
        <g transform="translate(480, 180)">
          <circle cx="0" cy="0" r="22" fill="rgb(var(--ap-brand))" />
          <circle cx="0" cy="0" r="6" fill="rgb(var(--ap-bone))" />
          <path d="M-34 -8 L-14 -8" stroke="rgb(var(--ink-line))" strokeWidth="3" strokeLinecap="round" />
          <path d="M-34 8 L-14 8" stroke="rgb(var(--ink-line))" strokeWidth="3" strokeLinecap="round" />
          <path d="M-34 0 L-14 0" stroke="rgb(var(--ap-brand-line))" strokeWidth="3" strokeLinecap="round" />
        </g>

        {/* Signals passing through the gateway. */}
        <path
          d="M190 260 Q250 220 300 260"
          stroke="rgb(var(--ap-brand))" strokeWidth="2.5" fill="none" strokeLinecap="round" opacity="0.9"
        />
        <path
          d="M300 260 Q350 300 410 260"
          stroke="rgb(var(--ap-brand-line))" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.6"
        />
        <circle cx="250" cy="232" r="5" fill="rgb(var(--ap-brand))" />
        <circle cx="350" cy="292" r="4" fill="rgb(var(--ap-brand-line))" opacity="0.7" />

        {/* Labels. */}
        <text x="130" y="370" fontFamily="var(--font-ap-body)" fontSize="12" fill="rgb(var(--ap-text-dim))"         style={{ letterSpacing: '0.08em', textTransform: 'uppercase' }}>{'The business'}</text>
        <text x="480" y="370" fontFamily="var(--font-ap-body)" fontSize="12" fill="rgb(var(--ap-text-dim))"         style={{ letterSpacing: '0.08em', textTransform: 'uppercase' }}>{'AI agent'}</text>
        <text x="300" y="120" fontFamily="var(--font-ap-mono)" fontSize="11" fill="rgb(var(--ap-brand-dark))" textAnchor="middle" letter-spacing="0.1em">AgentPort gateway</text>
      </svg>

      <p className="mt-5 text-[11px] leading-relaxed text-ap-text-faint font-mono text-center max-w-[28ch] mx-auto">
        Information and the operations you choose pass through. Everything else stays out.
      </p>
    </div>
  )
}
