'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { GatewayMark } from '@/components/marketing/graphics/gateway-mark'
import { useViewportCycle } from '@/components/marketing/use-viewport-cycle'

const AGENTS = [
  { name: 'ChatGPT', src: '/brands/openai.webp' },
  { name: 'Claude', src: '/brands/claude.webp' },
  { name: 'Gemini', src: '/brands/gemini.webp' },
  { name: 'Copilot', src: '/brands/copilot.webp' },
  { name: 'Grok', src: '/brands/grok.webp' },
  { name: 'Muse', src: '/brands/muse.webp' },
] as const

function AgentLogo({ index, small = false }: { index: number; small?: boolean }) {
  const agent = AGENTS[index % AGENTS.length]
  return <span className={`ap-agent-logo ${small ? 'is-small' : ''}`} title={agent.name}><Image src={agent.src} alt="" width={18} height={18} />{!small ? <span>{agent.name}</span> : null}</span>
}

export function PremiumHeroVisual() {
  const [active, setActive] = useState(0)
  const ref = useViewportCycle(() => setActive((value) => (value + 1) % 3), 4000)
  const asks = ['Find a provider for my team', 'Can we book tomorrow morning?', 'What does your approval policy allow?']
  return <div ref={ref} className="ap-premium-visual ap-hero-premium relative overflow-hidden rounded-[32px] border border-[#CCD8EA] bg-[#F7FAFF] p-4 sm:p-7"><div className="ap-hero-stars" /><div className="ap-hero-orbit orbit-a" /><div className="ap-hero-orbit orbit-b" /><div className="relative grid min-h-[470px] items-center gap-8 lg:grid-cols-[.78fr_1.22fr]"><div className="relative z-10"><p className="font-ap-mono text-[10px] uppercase tracking-[.18em] text-[#3157D5]">Built for the AI interfaces people already use</p><div className="mt-5 flex flex-wrap gap-2">{AGENTS.map((_, index) => <AgentLogo key={index} index={index} small />)}</div><h3 className="mt-8 max-w-[360px] text-[clamp(2rem,4vw,3.5rem)] font-medium leading-[.98] tracking-[-.07em] text-[#101827]">The next customer may arrive through an agent.</h3><p className="mt-5 max-w-[370px] text-[15px] leading-7 text-[#64748B]">AgentPort gives that agent a governed way to understand, ask, and act.</p></div><div className="relative min-h-[330px]"><div className="ap-hero-hub"><GatewayMark className="h-14 w-14" /><span>AgentPort</span><small>controlled access</small></div>{[0,1,2,3,4].map((index) => <div key={index} className={`ap-hero-agent agent-${index}`}><AgentLogo index={index} small /></div>)}<div key={active} className="ap-hero-request"><div className="flex items-center gap-2"><AgentLogo index={active} small /><b>{AGENTS[active].name}</b><span className="ml-auto text-[10px] text-[#94A3B8]">live request</span></div><p>{asks[active]}</p><div className="mt-3 flex items-center gap-2 text-[10px] uppercase tracking-[.12em] text-[#3157D5]"><span className="h-1.5 w-1.5 rounded-full bg-[#4F7DF0]" /> rules checked before response</div></div></div></div></div>
}

export function PremiumDiscoveryVisual() {
  const [active, setActive] = useState(0)
  const ref = useViewportCycle(() => setActive((value) => (value + 1) % 3), 3600)
  const beats = [
    ['Customer asks', 'Where can I book a team session tomorrow morning?', 'A question arrives in a chat, not on a search results page.'],
    ['Agent checks', 'Services, hours, booking rules.', 'The agent needs facts it can trust, not prose to browse.'],
    ['Business answers', 'An approved next step with clear details.', 'Your facts and policy shape the reply before it sends.'],
  ]
  return <div ref={ref} className="ap-premium-visual ap-discovery-premium ap-shift-scene overflow-hidden rounded-[30px] border border-[#D6E0ED] bg-white p-5 sm:p-7"><div className="flex items-end justify-between border-b border-[#E8EDF3] pb-5"><div><p className="font-ap-mono text-[10px] uppercase tracking-[.18em] text-[#3157D5]">The discovery shift</p><h3 className="mt-3 text-[26px] font-medium tracking-[-.06em] text-[#101827]">The first stop is a conversation.</h3></div><span className="font-ap-mono text-[10px] text-[#94A3B8]">STEP / 0{active + 1}</span></div><div className="ap-shift-thread mt-7"><div className="ap-shift-bubble is-customer"><div className="ap-shift-bubble-top"><span className="ap-shift-mark">?</span><small>customer</small></div><b>Where can I book a team session tomorrow morning?</b></div><div className="ap-shift-reply" key={active}><div className="ap-shift-bubble-top"><span className="ap-shift-mark">→</span><small>{beats[active][0]}</small></div><b>{beats[active][1]}</b><p>{beats[active][2]}</p></div></div><div className="ap-shift-contrast"><div className="ap-shift-contrast-row is-before"><span>before</span><b>Website visit</b><small>Browse pages and compare</small></div><div className="ap-shift-contrast-row is-now"><span>now</span><b>Agent conversation</b><small>Your business facts answer directly</small></div></div><div className="ap-shift-steps">{beats.map(([label], index) => <button type="button" key={label} onClick={() => setActive(index)} className={active === index ? 'is-active' : ''}><span>0{index + 1}</span><b>{label}</b></button>)}</div></div>
}

