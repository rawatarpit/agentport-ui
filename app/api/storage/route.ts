import { guardStateChange } from '@/lib/request-guard'
import { resolveRequestTenant, tenantRefusalResponse } from '@/lib/tenant-server'
import { canManageWorkspace } from '@/lib/tenant'
import { publicObjectUrl, verifyObject } from '@/lib/storage-source'
import { createAdminClient } from '@/lib/supabase/admin'

export const dynamic = 'force-dynamic'

async function manager() {
  const { active, supabase, userId } = await resolveRequestTenant()
  if (active.status !== 'active' || !userId) return tenantRefusalResponse(active)
  if (!canManageWorkspace(active.membership.role)) return Response.json({ reason: 'Only owners and admins manage storage.' }, { status: 403 })
  const { data, error } = await supabase.rpc('agentport_tenant_role', { target_tenant: active.tenantId })
  if (error || !canManageWorkspace(data)) return Response.json({ reason: 'Storage access could not be verified.' }, { status: 403 })
  return { tenantId: active.tenantId, supabase, userId }
}

const fields = 'id,provider,bucket,location,object_path,verified_at'

export async function GET() {
  const caller = await manager()
  if (caller instanceof Response) return caller
  const { data, error } = await caller.supabase.from('tenant_storage_sources')
    .select(fields).eq('tenant_id', caller.tenantId).order('verified_at', { ascending: false })
  if (error) return Response.json({ reason: 'Storage could not be loaded.' }, { status: 503 })
  return Response.json({ sources: data }, { headers: { 'Cache-Control': 'private, no-store' } })
}

export async function POST(req: Request) {
  const blocked = guardStateChange(req, 'storage:write')
  if (blocked) return blocked
  const caller = await manager()
  if (caller instanceof Response) return caller
  const object = publicObjectUrl(await req.json().catch(() => null))
  if (!object) return Response.json({ reason: 'Check the bucket, region or project reference, and public file path.' }, { status: 400 })
  if (!await verifyObject(object.source)) return Response.json({ reason: 'The file could not be verified. Check the path and public read access.' }, { status: 422 })
  const { data, error } = await createAdminClient().rpc('agentport_register_storage', {
    actor: caller.userId, workspace: caller.tenantId, source_provider: object.source.provider,
    source_bucket: object.source.bucket, source_location: object.source.location, source_path: object.source.object_path,
  }).select(fields).single()
  if (error?.code === '42501') return Response.json({ reason: 'Storage permission changed. Refresh your workspace.' }, { status: 403 })
  if (error?.code === '23505') return Response.json({ reason: 'This bucket is already connected.' }, { status: 409 })
  if (error) return Response.json({ reason: 'Storage could not be saved.' }, { status: 503 })
  return Response.json({ source: data }, { status: 201 })
}

export async function DELETE(req: Request) {
  const blocked = guardStateChange(req, 'storage:write')
  if (blocked) return blocked
  const caller = await manager()
  if (caller instanceof Response) return caller
  const id = new URL(req.url).searchParams.get('id')
  if (!id || !/^[a-f0-9-]{36}$/i.test(id)) return Response.json({ reason: 'Invalid connection ID.' }, { status: 400 })
  const { data, error } = await caller.supabase.from('tenant_storage_sources')
    .delete().eq('tenant_id', caller.tenantId).eq('id', id).select('id').maybeSingle()
  if (error || !data) return Response.json({ reason: 'Could not remove this connection.' }, { status: 409 })
  return Response.json({ removed: true })
}
