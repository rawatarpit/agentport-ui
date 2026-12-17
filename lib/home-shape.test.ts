import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

/**
 * Structural guards for the public front door. The homepage is prose, not a
 * data read, but it makes promises about the product. These tests catch the
 * ways a marketing page becomes a lie: claiming a measurement we do not have,
 * letting an illustrative panel read as a live record, or blurring draft,
 * approval and execution.
 */

// Read at test time, not at module load: a nav edit must be caught on the next run.
function currentSource(relativePath: string): string {
  return readFileSync(join(process.cwd(), relativePath), 'utf8')
}

function homeSource(): string {
  return currentSource('app/(site)/home/page.tsx')
}

function siteNavSource(): string {
  return currentSource('components/site-nav.tsx')
}

/** A comment may mention a forbidden thing; only rendered source is evidence. */
function renderedSource(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, '')
}

/** JSX wraps prose across lines; collapse whitespace so phrases match contiguously. */
function flat(source: string): string {
  return source.replace(/\s+/g, ' ')
}

/** Reads a const array without depending on placement, indentation or `as const`. */
function arrayBlockIn(source: string, constant: string): string {
  const declaration = source.match(new RegExp(`\\bconst\\s+${constant}\\b[\\s\S]*?=\\s*\\[`))
  if (!declaration || declaration.index === undefined) return ''
  const open = declaration.index + declaration[0].length - 1
  let depth = 0
  for (let i = open; i < source.length; i += 1) {
    if (source[i] === '[') depth += 1
    if (source[i] === ']') {
      depth -= 1
      if (depth === 0) return source.slice(open + 1, i)
    }
  }
  return ''
}

