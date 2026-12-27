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
