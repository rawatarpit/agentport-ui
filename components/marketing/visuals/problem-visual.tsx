import { GatewayMark } from '@/components/marketing/graphics/gateway-mark'

const SOURCES = ['Website pages', 'Service pages', 'Policies', 'Hours', 'Contact details', 'PDFs and menus']
const STRUCTURED = ['Selected services', 'Business policies', 'Hours and contact details', 'Supported next steps']

export function ProblemVisual() {
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_auto_1fr] lg:items-center">
      <div className="relative rounded-[26px] border border-[#E3E8EF] bg-[#FCFCFD] p-6">
        <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-[#64748B]">Fragmented sources</p>
        <div className="mt-5 grid grid-cols-2 gap-3">
          {SOURCES.map((label, index) => (
            <div
              key={label}
              className={`rounded-[16px] border border-[#E6E8EC] bg-white px-4 py-4 text-[13px] leading-6 text-[#64748B] ${index % 3 === 0 ? 'translate-y-1' : ''}`}
            >
              {label}
            </div>
          ))}
        </div>
        <div className="mt-5 inline-flex rounded-full border border-[#E3E8EF] bg-white px-3 py-1.5 text-[12px] text-[#64748B]">
          <span className="font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#94A3B8]">Agent question</span>
          <span className="mx-2 text-[#CBD5E1]">/</span>
          <span>“Can I book this week?”</span>
        </div>
      </div>

      <div className="flex items-center justify-center" aria-hidden="true">
        <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#D7E2F6] bg-white text-[#3157D5]">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M5 12h14m-5-4 4 4-4 4" />
          </svg>
        </div>
      </div>

      <div className="rounded-[26px] border border-[#C9D7F3] bg-white p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-[#3157D5]">Structured access</p>
            <p className="mt-3 text-[15px] leading-7 text-[#172B50]">Selected information, organised for agent use.</p>
          </div>
          <GatewayMark className="h-11 w-11 shrink-0" />
        </div>
        <div className="mt-5 space-y-3">
          {STRUCTURED.map((item) => (
            <div key={item} className="flex items-center gap-3 rounded-[14px] border border-[#E6EDF8] bg-[#F8FAFF] px-4 py-3">
              <span className="h-1.5 w-1.5 rounded-full bg-[#3157D5]" aria-hidden="true" />
              <span className="text-[14px] text-[#172B50]">{item}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
