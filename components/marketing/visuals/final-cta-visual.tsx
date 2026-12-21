import { GatewayMark } from '@/components/marketing/graphics/gateway-mark'

export function FinalCtaVisual() {
  return (
    <div className="relative min-h-[340px] overflow-hidden rounded-[28px] border border-[#2A3A57] bg-[linear-gradient(180deg,#16233A_0%,#101827_100%)] p-8 sm:p-10">
      <div
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_25%_25%,rgba(74,111,196,0.22),transparent_45%),radial-gradient(ellipse_at_75%_70%,rgba(156,180,240,0.10),transparent_35%)]"
        aria-hidden="true"
      />
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 700 420" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="ap-cta-line" x1="90" y1="300" x2="560" y2="120" gradientUnits="userSpaceOnUse">
            <stop stopColor="#7FA0EA" stopOpacity="0.12" />
            <stop offset="1" stopColor="#9CB4F0" stopOpacity="0.45" />
          </linearGradient>
        </defs>
        <path d="M40 340H660" stroke="#6E90D8" strokeOpacity="0.14" />
        <path d="M90 300L250 220L350 260L560 120" stroke="url(#ap-cta-line)" strokeWidth="1.5" />
        <path d="M250 220V340M350 260V340M560 120V340" stroke="#7FA0EA" strokeOpacity="0.08" />
        <circle cx="90" cy="300" r="3.5" fill="#17243D" stroke="#7FA0EA" strokeOpacity="0.6" />
        <circle cx="250" cy="220" r="3.5" fill="#17243D" stroke="#7FA0EA" strokeOpacity="0.6" />
        <circle cx="350" cy="260" r="3.5" fill="#17243D" stroke="#7FA0EA" strokeOpacity="0.6" />
        <circle cx="560" cy="120" r="4.5" fill="#3157D5" stroke="#9CB4F0" />
        <circle cx="560" cy="120" r="13" stroke="#9CB4F0" strokeOpacity="0.16" />
      </svg>
      <div className="relative flex h-full min-h-[280px] flex-col justify-between gap-8">
        <div className="inline-flex w-fit items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 font-ap-mono text-[10px] uppercase tracking-[0.12em] text-[#B9C9EB]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#7FA0EA]" aria-hidden="true" />
          Controlled access
        </div>
        <div className="max-w-[320px]">
          <GatewayMark tone="onNavy" className="h-auto w-full max-w-[300px]" />
          <p className="mt-5 max-w-[280px] text-[14px] leading-7 text-[#B9C9EB]">
            A clear access layer between AI agents and your business.
          </p>
        </div>
      </div>
    </div>
  )
}
