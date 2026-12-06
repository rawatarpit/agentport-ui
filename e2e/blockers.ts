import { appendFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'

/**
 * Stable blocker records. These are not assertions: they tell the release
 * reader exactly which real workflow could not be exercised and why. No text
 * from an error object, stack, or upstream body enters this record.
 */
export type BlockerRecord = {
  step: string
  code: string
  detail: string
}

export const BLOCKER_CODES = {
  noLiveBaseUrl: 'E2E_BASE_URL_NOT_SET',
  noCredentials: 'E2E_CREDENTIALS_NOT_SET',
  noReadCredentials: 'E2E_READ_CREDENTIALS_NOT_SET',
  noWriteCredentials: 'E2E_WRITE_CREDENTIALS_NOT_SET',
  noViewerCredentials: 'E2E_VIEWER_CREDENTIALS_NOT_SET',
  noWriteDatabaseAuthorization: 'E2E_WRITE_DATABASE_NOT_AUTHORIZED',
  noTenant: 'E2E_TENANT_NOT_SET',
  loginFailed: 'E2E_LOGIN_FAILED',
  productionAuthRefused: 'E2E_PRODUCTION_AUTH_REFUSED',
  noCrossTenantFixture: 'E2E_CROSS_TENANT_FIXTURE_NOT_SET',
  noExpiredSessionFixture: 'E2E_EXPIRED_SESSION_STATE_NOT_SET',
  noBaseUrlReachable: 'E2E_BASE_URL_NOT_REACHABLE',
  noIntelligenceWorker: 'INTELLIGENCE_WORKER_UNAVAILABLE',
  noHostedIntelligenceLive: 'HOSTED_INTELLIGENCE_LIVE_CONTRACT_MISSING',
  noHostedReportFixture: 'HOSTED_REPORT_FIXTURE_NOT_SET',
  noHostedIsolationProof: 'HOSTED_TENANT_ISOLATION_PROOF_NOT_SET',
  noChatGptMcp: 'CHATGPT_MCP_CLIENT_NOT_CONFIGURED',
  noCrawlerFeed: 'CRAWLER_OBSERVATIONS_CONTRACT_MISSING',
  noGovernanceBrowserPath: 'BROWSER_GOVERNANCE_PATH_NOT_AUTHORISED',
  noGovernorHealthRoute: 'GOVERNOR_HEALTH_NOT_PUBLICLY_ROUTED',
  noIntegrationHealth: 'INTEGRATION_HEALTH_CONTRACT_MISSING',
  noFixtureReset: 'FIXTURE_RESET_CONTRACT_MISSING',
  noGitHubFixture: 'GITHUB_INSTALL_FIXTURE_NOT_SET',
  noSharedCustodyEntitlement: 'SHARED_CUSTODY_ENTITLEMENT_NOT_SET',
} as const

export function blockerPath(): string {
  return process.env.E2E_BLOCKER_LOG ?? join(process.cwd(), 'test-results', 'blockers.jsonl')
}

export function recordBlocker(record: BlockerRecord): void {
  const path = blockerPath()
  mkdirSync(dirname(path), { recursive: true })
  appendFileSync(path, `${JSON.stringify({ ...record, at: new Date().toISOString() })}\n`, 'utf8')
}

/** Record a stable reason and return the description for Playwright's skip. */
export function blockedReason(step: string, code: string, detail: string): string {
  recordBlocker({ step, code, detail })
  return `SKIP_BLOCKED ${code}: ${detail}`
}
