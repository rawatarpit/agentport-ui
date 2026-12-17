import type { Metadata } from 'next'
import Link from 'next/link'
import { SectionHead } from '@/components/marketing/section-head'
import { APCTA } from '@/components/marketing/ap-cta'

export const metadata: Metadata = {
  metadataBase: new URL('https://agentport.relayforge.in'),
  title: 'Security: permissions, governance and business control',
  description:
    'AgentPort security: permissions, write-operation confirmation, governance, the custody ladder, and what AgentPort never stores.',
  alternates: { canonical: '/security' },
  openGraph: {
    type: 'website',
    siteName: 'AgentPort',
    title: 'Security: permissions, governance and business control',
    description:
      'AgentPort security: permissions, write-operation confirmation, governance, the custody ladder, and what AgentPort never stores.',
    url: 'https://agentport.relayforge.in/security',
  },
  twitter: {
    card: 'summary',
    title: 'Security: permissions, governance and business control',
    description:
      'AgentPort security: permissions, write-operation confirmation, governance, the custody ladder, and what AgentPort never stores.',
  },
}

export default function SecurityPage() {
  return (
    <div className="mx-auto w-full max-w-[1200px] px-5 pb-24 pt-12 sm:px-8 sm:pt-16">
      <div className="scroll-mt-24 mx-auto max-w-3xl space-y-6">
        <div className="flex items-center gap-3">
          <span className="h-px w-8 bg-amber/70" aria-hidden="true" />
          <p className="label">Security</p>
        </div>
        <h1 className="text-balance font-ap-display text-[clamp(2rem,4.4vw,3rem)] font-semibold leading-[1.04] tracking-[-0.035em] text-ap-ink">
          Security and control
        </h1>
        <p className="ap-body max-w-[60ch]">
          AgentPort displays; the hosted governor decides. The dashboard reads
          your own rows through row-level security. You keep control of what AI
          agents can do, and you see what actually happened.
        </p>
      </div>

      <SectionHead
        index="01"
        eyebrow="Permissions and confirmation"
        title="You decide what AI can do."
        lede="Requests are evaluated under configured rules: allowed, requires review, or refused. Write operations require confirmation before they run."
      />

      <div className="mt-6 grid gap-6 sm:grid-cols-3">
        {[
          {
            name: 'Allowed',
            detail: 'Passes policy and executes through the governed path.',
            tone: 'text-verdant',
          },
          {
            name: 'Requires review',
            detail: 'Held for confirmation. Does not run while approval is pending.',
            tone: 'text-amber',
          },
          {
            name: 'Refused',
            detail: 'Blocked with a reason, recorded and checked before holds.',
            tone: 'text-rust',
          },
        ].map((item) => (
          <div key={item.name} className="ap-panel p-6">
            <p className={`font-mono text-[12px] font-semibold uppercase tracking-[0.12em] ${item.tone} mb-2`}>
              {item.name}
            </p>
            <p className="ap-body">{item.detail}</p>
          </div>
        ))}
      </div>

      <SectionHead
        index="02"
        eyebrow="Custody"
        title="What AgentPort does and does not keep."
        lede="The custody ladder is set by owner decision: shared tier passes requests through the hosted worker; enterprise receives aggregates only."
      />

      <ul className="mt-6 space-y-3 font-mono text-[13px] text-ap-text-dim max-w-[64ch]">
        <li className="flex items-start gap-2">
          <span className="shrink-0 mt-0.5 text-ap-text-faint">-</span>
          <span>Shared tier: connected requests pass through the hosted worker; full ledger rows and first-party analytics events are recorded.</span>
        </li>
        <li className="flex items-start gap-2">
          <span className="shrink-0 mt-0.5 text-ap-text-faint">-</span>
          <span>Enterprise tier: nothing about a call transits AgentPort; what we receive is aggregates only.</span>
        </li>
        <li className="flex items-start gap-2">
          <span className="shrink-0 mt-0.5 text-ap-text-faint">-</span>
          <span>Never persisted in either tier: CVV, passwords, API keys, raw credentials.</span>
        </li>
        <li className="flex items-start gap-2">
          <span className="shrink-0 mt-0.5 text-ap-text-faint">-</span>
          <span>Approval is a hold, not a successful execution; outcomes are recorded after the call.</span>
        </li>
        <li className="flex items-start gap-2">
          <span className="shrink-0 mt-0.5 text-ap-text-faint">-</span>
          <span>Approvals are decided through the hosted path; the console has no browser approve button.</span>
        </li>
      </ul>

      <SectionHead
        index="03"
        eyebrow="Boundaries"
        title="What AgentPort governs."
        lede="AgentPort governs the operations you connect. It works alongside your application and API; it does not replace your authentication or security infrastructure."
      />

      <p className="mt-6 ap-body max-w-[64ch]">
        Ordinary site traffic and unconnected APIs stay outside the boundary.
        Your authentication still decides who a user is. AgentPort adds a
        decision layer for the operations you connect.
      </p>

      <div className="mt-12">
        <APCTA
          primaryHref="/intelligence"
          primaryEvent="security_primary_cta_clicked"
          primaryLabel="Get your Industry Intelligence Report"
          secondaryHref="/developers"
          secondaryEvent="security_secondary_cta_clicked"
          secondaryLabel="See the installation guide"
        />
      </div>
    </div>
  )
}
