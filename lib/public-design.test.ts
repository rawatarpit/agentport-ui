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
  'components/marketing/graphics/gateway-mark.tsx',
  'components/marketing/visuals/hero-chat-visual.tsx',
  'components/marketing/visuals/discovery-shift-visual.tsx',
  'components/marketing/visuals/problem-visual.tsx',
  'components/marketing/visuals/introducing-agentport-visual.tsx',
  'components/marketing/visuals/business-information-visual.tsx',
  'components/marketing/visuals/business-capabilities-visual.tsx',
  'components/marketing/visuals/request-handling-visual.tsx',
  'components/marketing/visuals/visibility-visual.tsx',
  'components/marketing/visuals/industry-intelligence-visual.tsx',
  'components/marketing/visuals/faq-accordion.tsx',
  'components/marketing/visuals/final-cta-visual.tsx',
] as const

describe('public shell visual contract', () => {
  it('uses a scoped public data attribute and light shell', () => {
    const layout = read('app/(site)/layout.tsx')
    expect(layout).toContain('data-public')
    expect(layout).toContain('SiteNav')
    expect(rendered(layout)).not.toContain('max-w-[1200px]')
  })

  it('keeps the public nav minimal and spec-aligned', () => {
    const nav = rendered(read('components/site-nav.tsx'))
        expect(nav).not.toContain('Product')
    expect(nav).not.toContain('How it works')
    expect(nav).not.toContain('Industry Intelligence')
        expect(nav).toContain('Sign in')
    expect(nav).toContain('Get your report')
    expect(nav).not.toContain('Get Industry Report')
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
      expect(src, file).not.toMatch(/max-w-\[(?:1088|1100)px\]/)
    }
    const home = rendered(read('app/(site)/home/page.tsx'))
    expect(home).toContain('max-w-[1200px]')
  })

  it('defines public shell and section tokens in globals', () => {
    const css = read('app/globals.css')
    expect(css).toContain('[data-public]')
    expect(css).toMatch(/\.ap-container\s*\{[\s\S]*?max-width:\s*1200px/)
    expect(css).toMatch(/\.ap-container-wide\s*\{[\s\S]*?max-width:\s*1200px/)
    expect(css).toMatch(/--ap-brand:\s*49 87 213;/)
    expect(css).toMatch(/--ap-ink:\s*16 24 39;/)
  })

  it('preserves report generation and indexing boundaries', () => {
    const report = read('app/(site)/intelligence/report/page.tsx')
    expect(report.match(/resolveRequestTenant\(/g)?.length).toBe(2)
    expect(report).toContain('index: false')
    expect(report).toContain('follow: false')
    expect(report).toContain("searchParams.sample === '1'")
    expect(report).toContain('sampleLabel="STRUCTURE PREVIEW"')
  })
})
