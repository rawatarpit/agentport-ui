import Link from 'next/link'
import { HostedResearch } from '@/components/insights/hosted-research'
import { StudyWorkbench } from '@/components/intel/study-workbench'
import { Callout } from '@/components/ui/callout'
import { PageHeader } from '@/components/ui/page-header'
import { Section } from '@/components/ui/section'
import { readTenantResearchProfile } from '@/lib/intelligence/profile'
import { IntelligenceStateStrip } from '@/components/intel/state-strip'
import { EngineStatusPanel } from '@/components/intel/engine-status-panel'
import { ExperienceBoundary } from '@/components/intel/experience-boundary'
import { OperateLinks } from '@/components/intel/operate-links'
import { getIntelligenceEngineStatus } from '@/lib/intelligence/engine-client'
import { engineProofState } from '@/lib/proof-state'
import { requireSharedCustodyForTenant } from '@/lib/custody/entitlement'

export const dynamic = 'force-dynamic'

function given(value: string | null | undefined): string {
  return value && value.trim().length > 0 ? value : 'Not provided'
}

/** Signed-in Intelligence home: profile status and honest next surfaces. */
export default async function InsightsPage() {
  const [profileRead, engine] = await Promise.all([
    readTenantResearchProfile(),
    Promise.resolve(getIntelligenceEngineStatus()),
  ])
  const { tenantId, profile, metadataFound, readFailed } = profileRead
  const custody = await requireSharedCustodyForTenant(tenantId ?? '')

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Intelligence"
        title="Research"
        description="Run a study, explore opportunities or check your website’s readiness."
      />

      <Section
        title="Governed research studies"
        description="Local member study workflow backed by the configured studies API. No result is shown unless the studies API returns it."
      >
        <StudyWorkbench />
      </Section>

      <Section
        title="Run hosted research"
        description="Signed-in research is available only when AgentPort has verified shared-tier custody for this workspace."
      >
        {custody.ok ? (
          <HostedResearch initialProfile={profile} />
        ) : (
          <div className="panel p-5" role="status">
            <Callout
              tone={custody.code === 'custody_entitlement_unverifiable' ? 'warning' : 'info'}
              title="Signed-in hosted research is unavailable"
            >
              <p>
                No verified shared-tier custody entitlement is available for this workspace. No research category,
                geography, or interpretation note is sent to the hosted worker. Enterprise workspaces receive
                aggregates only.
              </p>
              <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.12em] text-bone-faint">
                {custody.code} · checked {custody.checkedAt}
              </p>
            </Callout>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link href="/intelligence" className="btn btn-secondary px-4 py-2.5">
                Open public research
              </Link>
              <Link href="/insights/saved" className="btn btn-secondary px-4 py-2.5">
                Open saved reports
              </Link>
            </div>
          </div>
        )}
      </Section>

      {readFailed ? (
        <Callout tone="warning" title="Profile could not be read">
          Nothing is invented in its place. Reload to try the RLS-scoped read again.
        </Callout>
      ) : null}

      <Section
        title="Tenant profile"
        description="Merchant-declared metadata only. A missing field reads as Not provided, never as a default."
      >
        <div className="panel p-5">
          <dl className="grid gap-x-8 sm:grid-cols-2">
            <div className="border-t border-ink-line py-3">
              <dt className="label">Industry</dt>
              <dd className="mt-1 text-[14px] text-bone">{given(profile.industry)}</dd>
            </div>
            <div className="border-t border-ink-line py-3">
              <dt className="label">Sector</dt>
              <dd className="mt-1 text-[14px] text-bone">{given(profile.subIndustry)}</dd>
            </div>
            <div className="border-t border-ink-line py-3">
              <dt className="label">Website</dt>
              <dd className="mt-1 break-all text-[14px] text-bone">{given(profile.website)}</dd>
            </div>
            <div className="border-t border-ink-line py-3">
              <dt className="label">Country</dt>
              <dd className="mt-1 text-[14px] text-bone">{given(profile.country)}</dd>
            </div>
          </dl>
          <p className="mt-3 font-mono text-[11px] text-bone-faint">
            {metadataFound
              ? 'A tenant metadata row exists. Empty fields inside it remain unknown.'
              : 'No tenant metadata row has been recorded yet.'}
          </p>
        </div>
      </Section>

      <IntelligenceStateStrip state={readFailed ? 'unavailable' : 'unresearched'} />
      <EngineStatusPanel state={engineProofState(engine)} />
      <ExperienceBoundary />
      <OperateLinks />
    </div>
  )
}
