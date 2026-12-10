#!/usr/bin/env node
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const packageRoot = dirname(here)
const config = JSON.parse(readFileSync(join(here, 'config.json'), 'utf8'))
const target = config.publishDir === '.' ? packageRoot : join(packageRoot, config.publishDir)
const at = (rel) => join(target, rel)
const localOnly = process.argv.includes('--local')

const failures = []
const warnings = []
const check = (condition, message) => {
  if (!condition) failures.push(message)
}
const warn = (message) => warnings.push(message)

const read = (rel) => {
  try {
    return readFileSync(at(rel), 'utf8')
  } catch {
    return null
  }
}
const readSource = (rel) => {
  try {
    return readFileSync(join(packageRoot, rel), 'utf8')
  } catch {
    return null
  }
}

const get = async (url, options = {}) => {
  const res = await fetch(url, {
    redirect: 'follow',
    cache: 'no-store',
    ...options,
  }).catch(() => null)
  if (res === null) return { status: 0, text: '', headers: new Headers() }
  return { status: res.status, text: await res.text(), headers: res.headers }
}

const getText = async (url) => {
  const res = await get(url)
  return res.status === 200 ? res.text : null
}

const trimSlash = (value) => {
  let s = String(value ?? '')
  while (s.endsWith('/')) s = s.slice(0, -1)
  return s
}

// generatedAt changes between governor reads; it is not part of the selection.
const canon = (value) => {
  if (Array.isArray(value)) return value.map(canon)
  if (value !== null && typeof value === 'object') {
    const out = {}
    for (const key of Object.keys(value).sort()) {
      if (key !== 'generatedAt') out[key] = canon(value[key])
    }
    return out
  }
  return value
}

const escapeRe = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const boundary = (value) => new RegExp('(^|[^A-Za-z0-9_])' + escapeRe(value) + '([^A-Za-z0-9_]|$)')

const liveRes = await get(config.manifestUrl, { headers: { accept: 'application/json' } })
let live = null
check(liveRes.status === 200, 'hosted manifest returned ' + liveRes.status)
if (liveRes.status === 200) {
  try {
    live = JSON.parse(liveRes.text)
  } catch {
    check(false, 'hosted manifest is not valid JSON')
  }
}

const siteUrl = trimSlash(config.siteUrl)
const guideDir = String(config.agentGuidesDir || 'agent').replace(/^\/+|\/+$/g, '')
const connectorUrl = String(config.connectorUrl || config.mcpUrl || '').trim()
const hasConnector = connectorUrl !== ''

if (live !== null) {
  const sameTenant =
    (Boolean(config.workerUrl) && typeof live.baseUrl === 'string' &&
      trimSlash(live.baseUrl) === trimSlash(config.workerUrl)) ||
    (Boolean(config.manifestUrl) && typeof live.endpoints?.manifest === 'string' &&
      trimSlash(live.endpoints.manifest) === trimSlash(config.manifestUrl))
  check(live.version === '1.0', 'hosted manifest version is not 1.0')
  check(sameTenant, 'hosted manifest is for a different tenant')
  check(live.authentication?.scheme === 'bearer', 'hosted manifest does not advertise bearer authentication')
  check(typeof live.business === 'string' && live.business.trim() !== '', 'hosted manifest has no business name')
  check(Array.isArray(live.capabilities), 'hosted manifest has no capability list')
  check(
    typeof live.business === 'string' && Array.isArray(live.capabilities),
    'manifest is not an AgentPort manifest (possible A2A card overwrite)',
  )
}

let servedText = null
if (localOnly && config.manifestMode === 'redirect') {
  const route = readSource('app/.well-known/agent.json/route.ts')
  check(route !== null, 'no redirect route found at app/.well-known/agent.json/route.ts')
  if (route !== null) {
    check(route.includes(config.manifestUrl), 'redirect route does not point at the canonical manifest')
  }
  check(
    read('.well-known/agent.json') === null,
    'a stale .well-known/agent.json snapshot is still present in the publish dir',
  )
} else if (localOnly) {
  servedText = read('.well-known/agent.json')
  check(servedText !== null, 'no local published manifest found; run publish first')
} else {
  servedText = await getText(new URL('/.well-known/agent.json', siteUrl).toString())
  check(servedText !== null, 'served manifest is missing')
}

