import { GatewayMark } from '@/components/marketing/graphics/gateway-mark'

const FRAGMENTS = [
  { label: 'Website pages', x: 'left-[4%]', y: 'top-[8%]', w: 'w-[42%]' },
  { label: 'Services', x: 'right-[6%]', y: 'top-[16%]', w: 'w-[30%]' },
  { label: 'Business policies', x: 'left-[10%]', y: 'top-[46%]', w: 'w-[36%]' },
  { label: 'Operating information', x: 'right-[4%]', y: 'top-[52%]', w: 'w-[38%]' },
  { label: 'Contact details', x: 'left-[28%]', y: 'bottom-[8%]', w: 'w-[34%]' },
] as const

export function ProblemVisual() {
  return (
    <div className="relative min-h-[420px] overflow-hidden rounded-[28px] border border-[#E3E8EF] bg-white p-6 sm:p-8">
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#F8FAFC_0%,#FFFFFF_100%)]" aria-hidden="true" />
      <div className="absolute left-1/2 top-1/2 h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#D7E2F6] bg-[#F7FAFF]" aria-hidden="true" />
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-[24px] border border-[#C9D7F3] bg-white/90 p-5">
        <GatewayMark className="h-24 w-24" />
        <p className="mt-3 text-center font-ap-mono text-[10px] uppercase tracking-[0.12em] text-[#3157D5]">Structured access</p>
      </div>

      {FRAGMENTS.map((item, index) => (
        <div
          key={item.label}
          className={`absolute ${item.x} ${item.y} ${item.w} rounded-[18px] border border-[#DCE4F0] bg-white/92 p-4`}
          style={{ transform: `rotate(${index % 2 === 0 ? -2 : 2}deg)` }}
        >
          <p className="font-ap-mono text-[10px] uppercase tracking-[0.1em] text-[#94A3B8]">Fragmented source</p>
          <p className="mt-2 text-[15px] font-medium text-[#172B50]">{item.label}</p>
          <div className="mt-3 space-y-2" aria-hidden="true">
            <div className="h-px w-full bg-[#E8EDF5]" />
            <div className="h-px w-4/5 bg-[#EEF2F7]" />
            <div className="h-px w-2/3 bg-[#EEF2F7]" />
          </div>
        </div>
      ))}

      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 800 420" fill="none" aria-hidden="true">
        <path d="M210 120L340 185" stroke="#CBD5E1" strokeWidth="1.5" strokeDasharray="5 7" />
        <path d="M580 130L470 185" stroke="#CBD5E1" strokeWidth="1.5" strokeDasharray="5 7" />
        <path d="M230 250L340 235" stroke="#CBD5E1" strokeWidth="1.5" strokeDasharray="5 7" />
        <path d="M560 270L470 235" stroke="#CBD5E1" strokeWidth="1.5" strokeDasharray="5 7" />
        <path d="M400 340L400 285" stroke="#CBD5E1" strokeWidth="1.5" strokeDasharray="5 7" />
        <circle cx="400" cy="210" r="94" stroke="#3157D5" strokeOpacity="0.14" />
      </svg>
    </div>
  )
}
