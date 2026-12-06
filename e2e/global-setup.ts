import { chromium, type Browser, type FullConfig } from '@playwright/test'
import { chmodSync, closeSync, existsSync, mkdirSync, openSync, unlinkSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { blockedReason, blockerPath } from './blockers'

/**
 * Browser auth state lives in an OS temp file with 0600 permissions, never in
 * the repository. A global teardown removes it. A file is created only when
 * dedicated E2E credentials are supplied against a non-production origin.
 *
 * `read` is the legacy `E2E_EMAIL`/`E2E_PASSWORD` alias. `write` and `viewer`
 * have separate credentials and separate state files so a write run cannot
 * silently borrow the read-only session, and a viewer cannot be mistaken for
 * an owner/admin.
 */
export type AuthRole = 'read' | 'write' | 'viewer'
const AUTH_STATE_FILES: Record<AuthRole, string> = {
  read: join(tmpdir(), 'agentport-e2e-read-storage-state.json'),
  write: join(tmpdir(), 'agentport-e2e-write-storage-state.json'),
  viewer: join(tmpdir(), 'agentport-e2e-viewer-storage-state.json'),
}
export const authStatePath = (role: AuthRole = 'read'): string => AUTH_STATE_FILES[role]
export const authStatePaths = (): string[] => Object.values(AUTH_STATE_FILES)

type RoleCredentials = {
  role: AuthRole
  email: string | undefined
  password: string | undefined
  tenantId: string | undefined
  missingCode: string
  missingDetail: string
}

function credentialsFor(role: AuthRole): RoleCredentials {
  if (role === 'write') {
    return {
      role,
      email: process.env.E2E_WRITE_EMAIL,
      password: process.env.E2E_WRITE_PASSWORD,
      tenantId: process.env.E2E_WRITE_TENANT_ID ?? process.env.E2E_TENANT_ID,
      missingCode: 'E2E_WRITE_CREDENTIALS_NOT_SET',
      missingDetail: 'No dedicated owner/admin write E2E credentials were supplied.',
    }
  }
  if (role === 'viewer') {
    return {
      role,
      email: process.env.E2E_VIEWER_EMAIL,
      password: process.env.E2E_VIEWER_PASSWORD,
      tenantId: process.env.E2E_VIEWER_TENANT_ID ?? process.env.E2E_TENANT_ID,
      missingCode: 'E2E_VIEWER_CREDENTIALS_NOT_SET',
      missingDetail: 'No dedicated viewer E2E credentials were supplied for read-only denial checks.',
    }
  }
  return {
    role,
    email: process.env.E2E_READ_EMAIL ?? process.env.E2E_EMAIL,
    password: process.env.E2E_READ_PASSWORD ?? process.env.E2E_PASSWORD,
    tenantId: process.env.E2E_READ_TENANT_ID ?? process.env.E2E_TENANT_ID,
    missingCode: 'E2E_READ_CREDENTIALS_NOT_SET',
    missingDetail: 'No dedicated owner/admin read E2E credentials were supplied.',
  }
}

async function saveAuthState(
  browser: Browser,
  baseURL: string,
  credentials: RoleCredentials,
): Promise<boolean> {
  const page = await browser.newPage()
  try {
    await page.goto(`${baseURL}/login`)
    await page.locator('#login-email').fill(credentials.email ?? '')
    await page.locator('#login-password').fill(credentials.password ?? '')
    await page.getByRole('button', { name: 'Sign in' }).click()
    await page.waitForURL((url) => !url.pathname.startsWith('/login'), { timeout: 30_000 })

    if (page.url().includes('/select-workspace')) {
      if (!credentials.tenantId) {
        console.log(
          blockedReason(
            `authenticated-context:${credentials.role}`,
            'E2E_TENANT_NOT_SET',
            'The login has more than one workspace and its dedicated tenant id was not supplied.',
          ),
        )
        return false
      }
      // The workspace choice is the same server-checked API the product uses;
      // no test-only selection path exists.
      const response = await page.request.post(`${baseURL}/api/workspace`, {
        data: { tenantId: credentials.tenantId },
        headers: { origin: new URL(baseURL).origin },
      })
      if (!response.ok()) {
        console.log(
          blockedReason(
            `authenticated-context:${credentials.role}`,
            'E2E_TENANT_SELECTION_FAILED',
            'The dedicated test tenant could not be selected through the product API.',
          ),
        )
        return false
      }
      await page.goto(baseURL)
    }

    const statePath = authStatePath(credentials.role)
    if (existsSync(statePath)) unlinkSync(statePath)
    // Create with 0600 before Playwright writes: no window where a session
    // state file is group- or world-readable.
    const handle = openSync(statePath, 'wx', 0o600)
    closeSync(handle)
    await page.context().storageState({ path: statePath })
    chmodSync(statePath, 0o600)
    return true
  } catch {
    // Do not record upstream text; it may contain a URL, identifier or token.
    console.log(
      blockedReason(
        `authenticated-context:${credentials.role}`,
        'E2E_LOGIN_FAILED',
        'The dedicated E2E login did not complete; authenticated checks for this role are blocked.',
      ),
    )
    return false
  } finally {
    await page.context().close()
  }
}

export default async function globalSetup(config: FullConfig) {
  const baseURL = config.projects[0]?.use?.baseURL?.toString() ?? ''
  mkdirSync(join(process.cwd(), 'test-results'), { recursive: true })
  // Each run owns its blocker log; stale blockers from a previous run must not
  // appear as current release evidence.
  writeFileSync(blockerPath(), '', 'utf8')
  writeFileSync(join(process.cwd(), 'test-results', 'run.json'), `${JSON.stringify({ baseURL, startedAt: new Date().toISOString() })}\n`, 'utf8')

  const readOnly = process.env.E2E_LIVE_READ_ONLY === '1'
  if (readOnly) {
    console.log(
      blockedReason(
        'authenticated-context',
        'E2E_LIVE_READ_ONLY',
        'Authenticated E2E contexts are disabled in production read-only mode; public browser checks still run.',
      ),
    )
    return
  }

  const roles: AuthRole[] = ['read', 'write', 'viewer']
  const browser = await chromium.launch()
  const ready: Record<AuthRole, boolean> = { read: false, write: false, viewer: false }
  try {
    for (const role of roles) {
      const credentials = credentialsFor(role)
      if (!credentials.email || !credentials.password) {
        console.log(blockedReason(`authenticated-context:${role}`, credentials.missingCode, credentials.missingDetail))
        continue
      }
      if (role === 'write' && process.env.E2E_WRITE_DATABASE_AUTHORIZED !== '1') {
        console.log(
          blockedReason(
            'authenticated-context:write',
            'E2E_WRITE_DATABASE_NOT_AUTHORIZED',
            'Write E2E is blocked until a non-production database is explicitly authorised with E2E_WRITE_DATABASE_AUTHORIZED=1.',
          ),
        )
        continue
      }
      ready[role] = await saveAuthState(browser, baseURL, credentials)
    }
  } finally {
    await browser.close()
  }
  writeFileSync(
    join(process.cwd(), 'test-results', 'run.json'),
    `${JSON.stringify({ baseURL, startedAt: new Date().toISOString(), authenticatedRoles: ready })}\n`,
    'utf8',
  )
}
