// File: agentport‑ui/app/(app)/analytics/page.tsx
import { AnalyticsView } from '@/components/analytics-view'
import { EnforcingPanel } from '@/components/enforcing-panel'
import { PageHeader } from '@/components/ui/page-header'

export const dynamic = 'force-dynamic'

export default function AnalyticsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Evidence"
        title="A week later"
        description="What agents asked for, what was refused or held, and what executed. Counts and agent names only; parameters are never projected. A declared name is not verified identity."
      />
      <EnforcingPanel draftLabel="no draft open" />
      <AnalyticsView />
      <div className="panel p-5">
        <p className="label">What these rows are</p>
        <p className="mt-2 text-[13px] leading-relaxed text-bone-dim">
          These counts come from the hosted governor&apos;s ledger projection for this tenant, read through your
          session&apos;s row-level security. The projection omits parameters, amounts, detail and error text. An empty
          window is not proof that nothing ran, and a failed read stays unknown.
        </p>
      </div>
    </div>
  )
}