'use client'

import { useState } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { AuthShell } from '@/components/auth-shell'
import { sanitizeNextPath } from '@/lib/redirect'

const contactEmail = 'arpit@relayforge.in'
const subject = encodeURIComponent('AgentPort access request')
const body = encodeURIComponent('Business name: \nWebsite: \nHow we plan to use AgentPort: ')

export default function RequestAccessPage() {
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle')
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

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(contactEmail)
      setCopyState('copied')
    } catch {
      setCopyState('failed')
    }
  }

  return (
    <AuthShell title="Request access"
      lede="Tell us about your business and how you plan to use AgentPort. Our team will reply by email."
      footer={<>Already have access? <Link className="auth-link" href={loginHref}>Sign in</Link></>}>
      <div className="rounded-xl border border-ink-line bg-ink p-4 text-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="font-medium">{contactEmail}</span>
          <button type="button" className="auth-link" onClick={copyAddress}>Copy email</button>
        </div>
        <p className="mt-2 text-bone-dim">Include your business name, website and intended use.</p>
        {copyState !== 'idle' && <p className="mt-2" role="status">
          {copyState === 'copied' ? 'Email address copied.' : 'Select the email address above to copy it.'}
        </p>}
      </div>
      <a className="btn btn-primary w-full" href={`mailto:${contactEmail}?subject=${subject}&body=${body}`}>
        Email our team
      </a>
    </AuthShell>
  )
}
