import { expect, test } from './fixtures'
import { BLOCKER_CODES, blockedReason } from './blockers'

const baseURL = (process.env.E2E_BASE_URL ?? 'http://127.0.0.1:3000').replace(/\/$/, '')
const origin = new URL(baseURL).origin
const industry = `AgentPort acceptance ${Date.now()}`

const profile = {
  industry,
  subIndustry: null,
  country: 'India',
  geography: 'India',
  companyName: 'AgentPort Acceptance',
  website: null,
  productsServices: 'Governed agent access',
  businessModel: null,
  customerSegment: null,
  objectives: ['Verify saved-report persistence'],
}

async function removeReport(page: import('@playwright/test').Page, id: string): Promise<void> {
  await page.request.delete(`/api/research/saved-reports?id=${encodeURIComponent(id)}`, {
    headers: { origin },
  })
}

/**
 * Suite B: writes against an explicitly authorised non-production database.
 * Preflight requires E2E_WRITE_DATABASE_AUTHORIZED=1 before this file runs.
 *
 * The created report is removed through the product API in `finally`, so the
 * test cleans up after itself without a service_role key or a direct SQL write.
 */
test('owner/admin can create, persist, reopen, refresh and delete a saved report', async ({ writePage }) => {
  test.setTimeout(180_000)
  const created: string[] = []
  let refreshedId: string | null = null
  try {
    const create = await writePage.request.post('/api/research/saved-reports', {
      data: { profile },
      headers: { origin },
    })
    expect(create.ok()).toBe(true)
    const createBody = (await create.json()) as { status?: string; savedReportId?: string }
    expect(createBody.status).toBe('ok')
    expect(typeof createBody.savedReportId).toBe('string')
    const id = createBody.savedReportId!
    created.push(id)

    await writePage.goto('/insights/saved')
    await expect(writePage.getByText(industry)).toBeVisible()
    const reopen = writePage.getByRole('link', { name: 'Reopen report' }).first()
    await reopen.click()
    await expect(writePage).toHaveURL(new RegExp(`/insights/saved/${id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`))
    await expect(writePage.getByRole('heading', { name: 'Saved report', level: 1 })).toBeVisible()

    // Reopen after a full reload: the stored snapshot, not a regenerated view.
    await writePage.reload()
    await expect(writePage.getByRole('heading', { name: 'Saved report', level: 1 })).toBeVisible()
    await expect(writePage.getByText(industry)).toBeVisible()

    const refresh = await writePage.request.post(`/api/research/saved-reports/${encodeURIComponent(id)}/refresh`, {
      headers: { origin },
    })
    expect(refresh.ok()).toBe(true)
    const refreshBody = (await refresh.json()) as { status?: string; savedReportId?: string }
    expect(refreshBody.status).toBe('ok')
    expect(typeof refreshBody.savedReportId).toBe('string')
    refreshedId = refreshBody.savedReportId!
    expect(refreshedId).not.toBe(id)
    created.push(refreshedId)

    const refreshedRead = await writePage.request.get(`/api/research/saved-reports?id=${encodeURIComponent(refreshedId)}`)
    expect(refreshedRead.ok()).toBe(true)
    const refreshedBody = (await refreshedRead.json()) as { status?: string; report?: { profile?: { industry?: string } } }
    expect(refreshedBody.status).toBe('ok')
    expect(refreshedBody.report?.profile?.industry).toBe(industry)

    const remove = await writePage.request.delete(`/api/research/saved-reports?id=${encodeURIComponent(refreshedId)}`, {
      headers: { origin },
    })
    expect(remove.ok()).toBe(true)
    created.splice(created.indexOf(refreshedId), 1)
    const gone = await writePage.request.get(`/api/research/saved-reports?id=${encodeURIComponent(refreshedId)}`)
    expect(gone.status()).toBe(404)
  } finally {
    for (const id of created) await removeReport(writePage, id)
  }
})

test('owner/admin cannot read or mutate another tenant saved report', async ({ writePage }) => {
  const crossTenantId = process.env.E2E_CROSS_TENANT_REPORT_ID
  if (!crossTenantId) {
    test.skip(
      true,
      blockedReason(
        test.info().title,
        BLOCKER_CODES.noCrossTenantFixture,
        'No saved-report id owned by a different tenant was supplied for the isolation check.',
      ),
    )
  }
  const read = await writePage.request.get(`/api/research/saved-reports?id=${encodeURIComponent(crossTenantId!)}`)
  expect(read.status()).toBe(404)
  const remove = await writePage.request.delete(`/api/research/saved-reports?id=${encodeURIComponent(crossTenantId!)}`, {
    headers: { origin },
  })
  expect(remove.status()).toBe(404)
})

test('viewer cannot create a saved report on the write tenant', async ({ viewerPage }) => {
  const create = await viewerPage.request.post('/api/research/saved-reports', {
    data: { profile },
    headers: { origin },
  })
  expect(create.status()).toBe(403)
  const body = (await create.json()) as { code?: string }
  expect(body.code).toBe('saved_report_forbidden')
})
