import Link from 'next/link'
import { OnboardingForm } from '@/components/onboarding-form'
import { PageHeader } from '@/components/ui/page-header'
import { canManageWorkspace } from '@/lib/tenant'
import { resolveRequestTenant } from '@/lib/tenant-server'

export default async function BusinessPage() {
  const { active } = await resolveRequestTenant()
  if (active.status !== 'active' || !canManageWorkspace(active.membership.role)) {
    return <p>Ask a workspace owner or admin to update public business information.</p>
  }
  return <div className="space-y-6">
    <PageHeader eyebrow="Business profile" title="Business information"
      description="Describe what you offer and point assistants to your public documentation and support pages."
      actions={<Link className="btn" href="/go-live#site">Website settings</Link>} />
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_260px]">
      <OnboardingForm />
      <aside className="panel space-y-3 p-5">
        <h2 className="font-semibold text-bone">What agents can do</h2>
        <p className="text-sm leading-6 text-bone-dim">To let agents read a page or request an action, add a capability and review its access settings.</p>
        <Link className="btn w-full" href="/capabilities?add=api#add-capability">+ Add capability</Link>
        <Link className="link block text-sm" href="/map">Find pages on your site →</Link>
      </aside>
    </div>
  </div>
}
