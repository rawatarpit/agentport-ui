import { existsSync } from 'node:fs'
import { expect, test } from './fixtures'
import { BLOCKER_CODES, blockedReason } from './blockers'

const baseURL = (process.env.E2E_BASE_URL ?? 'http://127.0.0.1:3000').replace(/\/$/, '')
const origin = new URL(baseURL).origin

function skipMissing(condition: boolean, code: string, detail: string): void {
  if (condition) test.skip(true, blockedReason(test.info().title, code, detail))
}

/**
 * Suite A: real authentication and read-only saved-report checks.
 *
 * This file never creates, refreshes or deletes a report. It proves the
 * owner/admin session, workspace resolution, tenant-scoped reads, viewer
 * read-only behavior, cross-tenant RLS refusal, expiry handling and logout.
 */
test('owner/admin session resolves a real tenant and reads saved reports', async ({ readPage }) => {
  await readPage.goto('/')
  await expect(readPage).not.toHaveURL(/\/login/)

  const session = await readPage.request.get('/api/auth/session')
  expect(session.ok()).toBe(true)
  const sessionBody = (await session.json()) as { signedIn?: boolean }
  expect(sessionBody.signedIn).toBe(true)

  const workspace = await readPage.request.get('/api/workspace')
  expect(workspace.ok()).toBe(true)
  const workspaceBody = (await workspace.json()) as { status?: string; workspaces?: Array<{ tenant_id?: string }> }
  expect(workspaceBody.status).toBe('ok')
  expect(
    workspaceBody.workspaces?.some((entry) => entry.tenant_id === process.env.E2E_READ_TENANT_ID),
    'the read-only owner/admin login must belong to the dedicated tenant',
  ).toBe(true)

  const reports = await readPage.request.get('/api/research/saved-reports')
  expect(reports.ok()).toBe(true)
  const reportsBody = (await reports.json()) as { status?: string; reports?: unknown[] }
  expect(reportsBody.status).toBe('ok')
  expect(Array.isArray(reportsBody.reports)).toBe(true)
})

test('owner/admin saved-report list and reopen surface are real', async ({ readPage }) => {
  await readPage.goto('/insights/saved')
  await expect(readPage.getByRole('heading', { name: 'Saved snapshots', level: 1 })).toBeVisible()
  const reopen = readPage.getByRole('link', { name: 'Reopen report' }).first()
  if (await reopen.count() > 0) {
    await reopen.click()
    await expect(readPage).toHaveURL(/\/insights\/saved\/[^/]+$/)
    await expect(readPage.getByRole('heading', { name: 'Saved report', level: 1 })).toBeVisible()
  } else {
    await expect(readPage.getByText('No saved reports yet')).toBeVisible()
  }
})

test('viewer is read-only in the UI and refused by every write API', async ({ viewerPage }) => {
  await viewerPage.goto('/insights/saved')
  await expect(viewerPage.getByText('Read-only saved reports')).toBeVisible()
  await expect(viewerPage.getByRole('button', { name: 'Save this report' })).toHaveCount(0)

  const profile = {
    industry: 'Viewer denial probe',
    subIndustry: null,
    country: 'India',
    geography: 'India',
    companyName: null,
    website: null,
    productsServices: null,
    businessModel: null,
    customerSegment: null,
    objectives: [],
  }
  const create = await viewerPage.request.post('/api/research/saved-reports', {
    data: { profile },
    headers: { origin },
  })
  expect(create.status()).toBe(403)
  const createBody = (await create.json()) as { code?: string }
  expect(createBody.code).toBe('saved_report_forbidden')

  const remove = await viewerPage.request.delete('/api/research/saved-reports?id=viewer-denial-probe', {
    headers: { origin },
  })
  expect(remove.status()).toBe(403)
  const removeBody = (await remove.json()) as { code?: string }
  expect(removeBody.code).toBe('saved_report_forbidden')

  const refresh = await viewerPage.request.post('/api/research/saved-reports/viewer-denial-probe/refresh', {
    headers: { origin },
  })
  expect(refresh.status()).toBe(403)
  const refreshBody = (await refresh.json()) as { code?: string }
  expect(refreshBody.code).toBe('saved_report_forbidden')
})

test('another tenant saved report is not readable through RLS', async ({ readPage }) => {
  const crossTenantId = process.env.E2E_CROSS_TENANT_REPORT_ID
  skipMissing(
    !crossTenantId,
    BLOCKER_CODES.noCrossTenantFixture,
    'No saved-report id owned by a different tenant was supplied for the isolation check.',
  )
  const response = await readPage.goto(`/insights/saved/${encodeURIComponent(crossTenantId!)}`)
  expect(response?.status()).toBe(404)
  await expect(readPage.getByRole('heading', { name: 'Saved report', level: 1 })).toHaveCount(0)
})

test('an expired real session is signed out, not treated as an authenticated read', async ({ browser }) => {
  const expiredState = process.env.E2E_EXPIRED_STORAGE_STATE
  skipMissing(
    !expiredState || !existsSync(expiredState),
    BLOCKER_CODES.noExpiredSessionFixture,
    'No storage-state file for an expired real session was supplied.',
  )
  const context = await browser.newContext({ storageState: expiredState })
  const page = await context.newPage()
  try {
    await page.goto('/')
    await expect(page).toHaveURL(/\/(home|login)$/)
    const session = await page.request.get('/api/auth/session')
    expect(session.ok()).toBe(true)
    const body = (await session.json()) as { signedIn?: boolean }
    expect(body.signedIn).toBe(false)
  } finally {
    await context.close()
  }
})

// Keep logout last in this file: it revokes the shared read session, and no
// later read-only assertion may borrow the same state.
test('logout clears the browser session', async ({ readPage }) => {
  const response = await readPage.request.post('/api/auth/signout', { headers: { origin } })
  expect(response.ok()).toBe(true)
  const session = await readPage.request.get('/api/auth/session')
  expect(session.ok()).toBe(true)
  const body = (await session.json()) as { signedIn?: boolean }
  expect(body.signedIn).toBe(false)
  await readPage.goto('/')
  await expect(readPage).toHaveURL(/\/home$/)
})
