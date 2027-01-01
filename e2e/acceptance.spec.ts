import { expect, test } from './fixtures'
import { BLOCKER_CODES, blockedReason } from './blockers'

/**
 * Each step of the requested acceptance journey is present. Steps that cannot
 * be exercised against the delivered backend record a stable blocker and skip;
 * they never mock a successful response or claim a passed journey.
 */
const step = (number: number, name: string) => `journey-${String(number).padStart(2, '0')}-${name}`

/** The ledger is a table at >=768px and a labelled card list on phones. */
async function expectLedgerReadable(page: import('@playwright/test').Page): Promise<void> {
  const width = page.viewportSize()?.width ?? 1280
  if (width < 768) {
    await expect(page.locator('ul.md\\:hidden > li').first()).toBeVisible()
    await expect(page.getByRole('table')).toBeHidden()
  } else {
    await expect(page.getByRole('table')).toBeVisible()
    await expect(page.getByRole('columnheader', { name: /decision/i })).toBeVisible()
  }
}
const needsReset = () => process.env.E2E_FIXTURE_RESET_CONTRACT !== 'delivered'
const needsIntelligence = () => process.env.E2E_HOSTED_INTELLIGENCE_CONTRACT !== 'delivered'
const needsHostedIsolation = () =>
  process.env.E2E_HOSTED_ISOLATION_CONTRACT !== 'delivered' || !process.env.E2E_HOSTED_ISOLATION_REQUEST_ID
const needsGitHub = () => !process.env.E2E_GITHUB_INSTALLATION_ID
const needsSharedCustody = () => process.env.E2E_SHARED_CUSTODY_ENTITLEMENT !== 'delivered'

function skipMissing(condition: boolean, code: string, detail: string): void {
  if (condition) test.skip(true, blockedReason(test.info().title, code, detail))
}

async function startHostedRequest(page: import('@playwright/test').Page): Promise<void> {
  await page.goto('/intelligence')
  await page.locator('#industry').fill('Specialty retail')
  await page.locator('#geography').fill('India')
  await expect(page.getByText('Retail and E-commerce')).toBeVisible()
  await page.getByRole('button', { name: 'Continue' }).click()
  await page.getByRole('button', { name: 'Continue' }).click()
  await page.getByRole('button', { name: 'Run hosted research' }).click()
  await expect(page).toHaveURL(/[?&]requestId=/)
}

/**
 * Steps 04-07 must own the prospect cookie that authorised the request. Each
 * step therefore creates its own real request in its own Playwright context;
 * an env request id from someone else's browser cannot prove the journey.
 */
async function openCompletedHostedReport(page: import('@playwright/test').Page): Promise<void> {
  await startHostedRequest(page)
  await expect(page.getByText('Hosted industry research')).toBeVisible({ timeout: 120_000 })
}

