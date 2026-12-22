import { redirect } from 'next/navigation'

/** Acquisition funnel reporting now lives inside the unified analytics workspace. */
export default function FunnelRedirect() {
  redirect('/marketing-analytics')
}