if (servedText !== null) {
  let served = null
  try {
    served = JSON.parse(servedText)
  } catch {
    check(false, 'served manifest is not valid JSON')
  }
  if (served !== null && live !== null) {
    check(
      JSON.stringify(canon(served)) === JSON.stringify(canon(live)),
      'published manifest does not match the hosted governor selection',
    )
  }
  // generatedAt changes between governor reads, so a raw digest is not a
  // stable contract. The canonical comparison above is the authority.
}

const caps = live !== null && Array.isArray(live.capabilities) ? live.capabilities : []
const names = caps.map((cap) => cap.name)
const autoIssue = live !== null && Array.isArray(live.authentication?.autoIssue)
  ? live.authentication.autoIssue
  : []
const capByName = new Map(caps.map((cap) => [cap.name, cap]))
check(new Set(names).size === names.length, 'hosted manifest has duplicate capability names')
for (const name of autoIssue) {
  const cap = capByName.get(name)
  check(Boolean(cap), 'autoIssue names a capability not in the manifest: ' + name)
  if (cap) check(cap.dataClass === 'public', 'autoIssue includes a non-public capability: ' + name)
}
const publicCaps = autoIssue.map((name) => capByName.get(name)).filter(Boolean)
const nonPublicNames = caps.filter((cap) => cap.dataClass !== 'public').map((cap) => cap.name)

