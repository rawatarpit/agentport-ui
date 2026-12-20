import { GatewayMark } from '@/components/marketing/graphics/gateway-mark'

export function FinalCtaVisual() {
  return (
    <div className="relative min-h-[340px] overflow-hidden rounded-[30px] border border-[#2A3A5C] bg-[linear-gradient(180deg,#16233A_0%,#101827_100%)] p-8">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_30%,rgba(49,87,213,0.35),transparent_45%),radial-gradient(ellipse_at_70%_70%,rgba(156,180,240,0.12),transparent_35%)]" aria-hidden="true" />
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 700 420" fill="none" aria-hidden="true">
        <path d="M40 340H660" stroke="#6E90D8" strokeOpacity="0.18" />
        <path d="M90 300L250 220L350 260L560 120" stroke="#7FA0EA" strokeOpacity="0.35" strokeWidth="1.5" />
        <path d="M250 220V340" stroke="#7FA0EA" strokeOpacity="0.12" />
        <path d="M350 260V340" stroke="#7FA0EA" strokeOpacity="0.12" />
        <path d="M560 120V340" stroke="#7FA0EA" strokeOpacity="0.12" />
      </svg>
      <div className="relative flex h-full min-h-[280px] items-end">
        <div className="max-w-[320px]">
          <GatewayMark tone="onNavy" className="h-auto w-full max-w-[300px]" />
        </div>
      </div>
    </div>
  )
}
