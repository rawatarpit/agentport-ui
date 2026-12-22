import { redirect } from 'next/navigation'

/** The dashboard opens in the AI Analytics workspace. */
export default function DashboardPage() {
  redirect('/marketing-analytics')
}
