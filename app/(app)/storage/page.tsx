import { StorageManager } from '@/components/storage-manager'
import { PageHeader } from '@/components/ui/page-header'
import { resolveRequestTenant } from '@/lib/tenant-server'
import { canManageWorkspace } from '@/lib/tenant'

export default async function StoragePage({ searchParams }: { searchParams: { add?: string } }) {
  const { active } = await resolveRequestTenant()
  if (active.status !== 'active' || !canManageWorkspace(active.membership.role)) {
    return <div className="space-y-5">
      <PageHeader eyebrow="Agent access" title="Documents" />
      <p className="panel p-5 text-sm">Ask a workspace owner or admin to manage documents.</p>
    </div>
  }
  return <div className="space-y-6">
    <PageHeader eyebrow="Agent access" title="Documents" description="Publish documents from your own Supabase project or S3 bucket." />
    <StorageManager startOpen={searchParams.add === '1'} />
  </div>
}