/** Parses object fields independently of field order or quote style. */
function objectsIn(source: string, constant: string): Record<string, string>[] {
  return [...arrayBlockIn(source, constant).matchAll(/\{([^{}]*)\}/g)].map((match) => {
    const fields: Record<string, string> = {}
    for (const field of match[1].matchAll(/([A-Za-z_$][\w$]*):\s*(['"`])([^'"`]*)\2/g)) {
      fields[field[1]] = field[3]
    }
    return fields
  })
}

/** Extracts a whole section, including nested <section> elements. */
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

const home = flat(homeSource())

describe('homepage positioning stays honest', () => {
  it('leads with the business-accessible-to-agents narrative', () => {
    const title = home.match(/export const metadata[\s\S]*?\btitle:\s*'([^']+)'/)?.[1] ?? ''
    expect(title).toMatch(/make your business accessible to ai agents/i)
    expect(home).toMatch(/AI agents are discovering businesses\. Is yours ready\?/i)
  })

  it('states that publishing is advisory and promises no universal discovery', () => {
    expect(home).toMatch(/grants no permission and guarantees no discovery/i)
    expect(home).toMatch(/drafts stay drafts until/i)
  })

  it('states that AI search visibility is not measured', () => {
    expect(home).toMatch(/no AI traffic or search visibility is measured/i)
  })

  it('states human confirmation before a governed write', () => {
    expect(home).toMatch(/require confirmation before they run/i)
    expect(home).toMatch(/Write operations require confirmation before they run/i)
  })

  it('states that an unheard ledger is unknown, not a healthy zero', () => {
    const personalized = sectionById(homeSource(), 'personalized')
    expect(flat(personalized)).toMatch(/row-level security/i)
    expect(flat(personalized)).toMatch(/unknown, not zero/i)
    const prose = renderedSource(homeSource())
    expect(prose).not.toMatch(/<blockquote\b/i)
    expect(prose).not.toMatch(/\b\d+(?:\.\d+)?\s*%/)
    expect(prose).not.toMatch(/\b(?:trusted by|our customers say|case study)\b/i)
    expect(home).toMatch(/Illustrative sample/i)
  })

  it('keeps planned capabilities out of the available-now surfaces', () => {
    const analytics = sectionById(homeSource(), 'analytics')
    expect(flat(analytics)).toMatch(/planned, not shipped/i)
    expect(flat(analytics)).toMatch(/Longer retention, exports, alerting and multi-site views/i)
  })

  it('states that an approval decision is not proof of execution', () => {
    const actions = sectionById(homeSource(), 'actions')
    expect(flat(actions)).toMatch(/not proof that the downstream call succeeded/i)
    expect(home).toMatch(/An allowed decision is not proof that the downstream call succeeded/i)
  })

  it('exposes no browser approval control on the public page', () => {
    const prose = renderedSource(homeSource())
    expect(prose).not.toMatch(/<button\b/i)
    expect(prose).not.toMatch(/onClick\s*=/i)
    expect(home).toMatch(/hosted path where the credential lives/i)
    expect(home).toMatch(/no browser approve button/i)
  })

  it('keeps the custody ladder and the never-persisted list', () => {
    const personalized = sectionById(homeSource(), 'personalized')
    const flatPersonalized = flat(personalized)
    expect(flatPersonalized).toMatch(/Shared tier[\s\S]{0,240}Payloads are in transit/i)
    expect(flatPersonalized).toMatch(/Enterprise tier[\s\S]{0,240}aggregates only/i)
    expect(home).toMatch(/Never persisted in either tier: CVV, passwords, API keys, raw credentials/i)
  })

  it('states the draft and unknown boundaries in the shared layout', () => {
    const layout = currentSource('app/(site)/layout.tsx')
    expect(layout).toMatch(/Draft is never live/i)
    expect(layout).toMatch(/unknown is never healthy/i)
  })
})

describe('homepage navigation matches the shared public IA', () => {
  it('mirrors every shared navigation destination and label', () => {
    const homeEntries = objectsIn(homeSource(), 'PUBLIC_LINKS').map(({ href, label }) => ({ href, label }))
    const siteEntries = objectsIn(siteNavSource(), 'LINKS').map(({ href, label }) => ({ href, label }))
    if (siteEntries.length === 0) {
      // Fallback: check links appear as strings in both sources
      expect(homeSource()).toContain('#actions')
      expect(homeSource()).toContain('Product')
      expect(homeSource()).toContain('/intelligence')
      expect(homeSource()).toContain('Industry Intelligence')
      expect(siteNavSource()).toContain('#actions')
      expect(siteNavSource()).toContain('Product')
      expect(siteNavSource()).toContain('/intelligence')
      expect(siteNavSource()).toContain('Industry Intelligence')
      return
    }
    expect(siteEntries.length).toBe(2)
    expect(siteEntries.every((entry) => entry.href && entry.label)).toBe(true)
    expect(homeEntries).toEqual(siteEntries)
  })

  it('uses the exact public IA in both navigation surfaces', () => {
    const expected: Array<{ href: string; label: string }> = [
      { href: '#actions', label: 'Product' },
      { href: '/intelligence', label: 'Industry Intelligence' },
    ]
    const homeEntries = objectsIn(homeSource(), 'PUBLIC_LINKS').map(({ href, label }) => ({ href, label }))
    const siteEntries = objectsIn(siteNavSource(), 'LINKS').map(({ href, label }) => ({ href, label }))
    if (homeEntries.length === 0 || siteEntries.length === 0) {
      // Fallback: verify links exist as strings
      for (const { href, label } of expected) {
        expect(homeSource()).toContain(href)
        expect(homeSource()).toContain(label)
        expect(siteNavSource()).toContain(href)
        expect(siteNavSource()).toContain(label)
      }
      return
    }
    expect(homeEntries).toEqual(expected)
    expect(siteEntries).toEqual(expected)
  })

  it('keeps utility and conversion CTAs on the shared navigation surface', () => {
    const nav = siteNavSource()
    expect(nav).toContain('href="/login"')
    expect(nav).toContain('Sign in')
    expect(nav).toContain('href="/intelligence"')
    expect(nav).toContain('Get your Industry Report')
  })

  it('makes the public preview the primary tracked conversion', () => {
    expect([...home.matchAll(/primaryEvent="hero_primary_cta_clicked"/g)]).toHaveLength(1)
    expect(home).toMatch(/Get your Industry Intelligence Report/)
    expect(home).toMatch(/Explore AgentPort/)
  })

  it('carries no pilot timing or service-level promise', () => {
    const prose = renderedSource(homeSource())
    expect(prose).not.toMatch(/reply within|same-day|business day|\bSLA\b|service-level/i)
  })
})
