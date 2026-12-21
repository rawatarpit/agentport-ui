import { GatewayMark } from '@/components/marketing/graphics/gateway-mark'

export function FinalCtaVisual() {
  return (
    <div className="relative min-h-[340px] overflow-hidden rounded-[28px] border border-[#D7DFEA] bg-white p-8 sm:p-10">
      <div
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_20%,rgba(49,87,213,0.08),transparent_42%),radial-gradient(ellipse_at_80%_75%,rgba(16,24,39,0.03),transparent_38%)]"
        aria-hidden="true"
      />
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 700 420" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="ap-cta-line-light" x1="90" y1="300" x2="560" y2="120" gradientUnits="userSpaceOnUse">
            <stop stopColor="#9DB7EE" stopOpacity="0.25" />
            <stop offset="1" stopColor="#3157D5" stopOpacity="0.55" />
          </linearGradient>
        </defs>
        <path d="M40 340H660" stroke="#CBD7EA" strokeOpacity="0.8" />
        <path d="M90 300L250 220L350 260L560 120" stroke="url(#ap-cta-line-light)" strokeWidth="1.5" />
        <path d="M250 220V340M350 260V340M560 120V340" stroke="#BFD2F5" strokeOpacity="0.9" />
        <circle cx="90" cy="300" r="3.5" fill="white" stroke="#9DB7EE" />
        <circle cx="250" cy="220" r="3.5" fill="white" stroke="#9DB7EE" />
        <circle cx="350" cy="260" r="3.5" fill="white" stroke="#9DB7EE" />
        <circle cx="560" cy="120" r="4.5" fill="#3157D5" stroke="#D7E2F6" />
        <circle cx="560" cy="120" r="13" stroke="#9DB7EE" strokeOpacity="0.5" />
      </svg>
      <div className="relative flex h-full min-h-[280px] flex-col justify-between gap-8">
        <div className="inline-flex w-fit items-center gap-2 rounded-full border border-[#D7E2F6] bg-[#F8FAFF] px-3 py-1.5 font-ap-mono text-[10px] uppercase tracking-[0.12em] text-[#3157D5]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#4F7DF0]" aria-hidden="true" />
          Controlled access
        </div>
        <div className="max-w-[320px]">
          <GatewayMark className="h-auto w-full max-w-[300px]" />
          <p className="mt-5 max-w-[280px] text-[14px] leading-7 text-[#64748B]">
            A clear access layer between AI agents and your business.
          </p>
        </div>
      </div>
    </div>
  )
}
