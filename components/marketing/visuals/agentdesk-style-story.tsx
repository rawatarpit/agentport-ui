'use client'

import { useEffect, useRef, useState } from 'react'

type StoryVariant = 'discovery' | 'product' | 'information' | 'capabilities' | 'rules' | 'analytics' | 'intelligence' | 'closing'

type StoryStep = { title: string; copy: string; action: string; detail: string }

const STORIES: Record<StoryVariant, { eyebrow: string; browser: string; steps: StoryStep[] }> = {
  discovery: { eyebrow: 'How discovery changes', browser: 'yourbusiness.com', steps: [
    { title: 'People searched and browsed', copy: 'Customers did the work across many tabs and pages.', action: 'Search results', detail: 'Websites · Menus · Manual comparison' },
    { title: 'An agent asks a question', copy: 'The customer starts with a conversation instead of a search box.', action: 'Question received', detail: 'Find a provider that can help my team' },
    { title: 'The answer becomes actionable', copy: 'The agent can move from discovery to a supported next step.', action: 'Agent-ready result', detail: 'Services · Availability · Clear next action' },
  ] },
  product: { eyebrow: 'The access layer', browser: 'agentport.control', steps: [
    { title: 'An agent needs business information', copy: 'A customer asks for an answer your business already knows.', action: 'Request received', detail: 'What services do you offer?' },
    { title: 'AgentPort checks the boundary', copy: 'Only information selected by the business is considered.', action: 'Rules checked', detail: 'Business profile · Services · Policies' },
    { title: 'The business responds clearly', copy: 'The agent gets a useful answer without operating the human interface.', action: 'Answer returned', detail: 'Selected information only' },
  ] },
  information: { eyebrow: 'Business information', browser: 'yourbusiness.com/admin', steps: [
    { title: 'Choose what agents can see', copy: 'Select the business facts that help agents answer accurately.', action: 'Shared with agents', detail: 'Services · Hours · Contact details' },
    { title: 'Keep sensitive records private', copy: 'Internal records stay outside the agent access boundary.', action: 'Kept private', detail: 'Internal records · Staff notes · Private systems' },
    { title: 'Change the boundary deliberately', copy: 'Your team can review the selected surface before publishing it.', action: 'Access configured', detail: '6 fields selected · 1 field private' },
  ] },
  capabilities: { eyebrow: 'Supported actions', browser: 'agentport.control', steps: [
    { title: 'An agent requests an action', copy: 'The request arrives with a named capability and scope.', action: 'Request received', detail: 'Check availability for tomorrow morning' },
    { title: 'The capability meets your rules', copy: 'AgentPort checks the capability before anything executes.', action: 'Capability allowed', detail: 'Availability check · Read access · Passed' },
    { title: 'The result comes back', copy: 'The agent gets the supported result your business chose to expose.', action: 'Outcome returned', detail: '3 available times · Recorded' },
  ] },
  rules: { eyebrow: 'Control and rules', browser: 'agentport.control', steps: [
    { title: 'Request received', copy: 'A person asks an agent for information or a supported action.', action: 'Request received', detail: 'Book me for tomorrow at 10:00 AM' },
    { title: 'Policy evaluation', copy: 'AgentPort checks identity, scope, capability, limits, and approval rules.', action: 'Policy evaluated', detail: 'Identity verified · Approval required' },
    { title: 'The decision is recorded', copy: 'The request is allowed, held for confirmation, or refused with a reason.', action: 'Waiting for approval', detail: 'No execution until confirmation is recorded' },
  ] },
  analytics: { eyebrow: 'Analytics and visibility', browser: 'agentport.control/analytics', steps: [
    { title: 'Agent activity arrives', copy: 'Every request becomes a structured event in the tenant record.', action: 'Activity observed', detail: '2,486 requests · 54% from ChatGPT' },
    { title: 'Outcomes are classified', copy: 'See what was answered, held, refused, or executed.', action: 'Outcomes recorded', detail: '1,942 answered · 311 held · 233 refused' },
    { title: 'Demand becomes a signal', copy: 'Use the pattern to improve the information and capabilities you expose.', action: 'Insight available', detail: 'Top demand: availability · +18.4% this week' },
  ] },
  intelligence: { eyebrow: 'Industry Intelligence', browser: 'agentport.control/intelligence', steps: [
    { title: 'Public signals are gathered', copy: 'AgentPort builds a brief from dated public evidence and business context.', action: 'Sources collected', detail: 'Public sources · Dated evidence · Unknowns marked' },
    { title: 'The market is interpreted', copy: 'Separate evidence from hypotheses so the brief stays honest.', action: 'Evidence reviewed', detail: 'Market signals · Consumer behaviour · Competition' },
    { title: 'Priorities become visible', copy: 'Your team sees what to improve first for agent-led discovery.', action: 'Readiness brief', detail: 'Strengths · Gaps · Recommended next steps' },
  ] },
  closing: { eyebrow: 'AgentPort in motion', browser: 'agentport.control', steps: [
    { title: 'An agent asks a question', copy: 'The agent starts with a machine-readable request.', action: 'Question received', detail: 'Find a service for my team' },
    { title: 'AgentPort keeps control', copy: 'The request meets the access, capability, and policy boundary.', action: 'Rules applied', detail: 'Selected information · Scoped access' },
    { title: 'Your business sees the outcome', copy: 'The answer is useful to the agent and visible to your team.', action: 'Outcome complete', detail: 'Clear answer · Recorded decision · Full visibility' },
  ] },
}

