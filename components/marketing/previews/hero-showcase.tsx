'use client'

import { useState } from 'react'
import { DashboardShowcase } from '@/components/marketing/previews/dashboard-showcase'
import { AgentInteractionViewer } from '@/components/marketing/previews/agent-interaction'

/**
 * Hero product experience with two selectable views:
 *   - Business dashboard (the merchant's governed access console)
 *   - Agent interaction (how an external AI agent reaches the business)
 *
 * All interactivity is local and safe. No tenant data is read and no figures
 * are fabricated.
 */
export function HeroShowcase() {
  const [view, setView] = useState<'dashboard' | 'interaction'>('dashboard')

  return (
    <div className="flex flex-col gap-5 lg:flex-col lg:gap-8">
      <div data-visual-layer="1" className="flex items-center justify-between gap-3">
        <p className="font-ap-mono text-[10px] uppercase tracking-[0.12em] text-ap-text-faint">
          Product experience
        </p>
        <div className="flex gap-1 rounded-[8px] border border-ap-line bg-ap-bone p-1">
          <button
            type="button"
            onClick={() => setView('dashboard')}
            aria-pressed={view === 'dashboard'}
            className={`ap-press ap-tab rounded-md px-3 py-1.5 text-[12px] transition-colors ${
              view === 'dashboard'
                ? 'border-ap-brand bg-ap-brand text-white'
                : 'border-transparent bg-transparent text-ap-text-dim hover:border-ap-brand-line/60'
            }`}
          >
            Business dashboard
          </button>
          <button
            type="button"
            onClick={() => setView('interaction')}
            aria-pressed={view === 'interaction'}
            className={`ap-press ap-tab rounded-md px-3 py-1.5 text-[12px] transition-colors ${
              view === 'interaction'
                ? 'border-ap-brand bg-ap-brand text-white'
                : 'border-transparent bg-transparent text-ap-text-dim hover:border-ap-brand-line/60'
            }`}
          >
            Agent interaction
          </button>
        </div>
      </div>

      <div data-visual-layer="2" className="rounded-[14px] border border-ap-line overflow-hidden min-h-[520px]">
        <div key={view} className={view === 'dashboard' ? 'ap-swap-left' : 'ap-swap-right'}>
          {view === 'dashboard' ? <DashboardShowcase /> : <AgentInteractionViewer />}
        </div>
      </div>
    </div>
  )
}
