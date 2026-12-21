import { GatewayMark } from '@/components/marketing/graphics/gateway-mark'

export function HeroChatVisual() {
  return (
    <div className="relative mx-auto w-full max-w-[980px]">
      <div className="absolute inset-0 rounded-[36px] bg-[radial-gradient(ellipse_at_top,rgba(49,87,213,0.10),transparent_55%),radial-gradient(ellipse_at_bottom_right,rgba(23,43,80,0.06),transparent_45%)]" aria-hidden="true" />

      <div className="relative grid gap-5 lg:grid-cols-[minmax(0,1fr)_240px] lg:items-end">
        <div className="rounded-[30px] border border-[#DCE4F0] bg-white">
          <div className="flex items-center justify-between gap-4 border-b border-[#E7EBF2] px-5 py-4 sm:px-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-[12px] border border-[#E3E8EF] bg-[#F7F8FA]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/brands/openai.webp" alt="ChatGPT logo" width={24} height={24} className="h-6 w-6 object-contain" loading="eager" decoding="async" />
              </div>
              <div>
                <p className="text-[14px] font-semibold text-[#101827]">ChatGPT</p>
                <p className="font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#64748B]">AI agent</p>
              </div>
            </div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D8E2F3] bg-[#F8FAFF] px-3 py-1.5 text-[11px] text-[#3157D5]">
              <GatewayMark className="h-4 w-4" />
              <span className="font-ap-mono uppercase tracking-[0.08em]">AgentPort</span>
            </div>
          </div>

          <div className="space-y-5 px-5 py-6 sm:px-7 sm:py-7">
            <div className="flex justify-end">
              <div className="max-w-[82%] rounded-[20px] rounded-br-[6px] bg-[#F3F4F6] px-4 py-3 text-[15px] leading-7 text-[#172B50] sm:text-[16px]">
                Find a nearby clinic that offers dental cleaning this week and help me book it.
              </div>
            </div>

            <div className="max-w-[92%] space-y-4">
              <p className="text-[15px] leading-7 text-[#172B50] sm:text-[16px]">
                I found a clinic that offers dental cleaning and has availability this week.
              </p>
              <div className="rounded-[20px] border border-[#DCE6F7] bg-[#F8FAFF] p-4 sm:p-5">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-ap-mono text-[10px] uppercase tracking-[0.12em] text-[#3157D5]">From the business via AgentPort</p>
                  <span className="rounded-full bg-white px-2.5 py-1 font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#64748B]">Controlled</span>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-[14px] border border-[#E6EDF8] bg-white px-4 py-3">
                    <p className="font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#94A3B8]">Service</p>
                    <p className="mt-1 text-[14px] text-[#172B50]">Dental cleaning</p>
                  </div>
                  <div className="rounded-[14px] border border-[#E6EDF8] bg-white px-4 py-3">
                    <p className="font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#94A3B8]">Availability</p>
                    <p className="mt-1 text-[14px] text-[#172B50]">Open slots this week</p>
                  </div>
                </div>
                <div className="mt-3 rounded-[14px] border border-[#D7E2F6] bg-white px-4 py-3">
                  <p className="font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#3157D5]">Supported action</p>
                  <p className="mt-1 text-[14px] text-[#172B50]">Request a booking</p>
                </div>
              </div>
              <p className="text-[15px] leading-7 text-[#172B50] sm:text-[16px]">Want me to send the booking request?</p>
            </div>
          </div>
        </div>

        <div className="rounded-[24px] border border-[#DCE4F0] bg-white/95 p-5 lg:mb-8">
          <div className="flex items-center gap-3">
            <GatewayMark className="h-11 w-11" />
            <div>
              <p className="text-[14px] font-medium text-[#101827]">AgentPort</p>
              <p className="text-[12px] text-[#64748B]">Business access layer</p>
            </div>
          </div>
          <div className="mt-5 space-y-3 text-[13px] leading-6 text-[#475569]">
            <div className="flex items-start gap-3"><span className="mt-2 h-1.5 w-1.5 rounded-full bg-[#3157D5]" aria-hidden="true" /><span>Shares only selected business info</span></div>
            <div className="flex items-start gap-3"><span className="mt-2 h-1.5 w-1.5 rounded-full bg-[#3157D5]" aria-hidden="true" /><span>Allows only supported actions</span></div>
            <div className="flex items-start gap-3"><span className="mt-2 h-1.5 w-1.5 rounded-full bg-[#3157D5]" aria-hidden="true" /><span>Applies your rules every time</span></div>
          </div>
        </div>
      </div>
    </div>
  )
}
