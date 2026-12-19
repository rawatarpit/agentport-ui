import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const root = process.cwd()
const read = (path: string): string => readFileSync(join(root, path), 'utf8')
const rendered = (src: string): string => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')
const visibleText = (src: string): string => rendered(src).replace(/<[^>]*>/g, ' ')

const publicPages = [
  'app/(site)/home/page.tsx',
  'app/(site)/intelligence/page.tsx',
  'app/(site)/intelligence/report/page.tsx',
] as const

const marketingVisuals = [
  'components/marketing/graphics/gateway-mark.tsx',
  'components/marketing/visuals/analytics-narrative.tsx',
  'components/marketing/visuals/discovery-shift-visual.tsx',
  'components/marketing/visuals/faq-panel.tsx',
  'components/marketing/visuals/gateway-flow.tsx',
  'components/marketing/visuals/how-it-works-walkthrough.tsx',
  'components/marketing/visuals/information-capabilities-visual.tsx',
  'components/marketing/visuals/intelligence-report-composition.tsx',
  'components/marketing/visuals/request-lifecycle-flow.tsx',
] as const

describe('public shell visual contract', () => {
  it('uses a scoped public data attribute and light shell', () => {
    const layout = read('app/(site)/layout.tsx')
    expect(layout).toContain('data-public')
    expect(rendered(layout)).not.toContain('max-w-[1200px]')
  })

  it('keeps the public nav minimal and flat', () => {
    const nav = rendered(read('components/site-nav.tsx'))
    expect(nav).toContain('Product')
    expect(nav).toContain('Industry Intelligence')
    expect(nav).toContain('Get Industry Report')
    expect(nav).toContain('Sign in')
    expect(nav).not.toContain('Get started')
    expect(nav).not.toContain('ThemeToggle')
    expect(nav).not.toContain('shadow-')
  })

  it('removes decorative shadows from public marketing surfaces', () => {
    const files = ['app/(site)/layout.tsx', 'components/site-nav.tsx', ...publicPages, ...marketingVisuals]
    for (const file of files) {
      const src = rendered(read(file))
      expect(src, file).not.toMatch(/\bshadow-card\b|\bshadow-lift\b|\bshadow-\[/)
    }
  })

  it('keeps the hero gateway explanatory without technical copy or fabricated data', () => {
    const file = 'components/marketing/visuals/gateway-flow.tsx'
    const src = rendered(read(file))
    const copy = src.replace(/\s+/g, ' ')
    const text = visibleText(read(file))

    for (const label of ['AI agents', 'AgentPort', 'Business']) {
      expect(src, `${label} is missing`).toContain(label)
    }
    for (const phrase of [
      'hosted governor',
      'row-level security',
      'ledger projection',
      'capability calls',
      'governed events',
      'Empty state',
      '—',
    ]) {
      expect(src, `${phrase} returned to the gateway`).not.toContain(phrase)
    }
    for (const claim of [
      'Ask a question. Request a supported action.',
      'Controlled access layer',
      'Selected facts, policies and source references.',
      'The actions you allow agents to request.',
    ]) {
      expect(copy, claim).toContain(claim)
    }

    expect(text).not.toMatch(/\b\d+(?:\.\d+)?%/)
    expect(text).not.toMatch(/\b\d+\s*\+?\s*(?:requests?|agents?|calls?|events?|decisions?)\b/i)
    expect(text).not.toMatch(/\bLive now\b|\bActive now\b/i)
  })

  it('uses wide containers and no legacy narrow wrappers on public pages', () => {
    for (const file of publicPages) {
      const src = rendered(read(file))
      expect(src, file).not.toMatch(/max-w-\[(?:1088|1100|1200)px\]/)
    }
    const home = rendered(read('app/(site)/home/page.tsx'))
    expect(home).toContain('ap-container')
  })

  it('defines a public scope and wide container tokens in globals', () => {
    const css = read('app/globals.css')
    expect(css).toContain('[data-public]')
    expect(css).toMatch(/\.ap-container\s*\{[\s\S]*?max-width:\s*1240px/)
    expect(css).toMatch(/\.ap-container-wide\s*\{[\s\S]*?max-width:\s*1360px/)
    expect(css).not.toMatch(/\.ap-section[^{]*\{[^}]*padding-(?:top|bottom):\s*(?:120|128|144)px/)
    expect(css).toMatch(/--ap-shadow-card:\s*none/)
    expect(css).toMatch(/--ap-shadow-lift:\s*none/)
    expect(css).not.toContain('border: 1px rgb(var(--ink-line) / 0.45);')
    expect(css).toContain('--ap-brand: 49 87 213;')
    expect(css).toContain('--ap-ink: 16 24 39;')
  })

  it('preserves report generation and indexing boundaries', () => {
    const report = read('app/(site)/intelligence/report/page.tsx')
    expect(report.match(/resolveRequestTenant\(/g)?.length).toBe(2)
    expect(report).toContain('index: false')
    expect(report).toContain('follow: false')
    expect(report).toContain("searchParams.sample === '1'")
    expect(report).toContain('sampleLabel="FICTIONAL SAMPLE"')
  })
})
