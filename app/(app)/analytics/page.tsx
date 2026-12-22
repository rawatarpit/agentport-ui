import { redirect } from 'next/navigation'

/** The former evidence route now lives in the unified AI Analytics workspace. */
export default function AnalyticsRedirect() {
  redirect('/marketing-analytics')
}
