import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { ConversationReportView } from './conversation-report-view'
import { normalizeHostedCompletedReport } from '@/lib/hosted-intelligence/adapters/hosted-report'

vi.mock('server-only', () => ({}))

function renderBrief(sections: { id: string; title: string; claims: { text: string }[] }[], signedIn?: boolean, industry = 'Supplements') {
  const normalized = normalizeHostedCompletedReport({
    requestId: '11111111-1111-4111-8111-111111111111',
    status: 'completed',
    report: { industry, geography: 'India', sections },
  })
  if (!normalized) throw new Error('Invalid public report')
  return renderToStaticMarkup(<ConversationReportView report={normalized.report} signedIn={signedIn} />)
}

describe('industry infographic', () => {
  it('renders the returned business profile findings in five groups without empty shopping charts', () => {
    const ids = ['business_overview', 'industry_ai_adoption', 'consumer_ai_behaviour', 'relevant_ai_platforms',
      'public_competitor_landscape', 'website_ai_discoverability', 'agentic_commerce_readiness', 'identified_gaps',
      'commercial_opportunities', 'recommended_actions']
    const html = renderBrief(ids.map(id => ({ id, title: id, claims: [{ text: 'Finding for ' + id }] })))
    expect(html.match(/<h2\b/g)).toHaveLength(5)
    for (const id of ids) expect(html).toContain('Finding for ' + id)
    expect(html).not.toContain('Category volume is unavailable')
    expect(html).not.toContain('No completed brand comparisons')
  })

  it('shows the full chat sample, comparable survey results and the tested shortlist', () => {
    const html = renderBrief([
      { id: 'commercial_intent', title: 'Shopping', claims: [
        { text: '273 of 1,319 chats (20.7%) contained purchase or price wording in a message matching the category.' },
        { text: 'Purchase terms appeared in 109 chats, price terms in 236, comparison terms in 236 and recommendation terms in 382.' },
      ] },
      { id: 'industry_ai_adoption', title: 'Adoption', claims: [
        { text: 'Across 12 surveyed markets, AI use in shopping rose from 10% in 2025 to 31% in 2026.' },
      ] },
      { id: 'public_competitor_landscape', title: 'AI suggestions for protein powder in India', claims: [
        { text: 'GNC appeared in 1 of 2 valid answers when the prompt omitted the brand.' },
        { text: 'First purchase — Input: {"priority":"First purchase"}. Answer: GNC, MyProtein.' },
        { text: 'Incomplete tests — Value for money' },
        { text: 'Premium options — Input: {"priority":"Premium options"}. Answer: MyProtein.' },
      ] },
    ])
    expect(html).toContain('273 of 1,319 category chats')
    expect(html).toContain('20.7%')
    expect(html).toContain('width:31%')
    expect(html).toContain('GNC appeared in 1 of 2 answers')
    expect(html).toContain('View prompts and answers')
    expect(html).toContain('No valid answer for Value for money.')
    expect(html).not.toContain('Incomplete tests —')
    expect(html).toContain('&quot;priority&quot;')
  })

  it('links the public brief to signup and an active workspace to setup', () => {
    const sections = [{ id: 'information_gap', title: 'Next step', claims: [{ text: 'Compare fares.' }] }]
    const setup = '/setup?setupIndustry=technology&setupSector=saas'
    expect(renderBrief(sections, false, 'SaaS/technology')).toContain('href="/signup?next=' + encodeURIComponent(setup) + '"')
    expect(renderBrief(sections, true, 'SaaS/technology')).toContain('href="' + setup.replace('&', '&amp;') + '"')
    expect(renderBrief(sections)).not.toContain('href="/signup')
  })

  it('does not present a generic industry description as a brand recommendation', () => {
    const html = renderBrief([{ id: 'public_competitor_landscape', title: 'SaaS landscape', claims: [
      { text: 'SaaS products typically run on rented infrastructure.' },
    ] }])
    expect(html).toContain('No completed brand comparisons for this profile.')
    expect(html).not.toContain('rented infrastructure')
  })

  it('keeps missing metrics out of the charts for a sparse profile', () => {
    const html = renderBrief([{ id: 'information_gap', title: 'Next step', claims: [{ text: 'Compare fares.' }] }])
    expect(html).toContain('Compare fares.')
    expect(html).toContain('Category volume is unavailable')
    expect(html).not.toMatch(/NaN|Infinity|0%|<table/)
  })
})
