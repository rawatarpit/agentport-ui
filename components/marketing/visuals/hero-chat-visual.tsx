import { GatewayMark } from '@/components/marketing/graphics/gateway-mark'

type PlatformLogo = {
  name: string
  src: string
  alt: string
  size: number
  className: string
  imgClassName: string
}

const SECONDARY_PLATFORMS: PlatformLogo[] = [
  { name: 'Claude', src: '/brands/claude.webp', alt: 'Claude logo', size: 32, className: 'right-[2%] top-[10%] h-[58px] w-[58px] sm:right-[0%] sm:top-[12%]', imgClassName: 'h-8 w-8' },
  { name: 'Gemini', src: '/brands/gemini.webp', alt: 'Gemini logo', size: 32, className: 'left-[-1%] bottom-[18%] h-[56px] w-[56px] sm:left-[-2%] sm:bottom-[20%]', imgClassName: 'h-8 w-8' },
  { name: 'Copilot', src: '/brands/copilot.webp', alt: 'Microsoft Copilot logo', size: 32, className: 'right-[4%] bottom-[8%] h-[56px] w-[56px] sm:right-[2%] sm:bottom-[10%]', imgClassName: 'h-8 w-8' },
  { name: 'Grok', src: '/brands/grok.webp', alt: 'Grok logo', size: 30, className: 'left-[10%] top-[2%] h-[52px] w-[52px] sm:left-[8%] sm:top-[0%]', imgClassName: 'h-7 w-7' },
  { name: 'Muse', src: '/brands/muse.webp', alt: 'Muse logo', size: 28, className: 'left-[42%] top-[-2%] hidden h-[50px] w-[50px] -translate-x-1/2 lg:flex', imgClassName: 'h-7 w-7' },
]

function LogoFloat({ platform }: { platform: PlatformLogo }) {
  return (
    <div className={`absolute ${platform.className} hidden items-center justify-center rounded-[18px] border border-[#DCE4F0] bg-white/96 lg:flex`} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={platform.src} alt={platform.alt} width={platform.size} height={platform.size} className={`${platform.imgClassName} object-contain`} loading="eager" decoding="async" />
    </div>
  )
}

