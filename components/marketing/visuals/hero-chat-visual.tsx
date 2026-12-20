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
  {
    name: 'Claude',
    src: '/brands/claude.svg',
    alt: 'Claude by Anthropic logo',
    size: 32,
    className: 'right-[2%] top-[10%] h-[58px] w-[58px] sm:right-[0%] sm:top-[12%]',
    imgClassName: 'h-8 w-8',
  },
  {
    name: 'Gemini',
    src: '/brands/gemini.svg',
    alt: 'Google Gemini logo',
    size: 32,
    className: 'left-[-1%] bottom-[18%] h-[56px] w-[56px] sm:left-[-2%] sm:bottom-[20%]',
    imgClassName: 'h-8 w-8',
  },
  {
    name: 'Copilot',
    src: '/brands/copilot.svg',
    alt: 'Microsoft Copilot logo',
    size: 32,
    className: 'right-[4%] bottom-[8%] h-[56px] w-[56px] sm:right-[2%] sm:bottom-[10%]',
    imgClassName: 'h-8 w-8',
  },
  {
    name: 'Perplexity',
    src: '/brands/perplexity.svg',
    alt: 'Perplexity logo',
    size: 30,
    className: 'left-[10%] top-[2%] h-[52px] w-[52px] sm:left-[8%] sm:top-[0%]',
    imgClassName: 'h-7 w-7',
  },
]

function LogoFloat({ platform }: { platform: PlatformLogo }) {
  return (
    <div
      className={`absolute ${platform.className} hidden items-center justify-center rounded-[18px] border border-[#DCE4F0] bg-white/96 lg:flex`}
      aria-hidden="true"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={platform.src}
        alt={platform.alt}
        width={platform.size}
        height={platform.size}
        className={`${platform.imgClassName} object-contain`}
        loading="eager"
        decoding="async"
      />
    </div>
  )
}

export function HeroChatVisual() {
  return (
    <div className="relative mx-auto w-full max-w-[760px]">
      <div
        className="absolute inset-0 rounded-[32px] bg-[radial-gradient(ellipse_at_top_right,rgba(49,87,213,0.10),transparent_52%),radial-gradient(ellipse_at_bottom_left,rgba(23,43,80,0.06),transparent_48%)]"
        aria-hidden="true"
      />
      <div
        className="absolute left-[42%] top-[34%] hidden h-[220px] w-[220px] -translate-x-1/2 rounded-full border border-[#3157D5]/10 lg:block"
        aria-hidden="true"
      />
      <div
        className="absolute left-[42%] top-[38%] hidden h-[140px] w-[140px] -translate-x-1/2 rounded-full border border-[#3157D5]/[0.14] lg:block"
        aria-hidden="true"
      />

      {SECONDARY_PLATFORMS.map((platform) => (
        <LogoFloat key={platform.name} platform={platform} />
      ))}

      <div className="mb-4 flex items-center justify-center gap-3 lg:hidden" aria-label="AI systems people use">
        <div className="flex h-12 w-12 items-center justify-center rounded-[14px] border border-[#D7E1F3] bg-white">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brands/openai.svg" alt="OpenAI logo" width={28} height={28} className="h-7 w-7 object-contain" loading="eager" decoding="async" />
        </div>
        {SECONDARY_PLATFORMS.map((platform) => (
          <div key={platform.name} className="flex h-10 w-10 items-center justify-center rounded-[12px] border border-[#E3E8EF] bg-white/95">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={platform.src} alt={platform.alt} width={24} height={24} className="h-6 w-6 object-contain" loading="eager" decoding="async" />
          </div>
        ))}
      </div>

      <div className="relative mx-auto w-full max-w-[640px] rounded-[28px] border border-[#DCE4F0] bg-white">
        <div className="flex items-center justify-between gap-4 border-b border-[#E7EBF2] px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-[#F7F8FA] border border-[#E3E8EF]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/brands/openai.svg"
                alt="OpenAI logo"
                width={24}
                height={24}
                className="h-6 w-6 object-contain"
                loading="eager"
                decoding="async"
              />
            </div>
            <div>
              <p className="text-[14px] font-semibold text-[#101827]">ChatGPT</p>
              <p className="text-[12px] text-[#64748B]">Conversation</p>
            </div>
          </div>
          <div className="inline-flex items-center gap-2 rounded-full border border-[#D8E2F3] bg-[#F8FAFF] px-3 py-1.5 text-[11px] text-[#3157D5]">
            <GatewayMark className="h-4 w-4" />
            <span>AgentPort connected</span>
          </div>
        </div>

        <div className="space-y-5 px-5 py-6 sm:px-6">
          <div className="flex justify-end">
            <div className="max-w-[88%] rounded-[22px] rounded-br-[8px] bg-[#F3F5F8] px-4 py-3 text-[14px] leading-7 text-[#172B50]">
              What services does this business offer, and can I book a site visit?
            </div>
          </div>

          <div className="flex gap-3">
            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] border border-[#E3E8EF] bg-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brands/openai.svg" alt="" width={18} height={18} className="h-[18px] w-[18px] object-contain" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1 space-y-4">
              <p className="pt-1 text-[14px] leading-7 text-[#172B50]">
                I can access the business information and capabilities this business has made available through AgentPort.
              </p>

              <div className="rounded-[20px] border border-[#D8E2F3] bg-[#F8FAFF] p-4">
                <div className="flex flex-wrap items-center gap-3 border-b border-[#DCE6F7] pb-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-[12px] border border-[#D7E2F6] bg-white">
                    <GatewayMark className="h-7 w-7" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[13px] font-semibold text-[#101827]">AgentPort access layer</p>
                    <p className="text-[12px] text-[#64748B]">Selected business information and capabilities</p>
                  </div>
                  <span className="ml-auto rounded-full bg-[#EEF3FF] px-2.5 py-1 font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#3157D5]">
                    Controlled access
                  </span>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-[14px] border border-[#E3E8EF] bg-white p-3">
                    <p className="font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#64748B]">Information available</p>
                    <p className="mt-2 text-[13px] leading-6 text-[#172B50]">Services and coverage</p>
                    <p className="text-[13px] leading-6 text-[#172B50]">Business hours and location</p>
                    <p className="text-[13px] leading-6 text-[#172B50]">Contact details</p>
                  </div>
                  <div className="rounded-[14px] border border-[#D5E1F7] bg-white p-3">
                    <p className="font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#3157D5]">Supported capability</p>
                    <p className="mt-2 text-[14px] font-medium text-[#101827]">Request a site visit</p>
                    <p className="mt-1 text-[12px] leading-6 text-[#64748B]">Handled according to business rules</p>
                    <div className="mt-3 inline-flex items-center gap-2 text-[11px] text-[#3157D5]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#3157D5]" aria-hidden="true" />
                      Available through AgentPort
                    </div>
                  </div>
                </div>
                <p className="mt-3 text-[11px] leading-5 text-[#64748B]">Only information and capabilities selected by the business are available.</p>
              </div>

              <p className="text-[14px] leading-7 text-[#172B50]">
                This business has made its services and contact details available. If you want, I can submit a site visit request through the supported capability.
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
