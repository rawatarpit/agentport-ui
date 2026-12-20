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

function sectionById(source: string, id: string): string {
  const start = source.indexOf(`<section id="${id}"`)
  if (start === -1) return ''
  let depth = 0
  let cursor = start
  while (cursor < source.length) {
    const nextOpen = source.indexOf('<section', cursor)
    const nextClose = source.indexOf('</section>', cursor)
    if (nextClose !== -1 && (nextOpen === -1 || nextClose < nextOpen)) {
      depth -= 1
      cursor = nextClose + '</section>'.length
      if (depth === 0) return source.slice(start, cursor)
    } else if (nextOpen !== -1) {
      depth += 1
      cursor = nextOpen + '<section'.length
    } else {
      return ''
    }
  }
  return ''
}

const home = flat(homeSurfaceSource())

describe('homepage structure and copy follow the rebuild spec', () => {
  it('uses the exact hero copy', () => {
    expect(home).toMatch(/THE BUSINESS ACCESS LAYER FOR AI AGENTS/)
    expect(home).toMatch(/Your business is entering the agent economy\./)
    expect(home).toMatch(/Give AI agents a controlled way to access your business\./)
    expect(home).toMatch(/AgentPort lets businesses expose selected information and supported capabilities to compatible AI agents, while defining how requests are handled\./)
    expect(home).toMatch(/Explore AgentPort/)
    expect(home).toMatch(/Industry Intelligence/)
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

  it('uses the exact key section copy', () => {
    expect(home).toMatch(/The way people find and interact with businesses is changing\./)
    expect(home).toMatch(/Being online is not the same as being accessible\./)
    expect(home).toMatch(/One access layer between AI agents and your business\./)
    expect(home).toMatch(/Your business information, made accessible on your terms\./)
    expect(home).toMatch(/Give agents a way to interact, not just read\./)
    expect(home).toMatch(/Every interaction follows your rules\./)
    expect(home).toMatch(/Understand how agents interact with your business\./)
    expect(home).toMatch(/Understand the opportunity before you act\./)
    expect(home).toMatch(/Your business\. Ready for the agent economy\./)
  })

  it('keeps the how-it-works anchor on the request handling section', () => {
    const src = homeSource()
    expect(src).toContain('id="how-it-works"')
    expect(src).toContain('Control and request handling')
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

  it('keeps the unknown-not-healthy boundary visible', () => {
    expect(home).toMatch(/Unknown stays unknown/i)
    expect(home).toMatch(/Approval is not execution/i)
  })

  it('keeps the approval-vs-execution boundary visible', () => {
    expect(home).toMatch(/Approval is not execution/i)
    expect(home).toMatch(/outcome is recorded separately/i)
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
    expect(home).toMatch(/Industry Intelligence/)
    expect(home).toMatch(/Explore AgentPort/)
  })
})
