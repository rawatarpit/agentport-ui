'use client'

import { useState } from 'react'
import { useViewportCycle } from '@/components/marketing/use-viewport-cycle'

type FlowKind = 'analytics' | 'closing'

const FLOWS = {
  analytics: [
    { label: 'Request received', title: 'An agent asks about availability', detail: 'Check tomorrow morning for two people', status: 'Observed', footer: 'Agent activity enters the record' },
    { label: 'Policy evaluated', title: 'AgentPort checks the request', detail: 'Capability allowed · scope verified · rules passed', status: 'Handled', footer: 'Every decision is classified before it moves' },
    { label: 'Outcome recorded', title: 'The result becomes measurable', detail: 'Answered · 1 request · 0 approval holds', status: 'Recorded', footer: 'Analytics show what agents need and what rules do next' },
  ],
  closing: [
    { label: 'Agent question', title: 'Find a service for my team', detail: 'The agent asks in a machine-readable way', status: 'Received', footer: 'No scraping. No guessing.' },
    { label: 'AgentPort control', title: 'The request meets your rules', detail: 'Selected information · supported capability · scoped access', status: 'Allowed', footer: 'Your business stays in control' },
    { label: 'Business outcome', title: 'A clear answer comes back', detail: 'The agent gets only what the business approved', status: 'Complete', footer: 'Every outcome is visible and auditable' },
  ],
} as const

export function AgentFlowSequence({ kind }: { kind: FlowKind }) {
  const [active, setActive] = useState(0)
  const rootRef = useViewportCycle(() => setActive((value) => (value + 1) % FLOWS[kind].length), 3600)
  const flow = FLOWS[kind][active]

  return (
    <div ref={rootRef} className="ap-flow-sequence overflow-hidden rounded-[28px] border border-[#D7DFEA] bg-white p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8EDF3] pb-4"><div><p className="font-ap-mono text-[11px] uppercase tracking-[0.14em] text-[#3157D5]">{kind === 'analytics' ? 'Live agent analytics' : 'AgentPort in motion'}</p><p className="mt-2 text-[14px] text-[#64748B]">A request moves through a governed path.</p></div><span className="inline-flex items-center gap-2 rounded-full border border-[#D7E2F6] bg-[#F8FAFF] px-3 py-1.5 font-ap-mono text-[10px] uppercase tracking-[0.08em] text-[#3157D5]"><span className="h-1.5 w-1.5 rounded-full bg-[#4F7DF0] ap-pulse-soft" />Step {String(active + 1).padStart(2, '0')} / 03</span></div>
      <div className="mt-5 grid gap-4 lg:grid-cols-[1fr_auto_1fr_auto_1fr] lg:items-stretch">
        <div className={`ap-flow-panel rounded-[20px] border p-5 ${active === 0 ? 'border-[#B9CBE8] bg-[#F8FAFF]' : 'border-[#E3E8EF] bg-[#FCFCFD]'}`}><p className="font-ap-mono text-[10px] uppercase tracking-[0.1em] text-[#64748B]">Agent</p><p className="mt-4 text-[17px] font-medium leading-6 text-[#101827]">{active === 0 ? flow.title : 'Customer request'}</p><div className="mt-4 rounded-[14px] border border-[#E8EBF0] bg-white px-3.5 py-3 text-[12px] leading-5 text-[#64748B]">{active === 0 ? flow.detail : 'Question arrives with an identity and requested capability.'}</div><span className="mt-4 inline-flex rounded-full border border-[#E3E8EF] bg-white px-2.5 py-1 font-ap-mono text-[9px] uppercase tracking-[0.08em] text-[#64748B]">Machine-readable</span></div>
        <div className="hidden items-center justify-center lg:flex" aria-hidden="true"><span className="ap-flow-dot-line" /></div>
        <div key={active} className="ap-flow-panel ap-flow-panel-active rounded-[20px] border border-[#C9D7F3] bg-[#F8FAFF] p-5"><div className="flex items-center justify-between gap-3"><p className="font-ap-mono text-[10px] uppercase tracking-[0.1em] text-[#3157D5]">AgentPort</p><span className="rounded-full border border-[#D7E2F6] bg-white px-2.5 py-1 font-ap-mono text-[9px] uppercase tracking-[0.08em] text-[#3157D5]">{flow.status}</span></div><p className="mt-4 text-[17px] font-medium leading-6 text-[#101827]">{flow.label}</p><div className="mt-4 space-y-2"><div className="flex items-center gap-2 rounded-[12px] border border-[#DCE7F8] bg-white px-3 py-2.5 text-[12px] text-[#475569]"><span className="h-1.5 w-1.5 rounded-full bg-[#4F7DF0] ap-pulse-soft" />Identity and scope checked</div><div className="flex items-center gap-2 rounded-[12px] border border-[#DCE7F8] bg-white px-3 py-2.5 text-[12px] text-[#475569]"><span className="h-1.5 w-1.5 rounded-full bg-[#4F7DF0] ap-pulse-soft" />Rules applied before outcome</div></div></div>
        <div className="hidden items-center justify-center lg:flex" aria-hidden="true"><span className="ap-flow-dot-line" /></div>
        <div className={`ap-flow-panel rounded-[20px] border p-5 ${active === 2 ? 'border-[#CFE2D5] bg-[#F6FAF7]' : 'border-[#E3E8EF] bg-[#FCFCFD]'}`}><p className="font-ap-mono text-[10px] uppercase tracking-[0.1em] text-[#3E7B58]">Business outcome</p><p className="mt-4 text-[17px] font-medium leading-6 text-[#101827]">{active === 2 ? flow.title : 'Outcome in progress'}</p><div className="mt-4 rounded-[14px] border border-[#DEEAE1] bg-white px-3.5 py-3 text-[12px] leading-5 text-[#456152]">{active === 2 ? flow.detail : 'The request is being checked and will be recorded with its final state.'}</div><span className="mt-4 inline-flex rounded-full border border-[#D5E6DA] bg-white px-2.5 py-1 font-ap-mono text-[9px] uppercase tracking-[0.08em] text-[#3E7B58]">Auditable</span></div>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-[#E8EDF3] bg-[#F8FAFC] px-4 py-3"><p className="text-[13px] text-[#64748B]">{flow.footer}</p><div className="flex gap-1.5">{FLOWS[kind].map((item, index) => <button key={item.label} type="button" onClick={() => setActive(index)} aria-label={`Show step ${index + 1}`} className={`h-1.5 rounded-full transition-all ${active === index ? 'w-7 bg-[#3157D5]' : 'w-1.5 bg-[#CBD5E1]'}`} />)}</div></div>
    </div>
  )
}