if (caps.length > 0 && caps.every((cap) => !('input' in cap) && !('output' in cap))) {
  warn('manifest capabilities have no input/output schemas; protocol clients cannot build typed actions')
}
if (caps.some((cap) => /^(GET|POST|PUT|PATCH|DELETE) \//.test(String(cap.description || '')))) {
  warn('manifest descriptions are path-level; add behavior descriptions')
}

const llmsText = localOnly
  ? read('llms.txt')
  : await getText(new URL('/llms.txt', siteUrl).toString())
check(llmsText !== null, 'llms.txt is missing')
if (llmsText !== null) {
  check(llmsText.includes(config.manifestUrl), 'llms.txt does not name the canonical manifest')
  check(llmsText.includes(guideDir + '/custom.md'), 'llms.txt does not link the custom agent guide')
  for (const cap of publicCaps) {
    check(boundary(cap.name).test(llmsText), 'llms.txt does not name public capability ' + cap.name)
  }
  for (const name of nonPublicNames) {
    check(!boundary(name).test(llmsText), 'llms.txt leaks non-public capability ' + name)
  }
  if (publicCaps.length === 0) check(llmsText.includes('None'), 'llms.txt does not explain that nothing is auto-issued')
  if (!hasConnector) {
    check(!llmsText.includes(guideDir + '/chatgpt.md'), 'llms.txt advertises a ChatGPT guide without connectorUrl')
    check(!llmsText.includes(guideDir + '/claude.md'), 'llms.txt advertises a Claude guide without connectorUrl')
  }
}

const fullText = localOnly
  ? read('llms-full.txt')
  : await getText(new URL('/llms-full.txt', siteUrl).toString())
check(fullText !== null, 'llms-full.txt is missing')
if (fullText !== null) {
  if (live !== null) check(fullText.includes(live.business), 'llms-full.txt does not name the business')
  for (const name of nonPublicNames) {
    check(!boundary(name).test(fullText), 'llms-full.txt leaks non-public capability ' + name)
  }
}

const accessText = localOnly
  ? read('.well-known/agent-access.html')
  : await getText(new URL('/.well-known/agent-access.html', siteUrl).toString())
check(accessText !== null, 'agent-access.html is missing')
if (accessText !== null) {
  check(accessText.includes(config.manifestUrl), 'agent-access.html does not name the canonical manifest')
  check(accessText.includes(guideDir + '/custom.md'), 'agent-access.html does not link the custom agent guide')
  for (const name of nonPublicNames) {
    check(!boundary(name).test(accessText), 'agent-access.html leaks non-public capability ' + name)
  }
}

const tokenUrl = live === null
  ? ''
  : String(live.endpoints?.token ?? live.authentication?.tokenEndpoint ?? '')
const executeUrl = live === null
  ? String(config.executeUrl || '')
  : String(live.endpoints?.execute ?? config.executeUrl ?? '')
const customText = localOnly
  ? read(join(guideDir, 'custom.md'))
  : await getText(new URL('/' + guideDir + '/custom.md', siteUrl).toString())
check(customText !== null, 'custom agent guide is missing')
if (customText !== null) {
  check(customText.includes(config.manifestUrl), 'custom agent guide does not name the manifest')
  if (tokenUrl) check(customText.includes(tokenUrl), 'custom agent guide does not name the token endpoint')
  if (executeUrl) check(customText.includes(executeUrl), 'custom agent guide does not name the invoke endpoint')
  for (const name of nonPublicNames) {
    check(!boundary(name).test(customText), 'custom agent guide leaks non-public capability ' + name)
  }
}

for (const [file, label] of [['chatgpt.md', 'ChatGPT'], ['claude.md', 'Claude']]) {
  const text = localOnly
    ? read(join(guideDir, file))
    : await getText(new URL('/' + guideDir + '/' + file, siteUrl).toString())
  if (hasConnector) {
    check(text !== null, label + ' guide is missing')
    if (text !== null) check(text.includes(connectorUrl), label + ' guide does not name the connector')
  } else if (text !== null) {
    if (text.startsWith('<!-- agentport:generated -->')) {
      check(false, label + ' guide is a stale generated guide; remove it or set connectorUrl')
    } else {
      warn(label + ' guide exists without connectorUrl; review it')
    }
  }
}

if (localOnly) {
  check(!existsSync(at('.well-known/ai-plugin.json')), 'ai-plugin.json must not exist; it is deprecated and not an Agent Port artifact')
} else {
  const aiPlugin = await get(new URL('/.well-known/ai-plugin.json', siteUrl).toString())
  check(aiPlugin.status === 404, 'ai-plugin.json must return 404; it is deprecated and not an Agent Port artifact')
}

const robotsSource = readSource('app/robots.ts')
if (robotsSource !== null) {
  check(robotsSource.includes('GPTBot'), 'app/robots.ts does not name GPTBot')
  check(robotsSource.includes('ClaudeBot'), 'app/robots.ts does not name ClaudeBot')
} else {
  warn('app/robots.ts was not found; add AI crawler rules for this framework')
}
if (!localOnly) {
  const robotsText = await getText(new URL('/robots.txt', siteUrl).toString())
  check(robotsText !== null, 'robots.txt is missing')
  if (robotsText !== null) {
    check(robotsText.includes('Disallow: /internal'), 'robots.txt does not disallow /internal')
    check(robotsText.includes('Sitemap:'), 'robots.txt does not name the sitemap')
    if (!robotsText.includes('GPTBot')) {
      warn('live robots.txt does not name AI crawlers yet; deploy app/robots.ts')
    }
  }
}

const layoutSource = readSource('app/layout.tsx')
if (layoutSource !== null) {
  check(layoutSource.includes('agent.json'), 'app/layout.tsx does not declare the agent.json alternate link')
  check(layoutSource.includes('application/json'), 'app/layout.tsx alternate link is not application/json')
} else {
  warn('app/layout.tsx was not found; add the agent.json alternate link for this framework')
}
if (!localOnly) {
  const homepage = await getText(siteUrl + '/')
  check(homepage !== null, 'homepage is missing')
  if (homepage !== null && (!homepage.includes('alternate') || !homepage.includes('agent.json'))) {
    warn('live homepage does not expose the agent.json alternate link yet; deploy the staged app/layout.tsx change')
  }
}

const generatedPaths = [
  '.well-known/agent.json',
  'llms.txt',
  'llms-full.txt',
  '.well-known/agent-access.html',
  join(guideDir, 'custom.md'),
  ...(hasConnector ? [join(guideDir, 'chatgpt.md'), join(guideDir, 'claude.md')] : []),
]
const secretPatterns = [
  ['vsk token', /vsk_[A-Za-z0-9]+/],
  ['sk token', /sk-[A-Za-z0-9]{20,}/],
  ['private key', /BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY/],
  ['supabase service role', /SUPABASE_SERVICE_ROLE/],
  ['agentport secret', /AGENTPORT_[A-Z0-9_]*SECRET/],
]
for (const rel of generatedPaths) {
  const text = read(rel)
  if (text === null) continue
  for (const [label, pattern] of secretPatterns) {
    if (pattern.test(text)) failures.push(label + ' found in ' + rel)
  }
}

for (const message of warnings) console.warn('agentport: warning: ' + message)
if (failures.length > 0) {
  for (const message of failures) console.error('agentport: ' + message)
  process.exit(1)
}
console.log(
  'agentport: discovery verified' +
  (localOnly ? ' locally' : ' against the hosted governor'),
)
