import { execFileSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { describe, expect, it } from 'vitest'
import { buildInstallPackageFrom, detectPublishTarget } from '@/lib/install-package'

const base = {
  drafts: { setup: { ceilingMinor: 25000, hardCeilingMinor: 100000, alwaysAsk: true, forbidRefunds: true } },
  tenantId: 'shop-1', business: 'Shop One', siteUrl: 'https://shop.example',
  workerUrl: 'https://governor.example',
  packageJson: JSON.stringify({ scripts: { build: 'next build' } }),
}

describe('visible discovery in install pull requests', () => {
  it('adds a server-rendered footer and head hint to a Next root layout', () => {
    const target = detectPublishTarget(['next.config.mjs', 'app/layout.tsx'])
    const layout = `export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head><title>Shop</title></head>
      <body>
        {children}
      </body>
    </html>
  )
}`
    const result = buildInstallPackageFrom({ ...base, publishTarget: target, siteFiles: [{ path: 'app/layout.tsx', content: layout }] })
    expect(result.ok).toBe(true)
    if (!result.ok) return
    const edited = result.value.files.find((file) => file.path === 'app/layout.tsx')?.content ?? ''
    expect(edited).toContain('<footer data-agentport-discovery=""')
    expect(edited).toContain('<a href="/.well-known/agent-access.html">Agent access via AgentPort</a>')
    expect(edited).toContain('<link rel="help" href="/.well-known/agent-access.html"')
    expect(edited.indexOf('<footer')).toBeLessThan(edited.indexOf('</body>'))
    expect(result.value.files.find((file) => file.path === 'agentport/verify.mjs')?.content)
      .toContain('homepage server HTML does not link the AgentPort access page')
    const rerun = buildInstallPackageFrom({ ...base, publishTarget: target, siteFiles: [{ path: 'app/layout.tsx', content: edited }] })
    expect(rerun.ok).toBe(true)
    if (rerun.ok) expect(rerun.value.files.some((file) => file.path === 'app/layout.tsx')).toBe(false)
    const generatedBlock = edited.match(/\{\/\* agentport:discovery \*\/\}[\s\S]*?<\/footer>/)?.[0]
    expect(generatedBlock).toBeDefined()
    const hidden = edited.replace(generatedBlock!, '').replace('  return (', `  const unused = \`${generatedBlock}\`\n  return (`)
    const hiddenResult = buildInstallPackageFrom({ ...base, publishTarget: target, siteFiles: [{ path: 'app/layout.tsx', content: hidden }] })
    expect(hiddenResult.ok).toBe(false)
  })

  it('uses the src/app route location and does not trust an unproven footer component', () => {
    const target = detectPublishTarget(['next.config.mjs', 'src/app/layout.tsx', 'src/components/footer.tsx'])
    const result = buildInstallPackageFrom({
      ...base, publishTarget: target,
      siteFiles: [
        { path: 'src/app/layout.tsx', content: '<html>\n  <body>\n    {children}\n  </body>\n</html>' },
        { path: 'src/components/footer.tsx', content: '<footer><a href="/.well-known/agent-access.html">Agent access via AgentPort</a></footer>' },
      ],
    })
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.value.files.find((file) => file.path === 'src/app/layout.tsx')?.content)
      .toContain('data-agentport-discovery')
    expect(result.value.files.some((file) => file.path === 'src/app/.well-known/agent.json/route.ts')).toBe(true)
    expect(result.value.config.appDir).toBe('src/app')
    expect(result.value.files.find((file) => file.path === 'agentport/verify.mjs')?.content)
      .toContain("const routePath = join(appDir, '.well-known/agent.json/route.ts')")
  })

  it('publishes and locally verifies a src/app install against its generated redirect', () => {
    const target = detectPublishTarget(['next.config.mjs', 'src/app/layout.tsx'])
    const result = buildInstallPackageFrom({
      ...base, publishTarget: target,
      siteFiles: [{ path: 'src/app/layout.tsx', content: '<html>\n  <body>\n    {children}\n  </body>\n</html>' }],
    })
    expect(result.ok).toBe(true)
    if (!result.ok) return
    const root = mkdtempSync(join(tmpdir(), 'agentport-src-app-'))
    try {
      for (const file of result.value.files) {
        const path = join(root, file.path)
        mkdirSync(dirname(path), { recursive: true })
        writeFileSync(path, file.content)
      }
      const workerUrl = 'https://governor.example/t/shop-1'
      const manifest = {
        version: '1.0', business: 'Shop One', baseUrl: workerUrl,
        endpoints: { manifest: `${workerUrl}/.well-known/agent.json`, execute: `${workerUrl}/.well-known/agent/invoke` },
        authentication: { scheme: 'bearer', autoIssue: [] }, capabilities: [],
      }
      const publisher = pathToFileURL(join(root, 'agentport/publish.mjs')).href
      const verifier = pathToFileURL(join(root, 'agentport/verify.mjs')).href
      const code = `globalThis.fetch = async () => new Response(${JSON.stringify(JSON.stringify(manifest))}, {status:200}); await import(${JSON.stringify(publisher)}); process.argv.push('--local'); await import(${JSON.stringify(verifier)});`
      expect(execFileSync(process.execPath, ['--input-type=module', '-e', code], { cwd: root }).toString())
        .toContain('discovery verified locally')
    } finally {
      rmSync(root, { recursive: true, force: true })
    }
  })

  it('places the link in HTML served without JavaScript', () => {
    const target = detectPublishTarget(['vite.config.ts', 'index.html'])
    const result = buildInstallPackageFrom({
      ...base, publishTarget: target, packageJson: JSON.stringify({ scripts: { build: 'vite build' } }),
      siteFiles: [{ path: 'index.html', content: '<!doctype html><html><head></head><body><main>Shop</main></body></html>' }],
    })
    expect(result.ok).toBe(true)
    if (!result.ok) return
    const html = result.value.files.find((file) => file.path === 'index.html')?.content ?? ''
    expect(html).toContain('<footer data-agentport-discovery')
    expect(html).toContain('<link rel="help" href="/.well-known/agent-access.html"')
    const packageJson = JSON.parse(result.value.files.find((file) => file.path === 'package.json')!.content) as { scripts: Record<string, string> }
    expect(packageJson.scripts.prebuild).toBe('node agentport/publish.mjs')
  })

  it('does not open an automatic install PR that would leave the footer pointing to missing files', () => {
    const target = detectPublishTarget(['index.html'])
    const result = buildInstallPackageFrom({
      ...base, publishTarget: target, packageJson: null,
      siteFiles: [{ path: 'index.html', content: '<html><body>Shop</body></html>' }],
    })
    expect(result.ok).toBe(false)
    if (result.ok) return
    expect(result.reason).toContain('supported framework build script')
    const vite = detectPublishTarget(['vite.config.ts', 'index.html'])
    const noPublish = buildInstallPackageFrom({
      ...base, publishTarget: vite, packageJson: JSON.stringify({ scripts: { build: 'echo static' } }),
      siteFiles: [{ path: 'index.html', content: '<html><body>Shop</body></html>' }],
    })
    expect(noPublish.ok).toBe(false)
    const misleadingBuild = buildInstallPackageFrom({
      ...base, publishTarget: vite, packageJson: JSON.stringify({ scripts: { build: 'echo vite build' } }),
      siteFiles: [{ path: 'index.html', content: '<html><body>Shop</body></html>' }],
    })
    expect(misleadingBuild.ok).toBe(false)
  })

  it('refuses to claim automatic footer placement when the layout is unknown', () => {
    const target = detectPublishTarget(['nuxt.config.ts', 'app.vue'])
    const result = buildInstallPackageFrom({ ...base, publishTarget: target, packageJson: JSON.stringify({ scripts: { build: 'nuxt build' } }), siteFiles: [] })
    expect(result.ok).toBe(false)
    if (result.ok) return
    expect(result.reason).toContain('server-rendered root HTML layout')
  })

  it('refuses layouts with ambiguous body tags in comments or templates', () => {
    const target = detectPublishTarget(['next.config.mjs', 'app/layout.tsx'])
    for (const content of [
      '/* </body> */\n<html>\n<body>{children}\n</body>\n</html>',
      'const sample = `</body>`\n<html>\n<body>{children}\n</body>\n</html>',
    ]) {
      const result = buildInstallPackageFrom({ ...base, publishTarget: target, siteFiles: [{ path: 'app/layout.tsx', content }] })
      expect(result.ok).toBe(false)
    }
  })

  it('does not treat a leftover marker as a published footer link', () => {
    const target = detectPublishTarget(['next.config.mjs', 'app/layout.tsx'])
    const result = buildInstallPackageFrom({
      ...base, publishTarget: target,
      siteFiles: [{ path: 'app/layout.tsx', content: '<html>\n  <body>\n    {/* data-agentport-discovery */}\n    {children}\n  </body>\n</html>' }],
    })
    expect(result.ok).toBe(false)
    if (result.ok) return
    expect(result.reason).toContain('marker exists without its complete link')
  })
})