export function PremiumGatewayVisual() {
  const [active, setActive] = useState(1)
  const ref = useViewportCycle(() => setActive((value) => (value + 1) % 3), 3500)
  const layers = [['Discover', 'Find the approved surface'], ['Govern', 'Check identity and policy'], ['Act', 'Return a recorded outcome']]
  return <div ref={ref} className="ap-premium-visual ap-gateway-premium ap-gate-scene overflow-hidden rounded-[30px] border border-[#C9D7F3] bg-[#F4F8FF] p-5 sm:p-8"><div className="flex items-end justify-between"><div><p className="font-ap-mono text-[10px] uppercase tracking-[.18em] text-[#3157D5]">One access layer</p><h3 className="mt-3 text-[24px] font-medium tracking-[-.05em] text-[#101827]">Every request passes through a gate.</h3></div><span className="font-ap-mono text-[10px] text-[#94A3B8]">GATE / 0{active + 1}</span></div><div className="ap-gate-stage mt-8"><div className="ap-gate-agent"><span className="ap-gate-chatbot"><Image src="/brands/openai.webp" alt="Chatbot" width={32} height={32} /></span><b>Agent request</b><small>incoming</small></div><div className="ap-gate-stack">{layers.map(([label, text], index) => <button type="button" key={label} onClick={() => setActive(index)} className={`ap-gate-layer layer-${index} ${active === index ? 'is-active' : ''}`}><span>0{index + 1}</span><div><b>{label}</b><small>{text}</small></div><i>{index < active ? '✓' : index === active ? '→' : '·'}</i></button>)}</div><div className="ap-gate-result" key={active}><span className="ap-gate-result-mark">{active === 2 ? '✓' : '…'}</span><small>AgentPort outcome</small><b>{active === 2 ? 'Approved response' : 'Evaluating request'}</b><p>{active === 2 ? 'Useful, governed, recorded.' : 'The next control is running.'}</p></div></div></div>
}

export function PremiumInformationVisual() {
  const [active, setActive] = useState(0)
  const ref = useViewportCycle(() => setActive((value) => (value + 1) % 4), 3200)
  const fields = ['Services', 'Availability', 'Policies', 'Private records']
  return <div ref={ref} className="ap-premium-visual ap-information-premium ap-vault-scene overflow-hidden rounded-[30px] border border-[#DCE4EE] bg-white p-5 sm:p-7"><div className="flex items-end justify-between border-b border-[#E8EDF3] pb-5"><div><p className="font-ap-mono text-[10px] uppercase tracking-[.18em] text-[#64748B]">Business information</p><h3 className="mt-3 text-[24px] font-medium tracking-[-.05em] text-[#101827]">A visibility vault for your facts.</h3></div><span className="font-ap-mono text-[10px] text-[#94A3B8]">VISIBLE / PRIVATE</span></div><div className="ap-vault-stage mt-7"><div className="ap-vault-files">{fields.map((field, index) => <button type="button" key={field} onClick={() => setActive(index)} className={active === index ? 'is-active' : ''}><span>{index === 3 ? '×' : '✓'}</span><b>{field}</b><small>{index === 3 ? 'restricted' : 'agent-ready'}</small></button>)}</div><div className="ap-vault-divider"><span>boundary</span><i /></div><div className="ap-vault-window" key={active}><div className="ap-vault-window-top"><span>agent view</span><span>{active === 3 ? 'blocked' : 'selected'}</span></div><div className="ap-vault-window-mark">{active === 3 ? '×' : '✓'}</div><b>{fields[active]}</b><p>{active === 3 ? 'This record stays outside the agent boundary.' : 'Selected information is available with its business context.'}</p></div></div></div>
}

