import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const root = process.cwd()
const read = (path: string): string => readFileSync(join(root, path), 'utf8')
const rendered = (src: string): string => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')

const publicPages = [
  'app/(site)/home/page.tsx',
  'app/(site)/intelligence/page.tsx',
  'app/(site)/intelligence/report/page.tsx',
] as const

const marketingVisuals = [
  'components/marketing/visuals/agent-activity-feed.tsx',
  'components/marketing/visuals/analytics-console.tsx',
  'components/marketing/visuals/business-bento.tsx',
  'components/marketing/visuals/closing-cta-panel.tsx',
  'components/marketing/visuals/faq-panel.tsx',
  'components/marketing/visuals/hero-browser-cards.tsx',
  'components/marketing/visuals/how-it-works-console.tsx',
  'components/marketing/visuals/intelligence-report-spread.tsx',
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
    expect(css).toMatch(/\.ap-container\s*\{[\s\S]*?max-width:\s*1440px/)
    expect(css).toMatch(/\.ap-container-wide\s*\{[\s\S]*?max-width:\s*1480px/)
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
