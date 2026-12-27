import { execFileSync, spawnSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { describe, expect, it } from 'vitest'
import { buildInstallPackageFrom } from '@/lib/install-package'

const workerUrl = 'https://governor.example/t/shop-1'
const publicEndpoint = `${workerUrl}/.well-known/agent/public/readFaq`

describe('generated agent-facing access HTML', () => {
  it('gives URL-only assistants a working public GET pointer without leaking private capabilities', () => {
    const packageResult = buildInstallPackageFrom({
      drafts: { rules: { askAboveMinor: 25000, neverAboveMinor: 100000, bulkUnits: 20, alwaysAskOrders: true, forbidRefunds: true } },
      tenantId: 'shop-1', business: 'Shop One', siteUrl: 'https://shop.example',
      workerUrl, publishTarget: { dir: 'public', mode: 'direct', framework: 'next', serverRoutes: 'next-app' },
      packageJson: JSON.stringify({ scripts: { build: 'next build' } }),
    })
    expect(packageResult.ok).toBe(true)
    if (!packageResult.ok) return

    const root = mkdtempSync(join(tmpdir(), 'agentport-access-'))
    try {
      for (const file of packageResult.value.files) {
        const path = join(root, file.path)
        mkdirSync(dirname(path), { recursive: true })
        writeFileSync(path, file.content)
      }
      const manifest = {
        version: '1.0', business: 'Shop One', baseUrl: workerUrl,
        endpoints: { manifest: `${workerUrl}/.well-known/agent.json`, execute: `${workerUrl}/.well-known/agent/invoke` },
        authentication: { scheme: 'bearer', autoIssue: ['readFaq'] },
        capabilities: [
          { name: 'readFaq', description: 'Public answers', dataClass: 'public', interaction: { kind: 'direct_get', method: 'GET', endpoint: publicEndpoint } },
          { name: 'privateOrders', description: 'Private orders', dataClass: 'internal' },
        ],
      }
      const script = pathToFileURL(join(root, 'agentport/publish.mjs')).href
      const code = `globalThis.fetch = async () => new Response(${JSON.stringify(JSON.stringify(manifest))}, { status: 200 }); await import(${JSON.stringify(script)})`
      execFileSync(process.execPath, ['--input-type=module', '-e', code], { cwd: root })

      const html = readFileSync(join(root, 'public/.well-known/agent-access.html'), 'utf8')
      const llms = readFileSync(join(root, 'public/llms.txt'), 'utf8')
      const guide = readFileSync(join(root, 'public/agent/custom.md'), 'utf8')
      expect(html).toContain(`href="${publicEndpoint}">GET public response</a>`)
      expect(llms).toContain(`GET ${publicEndpoint}`)
      expect(guide).toContain(`GET ${publicEndpoint}`)
      expect(html).not.toContain('privateOrders')
      expect(llms).not.toContain('privateOrders')
      expect(packageResult.value.files.find((file) => file.path === 'agentport/README.md')?.content)
        .toContain('visible, server-rendered line')

      for (const endpoint of [
        'https://other.example/public/readFaq',
        `${workerUrl}/.well-known/agent/public/../invoke`,
        `${workerUrl}/.well-known/agent/public/%2e%2e/invoke`,
        `${workerUrl}/.well-known/agent/public/otherCapability`,
        `${publicEndpoint}?redirect=/invoke`,
      ]) {
        const unsafeManifest = { ...manifest, capabilities: [
          { ...manifest.capabilities[0], interaction: { kind: 'direct_get', method: 'GET', endpoint } },
        ] }
        const unsafeCode = `globalThis.fetch = async () => new Response(${JSON.stringify(JSON.stringify(unsafeManifest))}, { status: 200 }); await import(${JSON.stringify(script)})`
        const blocked = spawnSync(process.execPath, ['--input-type=module', '-e', unsafeCode], { cwd: root })
        expect(blocked.status, endpoint).not.toBe(0)
        expect(blocked.stderr.toString()).toContain('outside the selected governor/discovery origin')
      }
    } finally {
      rmSync(root, { recursive: true, force: true })
    }
  })
})
