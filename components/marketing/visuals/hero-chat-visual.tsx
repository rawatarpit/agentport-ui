import { GatewayMark } from '@/components/marketing/graphics/gateway-mark'

const ECOSYSTEM = [
  { name: 'OpenAI', short: 'ChatGPT', x: 8, y: 10, w: 108 },
  { name: 'Anthropic', short: 'Claude', x: 72, y: 78, w: 96 },
  { name: 'Google', short: 'Gemini', x: 6, y: 74, w: 96 },
  { name: 'Microsoft', short: 'Copilot', x: 74, y: 8, w: 102 },
  { name: 'Perplexity', short: 'Perplexity', x: 38, y: 42, w: 110 },
] as const

function BrandPill({ short, className }: { short: string; className?: string }) {
  return (
    <div
      className={`flex items-center gap-2 rounded-full border border-[#D7DFEC] bg-white/70 px-3 py-2 text-[12px] font-medium text-[#475569] backdrop-blur-[1px] ${className ?? ''}`}
      aria-hidden="true"
    >
      <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#EEF2F9] text-[9px] font-semibold text-[#3157D5]">
        {short.slice(0, 1)}
      </span>
      <span>{short}</span>
    </div>
  )
}

export function HeroChatVisual() {
  return (
    <div className="relative mx-auto w-full max-w-[760px]">
      <div className="absolute inset-0 rounded-[32px] bg-[radial-gradient(ellipse_at_top_right,rgba(49,87,213,0.10),transparent_52%),radial-gradient(ellipse_at_bottom_left,rgba(23,43,80,0.06),transparent_48%)]" aria-hidden="true" />
      <div className="absolute -left-2 top-2 hidden sm:block opacity-[0.28]"><BrandPill short="OpenAI" /></div>
      <div className="absolute right-0 top-0 hidden sm:block opacity-[0.22]"><BrandPill short="Copilot" /></div>
      <div className="absolute left-4 bottom-8 hidden md:block opacity-[0.2]"><BrandPill short="Gemini" /></div>
      <div className="absolute right-8 bottom-2 hidden md:block opacity-[0.22]"><BrandPill short="Claude" /></div>
      <div className="absolute left-[38%] top-[40%] hidden lg:block opacity-[0.14]"><BrandPill short="Perplexity" /></div>

      <div className="relative mx-auto w-full max-w-[640px] rounded-[28px] border border-[#DCE4F0] bg-white">
        <div className="flex items-center justify-between border-b border-[#E7EBF2] px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#101827] text-white">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
                <path d="M12 2.5a5.5 5.5 0 0 0-4.9 3A4.5 4.5 0 0 0 3.5 9.8 4.7 4.7 0 0 0 4.7 16 5.5 5.5 0 0 0 12 21.5a5.5 5.5 0 0 0 4.9-3 4.5 4.5 0 0 0 3.6-4.3A4.7 4.7 0 0 0 19.3 8 5.5 5.5 0 0 0 12 2.5Z" stroke="currentColor" strokeWidth="1.4" />
                <path d="M8 9.2 12 7l4 2.2v4.6L12 16l-4-2.2V9.2Z" stroke="currentColor" strokeWidth="1.2" />
              </svg>
            </div>
            <div>
              <p className="text-[14px] font-semibold text-[#101827]">ChatGPT</p>
              <p className="text-[12px] text-[#64748B]">Conversation</p>
            </div>
          </div>
          <div className="rounded-full border border-[#E3E8EF] bg-[#F8FAFC] px-3 py-1 text-[11px] text-[#64748B]">Illustrative example</div>
        </div>

        <div className="space-y-5 px-5 py-6 sm:px-6">
          <div className="flex justify-end">
            <div className="max-w-[88%] rounded-[22px] rounded-br-[8px] bg-[#F3F5F8] px-4 py-3 text-[14px] leading-7 text-[#172B50]">
              Find a suitable service provider for my business and tell me what services they offer.
            </div>
          </div>

          <div className="flex gap-3">
            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#101827] text-white">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden="true"><path d="M12 3a4.8 4.8 0 0 0-4.3 2.6A4 4 0 0 0 4.5 9a4.1 4.1 0 0 0 1 5.4A4.8 4.8 0 0 0 12 20a4.8 4.8 0 0 0 4.3-2.6A4 4 0 0 0 19.5 14a4.1 4.1 0 0 0-1-5.4A4.8 4.8 0 0 0 12 3Z" stroke="currentColor" strokeWidth="1.3"/></svg>
            </div>
            <div className="min-w-0 flex-1 space-y-4">
              <p className="pt-1 text-[14px] leading-7 text-[#172B50]">
                I can help you explore business information and available services.
              </p>

              <div className="rounded-[20px] border border-[#D8E2F3] bg-[#F8FAFF] p-4">
                <div className="flex flex-wrap items-center gap-3 border-b border-[#E3E8EF] pb-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-white border border-[#E3E8EF]">
                    <GatewayMark className="h-7 w-7" />
                  </div>
                  <div>
                    <p className="text-[13px] font-semibold text-[#101827]">AgentPort access layer</p>
                    <p className="text-[12px] text-[#64748B]">Selected business information made available</p>
                  </div>
                  <span className="ml-auto rounded-full bg-[#EEF3FF] px-2.5 py-1 font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#3157D5]">Controlled access</span>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-[14px] border border-[#E3E8EF] bg-white p-3">
                    <p className="font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#64748B]">Business</p>
                    <p className="mt-2 text-[14px] font-medium text-[#101827]">Northline Services</p>
                    <p className="mt-1 text-[12px] leading-6 text-[#64748B]">Fictional example business</p>
                  </div>
                  <div className="rounded-[14px] border border-[#E3E8EF] bg-white p-3">
                    <p className="font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#64748B]">Available services</p>
                    <p className="mt-2 text-[13px] leading-6 text-[#172B50]">Site assessment</p>
                    <p className="text-[13px] leading-6 text-[#172B50]">Maintenance planning</p>
                    <p className="text-[13px] leading-6 text-[#172B50]">Commercial installation</p>
                  </div>
                </div>
                <p className="mt-3 text-[11px] leading-5 text-[#64748B]">Only information selected by the business is shown.</p>
              </div>

              <p className="text-[14px] leading-7 text-[#172B50]">
                Northline Services offers site assessment, maintenance planning, and commercial installation. If you want, I can also check which service fits your request.
              </p>
            </div>
          </div>
        </div>

        <div className="border-t border-[#E7EBF2] px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3 rounded-[16px] border border-[#E3E8EF] bg-[#FAFAFA] px-4 py-3 text-[13px] text-[#94A3B8]">
            <span className="h-2 w-2 rounded-full bg-[#3157D5]" aria-hidden="true" />
            Message ChatGPT
          </div>
        </div>
      </div>
    </div>
  )
}
