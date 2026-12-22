import { redirect } from 'next/navigation'

/** Agent-level analytics are now a segment of the unified analytics workspace. */
export default function AgentAnalyticsRedirect() {
  redirect('/marketing-analytics')
}
