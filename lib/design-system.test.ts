import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const root = process.cwd()
const read = (path: string): string => readFileSync(join(root, path), 'utf8')

const semanticTokens = [
  'accent',
  'ring',
  'positive',
  'negative',
  'error',
  'warning',
  'ink',
  'bone',
  'verdant',
  'amber',
  'rust',
] as const

function colorsBlock(source: string): string {
  const match = source.match(/\bcolors\s*:\s*\{/)
  if (!match || match.index === undefined) return ''
  const open = match.index + match[0].length - 1
  let depth = 0
  for (let i = open; i < source.length; i += 1) {
    if (source[i] === '{') depth += 1
    if (source[i] === '}') {
      depth -= 1
      if (depth === 0) return source.slice(open + 1, i)
    }
  }
  return ''
}

/** Reads one colour declaration without depending on field order or layout. */
function declarationIn(block: string, name: string): string {
  const match = block.match(new RegExp(`\\b${name}\\s*:`))
  if (!match || match.index === undefined) return ''
  const tail = block.slice(match.index)
  const braceAt = tail.indexOf('{')
  const stopAt = tail.search(/,|\n/)
  if (braceAt !== -1 && (stopAt === -1 || braceAt < stopAt)) {
    let depth = 0
    for (let i = braceAt; i < tail.length; i += 1) {
      if (tail[i] === '{') depth += 1
      if (tail[i] === '}') {
        depth -= 1
        if (depth === 0) return tail.slice(0, i + 1)
      }
    }
    return tail
  }
  return stopAt === -1 ? tail : tail.slice(0, stopAt)
}

function unknownToneLine(source: string): string {
  return source.split('\n').find((line) => /^\s*unknown\s*:/.test(line)) ?? ''
}

describe('redesign primitives keep their interaction contract', () => {
  const css = read('app/globals.css')

  it('defines a secondary button for quiet actions', () => {
    expect(css).toMatch(/\.btn-secondary\b/)
  })

  it('keeps focus-visible styling on buttons', () => {
    expect(css).toMatch(/\.btn[\s\S]*?focus-visible/)
  })

  it('removes the old custom ripple selector', () => {
    expect(css).not.toContain('.btn::after')
  })
})

describe('redesign colour tokens stay alpha-aware', () => {
  const config = read('tailwind.config.ts')
  const colors = colorsBlock(config)

  it('resolves every token through the rgb variable helper', () => {
    expect(config).toMatch(/rgb\(var\(\$\{variable\}\)\s*\/\s*<alpha-value>\)/)
  })

  it('exposes the semantic palette to Tailwind', () => {
    for (const token of semanticTokens) {
      const declaration = declarationIn(colors, token)
      expect(declaration, token).toMatch(
        /rgb\s*\(\s*var\s*\(\s*--[\w-]+\s*\)\s*\/\s*<alpha-value>\s*\)|rgb\s*\(\s*['"]--[\w-]+['"]\s*\)/,
      )
    }
  })
})

describe('status pills never colour unknown as success', () => {
  const source = read('components/ui/status-pill.tsx')

  it('maps unknown explicitly', () => {
    expect(source).toContain("'unknown'")
    expect(unknownToneLine(source)).toMatch(/unknown\s*:/)
  })

  it('keeps the unknown mapping free of positive class tokens', () => {
    expect(unknownToneLine(source)).not.toMatch(/verdant|positive|success|emerald|green/i)
  })
})

describe('KPI cards admit an unread value', () => {
  const source = read('components/ui/kpi-card.tsx')

  it('renders unknown when the value is null', () => {
    expect(source).toMatch(/value\s*===\s*null\s*\?\s*'unknown'/)
  })

  it('keeps an unknown value out of the success colour', () => {
    expect(source).toMatch(/value\s*===\s*null\s*\?\s*'text-bone-faint'/)
  })
})

describe('console shell stays simple without losing truth', () => {
  const sidebar = read('components/sidebar.tsx')
  const topbar = read('components/topbar.tsx')

  it('keeps every group reachable but shows one description at a time', () => {
    expect(sidebar).toContain('CONSOLE_NAV.map((group) =>')
    expect(sidebar).toContain('open={group.id === currentSection}')
    expect(sidebar).toContain('{group.description}')
    // The old always-on summary count is gone; a count is not a truth signal.
    expect(sidebar).not.toContain('{group.items.length}')
  })

  it('keeps the publish tri-state and one forward action in the topbar', () => {
    for (const label of ['Unknown', 'Applied', 'Not applied']) {
      expect(topbar).toContain(label)
    }
    expect(topbar).toContain('Check status')
    expect(topbar).toContain('Sign out')
  })

  it('does not fetch GitHub connection state into the topbar', () => {
    // Install state stays on the Connect and Install pages, not in the nav.
    expect(topbar).not.toContain('/api/github/installations')
    expect(topbar).not.toContain('githubConnected')
    expect(topbar).not.toContain('GitHub connected')
  })
})
