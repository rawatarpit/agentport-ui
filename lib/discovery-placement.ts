import type { InstallFile, PublishTarget } from '@/lib/install-package'

const ACCESS_PATH = '/.well-known/agent-access.html'
const FOOTER_LINK = `<a href="${ACCESS_PATH}">Agent access via AgentPort</a>`
const HEAD_LINK = `<link rel="help" href="${ACCESS_PATH}" title="AI agent access" />`

export function discoverySourcePaths(paths: string[], target: PublishTarget): string[] {
  const root = target.root ? `${target.root}/` : ''
  const candidates: string[] = target.serverRoutes === 'next-app'
    ? ['app/layout.tsx', 'app/layout.jsx', 'src/app/layout.tsx', 'src/app/layout.jsx']
    : target.framework === 'next'
      ? ['pages/_document.tsx', 'pages/_document.jsx', 'src/pages/_document.tsx', 'src/pages/_document.jsx']
      : target.framework === 'remix'
        ? ['app/root.tsx', 'app/root.jsx']
        : target.framework === 'sveltekit'
          ? ['src/app.html']
          : target.framework === 'astro'
            ? ['src/layouts/Layout.astro', 'src/layouts/BaseLayout.astro']
            : ['index.html', 'public/index.html']
  const layouts = candidates.map((path) => root + path).filter((path) => paths.includes(path))
  const footers = paths.filter((path) =>
    path.startsWith(root) &&
    /(?:^|\/)[^/]*footer[^/]*\.(?:tsx|jsx|astro|html)$/i.test(path) &&
    !path.includes('/node_modules/'),
  ).slice(0, 8)
  return [...new Set([...layouts, ...footers])]
}

export function placeVisibleDiscovery(
  target: PublishTarget,
  siteFiles: InstallFile[],
): { ok: true; file: InstallFile | null } | { ok: false; reason: string } {
  const sourcePaths = discoverySourcePaths(siteFiles.map((file) => file.path), target)
    .filter((path) => !/(?:^|\/)[^/]*footer[^/]*\.(?:tsx|jsx|astro|html)$/i.test(path))
  const layout = sourcePaths.map((path) => siteFiles.find((file) => file.path === path))
    .find((file) => file &&
      (file.content.match(/<html(?:\s|>)/gi) ?? []).length === 1 &&
      (file.content.match(/<body(?:\s|>)/gi) ?? []).length === 1 &&
      (file.content.match(/<\/body\s*>/gi) ?? []).length === 1 &&
      (file.content.match(/<\/html\s*>/gi) ?? []).length === 1 &&
      !/(?:\/\*[\s\S]*?<\/body\s*>[\s\S]*?\*\/|<!--[\s\S]*?<\/body\s*>[\s\S]*?-->)/i.test(file.content) &&
      !/`(?:\\.|[^`])*<\/body\s*>(?:\\.|[^`])*`/i.test(file.content) &&
      (/\.(tsx|jsx)$/.test(file.path) ? /^\s*<\/body>\s*$/m.test(file.content) : true))
  if (!layout) {
    return {
      ok: false,
      reason: 'Could not find a server-rendered root HTML layout to place the AgentPort footer link. Add one or use a supported site layout before opening the install PR.',
    }
  }

  const jsx = /\.(tsx|jsx)$/.test(layout.path)
  const footer = jsx
    ? `\n        {/* agentport:discovery */}\n        <footer data-agentport-discovery="" style={{ padding: '1rem', textAlign: 'center' }}>\n          ${FOOTER_LINK}\n        </footer>\n      `
    : `\n    <!-- agentport:discovery -->\n    <footer data-agentport-discovery style="padding:1rem;text-align:center">${FOOTER_LINK}</footer>\n  `
  if (layout.content.includes('data-agentport-discovery') || layout.content.includes('agentport:discovery')) {
    const blockAt = layout.content.indexOf(footer.trim())
    const tagAt = layout.content.indexOf('<footer data-agentport-discovery', blockAt)
    const bodyAt = layout.content.search(/<body(?:\s|>)/i)
    const bodyEnd = layout.content.search(/<\/body\s*>/i)
    const hidden = [
      /`(?:\\.|[^`])*`/g,
      /\/\*[\s\S]*?\*\//g,
      /<!--[\s\S]*?-->/g,
    ].some((pattern) => [...layout.content.matchAll(pattern)]
      .some((match) => tagAt >= match.index! && tagAt < match.index! + match[0].length))
    if (blockAt >= 0 && tagAt > bodyAt && tagAt < bodyEnd && !hidden) {
      return { ok: true, file: null }
    }
    return { ok: false, reason: 'An AgentPort footer marker exists without its complete link. Review the site layout before updating the install PR.' }
  }
  let content = layout.content.replace(/<\/body\s*>/i, footer + '</body>')
  if (/<\/head\s*>/i.test(content)) {
    content = content.replace(/<\/head\s*>/i, `  ${HEAD_LINK}\n</head>`)
  }
  return { ok: true, file: { path: layout.path, content } }
}