export function PremiumCapabilityVisual() {
  const [active, setActive] = useState(1)
  const ref = useViewportCycle(() => setActive((value) => (value + 1) % 3), 3300)
  const actions = [['Check availability', 'availability.read'], ['Request booking', 'booking.request'], ['Start service', 'service.start']]
  return <div ref={ref} className="ap-premium-visual ap-capability-premium ap-workbench-scene overflow-hidden rounded-[30px] border border-[#D7E2F6] bg-white p-5 sm:p-7"><div className="flex items-end justify-between border-b border-[#E8EDF3] pb-5"><div><p className="font-ap-mono text-[10px] uppercase tracking-[.18em] text-[#3157D5]">Business actions</p><h3 className="mt-3 text-[24px] font-medium tracking-[-.05em] text-[#101827]">Give agents a controlled toolbelt.</h3></div><span className="font-ap-mono text-[10px] text-[#3E8B5A]">READY / RULED</span></div><div className="ap-workbench-stage mt-7"><div className="ap-workbench-tools">{actions.map(([label, command], index) => <button type="button" key={command} onClick={() => setActive(index)} className={active === index ? 'is-active' : ''}><span>0{index + 1}</span><div><b>{label}</b><small>{command}</small></div><i>{active === index ? '●' : '○'}</i></button>)}</div><div className="ap-workbench-output" key={active}><span className="ap-workbench-output-label">Action contract</span><div className="ap-workbench-output-icon">→</div><b>{actions[active][0]}</b><p>Identity verified. Capability allowed. Result recorded.</p><div className="ap-workbench-output-grid"><span>scope <strong>selected</strong></span><span>policy <strong>passed</strong></span><span>record <strong>created</strong></span></div></div></div></div>
}

export function PremiumPolicyVisual() {
  const [active, setActive] = useState(2)
  const ref = useViewportCycle(() => setActive((value) => (value + 1) % 4), 2900)
  const labels = ['Identify', 'Scope', 'Limit', 'Approve']
  return <div ref={ref} className="ap-premium-visual ap-policy-premium ap-rule-gate-scene overflow-hidden rounded-[30px] border border-[#DCE4EE] bg-white p-5 sm:p-7"><div className="flex items-end justify-between border-b border-[#E8EDF3] pb-5"><div><p className="font-ap-mono text-[10px] uppercase tracking-[.18em] text-[#64748B]">Control and rules</p><h3 className="mt-3 text-[24px] font-medium tracking-[-.05em] text-[#101827]">A request earns the right to run.</h3></div><span className="font-ap-mono text-[10px] text-[#A46313]">FAIL CLOSED</span></div><div className="ap-rule-gate mt-7"><div className="ap-rule-spine" />{labels.map((label, index) => <button type="button" key={label} onClick={() => setActive(index)} className={`ap-rule-node ${index <= active ? 'is-passed' : ''} ${active === index ? 'is-active' : ''}`}><span>{index <= active ? '✓' : index + 1}</span><div><b>{label}</b><small>{index === 0 ? 'who is asking' : index === 1 ? 'what is requested' : index === 2 ? 'what is allowed' : 'human confirmation'}</small></div></button>)}</div><div className="ap-rule-decision" key={active}><span className="ap-rule-decision-mark">{active === 3 ? 'GO' : 'WAIT'}</span><div><b>{active === 3 ? 'Request approved' : `${labels[active]} is being checked`}</b><p>{active === 3 ? 'The outcome can move forward and be recorded.' : 'The request remains held until every gate is complete.'}</p></div></div></div>
}

