export type StorageSource = {
  provider: 'supabase' | 's3'
  bucket: string
  location: string
  object_path: string
}

export function publicObjectUrl(input: unknown): { source: StorageSource; url: string } | null {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null
  const { provider, bucket, location, object_path } = input as Record<string, unknown>
  if (provider !== 'supabase' && provider !== 's3') return null
  if (typeof bucket !== 'string' || !/^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$/.test(bucket)) return null
  if (typeof location !== 'string' || !(provider === 'supabase'
    ? /^[a-z0-9]{20}$/.test(location) : /^(?:us|eu|ap|ca|sa|me|af|il|mx)-(?:north|south|east|west|central|northeast|southeast|southwest|northwest)-[1-9]$/.test(location))) return null
  if (typeof object_path !== 'string' || object_path.length > 256 || !/^[a-zA-Z0-9_./-]+$/.test(object_path)
    || object_path.split('/').some(segment => !segment || segment === '.' || segment === '..')) return null
  const base = provider === 'supabase'
    ? 'https://' + location + '.supabase.co/storage/v1/object/public/' + bucket
    : 'https://' + bucket + '.s3.' + location + '.amazonaws.com'
  return { source: { provider, bucket, location, object_path }, url: base + '/' + object_path }
}

export async function verifyObject(input: StorageSource): Promise<boolean> {
  const object = publicObjectUrl(input)
  if (!object) return false
  try {
    const response = await fetch(object.url, { method: 'HEAD', redirect: 'error', cache: 'no-store', signal: AbortSignal.timeout(6000) })
    return response.status === 200
  } catch {
    return false
  }
}

export type PublicDocument = StorageSource & { id: string }

export const documentPrefix = '/agentport/documents/'
const documentExtensions = /\.(md|txt|json|csv)$/i

export function parseDocumentLink(link: string): StorageSource | null {
  const value = link.trim()
  const supabase = value.match(/^https:\/\/([a-z0-9]{20})\.supabase\.co\/storage\/v1\/object\/public\/([^/]+)\/(.+)$/)
  const s3 = value.match(/^https:\/\/([a-z0-9-]+)\.s3\.([a-z0-9-]+)\.amazonaws\.com\/(.+)$/)
  const input = supabase
    ? { provider: 'supabase', location: supabase[1], bucket: supabase[2], object_path: supabase[3] }
    : s3 && { provider: 's3', location: s3[2], bucket: s3[1], object_path: s3[3] }
  const object = publicObjectUrl(input)
  if (!object || object.url !== value || !documentExtensions.test(object.source.object_path)) return null
  return object.source
}

export function documentRoute(document: PublicDocument) {
  const stem = document.object_path.slice(document.object_path.lastIndexOf('/') + 1).replace(/\.[^.]+$/, '')
    .replace(/[^a-zA-Z0-9]+/g, '_').slice(0, 42)
  return {
    name: 'doc_' + stem + '_' + document.id.slice(0, 8),
    method: 'GET',
    path: documentPrefix + document.id,
    kind: 'read',
    dataClass: 'public',
    autoIssue: true,
  }
}

export function documentId(path: string): string | null {
  if (!path.startsWith(documentPrefix)) return null
  const id = path.slice(documentPrefix.length)
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(id) ? id : null
}

export function matchesDocument(cap: {
  name: string; method: string; path: string; kind: string; dataClass: string; autoIssue: boolean
  backendTokenId?: string; input?: unknown; requiresApproval?: boolean
}, document: PublicDocument) {
  const route = documentRoute(document)
  return documentId(cap.path) === document.id && cap.name === route.name && cap.method === 'GET' &&
    cap.kind === 'read' && cap.dataClass === 'public' && cap.autoIssue &&
    !cap.requiresApproval && !cap.input && !cap.backendTokenId &&
    documentExtensions.test(document.object_path) && publicObjectUrl(document) !== null
}
