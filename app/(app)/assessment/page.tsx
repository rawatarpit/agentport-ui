import { redirect } from 'next/navigation'

/** Public-surface assessment now belongs to the Insights readiness flow. */
export default function AssessmentRedirect() {
  redirect('/insights/readiness')
}
