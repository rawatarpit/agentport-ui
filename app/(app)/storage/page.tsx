import { StorageManager } from '@/components/storage-manager'
import { PageHeader } from '@/components/ui/page-header'
import { resolveRequestTenant } from '@/lib/tenant-server'
import { canManageWorkspace } from '@/lib/tenant'

export default async function StoragePage({ searchParams }: { searchParams: { add?: string } }) {
  const { active } = await resolveRequestTenant()
  if (active.status !== 'active' || !canManageWorkspace(active.membership.role)) {
    return <p>Ask a workspace owner or admin to manage storage.</p>
  }
  return <div className="space-y-6">
    <PageHeader eyebrow="Agent access" title="Public files" description="Connect an existing public bucket and verify a file." />
    <StorageManager startOpen={searchParams.add === '1'} />
  </div>
}
