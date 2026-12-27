import { AIAnalyticsWorkspace } from '@/components/ai-analytics-workspace'
import { resolveRequestTenant } from '@/lib/tenant-server'
import { canManageWorkspace } from '@/lib/tenant'

/** The dashboard is the single AI analytics overview. */
export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
  const { active } = await resolveRequestTenant()
  return <AIAnalyticsWorkspace canManage={active.status === 'active' && canManageWorkspace(active.membership.role)} />
}
