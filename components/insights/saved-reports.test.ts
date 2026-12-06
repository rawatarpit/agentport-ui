import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import type { ResearchProfile } from '@/lib/intelligence/types'
import type { SavedReportAccess } from '@/lib/research/saved-report-access'
import { SavedReports } from './saved-reports'

const profile: ResearchProfile = {
  industry: 'Industrial equipment',
  subIndustry: null,
  country: 'India',
  geography: null,
  companyName: 'Example Works',
  website: 'https://example.test',
  productsServices: null,
  businessModel: null,
  customerSegment: null,
  objectives: [],
}

const viewer: SavedReportAccess = {
  state: 'active',
  canWrite: false,
  explanation:
    'Viewers can open saved reports but cannot save, refresh, or delete them. Ask a workspace owner or admin to make changes.',
}

const owner: SavedReportAccess = { state: 'active', canWrite: true, explanation: null }

function render(access: SavedReportAccess): string {
  return renderToStaticMarkup(
    createElement(SavedReports, { profile, tenantId: 'tenant-a', access }),
  )
}

describe('SavedReports controls', () => {
  it('shows owners the save control', () => {
    const html = render(owner)
    expect(html).toContain('Save this report')
    expect(html).not.toContain('Read-only saved reports')
  })

  it('hides the save control from viewers and explains why', () => {
    const html = render(viewer)
    expect(html).not.toContain('Save this report')
    expect(html).toContain('Read-only saved reports')
    expect(html).toContain('Viewers can open saved reports')
  })

  it('sends a stale workspace session back to workspace selection', () => {
    const html = render({
      state: 'stale_session',
      canWrite: false,
      explanation: 'Your selected workspace is no longer one your login belongs to.',
    })
    expect(html).not.toContain('Save this report')
    expect(html).toContain('Workspace session changed')
    expect(html).toContain('Choose a workspace')
  })
})
