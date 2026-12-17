import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const root = process.cwd()
const read = (path: string): string => readFileSync(join(root, path), 'utf8')

/** Comments can name a forbidden phrase; only rendered copy is evidence. */
function visibleCopy(source: string): string {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/^\s*\/\/.*$/gm, ' ')
}

function controlBlocks(source: string): string[] {
  const clean = visibleCopy(source)
  const blocks: string[] = []
  // Arrow props contain a `>`; treat `=>` as an attribute token so the opening
  // tag does not end on the callback boundary.
  for (const match of clean.matchAll(/<(button|Link|a)\b(?:"[^"]*"|'[^']*'|=>|[^>"'])*?>[\s\S]*?<\/\1>/g)) {
    blocks.push(match[0])
  }
  for (const match of clean.matchAll(
    /<([A-Za-z][\w.]*)\b(?:"[^"]*"|'[^']*'|=>|[^>"'])*?\bonClick\b(?:"[^"]*"|'[^']*'|=>|[^>"'])*?>[\s\S]*?<\/\1>/g,
  )) {
    blocks.push(match[0])
  }
  return [...new Set(blocks)]
}

/** Candidate names a merchant could see or hear on an interactive control. */
function controlLabels(block: string): string[] {
  const candidates: string[] = []
  const plain = block
    .replace(/<(?:"[^"]*"|'[^']*'|=>|[^>"'])*?>/g, ' ')
    .replace(/<\/[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  if (plain) candidates.push(plain)
  for (const match of block.matchAll(/aria-label\s*=\s*(['"])([^'"]*)\1/g)) {
    candidates.push(match[2])
  }
  for (const match of block.matchAll(/'([^']*)'|"([^"]*)"|`([^`]*)`/g)) {
    candidates.push(match[1] ?? match[2] ?? match[3] ?? '')
  }
  return [...new Set(candidates.map((label) => label.replace(/\s+/g, ' ').trim()).filter(Boolean))]
}

const forbiddenControlLabels = new Set(['approve now', 'approve and run', 'decline', 'execute'])

/**
 * Only the dashboard surfaces this redesign touched are in scope. The publish
 * config button "Approve & apply" stays legal; a browser approval of a held
 * ledger request never does.
 */
const changedDashboardFiles = [
  'app/(app)/approvals/confirm/[requestId]/page.tsx',
  'app/(app)/approvals/page.tsx',
  'app/(app)/go-live/page.tsx',
  'app/(app)/ledger/page.tsx',
  'app/(app)/page.tsx',
  'app/(app)/proof/page.tsx',
  'components/auth-shell.tsx',
  'components/discovery-check.tsx',
  'components/enforcing-panel.tsx',
  'components/golive-panel.tsx',
  'components/kill-switch-panel.tsx',
  'components/rules-editor.tsx',
  'components/sidebar.tsx',
  'components/stat.tsx',
  'components/topbar.tsx',
  'components/ui/breadcrumbs.tsx',
  'components/ui/callout.tsx',
  'components/ui/chip.tsx',
  'components/ui/empty-state.tsx',
  'components/ui/jump-nav.tsx',
  'components/ui/kpi-card.tsx',
  'components/ui/page-header.tsx',
  'components/ui/section-index.tsx',
  'components/ui/section.tsx',
  'components/ui/select.tsx',
  'components/ui/state-strip.tsx',
  'components/ui/status-pill.tsx',
  'components/ui/step-rail.tsx',
  'components/ui/technical-details.tsx',
] as const

describe('applied config is not described as live', () => {
  const panel = visibleCopy(read('components/golive-panel.tsx'))
  const page = visibleCopy(read('app/(app)/go-live/page.tsx'))

  it('names an applied config with the word Applied', () => {
    expect(panel).toContain('Applied')
    expect(page).toContain('Applied')
  })

  it('does not show a lowercase live version label', () => {
    for (const [name, source] of [
      ['golive panel', panel],
      ['go-live page', page],
    ] as const) {
      expect(source, name).not.toMatch(/\blive\s+(?:v\d|v\b|version\b)/i)
    }
  })
})

describe('approval copy keeps the empty window honest', () => {
  const page = visibleCopy(read('app/(app)/approvals/page.tsx'))

  it('does not claim every authorised write has been decided', () => {
    expect(page).not.toContain('Every authorised write has been decided')
  })

  it('names the bounded empty window', () => {
    expect(page).toContain('Nothing held in the latest 200 rows')
  })
})

describe('overview names the last push', () => {
  const page = visibleCopy(read('app/(app)/page.tsx'))

  it('labels the push by what was heard', () => {
    expect(page).toContain('Last push')
  })

  it('does not relabel the push as agent activity', () => {
    expect(page).not.toContain('Last agent activity')
  })
})

describe('enforcing copy stays advisory', () => {
  const panel = visibleCopy(read('components/enforcing-panel.tsx'))

  it('does not call an observation live configuration', () => {
    expect(panel).not.toMatch(/\blive configuration\b/i)
  })

  it('says the push was checked and served but is advisory', () => {
    expect(panel).toMatch(/\bserved\b/i)
    expect(panel).toMatch(/\bchecked\b/i)
    expect(panel).toMatch(/\badvisory\b/i)
  })
})

describe('the overview push tile keeps provenance', () => {
  const page = read('app/(app)/page.tsx')

  it('reads the push timestamp from the tenant home row', () => {
    expect(page).toContain('when(home?.last_push_at)')
    expect(page).not.toContain('when(decisionsRead.rows[0].at)')
  })
})

describe('public authority claims stay with the merchant', () => {
  const home = visibleCopy(read('app/(site)/home/page.tsx'))
  const install = visibleCopy(read('components/marketing/visuals/install-demo.tsx'))
  const report = read('app/(site)/intelligence/report/page.tsx')

  it('does not say the worker signs the publish artifact', () => {
    expect(home).not.toMatch(/Signed by our worker/i)
    expect(install).toMatch(/review and adoption, not enforcement/i)
  })

  it('names the dashboard link by its actual destination', () => {
    expect(report).toContain('aria-label={dashboardLabel}')
    expect(report).not.toContain('aria-label="Open the dashboard"')
  })

  it('does not invent an accessible name from a telemetry event', () => {
    const tracked = read('components/landing/tracked-cta.tsx')
    expect(tracked).not.toContain('TRACKED_CTA_LABELS')
    expect(tracked).not.toMatch(/aria-label\s*=/)
  })
})

describe('changed dashboard controls keep decisions elsewhere', () => {
  const sources = changedDashboardFiles.map((path) => ({ path, source: read(path) }))

  it('offers no browser approve, decline or execute control', () => {
    const offenders: string[] = []
    for (const { path, source } of sources) {
      for (const block of controlBlocks(source)) {
        for (const label of controlLabels(block)) {
          if (forbiddenControlLabels.has(label.toLowerCase())) offenders.push(`${path}: ${label}`)
        }
      }
    }
    expect(offenders).toEqual([])
  })

  it('recognises a decision label reintroduced on a control', () => {
    const block = controlBlocks('<button type="button" onClick={() => {}}>Approve now</button>')[0] ?? ''
    expect(controlLabels(block)).toContain('Approve now')
    expect(forbiddenControlLabels.has('approve now')).toBe(true)
  })

  it('offers no browser kill toggle', () => {
    const offenders: string[] = []
    for (const { path, source } of sources) {
      for (const block of controlBlocks(source)) {
        const label = controlLabels(block).join(' ')
        const hasKill = /\bkill\b/i.test(label)
        const flipsState =
          /\b(?:toggle|switch|engage|release|enable|disable)\b/i.test(label) ||
          /role\s*=\s*['"]switch['"]|type\s*=\s*['"]checkbox['"]|\bonClick\b/.test(block)
        if (hasKill && flipsState) offenders.push(`${path}: ${label}`)
      }
    }
    expect(offenders).toEqual([])
  })

  it('recognises a kill toggle reintroduced on a control', () => {
    const block = controlBlocks('<button type="button" onClick={() => {}}>Engage kill switch</button>')[0] ?? ''
    const label = controlLabels(block).join(' ')
    expect(label).toMatch(/\bkill\b/i)
    expect(label).toMatch(/\b(?:engage|toggle|switch|release|enable|disable)\b/i)
  })
})
