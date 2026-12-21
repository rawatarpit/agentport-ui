import { SetupWizard } from '@/components/setup-wizard'
import { PageHeader } from '@/components/ui/page-header'

export const dynamic = 'force-dynamic'

/**
 * The wizard the merchant actually arrives at.
 *
 * Four questions, then one line. The end state is a saved draft they can
 * publish — not a file to edit here, and not a change that silently does
 * nothing.
 */
export default function SetupPage() {
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Get started" title="Four questions" />

      <SetupWizard />
    </div>
  )
}