export function HeroChatVisual() {
  return (
    <div className="relative mx-auto w-full max-w-[760px]">
      <div className="absolute inset-0 rounded-[32px] bg-[radial-gradient(ellipse_at_top_right,rgba(49,87,213,0.10),transparent_52%),radial-gradient(ellipse_at_bottom_left,rgba(23,43,80,0.06),transparent_48%)]" aria-hidden="true" />
      <div className="absolute left-[42%] top-[32%] hidden h-[240px] w-[240px] -translate-x-1/2 rounded-full border border-[#3157D5]/10 lg:block" aria-hidden="true" />
      <div className="absolute left-[42%] top-[36%] hidden h-[150px] w-[150px] -translate-x-1/2 rounded-full border border-[#3157D5]/[0.16] lg:block" aria-hidden="true" />
      <svg className="absolute inset-0 hidden h-full w-full lg:block" viewBox="0 0 760 520" fill="none" aria-hidden="true">
        <path d="M120 120C210 170 250 190 310 228" stroke="#B9CAE8" strokeDasharray="4 6" />
        <path d="M560 120C470 170 430 190 365 228" stroke="#B9CAE8" strokeDasharray="4 6" />
        <path d="M120 390C210 340 250 320 310 286" stroke="#B9CAE8" strokeDasharray="4 6" />
        <path d="M590 390C500 340 455 320 370 286" stroke="#B9CAE8" strokeDasharray="4 6" />
      </svg>

      {SECONDARY_PLATFORMS.map((platform) => (
        <LogoFloat key={platform.name} platform={platform} />
      ))}

      <div className="mb-4 flex flex-wrap items-center justify-center gap-3 lg:hidden" aria-label="AI systems people use">
        <div className="flex h-12 w-12 items-center justify-center rounded-[14px] border border-[#D7E1F3] bg-white">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brands/openai.webp" alt="ChatGPT logo" width={28} height={28} className="h-7 w-7 object-contain" loading="eager" decoding="async" />
        </div>
        {SECONDARY_PLATFORMS.filter((p) => p.name !== 'Muse').map((platform) => (
          <div key={platform.name} className="flex h-10 w-10 items-center justify-center rounded-[12px] border border-[#E3E8EF] bg-white/95">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={platform.src} alt={platform.alt} width={24} height={24} className="h-6 w-6 object-contain" loading="eager" decoding="async" />
          </div>
        ))}
      </div>

      <div className="relative mx-auto w-full max-w-[640px] rounded-[28px] border border-[#DCE4F0] bg-white">
        <div className="flex items-center justify-between gap-4 border-b border-[#E7EBF2] px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-[12px] border border-[#E3E8EF] bg-[#F7F8FA]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brands/openai.webp" alt="ChatGPT logo" width={24} height={24} className="h-6 w-6 object-contain" loading="eager" decoding="async" />
            </div>
            <div>
              <p className="text-[14px] font-semibold text-[#101827]">ChatGPT</p>
              <p className="font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#64748B]">AI agent interface</p>
            </div>
          </div>
          <div className="inline-flex items-center gap-2 rounded-full border border-[#D8E2F3] bg-[#F8FAFF] px-3 py-1.5 text-[11px] text-[#3157D5]">
            <GatewayMark className="h-4 w-4" />
            <span className="font-ap-mono uppercase tracking-[0.08em]">AgentPort</span>
          </div>
        </div>

        <div className="space-y-5 px-5 py-6 sm:px-6">
          <div className="flex justify-end">
            <div className="max-w-[84%] rounded-[20px] rounded-br-[6px] bg-[#F3F4F6] px-4 py-3 text-[15px] leading-7 text-[#172B50]">
              What can this business help with, and what should I do next?
            </div>
          </div>

          <div className="max-w-[92%] space-y-4">
            <p className="text-[15px] leading-7 text-[#172B50]">
              This business can help with selected services and information it has chosen to make available.
            </p>
            <div className="rounded-[18px] border border-[#DCE6F7] bg-[#F8FAFF] p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="font-ap-mono text-[10px] uppercase tracking-[0.12em] text-[#3157D5]">Available through AgentPort</p>
                <span className="font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#64748B]">Controlled</span>
              </div>
              <ul className="mt-3 space-y-2 text-[14px] leading-6 text-[#334155]">
                <li className="flex gap-2"><span className="mt-[9px] h-1.5 w-1.5 rounded-full bg-[#3157D5]" aria-hidden="true" />Services and service details</li>
                <li className="flex gap-2"><span className="mt-[9px] h-1.5 w-1.5 rounded-full bg-[#3157D5]" aria-hidden="true" />Hours, policies and contact details</li>
                <li className="flex gap-2"><span className="mt-[9px] h-1.5 w-1.5 rounded-full bg-[#3157D5]" aria-hidden="true" />A supported next step, when the business allows it</li>
              </ul>
            </div>
            <p className="text-[15px] leading-7 text-[#172B50]">If you want, you can request the next available step.</p>
          </div>
        </div>

        <div className="border-t border-[#E7EBF2] px-5 py-4">
          <div className="flex items-center justify-between gap-4 rounded-[16px] border border-[#E3E8EF] bg-[#FCFCFD] px-4 py-3">
            <span className="text-[14px] text-[#94A3B8]">Ask about this business...</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#101827] text-white" aria-hidden="true">
              <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M8 12V4M4.5 7 8 3.5 11.5 7" />
              </svg>
            </span>
          </div>
        </div>
      </div>

      <div className="pointer-events-none absolute -right-2 top-[18%] hidden w-[190px] rounded-[20px] border border-[#DCE4F0] bg-white/95 p-4 lg:block" aria-hidden="true">
        <div className="flex items-center gap-3">
          <GatewayMark className="h-10 w-10" />
          <div>
            <p className="text-[13px] font-medium text-[#101827]">AgentPort</p>
            <p className="text-[11px] text-[#64748B]">Controlled access</p>
          </div>
        </div>
        <div className="mt-3 space-y-1.5 text-[11px] leading-5 text-[#64748B]">
          <p className="flex items-center gap-2"><span className="h-1 w-1 rounded-full bg-[#3157D5]" />Selected information</p>
          <p className="flex items-center gap-2"><span className="h-1 w-1 rounded-full bg-[#3157D5]" />Supported actions</p>
          <p className="flex items-center gap-2"><span className="h-1 w-1 rounded-full bg-[#3157D5]" />Rules applied</p>
        </div>
      </div>
    </div>
  )
}
