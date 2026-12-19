"use client"

import type { Metadata } from 'next'
import Link from 'next/link'
import { APCTA, APCTADark } from '@/components/marketing/ap-cta'
import { Reveal } from '@/components/marketing/reveal'
import { AgentPortLogo } from '@/components/brand/agentport-logo'
import { ArchitecturalGateway } from '@/components/marketing/graphics/architectural-gateway'
import { ClosingCtaPanel } from '@/components/marketing/visuals/closing-cta-panel'
import { FaqPanel } from '@/components/marketing/visuals/faq-panel'
import { HowItWorksConsole } from '@/components/marketing/visuals/how-it-works-console'
import { IntelForm } from '@/components/intel/intel-form'
import { useState } from 'react'

export default function HomePage() {
  const [activeStep, setActiveStep] = useState(0)
  const [policy, setPolicy] = useState<'allowed' | 'confirm' | 'refused'>('allowed')

  const selectStep = (index: number) => {
    setActiveStep(index)
  }

  const setPolicyState = (target: 'allowed' | 'confirm' | 'refused') => {
    setPolicy(target)
  }

  const STEPS = [
    {
      n: '01',
      label: 'Connect your business.',
      detail: 'Add the business sources and profile an agent should read from.',
      panel: {
        title: 'Business connection',
        tag: 'Configuration',
        rows: [
          { label: 'Website information', value: 'Connected' },
          { label: 'Service pages', value: 'Selected' },
          { label: 'Policies', value: 'Selected' },
          { label: 'Onboarding material', value: 'Selected' },
        ],
        note: 'Draft until approved and served.',
      },
    },
    {
      n: '02',
      label: 'Select information.',
      detail: 'Choose which information sources compatible agents may retrieve.',
      panel: {
        title: 'Information configuration',
        tag: 'Information selection',
        rows: [
          { label: 'Service catalogue', value: 'Available' },
          { label: 'Product documentation', value: 'Available' },
          { label: 'Policies', value: 'On request' },
          { label: 'Onboarding material', value: 'Available' },
        ],
        note: 'You choose what agents can discover and retrieve.',
      },
    },
    {
      n: '03',
      label: 'Expose capabilities.',
      detail: 'List the business services and actions you support for agents.',
      panel: {
        title: 'Capability configuration',
        tag: 'Capability catalogue',
        rows: [
          { label: 'Consultation request', value: 'Supported' },
          { label: 'Enterprise onboarding', value: 'Supported' },
          { label: 'Service enquiry', value: 'Supported' },
          { label: 'Account changes', value: 'Requires confirmation' },
        ],
        note: 'Only supported capabilities are discoverable by agents.',
      },
    },
    {
      n: '04',
      label: 'Define access rules.',
      detail: 'Set whether each request is allowed, held, or refused.',
      panel: {
        title: 'Policy configuration',
        tag: 'Business rules',
        rows: [
          { label: 'Capability known', value: 'Matched' },
          { label: 'Permission rule', value: 'Confirmation required' },
          { label: 'Decision', value: 'Held for confirmation' },
          { label: 'Execution', value: 'Not run' },
        ],
        note: 'Approval is a hold, not proof the downstream call succeeded.',
      },
    },
    {
      n: '05',
      label: 'Monitor interactions.',
      detail: 'Review observed requests, decisions, and outcomes for your business.',
      panel: {
        title: 'Interaction analytics',
        tag: 'Observed rows',
        rows: [
          { label: 'Information retrieval', value: 'Observed rows only' },
          { label: 'Write requests', value: 'Observed rows only' },
          { label: 'Approvals and refusals', value: 'Observed rows only' },
          { label: 'Activity status', value: 'Unknown until a push' },
        ],
        note: 'Unknown until a push. Metrics report rows, never inference.',
      },
    },
  ]

  const STAGES = [
    'Request received',
    'Policy evaluation',
    'Decision',
    'Confirmation',
    'Execution attempt',
    'Execution outcome',
  ]

  function stageName(i: number) {
    const map: Record<number, string> = {
      0: 'Received',
      1: 'Evaluating',
      2: 'Hold',
      3: 'Pending',
      4: 'Execution attempt',
      5: 'Execution outcome',
    }
    return map[i] ?? '—'
  }

  function stageDesc(i: number) {
    const map: Record<number, string> = {
      0: 'An external AI agent submits a request through AgentPort.',
      1: 'AgentPort checks the request against your business-defined rules.',
      2: 'Allowed, refused, or held for human confirmation.',
      3: 'A person reviews and approves before anything runs.',
      4: 'Where supported, an approved request is attempted.',
      5: 'The result is recorded separately from the decision.',
    }
    return map[i] ?? ''
  }

  return (
    <>
      {/* 01: Navigation */}
      <nav className="ap-surface-offwhite border-b border-ap-line/50 sticky top-0 z-40 [&>div]:ap-container">
        <div className="ap-container flex h-[76px] items-center justify-between gap-4 lg:h-[80px]">
          <Link href="/home" aria-label="AgentPort home" className="flex shrink-0 items-center">
            <AgentPortLogo size={36} tone="light" />
          </Link>

          <div className="flex items-center gap-6">
            <nav aria-label="Main navigation" className="hidden items-center gap-7 sm:flex">
              <Link href="/home#actions" className="ap-nav-link font-ap-body text-[13px] font-medium text-ap-text-dim transition-colors duration-200 ease-quint hover:text-ap-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ap-brand/50 focus-visible:ring-offset-2 focus-visible:ring-offset-white">
                Product
              </Link>
              <Link href="/intelligence" className="ap-nav-link font-ap-body text-[13px] font-medium text-ap-text-dim transition-colors duration-200 ease-quint hover:text-ap-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ap-brand/50 focus-visible:ring-offset-2 focus-visible:ring-offset-white">
                Industry Intelligence
              </Link>
            </nav>

            <Link
              href="/intelligence"
              className="ap-btn ap-press ap-btn-primary hidden min-h-0 px-5 py-2.5 text-[13px] sm:inline-flex"
            >
              Get Industry Report
            </Link>
          </div>

          <details className="relative sm:hidden">
            <summary
              aria-label="Open navigation menu"
              className="inline-flex cursor-pointer list-none items-center gap-2 rounded-[7px] border border-ap-line px-3 py-2 font-ap-body text-[13px] font-medium text-ap-text [&::-webkit-details-marker]:hidden"
            >
              <span className="flex flex-col gap-[3px]" aria-hidden="true">
                <span className="block h-px w-4 bg-ap-ink" />
                <span className="block h-px w-4 bg-ap-ink" />
                <span className="block h-px w-4 bg-ap-ink" />
              </span>
              Menu
            </summary>
            <nav
              aria-label="Mobile navigation"
              className="absolute right-0 top-full z-50 mt-2 w-[min(19rem,calc(100vw-2.5rem))] rounded-[12px] border border-ap-line bg-white p-2"
            >
              <ul className="space-y-0.5">
                <li>
                  <Link
                    href="/home#actions"
                    className="ap-nav-link font-ap-body text-[13px] font-medium text-ap-text-dim transition-colors duration-200 ease-quint hover:text-ap-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ap-brand/50 focus-visible:ring-offset-2 focus-visible:ring-offset-white block rounded-[7px] px-3 py-2.5 hover:bg-ap-bone-dim"
                  >
                    Product
                  </Link>
                </li>
                <li>
                  <Link
                    href="/intelligence"
                    className="ap-nav-link font-ap-body text-[13px] font-medium text-ap-text-dim transition-colors duration-200 ease-quint hover:text-ap-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ap-brand/50 focus-visible:ring-offset-2 focus-visible:ring-offset-white block rounded-[7px] px-3 py-2.5 hover:bg-ap-bone-dim"
                  >
                    Industry Intelligence
                  </Link>
                </li>
                <li>
                  <Link
                    href="/login"
                    className="ap-nav-link font-ap-body text-[13px] font-medium text-ap-text-dim transition-colors duration-200 ease-quint hover:text-ap-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ap-brand/50 focus-visible:ring-offset-2 focus-visible:ring-offset-white block rounded-[7px] px-3 py-2.5 hover:bg-ap-bone-dim"
                  >
                    Sign in
                  </Link>
                </li>
                <li className="border-t border-ap-line pt-2">
                  <Link href="/intelligence" className="ap-btn ap-press ap-btn-primary flex w-full justify-center">
                    Get Industry Report
                  </Link>
                </li>
              </ul>
            </nav>
          </details>
        </div>
      </nav>

      {/* 02: HERO */}
      <section className="ap-hero-load ap-surface-white py-24 sm:py-28 lg:py-32">
        <div className="ap-container">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start lg:gap-16">
            <div className="flex flex-col">
              <Reveal delay={0} step={1} className="ap-reveal-text">
                <p className="ap-label text-ap-brand">
                  THE BUSINESS ACCESS LAYER FOR AI AGENTS
                </p>
              </Reveal>
              <Reveal delay={90} step={2} variant="headline" className="ap-reveal-text mt-4 max-w-[13ch] font-ap-display text-[clamp(4rem,6vw,4.75rem)] font-bold leading-[1.02] tracking-[-0.04em] text-ap-ink sm:text-[clamp(4.25rem,7vw,5rem)]">
                <h1>
                  Your business should be accessible to AI agents. On your
                  terms.
                </h1>
              </Reveal>
              <Reveal delay={180} step={3} className="ap-reveal-text mt-6 max-w-[520px] text-[18px] leading-[1.75] text-ap-text-dim sm:text-[19px]">
                <p>
                  AgentPort gives businesses a controlled way to make selected
                  information accessible to compatible AI agents, expose
                  supported capabilities and define how requests are handled.
                </p>
              </Reveal>
              <Reveal delay={270} step={4}>
                <div className="flex flex-wrap items-center justify-center gap-4 sm:justify-start">
                  <APCTA
                    primaryEvent="hero_primary_cta_clicked"
                    primaryLabel="Get your Industry Intelligence Report"
                    secondaryHref="#access-layer"
                    secondaryEvent="hero_secondary_cta_clicked"
                    secondaryLabel="Explore AgentPort"
                  />
                </div>
              </Reveal>
            </div>
            </div>

            <Reveal delay={360} step={5} variant="visual" className="lg:block">
              <div className="relative rounded-[20px] border border-ap-line bg-ap-bone overflow-hidden lg:max-w-[520px]">
                <ArchitecturalGateway tone="dark" className="w-full h-[300px] object-cover" />
                <div className="absolute bottom-0 left-0 right-0 p-6 lg:p-8">
                  <p className="font-ap-mono text-[10px] uppercase tracking-[0.12em] text-ap-text-faint">
                    Illustrative product visual. Not live data.
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

      {/* 03: THE DISCOVERY SHIFT */}
      <section id="discovery-shift" className="ap-surface-grey ap-section-line py-24 sm:py-28 lg:py-32">
        <div className="ap-container">
          <Reveal delay={0}>
            <p className="ap-label">The discovery shift</p>
            <h2 className="mt-5 max-w-[12ch] font-ap-display text-[clamp(2.625rem,4vw,3.25rem)] font-bold leading-[1.08] tracking-[-0.03em] text-ap-ink">
              The way people find and interact with businesses is changing.
            </h2>
          </Reveal>
          <Reveal delay={90} direction="right">
            <div className="mt-10 max-w-2xl text-ap-text-dim leading-relaxed">
              <p className="text-[18px] leading-relaxed">
                AI assistants are becoming another way people discover companies,
                compare services and ask questions. Businesses need a way to make
                selected information accessible without losing control of how
                external agents interact with them. AgentPort provides that
                controlled access point &mdash; so your business is discoverable on
                your terms.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 04: THE ACCESS LAYER */}
      <section id="access-layer" className="ap-surface-white ap-section-line py-24 sm:py-28 lg:py-32">
        <div className="ap-container">
          <Reveal delay={0}>
            <p className="ap-label">The AgentPort access layer</p>
            <h2 className="mt-5 max-w-[12ch] font-ap-display text-[clamp(2.625rem,4vw,3.25rem)] font-bold leading-[1.08] tracking-[-0.03em] text-ap-ink">
              One controlled access point for your business.
            </h2>
          </Reveal>
          <Reveal delay={90} variant="visual">
            <div className="mt-10 space-y-6 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-8">
              <div className="space-y-3">
                <p className="font-ap-mono text-[10px] uppercase tracking-[0.12em] text-ap-text-faint">External AI agents</p>
                <ul className="space-y-2 pl-4">
                  <li className="font-ap-mono text-[14px] text-ap-ink">Submit structured requests</li>
                  <li className="font-ap-mono text-[14px] text-ap-text-dim">Query business information and capabilities</li>
                  <li className="font-ap-mono text-[14px] text-ap-text-dim">Subject to policy evaluation</li>
                </ul>
              </div>

              <div className="relative flex items-center justify-center lg:col-span-2">
                <ArchitecturalGateway tone="dark" className="w-24 h-24 mb-4" />
                <p className="font-ap-mono text-[11px] uppercase tracking-[0.12em] text-ap-brand-dark">AgentPort</p>
                <p className="mt-2 font-ap-mono text-[10px] uppercase tracking-[0.1em] text-ap-brand-dark">Controlled access layer</p>
              </div>

              <div className="space-y-3 lg:col-span-2">
                <p className="font-ap-mono text-[10px] uppercase tracking-[0.12em] text-ap-text-faint">Business information + capabilities</p>
                <ul className="space-y-2 pl-4">
                  <li className="font-ap-mono text-[14px] text-ap-ink">Selected information organised for discoverability</li>
                  <li className="font-ap-mono text-[14px] text-ap-text-dim">Supported capabilities with access rules</li>
                  <li className="font-ap-mono text-[14px] text-ap-text-dim">Human confirmation where defined</li>
                </ul>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 05: HOW IT WORKS */}
      <section id="how-it-works" className="ap-surface-grey ap-section-line py-24 sm:py-28 lg:py-32">
        <div className="ap-container">
          <Reveal delay={0}>
            <p className="ap-label">How it works</p>
            <h2 className="mt-5 max-w-[12ch] font-ap-display text-[clamp(2.625rem,4vw,3.25rem)] font-bold leading-[1.08] tracking-[-0.03em] text-ap-ink">
              From business information to controlled interaction.
            </h2>
          </Reveal>
          <Reveal delay={90} variant="visual">
            <HowItWorksConsole />
          </Reveal>
        </div>
      </section>

      {/* 06: INFORMATION AND CAPABILITIES */}
      <section id="information-capabilities" className="ap-surface-white ap-section-line py-24 sm:py-28 lg:py-32">
        <div className="ap-container">
          <Reveal delay={0}>
            <p className="ap-label">Business information and capabilities</p>
            <h2 className="mt-5 max-w-[12ch] font-ap-display text-[clamp(2.625rem,4vw,3.25rem)] font-bold leading-[1.08] tracking-[-0.03em] text-ap-ink">
              Your information. Your capabilities. Your rules.
            </h2>
          </Reveal>
          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            <Reveal delay={0} direction="left">
              <div className="space-y-4">
                <p className="font-ap-mono text-[10px] uppercase tracking-[0.12em] text-ap-text-faint">Business information</p>
                <ul className="space-y-3 text-ap-text-dim">
                  <li className="font-ap-mono text-[14px]">
                    Selected information organised for discoverability
                  </li>
                  <li className="font-ap-mono text-[14px]">
                    Website pages, contact details and business hours
                  </li>
                  <li className="font-ap-mono text-[14px]">
                    Service catalogue, availability and lead times
                  </li>
                  <li className="font-ap-mono text-[14px]">
                    Product details, specifications and pricing basis
                  </li>
                  <li className="font-ap-mono text-[14px]">
                    Business policies, terms of service, privacy and refund policies
                  </li>
                </ul>
                <p className="mt-4 font-ap-mono text-[11px] uppercase tracking-[0.12em] text-ap-text-faint">
                  You choose which information sources compatible agents may retrieve. Categories not selected are not exposed by default.
                </p>
              </div>
            </Reveal>
            <Reveal delay={110} direction="right">
              <div className="space-y-4">
                <p className="font-ap-mono text-[10px] uppercase tracking-[0.12em] text-ap-text-faint">Business capabilities</p>
                <ul className="space-y-3 text-ap-text-dim">
                  <li className="font-ap-mono text-[14px]">
                    Supported operations with descriptions
                  </li>
                  <li className="font-ap-mono text-[14px]">
                    Read and write distinctions
                  </li>
                  <li className="font-ap-mono text-[14px]">
                    Permission requirements
                  </li>
                  <li className="font-ap-mono text-[14px]">
                    Confirmation requirements for write actions
                  </li>
                </ul>
                <p className="mt-4 font-ap-mono text-[11px] uppercase tracking-[0.12em] text-ap-text-faint">
                  Only capabilities you mark available are discoverable by agents. Write operations require confirmation before they run.
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 07: REQUEST CONTROL */}
      <section id="request-control" className="ap-surface-grey ap-section-line py-24 sm:py-28 lg:py-32">
        <div className="ap-container">
          <Reveal delay={0}>
            <p className="ap-label">Business control</p>
            <h2 className="mt-5 max-w-[12ch] font-ap-display text-[clamp(2.625rem,4vw,3.25rem)] font-bold leading-[1.08] tracking-[-0.03em] text-ap-ink">
              A request is not permission. Approval is not execution.
            </h2>
          </Reveal>
          <Reveal delay={90} variant="visual">
            <div className="mt-10 space-y-6">
              <div className="grid gap-4 md:grid-cols-3">
                <div
                  className="ap-press rounded-[12px] border p-6 sm:p-8 transition-colors cursor-pointer [&:hover]:border-ap-brand-line/60"
                  onClick={() => setPolicyState('allowed')}
                  role="button"
                  aria-pressed={policy === 'allowed'}
                  tabIndex={0}
                >
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <span className="font-ap-mono text-[10px] font-bold uppercase tracking-[0.1em]">
                      Allowed
                    </span>
                    {policy === 'allowed' ? (
                      <span className="h-3 w-3 rounded-full bg-ap-brand" />
                    ) : (
                      <span className="h-3 w-3 rounded-full border border-ap-line bg-white" />
                    )}
                  </div>
                  <p className="text-[13px] leading-relaxed text-ap-text-dim sm:text-[14px]">
                    The request is permitted and proceeds through the governed write path where supported.
                  </p>
                  <div className="rounded-[8px] border border-ap-line bg-ap-bone p-4">
                    <p className="font-ap-mono text-[9px] uppercase tracking-[0.14em] text-ap-text-faint">
                      Resulting behaviour
                    </p>
                    <p className="mt-1 text-[12px] leading-relaxed text-ap-text-dim">
                      Execution is attempted where the capability supports writes, and the outcome is recorded separately from the decision.
                    </p>
                  </div>
                </div>

                <div
                  className="ap-press rounded-[12px] border p-6 sm:p-8 transition-colors cursor-pointer [&:hover]:border-ap-brand-line/60"
                  onClick={() => setPolicyState('confirm')}
                  role="button"
                  aria-pressed={policy === 'confirm'}
                  tabIndex={0}
                >
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <span className="font-ap-mono text-[10px] font-bold uppercase tracking-[0.1em]">
                      Requires confirmation
                    </span>
                    {policy === 'confirm' ? (
                      <span className="h-3 w-3 rounded-full bg-ap-amber" />
                    ) : (
                      <span className="h-3 w-3 rounded-full border border-ap-line bg-white" />
                    )}
                  </div>
                  <p className="text-[13px] leading-relaxed text-ap-text-dim sm:text-[14px]">
                    The request is held until a person reviews and approves it. Nothing runs automatically.
                  </p>
                  <div className="rounded-[8px] border border-ap-line bg-ap-bone p-4">
                    <p className="font-ap-mono text-[9px] uppercase tracking-[0.14em] text-ap-text-faint">
                      Resulting behaviour
                    </p>
                    <p className="mt-1 text-[12px] leading-relaxed text-ap-text-dim">
                      Only after human confirmation does execution proceed, and the outcome is recorded whether it succeeds or fails.
                    </p>
                  </div>
                </div>

                <div
                  className="ap-press rounded-[12px] border p-6 sm:p-8 transition-colors cursor-pointer [&:hover]:border-ap-brand-line/60"
                  onClick={() => setPolicyState('refused')}
                  role="button"
                  aria-pressed={policy === 'refused'}
                  tabIndex={0}
                >
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <span className="font-ap-mono text-[10px] font-bold uppercase tracking-[0.1em]">
                      Refused
                    </span>
                    {policy === 'refused' ? (
                      <span className="h-3 w-3 rounded-full border border-ap-line bg-white" />
                    ) : (
                      <span className="h-3 w-3 rounded-full border border-ap-line bg-white" />
                    )}
                  </div>
                  <p className="text-[13px] leading-relaxed text-ap-text-dim sm:text-[14px]">
                    The request is not permitted by your business rules and does not proceed.
                  </p>
                  <div className="rounded-[8px] border border-ap-line bg-ap-bone p-4">
                    <p className="font-ap-mono text-[9px] uppercase tracking-[0.14em] text-ap-text-faint">
                      Resulting behaviour
                    </p>
                    <p className="mt-1 text-[12px] leading-relaxed text-ap-text-dim">
                      No execution is attempted. The refusal is recorded in the ledger so the business can review and adjust its rules.
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-8 rounded-[14px] border border-ap-line bg-ap-bone p-6 sm:p-8">
                <p className="font-ap-mono text-[10px] uppercase tracking-[0.12em] text-ap-text-faint">
                  Request lifecycle
                </p>
                <p className="mt-2 font-ap-display text-[16px] font-medium text-ap-ink">
                  How a request moves through AgentPort
                </p>
                <div className="grid gap-4 sm:grid-cols-3">
                  {STAGES.map((stage, i) => (
                    <div key={stage} className="rounded-[10px] border p-4 sm:p-5">
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <span className="shrink-0 rounded-[6px] border border-ap-line bg-ap-brand-soft px-2.5 py-1 font-ap-mono text-[8px] uppercase tracking-[0.1em] text-ap-brand-dark">
                          {String(i + 1).padStart(2, '0')}
                        </span>
                        <span className={`font-ap-mono text-[8px] uppercase tracking-[0.12em] ${i === 2 ? 'text-ap-amber' : i === 4 ? 'text-ap-text-dim' : 'text-ap-ink'}`}>
                          {stageName(i)}
                        </span>
                      </div>
                      <p className="font-ap-display text-[13px] font-bold leading-snug text-ap-ink sm:text-[14px]">
                        {stage}
                      </p>
                      <p className="mt-2 max-w-[30ch] text-[12px] leading-relaxed text-ap-text-dim sm:text-[13px]">
                        {stageDesc(i)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 08: VISIBILITY AND ANALYTICS */}
      <section id="visibility" className="ap-surface-navy py-24 sm:py-28 lg:py-32">
        <div className="ap-container">
          <Reveal delay={0} direction="left">
            <div>
              <p className="ap-label text-white/55">Visibility and analytics</p>
              <h2 className="mt-5 max-w-[12ch] font-ap-display text-[clamp(2.625rem,4vw,3.25rem)] font-bold leading-[1.08] tracking-[-0.03em] text-white">
                Understand how agents interact with your business.
              </h2>
              <p className="mt-7 max-w-[520px] text-[17px] leading-[1.75] text-white/72 sm:text-[18px]">
                Track what agents discover, which information they retrieve, which
                capabilities they request and how your business rules handle those
                interactions. All figures come from the hosted governor&apos;s ledger
                projection for your tenant; nothing is inferred.
              </p>
              <p className="mt-5 text-[14px] text-white/60">
                No AI traffic or search visibility is measured.
              </p>
            </div>
          </Reveal>
          <Reveal delay={100} direction="right">
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[['Asked', 'Every governed request in the window'], ['Refused', 'Blocked by your rules before execution'], ['Held', 'Waiting on a human decision'], ['Executed', 'Allowed requests that completed']].map(
                  ([label, desc], i) => (
                    <div
                      key={label}
                      className="rounded-[10px] border border-ap-line bg-white p-4 sm:p-5"
                    >
                      <p className="font-ap-mono text-[10px] uppercase tracking-[0.12em] text-ap-text-faint">
                        {label}
                      </p>
                      <div className="mt-2 rounded-[8px] border border-ap-line bg-ap-bone p-3 flex items-center justify-between">
                        <p className="font-ap-mono text-[10px] font-semibold text-ap-text-faint">No data yet</p>
                        <p className="font-ap-mono text-[10px] text-ap-text-faint">—</p>
                      </div>
                      <p className="mt-3 text-[12px] leading-relaxed text-white/50">
                        {desc}
                      </p>
                    </div>
                  ),
                )}
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <div className="space-y-4">
                  <p className="font-ap-mono text-[10px] uppercase tracking-[0.12em] text-white/50">What analytics measures</p>
                  <ul className="mt-4 space-y-3 text-white/60">
                    <li>Information retrieval — which information agents requested</li>
                    <li>Capability discovery — which capabilities agents found</li>
                    <li>Read and write requests — governed by your access rules</li>
                    <li>Allowed and refused requests — your policy decisions</li>
                    <li>Confirmation activity — human approvals required</li>
                    <li>Execution attempts and outcomes — recorded separately</li>
                  </ul>
                </div>
                <div className="space-y-4">
                  <p className="font-ap-mono text-[10px] uppercase tracking-[0.12em] text-white/50">What is never shown</p>
                  <ul className="mt-4 space-y-3 text-white/50">
                    <li>No fabricated numbers or activity counts</li>
                    <li>No inference from incomplete data</li>
                    <li>No AI traffic or search visibility measurement</li>
                  </ul>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 09: INDUSTRY INTELLIGENCE */}
      <section id="industry-intelligence" className="ap-surface-white ap-section-line py-24 sm:py-28 lg:py-32">
        <div className="ap-container">
          <Reveal delay={0} direction="left">
            <div>
              <p className="ap-label">Industry Intelligence</p>
              <h2 className="mt-5 max-w-[12ch] font-ap-display text-[clamp(2.625rem,4vw,3.25rem)] font-bold leading-[1.08] tracking-[-0.03em] text-ap-ink">
                Understand the opportunity before you act.
              </h2>
              <p className="mt-7 max-w-[520px] text-[17px] leading-[1.75] text-ap-text-dim sm:text-[18px]">
                Explore how AI is changing your industry, how businesses are
                responding and where new opportunities may be emerging.
              </p>
              <div className="mt-10">
                <APCTA
                  primaryHref="/intelligence"
                  primaryEvent="intelligence_cta_clicked"
                  primaryLabel="Explore Industry Intelligence"
                  secondaryEvent="intelligence_sample_clicked"
                  secondaryLabel="Explore AgentPort"
                />
              </div>
              <p className="mt-6 text-[13px] leading-relaxed text-ap-text-dim">
                Sourced brief with gaps marked as unknown. No invented figures.
              </p>
            </div>
          </Reveal>
          <Reveal delay={120} direction="right">
            <IntelForm />
          </Reveal>
        </div>
      </section>

      {/* 10: FAQ */}
      <section id="faq" className="ap-surface-grey ap-section-line py-24 sm:py-28 lg:py-32">
        <div className="ap-container">
          <Reveal delay={0}>
            <p className="ap-label">Questions</p>
            <h2 className="mt-5 max-w-[10ch] font-ap-display text-[clamp(2.625rem,4vw,3.25rem)] font-bold leading-[1.08] tracking-[-0.03em] text-ap-ink">
              Everything you need to know about AgentPort.
            </h2>
          </Reveal>
          <Reveal delay={80}>
            <FaqPanel />
          </Reveal>
        </div>
      </section>

      {/* 11: FINAL CTA */}
      <section id="final-cta" className="ap-surface-navy py-20 sm:py-24 lg:py-28">
        <div className="ap-container">
          <Reveal delay={0} variant="visual">
            <ClosingCtaPanel>
              <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start sm:gap-12">
                <div className="w-[140px] h-[140px] sm:w-[160px] sm:h-[160px] shrink-0">
                  <AgentPortLogo size={130} tone="dark" markOnly />
                </div>
                <div className="w-[40px] h-[40px] shrink-0 flex-shrink-0 mt-8 sm:mt-0 sm:ml-auto">
                  <ArchitecturalGateway tone="dark" className="opacity-60" />
                </div>
              </div>
              <p className="mt-6 ap-label text-white/55 text-center sm:text-left">
                Get ready for a new way of being discovered
              </p>
              <h2 className="mt-5 font-ap-display text-[clamp(2.625rem,4vw,3.25rem)] font-bold leading-[1.08] tracking-[-0.03em] text-white text-center sm:text-left">
                Make your business ready for a new way of being discovered.
              </h2>
              <p className="mx-auto mt-6 max-w-[560px] text-[17px] leading-[1.75] text-white/70 sm:text-left sm:mx-0">
                Understand your industry&apos;s opportunity. Decide what information
                and capabilities your business wants to make accessible to AI
                agents.
              </p>
              <div className="mt-10 flex flex-wrap items-center justify-center gap-4 sm:justify-start">
                <APCTADark
                  primaryEvent="closing_primary_cta_clicked"
                  primaryLabel="Get your Industry Intelligence Report"
                  secondaryHref="#discovery-shift"
                  secondaryEvent="closing_secondary_cta_clicked"
                  secondaryLabel="Explore AgentPort"
                />
              </div>
            </ClosingCtaPanel>
          </Reveal>
        </div>
      </section>

      {/* 12: FOOTER */}
      <footer className="ap-surface-navy border-t border-white/10 py-16 sm:py-20">
        <div className="ap-container">
          <div className="grid gap-16 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:py-8">
            <div className="max-w-md">
              <AgentPortLogo size={32} tone="dark" />
              <p className="mt-6 text-[14px] leading-relaxed text-white/70">
                AgentPort gives businesses a controlled way to make selected
                information accessible to compatible AI agents, expose
                supported capabilities and define how requests are handled.
              </p>
              <p className="mt-4 text-[12px] leading-relaxed text-white/45">
                Discovery is advisory; the hosted governor decides.
              </p>
            </div>
            <nav aria-label="Footer navigation" className="flex flex-col gap-3">
              <p className="ap-label text-white/45">Navigate</p>
              <Link href="/home#actions" className="text-[14px] text-white/75 transition-colors hover:text-white">
                Product
              </Link>
              <Link href="/intelligence" className="text-[14px] text-white/75 transition-colors hover:text-white">
                Industry Intelligence
              </Link>
              <Link href="/login" className="text-[14px] text-white/75 transition-colors hover:text-white">
                Sign in
              </Link>
            </nav>
          </div>
          <div className="mt-12 border-t border-white/10 pt-8 font-ap-mono text-[11px] uppercase tracking-[0.12em] text-white/45 sm:flex sm:items-center sm:justify-between sm:mt-0">
            <p>&copy; 2026 AgentPort</p>
            <p>Draft is never live · unknown is never healthy</p>
          </div>
        </div>
      </footer>
    </>
  )
}
