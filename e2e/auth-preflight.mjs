#!/usr/bin/env node
// Real authenticated E2E preflight. It fails closed with a stable blocked
// prerequisite instead of letting Playwright skip and a green run imply the
// authenticated workflow was proven.
const mode = process.argv[2] ?? 'all'
if (!['read', 'write', 'all'].includes(mode)) {
  console.error('usage: node e2e/auth-preflight.mjs [read|write|all]')
  process.exit(2)
}

const PRODUCTION_HOST = 'agentport.relayforge.in'
const baseURL = (process.env.E2E_BASE_URL ?? '').replace(/\/$/, '')
const problems = []
const missing = (name, detail) => problems.push(`${name}: ${detail}`)

if (!baseURL) {
  missing('E2E_BASE_URL', 'set the dedicated non-production application origin')
} else {
  let parsed
  try {
    parsed = new URL(baseURL)
  } catch {
    missing('E2E_BASE_URL', 'must be an absolute URL')
  }
  if (parsed) {
    if (parsed.hostname === PRODUCTION_HOST) {
      missing('E2E_BASE_URL', 'authenticated E2E is forbidden against the production origin')
    }
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      missing('E2E_BASE_URL', 'must use http or https')
    }
  }
}

if (process.env.E2E_LIVE_READ_ONLY === '1') {
  missing('E2E_LIVE_READ_ONLY', 'authenticated E2E cannot run in production read-only mode')
}

function required(name, detail) {
  if (!process.env[name]) missing(name, detail)
}

if (mode === 'read' || mode === 'all') {
  required('E2E_READ_EMAIL', 'owner/admin read-only account email')
  required('E2E_READ_PASSWORD', 'owner/admin read-only account password')
  required('E2E_READ_TENANT_ID', 'owner/admin read-only tenant id')
  required('E2E_VIEWER_EMAIL', 'viewer account email for denial checks')
  required('E2E_VIEWER_PASSWORD', 'viewer account password for denial checks')
  required('E2E_VIEWER_TENANT_ID', 'viewer tenant id for denial checks')
  required('E2E_CROSS_TENANT_REPORT_ID', 'saved-report id owned by a different tenant for isolation checks')
  required('E2E_EXPIRED_STORAGE_STATE', 'Playwright storage-state file for an expired real session')
  if (process.env.E2E_READ_ROLE !== 'owner' && process.env.E2E_READ_ROLE !== 'admin') {
    missing('E2E_READ_ROLE', 'must be owner or admin')
  }
  if (process.env.E2E_VIEWER_ROLE !== 'viewer') {
    missing('E2E_VIEWER_ROLE', 'must be viewer')
  }
  if (process.env.E2E_EXPIRED_STORAGE_STATE && !process.env.E2E_EXPIRED_STORAGE_STATE.startsWith('/')) {
    missing('E2E_EXPIRED_STORAGE_STATE', 'must be an absolute path')
  }
}

if (mode === 'write' || mode === 'all') {
  required('E2E_WRITE_EMAIL', 'owner/admin write account email')
  required('E2E_WRITE_PASSWORD', 'owner/admin write account password')
  required('E2E_WRITE_TENANT_ID', 'owner/admin write tenant id')
  required('E2E_VIEWER_EMAIL', 'viewer account email for write-denial checks')
  required('E2E_VIEWER_PASSWORD', 'viewer account password for write-denial checks')
  required('E2E_VIEWER_TENANT_ID', 'viewer tenant id for write-denial checks')
  required('E2E_CROSS_TENANT_REPORT_ID', 'saved-report id owned by a different tenant for isolation checks')
  if (process.env.E2E_WRITE_DATABASE_AUTHORIZED !== '1') {
    missing('E2E_WRITE_DATABASE_AUTHORIZED', 'set to 1 only after a non-production database and write/cleanup authorization are confirmed')
  }
  if (process.env.E2E_WRITE_ROLE !== 'owner' && process.env.E2E_WRITE_ROLE !== 'admin') {
    missing('E2E_WRITE_ROLE', 'must be owner or admin')
  }
  if (process.env.E2E_VIEWER_ROLE !== 'viewer') {
    missing('E2E_VIEWER_ROLE', 'must be viewer')
  }
}

if (problems.length === 0 && baseURL) {
  try {
    const response = await fetch(`${baseURL}/api/auth/session`, {
      redirect: 'manual',
      signal: AbortSignal.timeout(5_000),
      headers: { accept: 'application/json' },
    })
    if (!response.ok) {
      missing('E2E_BASE_URL', `reached but /api/auth/session returned HTTP ${response.status}`)
    }
  } catch {
    missing('E2E_BASE_URL', 'is not reachable; start the dedicated non-production app first')
  }
}

if (problems.length > 0) {
  console.error(`BLOCKED: authenticated E2E (${mode}) cannot run. No test was executed and this is not a pass.`)
  for (const problem of problems) console.error(`  - ${problem}`)
  console.error('Supply the real non-production accounts, tenant ids, fixtures and explicit write authorization, then rerun.')
  process.exit(2)
}

console.log(`AUTH E2E PREREQUISITES PRESENT (${mode}): ${baseURL}`)
