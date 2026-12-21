import Link from 'next/link'
import { WebsiteAssessmentCard } from '@/components/insights/website-assessment-card'
import { PageHeader } from '@/components/ui/page-header'
import { readTenantResearchProfile } from '@/lib/intelligence/profile'

export const dynamic = 'force-dynamic'

export default async function AssessmentPage() {
  const { profile } = await readTenantResearchProfile()

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Assessment"
        title="Assess your public surface"
        description="Run a bounded scan of a public https address and read the evidence it returns."
      />
      <WebsiteAssessmentCard website={profile.website} />
      <p className="text-[13px] leading-relaxed text-bone-dim">
        For the canonical readiness view, open{' '}
        <Link href="/insights/readiness" className="text-bone underline">
          Readiness
        </Link>
        .
      </p>
    </div>
  )
}
