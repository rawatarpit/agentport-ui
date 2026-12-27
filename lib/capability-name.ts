export function isCapabilityPath(path: unknown): path is string {
  return typeof path === 'string' && path.startsWith('/') && !path.startsWith('//') && path.length <= 512
    && !/[?#\\\s]|:\/\/|(?:^|\/)\.\.?($|\/)|%(?:2e|2f|5c|3f|23|25)/i.test(path)
}

export function suggestCapabilityName(method: string, path: string): string {
  const words = path.trim().split(/[^a-zA-Z0-9]+/).filter(word => word && word.toLowerCase() !== 'api')
  if (!words.length) return ''
  const prefix = ({ GET: 'get', HEAD: 'check', POST: 'create', PUT: 'replace', PATCH: 'update', DELETE: 'delete' } as Record<string, string>)[method]
  if (!prefix) return ''
  return (prefix + words.map(word => word[0].toUpperCase() + word.slice(1)).join('')).slice(0, 64)
}