export function PremiumAnalyticsVisual() {
  const [active, setActive] = useState(0)
  const ref = useViewportCycle(() => setActive((value) => (value + 1) % 2), 4500)
  const bars = active === 0 ? [34, 46, 42, 64, 58, 78, 92] : [42, 50, 54, 71, 68, 87, 96]
  return <div ref={ref} className="ap-premium-visual ap-analytics-premium ap-observatory-scene overflow-hidden rounded-[30px] border border-[#D7DFEA] bg-[#F8FAFF] p-5 sm:p-7"><div className="flex items-end justify-between border-b border-[#E4EBF4] pb-5"><div><p className="font-ap-mono text-[10px] uppercase tracking-[.18em] text-[#3157D5]">Analytics and visibility</p><h3 className="mt-3 text-[24px] font-medium tracking-[-.05em] text-[#101827]">See the signal before it becomes a miss.</h3></div><button type="button" onClick={() => setActive((value) => (value + 1) % 2)} className="border border-[#D7E2F6] bg-white px-3 py-1.5 font-ap-mono text-[10px] text-[#3157D5]">{active === 0 ? '7 days' : '30 days'} ↕</button></div><div className="ap-observatory-stage mt-7"><div className="ap-observatory-chart"><div className="ap-observatory-chart-head"><span>agent demand</span><strong>+18.4%</strong></div><div className="ap-observatory-bars">{bars.map((bar, index) => <i key={index} style={{ height: `${bar}%`, animationDelay: `${index * 90}ms` }} />)}</div><div className="ap-observatory-axis"><span>Mon</span><span>Wed</span><span>Fri</span><span>Sun</span></div></div><div className="ap-observatory-readout"><div><span>requests</span><b>{active === 0 ? '9,842' : '12,406'}</b></div><div><span>answered</span><b className="green-text">{active === 0 ? '7,904' : '10,812'}</b></div><div><span>held</span><b className="amber-text">{active === 0 ? '1,102' : '1,440'}</b></div><div><span>sources</span><b>{active === 0 ? '06' : '09'}</b></div></div></div><div className="ap-observatory-footer"><span><i className="blue-dot" /> demand</span><span><i className="green-dot" /> answered</span><span><i className="amber-dot" /> held</span><b>recorded by AgentPort</b></div></div>
}

export function PremiumIntelligenceVisual() {
  const [active, setActive] = useState(0)
  const ref = useViewportCycle(() => setActive((value) => (value + 1) % 3), 3700)
  const excerpts = ['Agent-led discovery is becoming a new market signal.', 'Customers increasingly ask for answers before they visit a site.', 'Prioritise the information agents need most often.']
  return <div ref={ref} className="ap-premium-visual ap-intelligence-premium relative mx-auto max-w-[620px] rounded-[12px] border border-[#D7DFEA] bg-[#FFFDF9] p-6 shadow-[10px_14px_0_#EAF0F8,0_24px_60px_rgba(27,55,95,.12)] sm:p-8"><div className="ap-report-stamp">EVIDENCE<br />FIRST</div><div className="border-b-2 border-[#101827] pb-5"><p className="font-ap-mono text-[9px] uppercase tracking-[.18em] text-[#3157D5]">AgentPort brief / 2026</p><h3 className="mt-3 font-serif text-[30px] leading-none text-[#101827]">Industry intelligence</h3></div><div className="mt-6 grid gap-2">{['Market signals','Consumer behaviour','Competitive context'].map((section, index) => <button type="button" key={section} onClick={() => setActive(index)} className={`flex justify-between border-b border-[#E8EDF3] py-3 text-left font-serif text-[16px] ${active === index ? 'text-[#3157D5]' : 'text-[#475569]'}`}><span>{section}</span><span className="font-ap-mono text-[10px]">0{index + 1}</span></button>)}</div><div key={active} className="ap-report-pullquote mt-7 border-l-2 border-[#3157D5] pl-4"><p className="font-ap-mono text-[9px] uppercase tracking-[.14em] text-[#64748B]">Evidence excerpt</p><p className="mt-3 font-serif text-[22px] leading-tight text-[#101827]">{excerpts[active]}</p><p className="mt-4 text-[12px] text-[#64748B]">Dated sources and unknowns are shown in the full report.</p></div></div>
}

