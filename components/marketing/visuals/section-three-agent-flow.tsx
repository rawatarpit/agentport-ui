'use client'

import { useEffect, useRef, useState } from 'react'

const STEPS = [
  {
    title: 'Agents ask their question directly',
    copy: 'They put the question right in the address and land on your desk.',
    label: 'Fetch site',
    detail: 'agentport.example/?question=how are you different from competitors',
  },
  {
    title: 'AgentPort reads your site',
    copy: 'It fetches the context an agent needs to make a useful decision.',
    label: 'Read context',
    detail: 'yourbusiness.com/pricing · Security overview.pdf',
  },
  {
    title: 'You get the answer',
    copy: 'Your team’s knowledge comes back in a clear, direct reply.',
    label: 'Answer ready',
    detail: 'Here’s the clearest answer for your buyer',
  },
] as const

export function SectionThreeAgentFlow() {
  const [active, setActive] = useState(0)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return

    let timer: number | undefined

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && timer === undefined) {
          timer = window.setInterval(() => setActive((current) => (current + 1) % STEPS.length), 3600)
        } else if (!entry.isIntersecting && timer !== undefined) {
          window.clearInterval(timer)
          timer = undefined
        }
      },
      { threshold: 0.35 },
    )

    observer.observe(root)
    return () => {
      if (timer !== undefined) window.clearInterval(timer)
      observer.disconnect()
    }
  }, [])

  const step = STEPS[active]

  return (
    <div ref={rootRef} className="ap-premium-stage ap-section-three-flow rounded-[24px] border border-[#DCE4EE] bg-white p-4 sm:p-5">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(220px,0.8fr)] lg:items-center">
        <div className="ap-mock-site relative overflow-hidden rounded-[20px] border border-[#DDE4ED] bg-[#FCFCFD]">
          <div className="flex h-12 items-center gap-4 border-b border-[#E8EDF3] px-4 text-[#A4AFBD]">
            <span className="text-[10px] tracking-[0.18em]">● ● ●</span>
            <span className="rounded-full border border-[#E5E9EF] bg-white px-4 py-1.5 text-[11px]">yourbusiness.com</span>
          </div>
          <div className="px-5 py-7 sm:px-9 sm:py-9">
            <p className="text-[18px] font-medium text-[#B0B6C0] sm:text-[23px]">Ready to plan your next project?</p>
            <div className="mt-4 flex gap-2"><span className="rounded-full bg-[#747B84] px-4 py-2 text-[11px] text-white">Start free</span><span className="rounded-full bg-[#EFF1F4] px-4 py-2 text-[11px] text-[#8D96A1]">Book a demo</span></div>
            <div className="mt-7 grid grid-cols-3 gap-2"><i className="h-2 rounded-full bg-[#F0F2F5]" /><i className="h-2 rounded-full bg-[#F0F2F5]" /><i className="h-2 rounded-full bg-[#F0F2F5]" /></div>
            <div className="mt-8 grid grid-cols-4 gap-5 border-t border-[#E8EDF3] pt-5 text-[10px] leading-5 text-[#969FAA]
            "><b className="text-[#59616D]">Y Yoursite</b><span>Product<br />Features<br />Pricing</span><span>Company<br />About<br />Careers</span><span>Resources<br />Docs<br />Status</span></div>
          </div>
          <div key={active} className="ap-section-three-card absolute left-[8%] right-[8%] top-[38%] rounded-[18px] border border-[#D6DFEA] bg-white/95 p-4 shadow-[0_18px_45px_rgba(34,57,88,.16)] sm:left-[18%] sm:right-[18%]">
            <div className="flex items-center gap-2 text-[12px] text-[#334155]"><span className="h-2 w-2 rounded-full bg-[#4F7DF0] ap-pulse-soft" /><b>{step.label}</b><span className="ml-auto text-[10px] text-[#94A3B8]">● Running</span></div>
            <p className="mt-3 truncate text-[11px] text-[#8A97A8]">{step.detail}</p>
          </div>
        </div>

        <div className="relative">
          {STEPS.map((item, index) => (
            <button key={item.title} type="button" onClick={() => setActive(index)} className={`ap-flow-step w-full border-t border-[#E3E8EF] py-5 text-left transition-colors ${active === index ? 'text-[#101827]' : 'text-[#94A3B8]'}`}>
              <span className="mr-3 font-ap-mono text-[10px]">0{index + 1}</span>
              <span className="text-[15px] font-medium">{item.title}</span>
              {active === index && <p className="ml-8 mt-2 max-w-[300px] text-[13px] leading-6 text-[#64748B]">{item.copy}</p>}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
