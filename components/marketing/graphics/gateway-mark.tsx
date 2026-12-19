import type { SVGProps } from 'react'

type GatewayMarkProps = SVGProps<SVGSVGElement> & {
  tone?: 'light' | 'onNavy'
}

export function GatewayMark({ tone = 'light', className = '', ...props }: GatewayMarkProps) {
  const navy = '#101827'
  const cobalt = '#3157D5'
  const deep = '#172B50'
  const grey = '#E9EDF5'
  const main = tone === 'onNavy' ? '#FFFFFF' : navy
  const secondary = tone === 'onNavy' ? '#9CB4F0' : cobalt

  return (
    <svg
      viewBox="0 0 260 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d="M28 188h204" stroke={secondary} strokeWidth="3" strokeLinecap="round" opacity="0.7" />
      <path d="M48 188V86" stroke={main} strokeWidth="10" strokeLinecap="round" />
      <path d="M212 188V86" stroke={main} strokeWidth="10" strokeLinecap="round" />
      <path d="M48 86C48 41 86 18 130 18C174 18 212 41 212 86" stroke={main} strokeWidth="10" strokeLinecap="round" />
      <path d="M82 188V108C82 82 103 64 130 64C157 64 178 82 178 108V188" stroke={secondary} strokeWidth="6" strokeLinecap="round" />
      <path d="M82 112h96" stroke={secondary} strokeWidth="3" strokeLinecap="round" opacity="0.65" />
      <circle cx="130" cy="18" r="10" fill={cobalt} />
      <circle cx="130" cy="18" r="4" fill={grey} />
      <path d="M104 142h52" stroke={deep} strokeWidth="5" strokeLinecap="round" opacity={tone === 'onNavy' ? 0.35 : 0.18} />
    </svg>
  )
}
