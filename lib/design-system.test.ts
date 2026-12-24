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

describe('shared console surfaces keep a compact density', () => {
  const header = read('components/ui/page-header.tsx')
  const section = read('components/ui/section.tsx')
  const stateStrip = read('components/ui/state-strip.tsx')
  const sectionIndex = read('components/ui/section-index.tsx')
  const callout = read('components/ui/callout.tsx')
  const stat = read('components/stat.tsx')
  const emptyState = read('components/ui/empty-state.tsx')
  const stepRail = read('components/ui/step-rail.tsx')

  it('tightens shared spacing without breaking responsive layout', () => {
    expect(header).toContain('console-page-header flex flex-col gap-5 border-b border-ink-line pb-6 sm:flex-row')
    expect(section).toContain('console-section space-y-3')
    expect(stateStrip).toContain('grid gap-2 sm:grid-cols-2 xl:grid-cols-4')
    expect(sectionIndex).toContain('grid gap-2 sm:grid-cols-2 xl:grid-cols-3')
  })

  it('keeps cards and callouts quieter without changing their roles', () => {
    expect(callout).toContain('rounded-[18px] border p-4 sm:p-5')
    expect(stat).toContain('panel console-metric-card p-5')
    expect(emptyState).toContain('px-5 py-8 text-center')
    expect(stepRail).toContain('gap-2 rounded-[18px] border px-3 py-2')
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

describe('homepage discovery and translation visuals keep distinct, honest grammars', () => {
  const visuals = read('components/marketing/visuals/premium-marketing-visuals.tsx')
  const css = read('app/globals.css')

  const discovery = visuals.slice(
    visuals.indexOf('export function PremiumDiscoveryVisual()'),
    visuals.indexOf('export function PremiumGatewayVisual()'),
  )
  const translation = visuals.slice(visuals.indexOf('export function PremiumSectionThreeVisual()'))

  it('frames the discovery shift as a conversation with a before/after contrast', () => {
    expect(discovery).toContain('ap-shift-thread')
    expect(discovery).toContain('ap-shift-contrast-row is-before')
    expect(discovery).toContain('ap-shift-contrast-row is-now')
    expect(discovery).not.toContain('ap-discovery-signal-stage')
    expect(css).toMatch(/\.ap-shift-scene\s*\{/)
  })

  it('shows unresolved website facts as unknown rather than a ready answer', () => {
    expect(translation).toContain("status: 'unknown'")
    expect(translation).toContain("status: 'mapped'")
    expect(translation).toContain("status: 'ready'")
    expect(translation).toContain('ap-scan-progress')
    expect(translation).toContain("'Drop by or give us a call. Hours can vary.'")
    expect(css).toMatch(/\.ap-scan-progress\s*\{/)
    expect(css).toMatch(/\.ap-scan-copy p\.is-highlighted\s*\{/)
  })

  it('frames the access layer as one sequential governed path', () => {
    const gateway = visuals.slice(
      visuals.indexOf('export function PremiumGatewayVisual()'),
      visuals.indexOf('export function PremiumCapabilityVisual()'),
    )
    expect(gateway).toContain('ap-gate-flow-rail')
    expect(gateway).toContain('ap-gate-flow-detail')
    expect(gateway).not.toContain('/brands/openai.webp')
    expect(css).toMatch(/\.ap-gate-flow\s*\{/)
  })

  it('keeps the business information section text-only on a dark break', () => {
    const home = read('app/(site)/home/page.tsx')
    const information = home.slice(
      home.indexOf('<section id="business-information"'),
      home.indexOf('<section id="business-capabilities"'),
    )
    expect(information).not.toContain('variant="visual"')
    expect(information).not.toContain('PremiumInformationVisual')
    expect(visuals).not.toContain('PremiumInformationVisual')
    expect(information).toContain('bg-[#101827]')
    expect(information).not.toContain('text-[#B9C7DC]')
    expect(information).not.toContain('text-[#9DB7EE]')
    expect((information.match(/text-white/g) ?? []).length).toBeGreaterThanOrEqual(7)
    expect(information).toContain('Available to agents')
    expect(information).toContain('Outside the boundary')
  })
})

describe('public industry report', () => {
  it('uses the AgentPort palette and shared public surfaces', () => {
    const report = read('components/intel/conversation-report-view.tsx')
    expect(report).not.toMatch(/#[0-9a-f]{3,8}\b/i)
    expect(report).toContain('ap-panel')
    expect(report).toContain('ap-surface-navy')
    expect(report).toContain('font-ap-display')
  })
})
