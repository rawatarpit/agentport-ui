import { WebsiteAssessmentCard } from '@/components/insights/website-assessment-card'
import { PageHeader } from '@/components/ui/page-header'
import { readTenantResearchProfile } from '@/lib/intelligence/profile'

export const dynamic = 'force-dynamic'

export default async function ReadinessPage() {
  const { profile } = await readTenantResearchProfile()

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Intelligence"
        title="Readiness scan"
        description="Inspect the public files and page signals your workspace website serves."
      />
      <WebsiteAssessmentCard website={profile.website} />
    </div>
  )
}