test('01 prospect requests access', async ({ page }) => {
  await page.goto('/login?next=%2Fsetup')
  const password = page.getByLabel('Password', { exact: true })
  await expect(password).toHaveAttribute('type', 'password')
  await page.getByRole('button', { name: 'Show password' }).click()
  await expect(password).toHaveAttribute('type', 'text')
  await page.getByRole('button', { name: 'Hide password' }).click()
  await expect(password).toHaveAttribute('type', 'password')
  await expect(page.getByRole('link', { name: 'Forgot password?' })).toHaveAttribute('href', '/reset-password?next=%2Fsetup')
  await page.getByRole('link', { name: 'Request access' }).click()
  await expect(page.getByRole('heading', { name: 'Request access' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Email our team' })).toHaveAttribute('href', /^mailto:arpit@relayforge\.in\?/)
  await expect(page.locator('input[type="password"]')).toHaveCount(0)
  await expect(page.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/login?next=%2Fsetup')
})

test('02 business profile submission', async ({ page }) => {
  test.info().annotations.push({ type: 'scope', description: 'Form is wired to the live hosted taxonomy; the request itself is created in step 03.' })
  skipMissing(
    needsIntelligence(),
    BLOCKER_CODES.noHostedIntelligenceLive,
    'No live hosted Intelligence taxonomy contract was supplied to this acceptance run.',
  )
  await page.goto('/intelligence')
  await expect(page.locator('#industry')).toBeVisible()
  await expect(page.locator('#geography')).toBeVisible()
  await expect(page.getByText('Research scope')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Run hosted research' })).toBeVisible()
})

test('03 research job creation', async ({ page }) => {
  test.info().annotations.push({ type: 'scope', description: 'Creates a real hosted research request after a fixture reset is supplied.' })
  skipMissing(
    needsIntelligence() || needsReset(),
    needsReset() ? BLOCKER_CODES.noFixtureReset : BLOCKER_CODES.noHostedIntelligenceLive,
    'A live hosted research contract and a durable-row reset contract are both required before creating a real request.',
  )
  await startHostedRequest(page)
})

test('04 actual job status observation', async ({ page }) => {
  test.info().annotations.push({
    type: 'scope',
    description: 'Creates a real request in this browser context, then reads its status through the console job route.',
  })
  skipMissing(
    needsIntelligence() || needsReset(),
    needsReset() ? BLOCKER_CODES.noFixtureReset : BLOCKER_CODES.noHostedIntelligenceLive,
    'A live hosted research contract and a durable-row reset contract are required before creating a real request.',
  )
  await startHostedRequest(page)
  await expect(page.getByText(/Research is|Research status is unknown/)).toBeVisible()
})

test('05 completed persisted report retrieval', async ({ page }) => {
  test.info().annotations.push({
    type: 'scope',
    description: 'Completes a real request in this browser context and renders its hosted report.',
  })
  skipMissing(
    needsIntelligence() || needsReset(),
    needsReset() ? BLOCKER_CODES.noFixtureReset : BLOCKER_CODES.noHostedIntelligenceLive,
    'A live hosted research contract and a durable-row reset contract are required; no console-owned stand-in is accepted.',
  )
  await openCompletedHostedReport(page)
  await expect(page.getByText('Hosted industry research')).toBeVisible()
})

test('06 evidence and source rendering', async ({ page }) => {
  test.info().annotations.push({
    type: 'scope',
    description: 'Renders hosted evidence from a real report created in this browser context.',
  })
  skipMissing(
    needsIntelligence() || needsReset(),
    needsReset() ? BLOCKER_CODES.noFixtureReset : BLOCKER_CODES.noHostedIntelligenceLive,
    'A real completed hosted report is required; a fictional sample is not evidence of this step.',
  )
  await openCompletedHostedReport(page)
  await expect(page.getByText('Executive summary')).toBeVisible()
  await expect(page.getByText(/Evidence|Observations|Sources/).first()).toBeVisible()
})

test('07 installation handoff', async ({ page }) => {
  test.info().annotations.push({
    type: 'scope',
    description: 'Installation link is rendered from a real hosted report created in this browser context.',
  })
  skipMissing(
    needsIntelligence() || needsReset(),
    needsReset() ? BLOCKER_CODES.noFixtureReset : BLOCKER_CODES.noHostedIntelligenceLive,
    'A real completed hosted report is required before testing the installation handoff.',
  )
  await openCompletedHostedReport(page)
  await expect(page.getByRole('link', { name: 'Continue to installation' })).toBeVisible()
})

test('08 merchant installation', async ({ merchantPage }) => {
  skipMissing(
    needsGitHub(),
    BLOCKER_CODES.noGitHubFixture,
    'No dedicated GitHub App installation id, repository, and reset contract were supplied.',
  )
  await merchantPage.goto('/install')
  await expect(merchantPage.getByText(/install/i).first()).toBeVisible()
})

test('09 discovery verification', async ({ merchantPage }) => {
  await merchantPage.goto('/go-live')
  await expect(merchantPage.getByRole('button', { name: 'Check canonical manifest' })).toBeVisible()
  test.info().annotations.push({
    type: 'scope',
    description: 'Shows the real check control; clicking it is gated by live worker availability and is not simulated.',
  })
})

test('10 dashboard data retrieval', async ({ merchantPage }) => {
  await merchantPage.goto('/')
  await expect(merchantPage.getByText('Last push', { exact: true })).toBeVisible()
  await expect(merchantPage.getByText('Published version', { exact: true })).toBeVisible()
  // The dedicated tenant's real state decides which tiles render. A synthetic
  // unknown row would be a fixture, so this step only asserts the read surface
  // is present; the unknown/zero contracts are pinned by unit guards.
  test.info().annotations.push({
    type: 'scope',
    description: 'Real tenant tiles only; no synthetic unknown state is asserted.',
  })
})

test('11 crawler observations', async ({ merchantPage }) => {
  skipMissing(
    true,
    BLOCKER_CODES.noCrawlerFeed,
    'No tenant-scoped crawler observation feed with identity, operator, verification and source coverage was delivered.',
  )
  await merchantPage.goto('/map')
})

test('12 agent activity', async ({ merchantPage }) => {
  await merchantPage.goto('/ledger')
  await expectLedgerReadable(merchantPage)
})

test('13 governor health', async ({ merchantPage }) => {
  skipMissing(
    true,
    BLOCKER_CODES.noGovernorHealthRoute,
    'Rust /healthz exists in server code but is not publicly routed and no console health contract was delivered.',
  )
  await merchantPage.goto('/proof')
})

test('14 integration health', async ({ merchantPage }) => {
  skipMissing(
    true,
    BLOCKER_CODES.noIntegrationHealth,
    'No tenant-scoped endpoint combining governor, worker, backend and merchant integration health was delivered.',
  )
  await merchantPage.goto('/proof')
})

test('15 protected write preparation', async ({ merchantPage }) => {
  skipMissing(
    true,
    BLOCKER_CODES.noGovernanceBrowserPath,
    'Browser prepare/confirm authority is not enabled; approvals remain read-only by invariant 7.',
  )
  await merchantPage.goto('/approvals')
})

test('16 human confirmation', async ({ merchantPage }) => {
  skipMissing(
    true,
    BLOCKER_CODES.noGovernanceBrowserPath,
    'The console confirmation page is a read-only reference; no delivered browser decision contract exists.',
  )
  await merchantPage.goto('/approvals')
})

test('17 governor execution outcome', async ({ merchantPage }) => {
  skipMissing(
    true,
    BLOCKER_CODES.noGovernanceBrowserPath,
    'No browser execution result contract was delivered; the console reads ledger rows only.',
  )
  await merchantPage.goto('/ledger')
})

test('18 audit record retrieval', async ({ merchantPage }) => {
  await merchantPage.goto('/ledger')
  await expectLedgerReadable(merchantPage)
})

test('hosted-intelligence-tenant-isolation', async ({ merchantPage }) => {
  test.info().annotations.push({
    type: 'scope',
    description: 'A completed hosted request owned by another tenant must read as not found.',
  })
  skipMissing(
    needsHostedIsolation() || needsSharedCustody(),
    needsSharedCustody() ? BLOCKER_CODES.noSharedCustodyEntitlement : BLOCKER_CODES.noHostedIsolationProof,
    'A verified shared custody entitlement, a delivered cross-tenant request id and isolation contract are required; no synthetic mismatch is accepted.',
  )
  const foreignRequestId = process.env.E2E_HOSTED_ISOLATION_REQUEST_ID as string
  const res = await merchantPage.request.get(
    `/api/intelligence/member/job?id=${encodeURIComponent(foreignRequestId)}`,
  )
  expect(res.status()).toBe(404)
  expect(await res.json()).toEqual({ status: 'error', reason: 'The requested resource was not found.' })
})

test('member-hosted-research-unavailable', async ({ merchantPage }) => {
  test.info().annotations.push({
    type: 'scope',
    description: 'Without a verified backend entitlement, signed-in research must be unavailable and send nothing.',
  })
  if (process.env.E2E_SHARED_CUSTODY_ENTITLEMENT === 'delivered') {
    test.skip(true, 'E2E_SHARED_CUSTODY_ENTITLEMENT declared; authorised surface test applies.')
  }
  const memberRequests: string[] = []
  merchantPage.on('request', (request) => {
    if (new URL(request.url()).pathname.startsWith('/api/intelligence/member/')) {
      memberRequests.push(request.url())
    }
  })
  await merchantPage.goto('/insights')
  await expect(
    merchantPage.getByText('Signed-in hosted research is unavailable'),
  ).toBeVisible()
  await expect(merchantPage.getByRole('button', { name: 'Run hosted research' })).toHaveCount(0)
  await merchantPage.waitForLoadState('networkidle')
  expect(memberRequests).toEqual([])
})

test('member-hosted-research-surface', async ({ merchantPage }) => {
  test.info().annotations.push({
    type: 'scope',
    description: 'A workspace with a verified backend shared-tier entitlement can reach the hosted research surface.',
  })
  skipMissing(
    needsSharedCustody(),
    BLOCKER_CODES.noSharedCustodyEntitlement,
    'No verified shared custody entitlement was supplied; signed-in research must fail closed.',
  )
  await merchantPage.goto('/insights')
  await expect(merchantPage.getByRole('heading', { name: 'Run hosted research' })).toBeVisible()
  await expect(merchantPage.getByRole('button', { name: 'Run hosted research' })).toBeVisible()
})

test('chatgpt-mcp-end-user-call', async () => {
  const contractDeclared = process.env.E2E_CHATGPT_MCP_CONTRACT === 'delivered'
  test.info().annotations.push({
    type: 'scope',
    description: contractDeclared
      ? 'Contract declared, but this repo cannot synthesize a ChatGPT client session; a real client invocation is still required.'
      : 'No owner-configured ChatGPT contract was declared.',
  })
  skipMissing(
    true,
    BLOCKER_CODES.noChatGptMcp,
    'No owner-configured ChatGPT remote MCP server, OAuth client, tool allowlist, or ChatGPT client account was supplied to this test run.',
  )
})

test(step(6, 'sample-is-not-persisted'), async ({ page }) => {
  await page.goto('/intelligence/report?sample=1')
  await expect(page.getByText('Request access for your own assessment')).toBeVisible()
  await expect(page.getByText(/does not save anything/i)).toBeVisible()
})
