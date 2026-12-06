import { describe, expect, it } from 'vitest'
import { buildInstallPackageFrom } from '@/lib/install-package'

const base = {
  drafts: {
    rules: { askAboveMinor: 25000, neverAboveMinor: 100000, bulkUnits: 20, alwaysAskOrders: true, forbidRefunds: true },
    capabilities: { hidden: { createOrder: ['amountMinor'] } },
  },
  tenantId: 'tenant-1',
  business: 'Acme',
  siteUrl: 'https://acme.example',
  workerUrl: 'https://governor.agentport.example/t/tenant-1',
  now: new Date('2026-12-05T00:00:00.000Z'),
}

describe('install package discovery contract', () => {
  it('Next app-router install uses a live redirect to governor manifest and removes stale snapshot (prevents stale merchant manifest)', () => {
    const r = buildInstallPackageFrom({
      ...base,
      publishTarget: { root: '', dir: 'public', mode: 'direct', framework: 'next', serverRoutes: 'next-app' },
      packageJson: JSON.stringify({ name: 'site', scripts: { build: 'next build' } }, null, 2),
    })
    expect(r.ok).toBe(true)
    if (!r.ok) return
    expect(r.value.deletes).toContain('public/.well-known/agent.json')
    const route = r.value.files.find((f) => f.path === 'app/.well-known/agent.json/route.ts')
    expect(route?.content).toContain('https://governor.agentport.example/t/tenant-1/.well-known/agent.json')
    expect(route?.content).toContain('307')
    const config = JSON.parse(r.value.files.find((f) => f.path === 'agentport/config.json')!.content)
    expect(config.manifestMode).toBe('redirect')
    expect(config.manifestUrl).toBe('https://governor.agentport.example/t/tenant-1/.well-known/agent.json')
    expect(config.workerUrl).toBe('https://governor.agentport.example/t/tenant-1')
    // A fresh install must not introduce a merchant-origin discovery origin by
    // default. The generated package points every runtime/read endpoint at the
    // governor unless an operator deliberately configures a verified shim.
    expect(config.discoveryBaseUrl).toBeUndefined()
  })

  it('does not emit a public-read proxy handler (so merchant-origin public READ must not be advertised without explicit proxy support)', () => {
    const r = buildInstallPackageFrom({
      ...base,
      publishTarget: { root: '', dir: 'public', mode: 'direct', framework: 'next', serverRoutes: 'next-app' },
      packageJson: JSON.stringify({ name: 'site', scripts: { build: 'next build' } }, null, 2),
    })
    expect(r.ok).toBe(true)
    if (!r.ok) return
    const paths = r.value.files.map((f) => f.path)
    expect(paths.some((p) => p.includes('agent/public'))).toBe(false)
  })
})
