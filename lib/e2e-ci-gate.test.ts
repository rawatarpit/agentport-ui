import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const gate = join(process.cwd(), 'e2e', 'ci-coverage-gate.mjs')
const viewports = ['desktop', 'tablet', 'mobile'] as const

function run(
  results: unknown,
  env: Record<string, string> = {},
): { status: number | null; stdout: string; stderr: string } {
  const dir = mkdtempSync(join(tmpdir(), 'agentport-e2e-gate-'))
  try {
    mkdirSync(join(dir, 'test-results'))
    writeFileSync(join(dir, 'test-results', 'e2e-results.json'), JSON.stringify(results), 'utf8')
    const proc = spawnSync(process.execPath, [gate], {
      cwd: dir,
      env: {
        ...process.env,
        CI: '1',
        E2E_PUBLIC_ONLY: '',
        E2E_LIVE_READ_ONLY: '',
        // A developer's local gates must never leak into a unit test.
        E2E_HOSTED_INTELLIGENCE_CONTRACT: '',
        E2E_FIXTURE_RESET_CONTRACT: '',
        E2E_SHARED_CUSTODY_ENTITLEMENT: '',
        E2E_CHATGPT_MCP_CONTRACT: '',
        ...env,
      },
      encoding: 'utf8',
    })
    return { status: proc.status, stdout: proc.stdout ?? '', stderr: proc.stderr ?? '' }
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

function report(statuses: readonly string[]): unknown {
  return {
    suites: [
      {
        specs: [
          {
            file: 'e2e/merchant.spec.ts',
            tests: statuses.map((projectName) => ({ projectName, status: 'expected' })),
          },
        ],
      },
    ],
  }
}

const publicHostedTitles = [
  '02 business profile submission',
  '03 research job creation',
  '04 actual job status observation',
  '05 completed persisted report retrieval',
  '06 evidence and source rendering',
  '07 installation handoff',
]

const failClosedHostedTitles = ['member-hosted-research-unavailable']
const entitledHostedTitles = [
  'member-hosted-research-surface',
  'hosted-intelligence-tenant-isolation',
]

type SpecStatuses = Partial<Record<(typeof viewports)[number], string>>

function withPassedSpecs(
  base: unknown,
  specs: Array<{ file: string; title: string; statuses?: SpecStatuses }>,
): unknown {
  const root = base as { suites: Array<{ specs?: unknown[] }> }
  root.suites[0].specs ??= []
  root.suites[0].specs.push(
    ...specs.map(({ file, title, statuses }) => ({
      file,
      title,
      tests: viewports.map((projectName) => ({
        projectName,
        status: statuses?.[projectName] ?? 'expected',
      })),
    })),
  )
  return root
}

function acceptanceSpecs(titles: string[], statuses?: SpecStatuses): Array<{ file: string; title: string; statuses?: SpecStatuses }> {
  return titles.map((title) => ({ file: 'acceptance.spec.ts', title, statuses }))
}

function baseResults(): unknown {
  return withPassedSpecs(report(viewports), acceptanceSpecs(failClosedHostedTitles))
}

describe('CI E2E coverage gate', () => {
  it('requires the fail-closed signed-in custody proof by default', () => {
    const result = run(report(viewports))
    expect(result.status).toBe(1)
    expect(result.stderr).toContain('signed-in custody proof not passed at all viewports')
    expect(result.stderr).toContain('member-hosted-research-unavailable')
  })

  it('engages the custody gate under GitHub Actions CI=true', () => {
    const result = run(report(viewports), { CI: 'true' })
    expect(result.status).toBe(1)
    expect(result.stderr).toContain('signed-in custody proof not passed at all viewports')
  })

  it('fails when hosted coverage is declared without the fail-closed proof', () => {
    const results = withPassedSpecs(report(viewports), acceptanceSpecs(failClosedHostedTitles, {
      desktop: 'expected',
      tablet: 'skipped',
      mobile: 'skipped',
    }))
    const result = run(results, {
      E2E_HOSTED_INTELLIGENCE_CONTRACT: 'delivered',
      E2E_FIXTURE_RESET_CONTRACT: 'delivered',
    })
    expect(result.status).toBe(1)
    expect(result.stderr).toContain('signed-in custody proof not passed at all viewports')
  })

  it('accepts Playwright expected merchant passes with the fail-closed proof', () => {
    const result = run(baseResults())
    expect(result.status).toBe(0)
    expect(result.stdout).toContain('authenticated merchant coverage passed')
    expect(result.stdout).toContain('signed-in hosted research proved unavailable')
  })

  it('fails when any viewport has no authenticated merchant pass', () => {
    const result = run(withPassedSpecs(report(['desktop', 'tablet']), acceptanceSpecs(failClosedHostedTitles)))
    expect(result.status).toBe(1)
    expect(result.stderr).toContain('missing mobile')
  })

  it('does not count skipped merchant tests as coverage', () => {
    const result = run({
      suites: [
        {
          specs: [
            {
              file: 'e2e/merchant.spec.ts',
              tests: viewports.map((projectName) => ({ projectName, status: 'skipped' })),
            },
          ],
        },
      ],
    })
    expect(result.status).toBe(1)
    expect(result.stderr).toContain('missing desktop, tablet, mobile')
  })

  it('does not accept a fail-closed proof that passed in only one viewport', () => {
    const results = withPassedSpecs(report(viewports), acceptanceSpecs(failClosedHostedTitles, {
      desktop: 'expected',
      tablet: 'skipped',
      mobile: 'skipped',
    }))
    const result = run(results)
    expect(result.status).toBe(1)
    expect(result.stderr).toContain('tablet, mobile')
  })

  it('requires the reset contract when hosted coverage is declared', () => {
    const results = withPassedSpecs(
      report(viewports),
      acceptanceSpecs([...publicHostedTitles, ...failClosedHostedTitles]),
    )
    const result = run(results, {
      E2E_HOSTED_INTELLIGENCE_CONTRACT: 'delivered',
      E2E_FIXTURE_RESET_CONTRACT: '',
    })
    expect(result.status).toBe(1)
    expect(result.stderr).toContain('without a durable-row reset contract')
  })

  it('fails when a declared hosted journey step is skipped', () => {
    const results = withPassedSpecs(
      report(viewports),
      acceptanceSpecs([...publicHostedTitles, ...failClosedHostedTitles], {
        desktop: 'expected',
        tablet: 'expected',
        mobile: 'expected',
      }),
    )
    const specs = results as { suites: Array<{ specs: Array<{ title?: string; tests?: Array<{ status: string }> }> }> }
    for (const spec of specs.suites[0].specs) {
      if (spec.title === '05 completed persisted report retrieval') {
        for (const test of spec.tests ?? []) test.status = 'skipped'
      }
    }
    const result = run(results, {
      E2E_HOSTED_INTELLIGENCE_CONTRACT: 'delivered',
      E2E_FIXTURE_RESET_CONTRACT: 'delivered',
    })
    expect(result.status).toBe(1)
    expect(result.stderr).toContain('hosted journey steps not passed')
  })

  it('requires the authorised member proof when custody is declared without a hosted contract', () => {
    const results = withPassedSpecs(report(viewports), acceptanceSpecs(failClosedHostedTitles))
    const result = run(results, { E2E_SHARED_CUSTODY_ENTITLEMENT: 'delivered' })
    expect(result.status).toBe(1)
    expect(result.stderr).toContain('member-hosted-research-surface')
  })

  it('does not accept an entitlement proof that passed in only one viewport', () => {
    const results = withPassedSpecs(report(viewports), acceptanceSpecs(failClosedHostedTitles))
    const entitled = withPassedSpecs(results, acceptanceSpecs(entitledHostedTitles, {
      desktop: 'expected',
      tablet: 'skipped',
      mobile: 'skipped',
    }))
    const result = run(entitled, { E2E_SHARED_CUSTODY_ENTITLEMENT: 'delivered' })
    expect(result.status).toBe(1)
    expect(result.stderr).toContain('tablet, mobile')
  })

  it('accepts a fully passed hosted journey with fail-closed member proof', () => {
    const results = withPassedSpecs(
      report(viewports),
      acceptanceSpecs([...publicHostedTitles, ...failClosedHostedTitles]),
    )
    const result = run(results, {
      E2E_HOSTED_INTELLIGENCE_CONTRACT: 'delivered',
      E2E_FIXTURE_RESET_CONTRACT: 'delivered',
    })
    expect(result.status).toBe(0)
    expect(result.stdout).toContain('public hosted journey steps 02-07 passed')
  })

  it('requires the authorised member proof when a shared custody entitlement is declared', () => {
    const results = withPassedSpecs(
      report(viewports),
      acceptanceSpecs([...publicHostedTitles, ...failClosedHostedTitles]),
    )
    const result = run(results, {
      E2E_HOSTED_INTELLIGENCE_CONTRACT: 'delivered',
      E2E_FIXTURE_RESET_CONTRACT: 'delivered',
      E2E_SHARED_CUSTODY_ENTITLEMENT: 'delivered',
    })
    expect(result.status).toBe(1)
    expect(result.stderr).toContain('member-hosted-research-surface')
  })

  it('accepts an authorised hosted journey with a shared custody entitlement declared', () => {
    const results = withPassedSpecs(
      report(viewports),
      acceptanceSpecs([...publicHostedTitles, ...entitledHostedTitles]),
    )
    const result = run(results, {
      E2E_HOSTED_INTELLIGENCE_CONTRACT: 'delivered',
      E2E_FIXTURE_RESET_CONTRACT: 'delivered',
      E2E_SHARED_CUSTODY_ENTITLEMENT: 'delivered',
    })
    expect(result.status).toBe(0)
    expect(result.stdout).toContain('authorised member surface and tenant isolation passed')
  })

  it('accepts a declared ChatGPT contract with a passed end-user invocation', () => {
    const results = withPassedSpecs(report(viewports), acceptanceSpecs([
      ...failClosedHostedTitles,
      'chatgpt-mcp-end-user-call',
    ]))
    const result = run(results, { E2E_CHATGPT_MCP_CONTRACT: 'delivered' })
    expect(result.status).toBe(0)
    expect(result.stdout).toContain('ChatGPT end-user invocation passed at desktop, tablet and mobile')
  })

  it('rejects a declared ChatGPT contract without a passed end-user invocation', () => {
    const results = withPassedSpecs(report(viewports), [
      ...acceptanceSpecs(failClosedHostedTitles),
      ...acceptanceSpecs(['chatgpt-mcp-end-user-call'], {
        desktop: 'expected',
        tablet: 'skipped',
        mobile: 'skipped',
      }),
    ])
    const result = run(results, { E2E_CHATGPT_MCP_CONTRACT: 'delivered' })
    expect(result.status).toBe(1)
    expect(result.stderr).toContain('ChatGPT end-user invocation missing at viewports')
  })
})
