'use client'

import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { AuthShell } from '@/components/auth-shell'
import { sanitizeNextPath } from '@/lib/redirect'

const contactEmail = 'arpit@relayforge.in'
const subject = encodeURIComponent('AgentPort access request')
const body = encodeURIComponent('Business name: \nWebsite: \nHow we plan to use AgentPort: ')

export default function RequestAccessPage() {
  const searchParams = useSearchParams() as URLSearchParams
  const requestedNext = searchParams.get('next')

  // Keep report details on the sign-in link and out of the email draft.
  function setupParams(): URLSearchParams {
    const to = new URLSearchParams()
    for (const key of [
      'industry', 'subIndustry', 'country', 'geography', 'companyName',
      'website', 'productsServices', 'businessModel', 'customerSegment',
      'objective', 'setupIndustry', 'setupSector',
    ]) {
      const value = searchParams.get(key)
      if (value) to.set(key, value)
    }
    return to
  }

  const setup = setupParams()
  const fallback = setup.size ? `/setup?${setup.toString()}` : '/'
  const safeRequestedNext = sanitizeNextPath(requestedNext, fallback)
  const loginHref = safeRequestedNext === '/' ? '/login' : `/login?next=${encodeURIComponent(safeRequestedNext)}`

  return (
    <AuthShell
      eyebrow="AgentPort"
      title="Request access"
      lede="Our team reviews each request and will email you about setting up your account."
      footer={
        <>Already have access? <Link className="text-bone underline underline-offset-4" href={loginHref}>Sign in</Link></>
      }
    >
      <p className="prose-bone text-[14px]">
        Email <span className="font-medium text-bone">{contactEmail}</span> with your business name,
        website and how you plan to use AgentPort.
      </p>
      <a className="btn btn-primary w-full py-2.5" href={`mailto:${contactEmail}?subject=${subject}&body=${body}`}>
        Email our team
      </a>
    </AuthShell>
  )
}
