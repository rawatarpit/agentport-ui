import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

function currentSource(relativePath: string): string {
  return readFileSync(join(process.cwd(), relativePath), 'utf8')
}

function homeSource(): string {
  return currentSource('app/(site)/home/page.tsx')
}

function homeSurfaceSource(): string {
  return [
    'app/(site)/home/page.tsx',
    'components/marketing/visuals/request-handling-visual.tsx',
    'components/marketing/visuals/visibility-visual.tsx',
    'components/marketing/visuals/introducing-agentport-visual.tsx',
    'components/marketing/visuals/business-capabilities-visual.tsx',
  ].map(currentSource).join('\n')
}

function siteNavSource(): string {
  return currentSource('components/site-nav.tsx')
}

function renderedSource(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, '')
}

function flat(source: string): string {
  return source.replace(/\s+/g, ' ')
}

const home = flat(homeSurfaceSource())

describe('homepage structure and copy follow the rebuild spec', () => {
  it('uses the hero copy', () => {
    expect(home).toMatch(/The access layer for AI agents/)
    expect(home).toMatch(/Make your business ready for AI agents\./)
    expect(home).toMatch(/AgentPort gives AI agents a clear, controlled way to use your business information and take supported actions, all under rules you set\./)
    expect(home).toMatch(/Explore AgentPort/)
    expect(home).toMatch(/See Industry Intelligence/)
  })

  it('renders the required sections in order', () => {
    const src = homeSource()
    const ids = [
      'discovery-shift',
      'problem',
      'product',
      'business-information',
      'business-capabilities',
      'how-it-works',
      'analytics-and-visibility',
      'industry-intelligence',
      'faq',
      'final-cta',
    ]
    let last = -1
    for (const id of ids) {
      const index = src.indexOf(`id="${id}"`)
      expect(index, id).toBeGreaterThan(-1)
      expect(index, id).toBeGreaterThan(last)
      last = index
    }
  })

  it('uses the key section copy', () => {
    expect(home).toMatch(/Customers are starting with AI agents\./)
    expect(home).toMatch(/A website alone is not enough\./)
    expect(home).toMatch(/One access layer between AI agents and your business\./)
    expect(home).toMatch(/Share the right information\. Keep the rest private\./)
    expect(home).toMatch(/Let agents do more than read\./)
    expect(home).toMatch(/Every request follows your rules\./)
    expect(home).toMatch(/See how agents use your business\./)
    expect(home).toMatch(/Know where you stand before you start\./)
    expect(home).toMatch(/Get your business ready for the agent economy\./)
  })

  it('keeps the how-it-works anchor on the request handling section', () => {
    const src = homeSource()
    expect(src).toContain('id="how-it-works"')
    expect(src).toContain('Control and rules')
  })

  it('includes the three capability examples', () => {
    for (const item of ['Check availability.', 'Request a booking.', 'Request a service.']) {
      expect(home).toContain(item)
    }
  })

  it('includes the six lifecycle stages and three decision states', () => {
    for (const stage of [
      'Request received.',
      'Policy evaluation.',
      'Decision.',
      'Confirmation where required.',
      'Execution attempt.',
      'Outcome.',
    ]) {
      expect(home).toContain(stage)
    }
    for (const state of ['Allowed.', 'Refused.', 'Confirmation required.']) {
      expect(home).toContain(state)
    }
  })

  it('includes the eight FAQ questions', () => {
    for (const q of [
      'What is AgentPort?',
      'How can AI agents access business information?',
      'What information can businesses expose?',
      'How are capabilities different from information retrieval?',
      'Can businesses control access?',
      'Can businesses require human confirmation?',
      'Does approval guarantee execution?',
      'What does Industry Intelligence provide?',
    ]) {
      expect(home).toContain(q)
    }
  })
})

describe('homepage honesty guards remain intact', () => {
  it('keeps the public page free of fake metrics and fake proof blocks', () => {
    const prose = renderedSource(homeSource())
    expect(prose).not.toMatch(/<blockquote\b/i)
    expect(prose).not.toMatch(/\b\d+(?:\.\d+)?\s*%/)
    expect(prose).not.toMatch(/\btrusted by\b|\bour customers\b|\bcase stud(?:y|ies)\b/i)
    expect(prose).not.toMatch(/\b(?:lorem ipsum|todo|coming soon)\b/i)
  })

  it('does not expose a browser approval control', () => {
    const prose = renderedSource(homeSource())
    expect(prose).not.toMatch(/<button[^>]*>\s*(?:approve|decline|execute)\b/i)
    expect(prose).not.toMatch(/onClick\s*=/i)
  })

  it('keeps approval wording factual', () => {
    expect(home).toMatch(/Approval allows a request to continue under the rules you define/i)
  })

  it('does not claim AI traffic or search visibility measurement', () => {
    expect(home).not.toMatch(/measure(?:s|d|ment)?\s+(?:AI|agent)\s+(?:search\s+)?(?:visibility|traffic)/i)
    expect(home).not.toMatch(/AI search visibility/i)
  })
})

describe('homepage navigation matches the shared public IA', () => {
  it('uses the exact public IA in the layout navigation', () => {
    const nav = siteNavSource()
    const expected: Array<{ href: string; label: string }> = [
      { href: '/home#product', label: 'Product' },
      { href: '/home#how-it-works', label: 'How it works' },
      { href: '/intelligence', label: 'Industry Intelligence' },
    ]
    for (const entry of expected) {
      expect(nav).toContain(`href: '${entry.href}'`)
      expect(nav).toContain(`label: '${entry.label}'`)
    }
    expect(nav.match(/label: '/g)?.length).toBe(expected.length)
  })

  it('keeps utility and conversion CTAs on the shared navigation surface', () => {
    const nav = siteNavSource()
    expect(nav).toContain('href="/login"')
    expect(nav).toContain('Sign in')
    expect(nav).toContain('href="/intelligence"')
    expect(nav).toContain('Get your report')
    expect(nav).not.toContain('Get started')
    expect(nav).not.toContain('ThemeToggle')
  })

  it('makes the hero primary CTA the tracked conversion', () => {
    expect([...homeSource().matchAll(/event="hero_primary_cta_clicked"/g)]).toHaveLength(1)
    expect(home).toMatch(/See Industry Intelligence/)
    expect(home).toMatch(/Explore AgentPort/)
  })
})