export function AgentDeskStyleStory({ variant }: { variant: StoryVariant }) {
  const story = STORIES[variant]
  const rootRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const activeRef = useRef(0)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return

    const sync = () => {
      const rect = root.getBoundingClientRect()
      const travel = Math.max(1, root.offsetHeight - window.innerHeight * 0.48)
      const progress = Math.min(0.999, Math.max(0, (window.innerHeight * 0.58 - rect.top) / travel))
      const next = Math.min(story.steps.length - 1, Math.floor(progress * story.steps.length))
      if (next !== activeRef.current) {
        activeRef.current = next
        setActive(next)
      }
    }

    sync()
    window.addEventListener('scroll', sync, { passive: true })
    window.addEventListener('resize', sync)
    return () => { window.removeEventListener('scroll', sync); window.removeEventListener('resize', sync) }
  }, [story.steps.length])

  const step = story.steps[active]

  return (
    <div ref={rootRef} className="ap-scroll-story relative min-h-[760px] rounded-[28px] border border-[#D7DFEA] bg-white p-4 sm:p-6">
      <div className="sticky top-24 grid gap-7 lg:grid-cols-[minmax(0,1.2fr)_minmax(260px,.8fr)] lg:items-center">
        <div className="ap-scroll-story-browser relative overflow-hidden rounded-[24px] border border-[#DDE4ED] bg-[#FCFCFD] shadow-[0_22px_70px_rgba(27,55,95,.12)]">
          <div className="flex h-12 items-center gap-4 border-b border-[#E8EDF3] px-4 text-[#A4AFBD]"><span className="text-[10px] tracking-[0.18em]">● ● ●</span><span className="rounded-full border border-[#E5E9EF] bg-white px-4 py-1.5 text-[11px]">{story.browser}</span></div>
          <div className={`ap-story-canvas px-5 py-8 sm:px-10 sm:py-12 ${active === 1 ? 'is-blurred' : ''}`}>
            <div className="flex items-center justify-between border-b border-[#E8EDF3] pb-5"><div className="h-3 w-28 rounded-full bg-[#DDE3EB]" /><div className="flex gap-2"><span className="h-2 w-2 rounded-full bg-[#DDE3EB]" /><span className="h-2 w-2 rounded-full bg-[#DDE3EB]" /><span className="h-2 w-2 rounded-full bg-[#DDE3EB]" /></div></div>
            <div className="mt-8 max-w-[520px]"><div className="h-7 w-3/4 rounded-full bg-[#D7DDE6]" /><div className="mt-4 h-3 w-full rounded-full bg-[#EEF1F5]" /><div className="mt-2 h-3 w-5/6 rounded-full bg-[#EEF1F5]" /><div className="mt-7 flex gap-2"><span className="rounded-full bg-[#747B84] px-4 py-2 text-[11px] text-white">Start free</span><span className="rounded-full bg-[#EFF1F4] px-4 py-2 text-[11px] text-[#8D96A1]">Learn more</span></div></div>
            <div className="mt-12 grid grid-cols-3 gap-3"><span className="h-24 rounded-[14px] bg-[#F0F2F5]" /><span className="h-24 rounded-[14px] bg-[#F0F2F5]" /><span className="h-24 rounded-[14px] bg-[#F0F2F5]" /></div>
            <div className="mt-9 grid grid-cols-4 gap-4 border-t border-[#E8EDF3] pt-5"><span className="h-2 rounded-full bg-[#E3E7EC]" /><span className="h-2 rounded-full bg-[#E3E7EC]" /><span className="h-2 rounded-full bg-[#E3E7EC]" /><span className="h-2 rounded-full bg-[#E3E7EC]" /></div>
          </div>
          <div key={active} className="ap-story-action absolute left-[9%] right-[9%] top-[37%] rounded-[18px] border border-[#D2DDEA] bg-white/95 p-4 shadow-[0_18px_48px_rgba(34,57,88,.18)] sm:left-[18%] sm:right-[18%]"><div className="flex items-center gap-2 text-[12px] text-[#334155]"><span className="h-2 w-2 rounded-full bg-[#4F7DF0] ap-pulse-soft" /><b>{step.action}</b><span className="ml-auto text-[10px] text-[#94A3B8]">AgentPort</span></div><p className="mt-3 truncate text-[11px] text-[#8A97A8]">{step.detail}</p></div>
        </div>
        <div className="ap-scroll-story-copy">
          <p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-[#3157D5]">{story.eyebrow}</p>
          <div className="mt-5 space-y-1.5">{story.steps.map((item, index) => <button key={item.title} type="button" onClick={() => { activeRef.current = index; setActive(index) }} className={`ap-story-step w-full border-t border-[#E3E8EF] py-4 text-left transition-colors ${active === index ? 'text-[#101827]' : 'text-[#94A3B8]'}`}><span className="mr-3 font-ap-mono text-[10px]">0{index + 1}</span><span className="text-[15px] font-medium">{item.title}</span>{active === index ? <p className="ml-8 mt-2 max-w-[300px] text-[13px] leading-6 text-[#64748B]">{item.copy}</p> : null}</button>)}</div>
          <div className="mt-5 rounded-[14px] border border-[#E8EDF3] bg-[#F8FAFC] px-4 py-3 text-[12px] leading-5 text-[#64748B]">Scroll to move through the flow.</div>
        </div>
      </div>
    </div>
  )
}
