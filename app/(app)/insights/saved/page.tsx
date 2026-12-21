import { SavedReports } from '@/components/insights/saved-reports'
import { PageHeader } from '@/components/ui/page-header'
import { Section } from '@/components/ui/section'
import { readTenantResearchProfile } from '@/lib/intelligence/profile'

export const dynamic = 'force-dynamic'

export default async function SavedPage() {
  const { tenantId, profile, savedReportAccess } = await readTenantResearchProfile()

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Intelligence"
        title="Saved snapshots"
        description="Durable snapshots of your research profile, scoped to this workspace."
      />
      <Section title="Current snapshot" description="The profile that will be stored when you save.">
        <SavedReports profile={profile} tenantId={tenantId} access={savedReportAccess} />
      </Section>
    </div>
  )
}
