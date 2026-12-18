import type { SVGProps } from 'react'

/**
 * The approved Gateway mark, used verbatim: 256x256 viewBox and the exact four
 * path geometries from the supplied SVG. The symbol is never redrawn, and no
 * wordmark is placed inside it. Tone changes the surrounding type only, so the
 * geometry is identical on light and dark surfaces.
 */
export function AgentPortLogo({
  markOnly = false,
  showWordmark = true,
  size = 36,
  tone = 'light',
  className = '',
  ...props
}: SVGProps<SVGSVGElement> & {
  markOnly?: boolean
  showWordmark?: boolean
  size?: number
  tone?: 'light' | 'dark'
}) {
  const withWordmark = showWordmark && !markOnly
  const wordmarkColor = tone === 'dark' ? '#FFFFFF' : '#101827'

  return (
    <span className={`inline-flex items-center ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 256 256"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role={withWordmark ? 'presentation' : 'img'}
        aria-label={withWordmark ? undefined : 'AgentPort'}
        aria-hidden={withWordmark ? true : undefined}
        {...props}
      >
        <title>AgentPort gateway symbol</title>
        <desc>A geometric open gateway formed from two angular blue architectural wings.</desc>
        <path fill="#174BE8" d="M40 76 128 28v54l-40 22v65l-48 26V76Z" />
        <path fill="#4F86F7" d="m128 28 88 48v119l-48-26v-65l-40-22V28Z" />
        <path fill="#2F68EF" d="m40 76 88-48v54L88 104 40 76Z" />
        <path fill="#78A2FA" d="m128 28 88 48-48 28-40-22V28Z" />
      </svg>
      {withWordmark ? (
        <span
          className="font-ap-display font-bold leading-none tracking-[-0.035em]"
          style={{ color: wordmarkColor, fontSize: `${Math.round(size * 0.54)}px` }}
        >
          AgentPort
        </span>
      ) : null}
    </span>
  )
}
