import { GatewayMark } from '@/components/marketing/graphics/gateway-mark'

const FRAGMENTS = [
  'Website pages',
  'Services',
  'Business policies',
  'Operating information',
  'Contact details',
] as const

export function ProblemVisual() {
  return (
    <div className="overflow-hidden rounded-[28px] border border-[#E3E8EF] bg-[linear-gradient(180deg,#F8FAFC_0%,#FFFFFF_100%)] p-5 sm:p-7">
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,0.9fr)] lg:items-center">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
          {FRAGMENTS.map((label) => (
            <div key={label} className="rounded-[16px] border border-[#DCE4F0] bg-white/94 px-4 py-3">
              <p className="font-ap-mono text-[10px] uppercase tracking-[0.1em] text-[#94A3B8]">Fragmented source</p>
              <p className="mt-1.5 text-[14px] font-medium text-[#172B50]">{label}</p>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-center gap-3 lg:flex-col lg:gap-2" aria-hidden="true">
          <div className="h-px w-10 bg-[#CBD5E1] lg:h-10 lg:w-px" />
          <div className="rounded-full border border-[#D7E2F6] bg-[#F4F8FF] px-3 py-1 font-ap-mono text-[10px] uppercase tracking-[0.1em] text-[#3157D5]">
            Needs structure
          </div>
          <div className="h-px w-10 bg-[#CBD5E1] lg:h-10 lg:w-px" />
        </div>

        <div className="relative rounded-[24px] border border-[#C9D7F3] bg-white p-6">
          <div className="absolute -right-3 -top-3 h-20 w-20 rounded-full border border-[#3157D5]/10" aria-hidden="true" />
          <div className="absolute -left-2 bottom-6 h-12 w-12 rounded-full border border-[#E3E8EF]" aria-hidden="true" />
          <div className="relative">
            <div className="inline-flex rounded-[18px] border border-[#D7E2F6] bg-[#F8FAFF] p-3">
              <GatewayMark className="h-16 w-16" />
            </div>
            <p className="mt-4 font-ap-mono text-[10px] uppercase tracking-[0.12em] text-[#3157D5]">Structured access</p>
            <p className="mt-2 text-[18px] font-medium leading-7 text-[#101827]">One controlled access layer</p>
            <p className="mt-2 text-[13px] leading-6 text-[#64748B]">
              Selected information and supported actions, made accessible on business terms.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