export function PremiumClosingVisual() {
  return <div className="ap-premium-visual ap-closing-premium relative min-h-[390px] overflow-hidden rounded-[32px] border border-[#243451] bg-[#0E1728] p-6 text-white sm:p-9"><div className="ap-closing-grid" /><svg className="absolute inset-0 h-full w-full" viewBox="0 0 700 420" fill="none" aria-hidden="true"><path className="ap-closing-path" d="M40 300C170 60 270 350 360 190S520 80 650 250" stroke="#7FA0EA" strokeWidth="1.5" strokeDasharray="4 9" /><path d="M70 110C240 290 360 60 510 300" stroke="#2C4269" strokeWidth="1" strokeDasharray="3 12" /></svg><div className="relative flex min-h-[320px] flex-col justify-between"><div className="flex items-center justify-between"><span className="font-ap-mono text-[10px] uppercase tracking-[.16em] text-[#9DB7EE]">AgentPort / live access layer</span><span className="font-ap-mono text-[10px] text-[#74D69A]">● operational</span></div><div><div className="flex flex-wrap gap-2">{AGENTS.map((_, index) => <AgentLogo key={index} index={index} small />)}</div><h3 className="mt-6 max-w-[410px] text-[34px] font-medium leading-[.98] tracking-[-.06em]">Make your business legible to the agent economy.</h3></div><div className="flex flex-wrap gap-2 font-ap-mono text-[9px] uppercase tracking-[.12em] text-[#B9D0FF]"><span className="rounded-full border border-[#38527F] bg-[#182640] px-3 py-2">Controlled access</span><span className="rounded-full border border-[#38527F] bg-[#182640] px-3 py-2">Policy before execution</span><span className="rounded-full border border-[#38527F] bg-[#182640] px-3 py-2">Every outcome recorded</span></div></div></div>
}

export function PremiumSectionThreeVisual() {
  const steps = ['Human-first page', 'Structured context', 'Agent-ready answer']
  const lines = [
    'Drop by or give us a call. Hours can vary.',
    'Team sessions, Tue to Sat, 9am to 6pm.',
    'Booking confirmed within the published policy.',
  ]
  const results = [
    { status: 'unknown', title: 'A page, not an answer', rows: [['hours', 'call us'], ['availability', 'varies'], ['policy', 'see page']] },
    { status: 'mapped', title: 'Facts pulled into context', rows: [['services', 'listed'], ['hours', 'structured'], ['private records', 'excluded']] },
    { status: 'ready', title: 'Clear answer, within policy', rows: [['service', 'available'], ['policy', 'matched'], ['next step', 'approved']] },
  ]
  const [active, setActive] = useState(0)
  const rootRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const node = rootRef.current
    if (!node) return
    const sync = () => { const rect = node.getBoundingClientRect(); const progress = Math.max(0, Math.min(.999, (window.innerHeight * .62 - rect.top) / Math.max(1, node.offsetHeight - window.innerHeight * .45))); setActive(Math.min(2, Math.floor(progress * 3))) }
    sync(); window.addEventListener('scroll', sync, { passive: true }); window.addEventListener('resize', sync)
    return () => { window.removeEventListener('scroll', sync); window.removeEventListener('resize', sync) }
  }, [])
  const result = results[active]
  return <div ref={rootRef} className="ap-premium-visual ap-section-three-premium ap-scan-scene relative min-h-[720px] rounded-[30px] border border-[#D7DFEA] bg-[#FCFDFE] p-4 sm:p-7"><div className="sticky top-24"><div className="ap-translation-header"><span className="font-ap-mono text-[11px] uppercase tracking-[.16em] text-[#3157D5]">The translation layer</span><span className="font-ap-mono text-[10px] text-[#94A3B8]">PAGE → SIGNAL → ANSWER</span></div><div className="ap-scan-progress" aria-hidden="true">{steps.map((step, index) => <i key={step} className={index <= active ? 'is-active' : ''} />)}</div><div className="ap-scan-stage mt-7"><div className="ap-scan-document"><div className="ap-scan-browser"><span>● ● ●</span><b>yourbusiness.com</b></div><div className="ap-scan-copy"><i /><i />{lines.map((line, index) => <p key={line} className={active === index ? 'is-highlighted' : ''}>{line}</p>)}<i /></div><small>human-facing page</small></div><div className="ap-scan-column"><span className="ap-scan-beam" /><div className="ap-scan-token">{active === 0 ? 'read' : active === 1 ? 'map' : 'serve'}</div><i /><i /><i /><small>{result.status}</small></div><div className="ap-scan-response" key={active}><div className="ap-scan-response-top"><span>0{active + 1}</span><small>{result.status}</small></div><b>{result.title}</b><div className="ap-scan-fields">{result.rows.map(([label, value]) => <span key={label}>{label} <strong>{value}</strong></span>)}</div></div></div><div className="ap-scan-steps">{steps.map((step, index) => <button type="button" key={step} onClick={() => setActive(index)} className={active === index ? 'is-active' : ''}><span>0{index + 1}</span><b>{step}</b><small>{index === 0 ? 'Find the signal' : index === 1 ? 'Structure the context' : 'Return the outcome'}</small></button>)}</div></div></div>
}
