import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

/**
 * Local runs without a dedicated merchant session are allowed to skip. CI is
 * not: an authenticated pass must exist at all three viewports before the E2E
 * stage can be called green. Public-only and production read-only runs may opt
 * out explicitly, but that opt-out is visible in the CI command.
 */
// GitHub Actions sets CI=true; local release runs often use CI=1. Both must
// engage the gate, or a real E2E run can look green without any custody proof.
const ci = process.env.CI === '1' || process.env.CI === 'true'
if (!ci || process.env.E2E_PUBLIC_ONLY === '1' || process.env.E2E_LIVE_READ_ONLY === '1') {
  process.exit(0)
}

const resultsPath = join(process.cwd(), 'test-results', 'e2e-results.json')
if (!existsSync(resultsPath)) {
  console.error('CI E2E gate: no test-results/e2e-results.json was produced.')
  process.exit(1)
}

/** @type {{ suites?: Suite[] }} */
const results = JSON.parse(readFileSync(resultsPath, 'utf8'))

/** @typedef {{ specs?: Array<{ file?: string, title?: string, tests?: Array<{ projectName?: string, status?: string }> }>, suites?: Suite[] }} Suite */
const requiredViewports = ['desktop', 'tablet', 'mobile']
const passedProjects = new Set()
const passedSpecProjects = new Map()
/** @param {Suite[]} suites */
const walk = (suites) => {
  for (const suite of suites) {
    for (const spec of suite.specs ?? []) {
      for (const test of spec.tests ?? []) {
        // Playwright's JSON reporter marks a green test as `expected`; the
        // result entries carry `passed`. Accept both reporter spellings.
        const green = test.status === 'passed' || test.status === 'expected'
        const viewport = test.projectName ?? 'unknown'
        if (green && spec.file?.includes('merchant.spec.ts')) passedProjects.add(viewport)
        if (green && spec.file && spec.title) {
          // Playwright writes `acceptance.spec.ts`, not `e2e/acceptance.spec.ts`.
          // Normalise both shapes so a real report and a unit fixture agree.
          const file = spec.file.split('/').pop()
          const name = `${file}:${spec.title}`
          const viewports = passedSpecProjects.get(name) ?? new Set()
          viewports.add(viewport)
          passedSpecProjects.set(name, viewports)
        }
      }
    }
    if (suite.suites) walk(suite.suites)
  }
}
walk(results.suites ?? [])

const missing = requiredViewports.filter((project) => !passedProjects.has(project))
if (missing.length > 0) {
  console.error(
    `CI E2E gate: authenticated merchant coverage passed in ${[...passedProjects].join(', ') || 'no projects'}; missing ${missing.join(', ')}.`,
  )
  process.exit(1)
}
console.log('CI E2E gate: authenticated merchant coverage passed at desktop, tablet and mobile.')

/**
 * A single viewport cannot prove a display contract. Every required spec must
 * pass in all three viewports or the gate records which viewports are missing.
 * @param {string[]} titles
 */
function missingSpecViewports(titles) {
  const missingProof = []
  for (const title of titles) {
    const name = `acceptance.spec.ts:${title}`
    const passed = passedSpecProjects.get(name) ?? new Set()
    const missingForSpec = requiredViewports.filter((viewport) => !passed.has(viewport))
    if (missingForSpec.length > 0) missingProof.push(`${name} (${missingForSpec.join(', ')})`)
  }
  return missingProof
}

// Signed-in hosted research is fail-closed by owner decision. CI must prove
// either the unavailable state or a real authorised surface at every viewport,
// regardless of whether the public hosted journey is in scope for the run.
const memberCustodyDeclared = process.env.E2E_SHARED_CUSTODY_ENTITLEMENT === 'delivered'
const requiredMemberProof = memberCustodyDeclared
  ? ['member-hosted-research-surface', 'hosted-intelligence-tenant-isolation']
  : ['member-hosted-research-unavailable']
const missingMemberProof = missingSpecViewports(requiredMemberProof)
if (missingMemberProof.length > 0) {
  console.error(`CI E2E gate: signed-in custody proof not passed at all viewports: ${missingMemberProof.join(', ')}.`)
  process.exit(1)
}
console.log(
  memberCustodyDeclared
    ? 'CI E2E gate: authorised member surface and tenant isolation passed at desktop, tablet and mobile.'
    : 'CI E2E gate: signed-in hosted research proved unavailable at desktop, tablet and mobile.',
)

// A declared hosted contract makes a skipped hosted journey a false green.
// Steps 04-07 create their own durable rows, so the reset contract is part of
// the proof rather than an optional convenience.
if (process.env.E2E_HOSTED_INTELLIGENCE_CONTRACT === 'delivered') {
  if (process.env.E2E_FIXTURE_RESET_CONTRACT !== 'delivered') {
    console.error('CI E2E gate: hosted contract declared without a durable-row reset contract.')
    process.exit(1)
  }
  const requiredHosted = [
    '02 business profile submission',
    '03 research job creation',
    '04 actual job status observation',
    '05 completed persisted report retrieval',
    '06 evidence and source rendering',
    '07 installation handoff',
  ]
  const missingHosted = missingSpecViewports(requiredHosted)
  if (missingHosted.length > 0) {
    console.error(`CI E2E gate: hosted journey steps not passed at all viewports: ${missingHosted.join(', ')}.`)
    process.exit(1)
  }
  console.log('CI E2E gate: public hosted journey steps 02-07 passed at desktop, tablet and mobile.')
}

// This repository cannot synthesize a ChatGPT client session. Declaring the
// contract must be backed by a real invocation recorded in the Playwright
// results, not by the skipped annotation alone.
if (process.env.E2E_CHATGPT_MCP_CONTRACT === 'delivered') {
  const missingChatgpt = missingSpecViewports(['chatgpt-mcp-end-user-call'])
  if (missingChatgpt.length > 0) {
    console.error(`CI E2E gate: ChatGPT end-user invocation missing at viewports: ${missingChatgpt.join(', ')}.`)
    process.exit(1)
  }
  console.log('CI E2E gate: ChatGPT end-user invocation passed at desktop, tablet and mobile.')
}
