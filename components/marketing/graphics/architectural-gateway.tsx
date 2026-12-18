import type { SVGProps } from 'react'

/**
 * Original AgentPort architectural gateway graphic.
 *
 * An editorial architectural composition: a threshold arch formed from precise
 * geometric strokes, read as a gateway between a business and the external
 * agents that may reach it. Drawn in the brand palette — Midnight Navy and
 * Electric Cobalt — with no fill, no gradients and no decorative ornament.
 * The geometry is drawn once and reused across the site; light and dark tones
 * only change the surrounding stroke colour, never the drawing itself.
 */
export function ArchitecturalGateway({
  tone = 'light',
  className = '',
  ...props
}: SVGProps<SVGSVGElement> & {
  tone?: 'light' | 'dark'
}) {
  const stroke = tone === 'dark' ? '#3157d5' : '#101827'
  const strokeSoft = tone === 'dark' ? '#172b50' : '#3157d5'

  return (
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 1000 620"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Architectural gateway threshold"
      {...props}
      className={className}
    >
      <defs>
        <filter id="ap-gw-soften" x="-5%" y="-5%" width="110%" height="110%">
          <feGaussianBlur stdDeviation="1.5" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      {/* Ground / threshold line — the base on which the gateway stands. */}
      <path
        d="M60 384h880"
        stroke={strokeSoft}
        strokeWidth="6"
        strokeLinecap="round"
        opacity={tone === 'dark' ? 0.35 : 0.55}
      />

      {/* Left leg / pillar. */}
      <path
        d="M60 384V140"
        stroke={stroke}
        strokeWidth="14"
        strokeLinecap="round"
      />
      {/* Right leg / pillar. */}
      <path
        d="M940 384V140"
        stroke={stroke}
        strokeWidth="14"
        strokeLinecap="round"
      />

      {/* Outer arch — the main gateway opening. */}
      <path
        d="M60 140A880 220 0 0 1 940 140"
        stroke={stroke}
        strokeWidth="10"
        strokeLinecap="round"
        opacity={0.85}
      />

      {/* Inner arch — a second, smaller threshold within the first. */}
      <path
        d="M240 300A520 150 0 0 1 760 300"
        stroke={strokeSoft}
        strokeWidth="8"
        strokeLinecap="round"
        opacity={tone === 'dark' ? 0.45 : 0.7}
      />

      {/* Threshold sill — the horizontal member at the foot of the arch. */}
      <path
        d="M240 300h520"
        stroke={stroke}
        strokeWidth="6"
        strokeLinecap="round"
        opacity={tone === 'dark' ? 0.8 : 1}
      />

      {/* Keystone marker at the apex — a single cobalt point. */}
      <circle cx="500" cy="140" r="18" fill="#3157d5" />
    </svg>
  )
}
