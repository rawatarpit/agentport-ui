export type ConsoleNavItem = {
  href: string
  label: string
  hint: string
}

export type ConsoleNavGroup = {
  id: string
  label: string
  items: ConsoleNavItem[]
  shortcuts?: string[]
}

// Each group's first route is its landing page. Other routes stay available
// through contextual links, even when they are absent from the sidebar.
export const CONSOLE_NAV: ConsoleNavGroup[] = [
  {
    id: 'overview',
    label: 'Overview',
    items: [
      { href: '/', label: 'Overview', hint: 'Workspace status and next steps' },
      { href: '/marketing-analytics', label: 'Demand & conversion', hint: 'Request totals' },
      { href: '/agent-analytics', label: 'Agent analytics', hint: 'Agent-level counts' },
    ],
  },
  {
    id: 'activity',
    label: 'Activity',
    items: [
      { href: '/activity', label: 'Activity', hint: 'Search decisions and review held requests' },
      { href: '/approvals', label: 'Approvals', hint: 'Held requests and review references' },
      { href: '/ledger', label: 'Ledger', hint: 'Decision records' },
    ],
  },
  {
    id: 'access',
    label: 'Agent access',
    shortcuts: ['/capabilities', '/rules', '/policies', '/storage', '/business', '/map', '/permissions', '/identity'],
    items: [
      { href: '/capabilities', label: 'Capabilities', hint: 'Manage capabilities and agent credentials' },
      { href: '/rules', label: 'Rules', hint: 'Draft allow, hold and refuse rules' },
      { href: '/policies', label: 'Limits & stop', hint: 'Applied limits and emergency stop' },
      { href: '/storage', label: 'Documents', hint: 'Publish public documents from Supabase Storage or S3' },
      { href: '/business', label: 'Business information', hint: 'Edit public descriptions and links' },
      { href: '/map', label: 'Map routes', hint: 'Find candidate operations' },
      { href: '/permissions', label: 'Permissions', hint: 'Read and write inventory' },
      { href: '/identity', label: 'User sessions', hint: 'Verifier and delegated scopes' },
    ],
  },
  {
    id: 'changes',
    label: 'Changes',
    shortcuts: ['/go-live', '/setup', '/connect', '/install'],
    items: [
      { href: '/go-live', label: 'Launch & verify', hint: 'Review, publish and verify changes' },
      { href: '/setup', label: 'Setup', hint: 'Business answers and ceilings' },
      { href: '/connect', label: 'Connect', hint: 'Installation diagnostics' },
      { href: '/install', label: 'Install', hint: 'Installation package and PR state' },
    ],
  },
  {
    id: 'evidence',
    label: 'Evidence',
    items: [
      { href: '/proof', label: 'Evidence', hint: 'Check applied and served versions, reports and decisions' },
      { href: '/analytics', label: 'Analytics', hint: 'Capability and agent evidence' },
    ],
  },
]

const workspaceGroups: ConsoleNavGroup[] = [
  {
    id: 'workspace',
    label: 'Workspace',
    items: [{ href: '/team', label: 'Team', hint: 'Members and roles' }],
  },
  {
    id: 'research',
    label: 'Research',
    shortcuts: ['/insights', '/insights/opportunities', '/insights/readiness', '/insights/saved'],
    items: [
      { href: '/insights', label: 'Research', hint: 'Studies and reports' },
      { href: '/insights/opportunities', label: 'Opportunities', hint: 'Ranked interpretations' },
      { href: '/insights/readiness', label: 'Readiness', hint: 'Public surface scan' },
      { href: '/insights/saved', label: 'Saved reports', hint: 'Tenant-scoped snapshots' },
      { href: '/assessment', label: 'Assessment', hint: 'Website assessment' },
      { href: '/funnel', label: 'Funnel', hint: 'Acquisition milestones' },
    ],
  },
]

export const allConsoleGroups = [...CONSOLE_NAV, ...workspaceGroups]

export function itemForPath(group: ConsoleNavGroup, pathname: string): ConsoleNavItem | undefined {
  return group.items
    .filter(({ href }) => pathname === href || (href !== '/' && pathname.startsWith(href + '/')))
    .sort((a, b) => b.href.length - a.href.length)[0]
}

export function sectionForPath(pathname: string): ConsoleNavGroup {
  return allConsoleGroups.find(group => itemForPath(group, pathname)) ?? CONSOLE_NAV[0]
}

export function itemsForSection(id: string): ConsoleNavItem[] {
  return allConsoleGroups.find(group => group.id === id)?.items ?? []
}
