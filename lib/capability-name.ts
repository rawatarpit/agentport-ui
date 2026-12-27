export function isCapabilityPath(path: unknown): path is string {
  return typeof path === 'string' && path.startsWith('/') && !path.startsWith('//') && path.length <= 512
    && !/[?#\\\s]|:\/\/|(?:^|\/)\.\.?($|\/)|%(?:2e|2f|5c|3f|23|25)/i.test(path)
}

export function capabilityPathFromInput(input: string, websiteUrl: string | null): string | null {
  const value = input.trim()
  if (value.startsWith('/')) return isCapabilityPath(value) ? value : null
  if (!websiteUrl || !/^https?:\/\//i.test(value) || /[?#\\\s]/.test(value)) return null
  try {
    const url = new URL(value)
    const base = new URL(websiteUrl)
    if (url.username || url.password || url.origin !== base.origin || base.search || base.hash) return null
    const start = value.indexOf('/', value.indexOf('://') + 3)
    const raw = start < 0 ? '/' : value.slice(start)
    const prefix = base.pathname.replace(/\/+$/, '')
    if (raw !== url.pathname || !raw.startsWith(prefix + '/')) return null
    const path = raw.slice(prefix.length)
    return isCapabilityPath(path) ? path : null
  } catch {
    return null
  }
}

export function suggestCapabilityName(method: string, path: string): string {
  const words = path.trim().split(/[^a-zA-Z0-9]+/).filter(word => word && word.toLowerCase() !== 'api')
  if (!words.length) return ''
  const prefix = ({ GET: 'get', HEAD: 'check', POST: 'create', PUT: 'replace', PATCH: 'update', DELETE: 'delete' } as Record<string, string>)[method]
  if (!prefix) return ''
  return (prefix + words.map(word => word[0].toUpperCase() + word.slice(1)).join('')).slice(0, 64)
}
