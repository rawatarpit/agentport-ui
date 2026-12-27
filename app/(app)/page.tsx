import { AIAnalyticsWorkspace } from '@/components/ai-analytics-workspace'
import { resolveRequestTenant } from '@/lib/tenant-server'
import { canManageWorkspace } from '@/lib/tenant'
import { listDecisions } from '@/lib/console-reads'
import { overviewActivity } from '@/lib/overview-activity'

/** The dashboard is the single AI analytics overview. */
export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
  const { active, supabase } = await resolveRequestTenant()
  if (active.status !== 'active') return null
  const [activity, home] = await Promise.all([
    listDecisions(active.tenantId, 200).then(rows => overviewActivity(rows)).catch(() => null),
    supabase.from('v_tenant_home').select('last_push_at').eq('tenant_id', active.tenantId).maybeSingle(),
  ])
  return <AIAnalyticsWorkspace
    key={active.tenantId}
    canManage={canManageWorkspace(active.membership.role)}
    activity={activity}
    lastPush={home.data?.last_push_at ?? null}
  />
}
