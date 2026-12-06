import { existsSync } from 'node:fs'
import { test as base, expect, type Browser, type Page } from '@playwright/test'
import { blockedReason } from './blockers'
import { authStatePath, type AuthRole } from './global-setup'

const ROLE_BLOCKER: Record<AuthRole, { code: string; detail: string }> = {
  read: { code: 'E2E_READ_CREDENTIALS_NOT_SET', detail: 'No dedicated owner/admin read session was created by global setup.' },
  write: { code: 'E2E_WRITE_CREDENTIALS_NOT_SET', detail: 'No dedicated owner/admin write session was created by global setup.' },
  viewer: { code: 'E2E_VIEWER_CREDENTIALS_NOT_SET', detail: 'No dedicated viewer session was created by global setup.' },
}

async function pageForRole(browser: Browser, role: AuthRole): Promise<Page> {
  const path = authStatePath(role)
  if (!existsSync(path)) {
    const blocker = ROLE_BLOCKER[role]
    test.skip(true, blockedReason(`authenticated-context:${role}`, blocker.code, blocker.detail))
  }
  const context = await browser.newContext({ storageState: path })
  return context.newPage()
}

type Fixtures = {
  merchantPage: Page
  readPage: Page
  writePage: Page
  viewerPage: Page
}

/**
 * Authenticated fixtures are opt-in and role-specific. A missing storage state
 * is a skip, never an anonymous page pretending to prove a tenant workflow and
 * never a read session standing in for a write or viewer session.
 */
export const test = base.extend<Fixtures>({
  merchantPage: async ({ browser }, use) => {
    const page = await pageForRole(browser, 'read')
    await use(page)
    await page.context().close()
  },
  readPage: async ({ browser }, use) => {
    const page = await pageForRole(browser, 'read')
    await use(page)
    await page.context().close()
  },
  writePage: async ({ browser }, use) => {
    const page = await pageForRole(browser, 'write')
    await use(page)
    await page.context().close()
  },
  viewerPage: async ({ browser }, use) => {
    const page = await pageForRole(browser, 'viewer')
    await use(page)
    await page.context().close()
  },
})

export { expect }
