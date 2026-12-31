import { AIAnalyticsWorkspace } from '@/components/ai-analytics-workspace'
import { resolveRequestTenant } from '@/lib/tenant-server'
import { canManageWorkspace } from '@/lib/tenant'
import { listDecisions } from '@/lib/console-reads'
import { LEDGER_WINDOW, overviewActivity } from '@/lib/overview-activity'
import { readActivityCounts } from '@/lib/analytics-counts'
import { getGoLiveState } from '@/lib/go-live'
import { readAppliedConfig } from '@/lib/publish-state'
import { appliedProofFromConfig, type AppliedProof } from '@/lib/proof-state'

export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
  const { active, supabase } = await resolveRequestTenant()
  if (active.status !== 'active') return null
  const { tenantId, membership } = active
  const [activity, home, counts, setup] = await Promise.all([
    listDecisions(tenantId, LEDGER_WINDOW).then(rows => overviewActivity(rows)).catch(() => null),
    supabase.from('v_tenant_home').select('last_push_at').eq('tenant_id', tenantId).maybeSingle()
      .then(result => result, () => null),
    readActivityCounts(supabase, tenantId).then(result => result, () => null),
    getGoLiveState(tenantId, { role: membership.role, strict: true }).catch(() => null),
  ])
  const applied: AppliedProof = !setup ? appliedProofFromConfig(await readAppliedConfig(tenantId))
    : setup.liveArtifactUnknown ? { state: 'unknown' }
    : setup.liveArtifact ? { state: 'live', version: setup.liveArtifact.version, publishedAt: setup.liveArtifact.publishedAt }
    : { state: 'none' }
  return (
    <AIAnalyticsWorkspace
      key={tenantId}
      tenantId={tenantId}
      canManage={canManageWorkspace(membership.role)}
      activity={activity}
      lastPush={home?.error ? null : home?.data?.last_push_at ?? null}
      counts={counts?.error ? null : counts?.data ?? null}
      applied={applied}
      nextStep={setup?.profileKnown ? setup.nextStep?.id ?? null : null}
    />
  )
}
