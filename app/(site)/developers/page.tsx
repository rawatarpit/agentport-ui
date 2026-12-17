import type { Metadata } from 'next'
import Link from 'next/link'
import { SectionHead } from '@/components/marketing/section-head'
import { APCTA } from '@/components/marketing/ap-cta'

export const metadata: Metadata = {
  metadataBase: new URL('https://agentport.relayforge.in'),
  title: 'Developers: GitHub installation and integration',
  description:
    'Technical integration guide for AgentPort: GitHub installation, least-privilege scopes, webhook HMAC verification, discovery package and configuration.',
  alternates: { canonical: '/developers' },
  openGraph: {
    type: 'website',
    siteName: 'AgentPort',
    title: 'Developers: GitHub installation and integration',
    description:
      'Technical integration guide for AgentPort: GitHub installation, least-privilege scopes, webhook HMAC verification, discovery package and configuration.',
    url: 'https://agentport.relayforge.in/developers',
  },
  twitter: {
    card: 'summary',
    title: 'Developers: GitHub installation and integration',
    description:
      'Technical integration guide for AgentPort: GitHub installation, least-privilege scopes, webhook HMAC verification, discovery package and configuration.',
  },
}

export default function DevelopersPage() {
  return (
    <div className="mx-auto w-full max-w-[1200px] px-5 pb-24 pt-12 sm:px-8 sm:pt-16">
      <div className="scroll-mt-24 mx-auto max-w-3xl space-y-6">
        <div className="flex items-center gap-3">
          <span className="h-px w-8 bg-amber/70" aria-hidden="true" />
          <p className="label">Developers</p>
        </div>
        <h1 className="text-balance font-ap-display text-[clamp(2rem,4.4vw,3rem)] font-semibold leading-[1.04] tracking-[-0.035em] text-ap-ink">
          Developers
        </h1>
        <p className="ap-body max-w-[60ch]">
          AgentPort installs through a GitHub-based integration. This page is
          for the technical depth: scopes, verification, discovery package and
          configuration. The business-facing summary is on{' '}
          <Link href="/how-it-works">How it works</Link>.
        </p>
      </div>

      <SectionHead
        index="01"
        eyebrow="Installation"
        title="Connect, install, configure."
        lede="Three steps, in business language, with the technical details underneath."
      />

      <div className="mt-12 grid gap-0 divide-y divide-ink-line/70 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {[
          {
            n: '01',
            title: 'Connect your repository',
            body: 'Install the AgentPort GitHub App on a selected repository. Minimum scopes: repository contents and pull requests (write), checks and metadata (read). Least privilege; merchant-revocable.',
          },
          {
            n: '02',
            title: 'Install AgentPort',
            body: 'One pull request lands the discovery package. Your merge is review and adoption, not enforcement. The installed package makes no decisions.',
          },
          {
            n: '03',
            title: 'Configure access',
            body: 'Choose the business information and selected operations to expose. Capabilities and rules are drafted in the console and served by the hosted governor after approval.',
          },
        ].map((step) => (
          <div key={step.n} className="p-6 sm:p-7">
            <span className="font-mono text-[12px] uppercase tracking-[0.12em] text-ap-text-faint">{step.n}</span>
            <p className="mt-4 font-ap-display text-[19px] font-semibold tracking-[-0.02em] text-ap-ink leading-tight">{step.title}</p>
            <p className="mt-2 ap-body">{step.body}</p>
          </div>
        ))}
      </div>

      <SectionHead
        index="02"
        eyebrow="Integration"
        title="Scopes, verification and the discovery package."
        lede="Webhook deliveries are HMAC-verified before they are read. The installer identity is matched to the tenant. User tokens are dropped, never stored."
      />

      <ul className="mt-6 space-y-3 font-mono text-[13px] text-ap-text-dim max-w-[64ch]">
        <li className="flex items-start gap-2">
          <span className="shrink-0 mt-0.5 text-ap-text-faint">-</span>
          <span>Selected repositories only, not all repositories.</span>
        </li>
        <li className="flex items-start gap-2">
          <span className="shrink-0 mt-0.5 text-ap-text-faint">-</span>
          <span>Webhook HMAC verified before any payload is read.</span>
        </li>
        <li className="flex items-start gap-2">
          <span className="shrink-0 mt-0.5 text-ap-text-faint">-</span>
          <span>Minimum scopes: contents and pull requests write, checks and metadata read.</span>
        </li>
        <li className="flex items-start gap-2">
          <span className="shrink-0 mt-0.5 text-ap-text-faint">-</span>
          <span>Installer identity matched to tenant; user token dropped, never stored.</span>
        </li>
        <li className="flex items-start gap-2">
          <span className="shrink-0 mt-0.5 text-ap-text-faint">-</span>
          <span>Revocation works immediately and silently; uninstall reads as missing.</span>
        </li>
      </ul>

      <div className="mt-12">
        <APCTA
          primaryHref="/intelligence"
          primaryEvent="developers_primary_cta_clicked"
          primaryLabel="Get your Industry Intelligence Report"
          secondaryHref="/security"
          secondaryEvent="developers_secondary_cta_clicked"
          secondaryLabel="See security and control"
        />
      </div>
    </div>
  )
}
