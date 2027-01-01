import { guardStateChange } from '@/lib/request-guard'
import { resolveRequestTenant, tenantRefusalResponse } from '@/lib/tenant-server'
import { canManageWorkspace } from '@/lib/tenant'
import {
  documentId, documentRoute, parseDocumentLink, publicObjectUrl, verifyObject,
  type PublicDocument, type StorageSource,
} from '@/lib/storage-source'
import { createAdminClient } from '@/lib/supabase/admin'
import { getDraftDb, putDraftDb } from '@/lib/durable-store'
import { validateCapabilities } from '@/lib/golive'
import { activeVersionFromRow } from '@/lib/publish-state'
import { normaliseWorkerUrl } from '@/lib/install-package'

export const dynamic = 'force-dynamic'

async function manager() {
  const { active, supabase, userId } = await resolveRequestTenant()
  if (active.status !== 'active' || !userId) return tenantRefusalResponse(active)
  if (!canManageWorkspace(active.membership.role)) return Response.json({ reason: 'Only owners and admins manage storage.' }, { status: 403 })
  const { data, error } = await supabase.rpc('agentport_tenant_role', { target_tenant: active.tenantId })
  if (error || !canManageWorkspace(data)) return Response.json({ reason: 'Storage access could not be verified.' }, { status: 403 })
  return { tenantId: active.tenantId, supabase, userId }
}

type Manager = Exclude<Awaited<ReturnType<typeof manager>>, Response>
type Source = PublicDocument & { verified_at: string }
const fields = 'id,provider,bucket,location,object_path,verified_at'

async function draftFor(tenantId: string) {
  const draft = await getDraftDb(tenantId, 'capabilities', true)
  const parsed = validateCapabilities(draft?.payload ?? { hidden: {}, extra: [] })
  if (!parsed.ok) throw new Error('Invalid capability draft')
  return { ...parsed.value, updatedAt: draft?.updatedAt ?? null }
}

async function appliedDocuments(tenantId: string) {
  const admin = createAdminClient()
  const { data: runtime, error } = await admin.from('tenant_runtime')
    .select('active_config_version').eq('tenant_id', tenantId).maybeSingle()
  const version = activeVersionFromRow(runtime)
  if (error || version === undefined) return null
  if (!version) return []
  const { data: row, error: readError } = await admin.from('tenant_config_versions')
    .select('capabilities').eq('tenant_id', tenantId).eq('version', version).maybeSingle()
  if (readError || !Array.isArray(row?.capabilities)) return null
  return row.capabilities.flatMap((cap: { publicDocument?: { id?: string } }) =>
    typeof cap?.publicDocument?.id === 'string' ? [cap.publicDocument.id] : [])
}

export async function GET() {
  const caller = await manager()
  if (caller instanceof Response) return caller
  const { supabase, tenantId } = caller
  const [result, draft, applied] = await Promise.all([
    supabase.from('tenant_storage_sources').select(fields).eq('tenant_id', tenantId).order('verified_at', { ascending: false }),
    draftFor(tenantId).catch(() => null),
    appliedDocuments(tenantId).catch(() => null),
  ])
  if (result.error) return Response.json({ reason: 'Storage could not be loaded.' }, { status: 503 })
  const worker = normaliseWorkerUrl(process.env.AGENTPORT_WORKER_URL ?? '', tenantId)
  return Response.json({
    tenantId,
    sources: result.data,
    draft: draft?.extra.map(cap => documentId(cap.path)).filter(Boolean) ?? null,
    applied,
    publicIndex: worker.ok ? worker.url + '/.well-known/agent/public' : null,
  }, { headers: { 'Cache-Control': 'private, no-store' } })
}

async function register(caller: Manager, source: StorageSource) {
  if (!await verifyObject(source)) return Response.json({ reason: 'Could not verify the public file.' }, { status: 422 })
  const { data, error } = await createAdminClient().rpc('agentport_register_storage', {
    actor: caller.userId, workspace: caller.tenantId, source_provider: source.provider,
    source_bucket: source.bucket, source_location: source.location, source_path: source.object_path,
  }).select(fields).single()
  if (error?.code === '42501') return Response.json({ reason: 'Storage permission changed. Refresh your workspace.' }, { status: 403 })
  if (error?.code === '23505') return Response.json({ reason: 'This file or bucket is already registered.' }, { status: 409 })
  if (error || !data) return Response.json({ reason: 'Storage could not be saved.' }, { status: 503 })
  return data as Source
}

async function addDocuments(caller: Manager, links: unknown) {
  if (!Array.isArray(links) || !links.length || links.length > 10 ||
    links.some(link => typeof link !== 'string' || link.length > 512)) {
    return Response.json({ reason: 'Enter up to 10 public document links.' }, { status: 400 })
  }
  const files = [...new Set(links as string[])].map(parseDocumentLink)
  if (files.some(file => !file)) return Response.json({
    reason: 'Use public Supabase Storage or S3 links to Markdown, text, JSON or CSV files. Remove signed links and query strings.',
  }, { status: 400 })
  const draft = await draftFor(caller.tenantId).catch(() => null)
  if (!draft) return Response.json({ reason: 'The current draft is unavailable. Refresh before adding documents.' }, { status: 503 })
  const { data, error } = await caller.supabase.from('tenant_storage_sources').select(fields).eq('tenant_id', caller.tenantId)
  if (error || !data) return Response.json({ reason: 'Could not check existing documents.' }, { status: 503 })
  const saved = data as Source[]
  const documents = await Promise.all(files.map(async file => {
    if (!file) return null
    const url = publicObjectUrl(file)?.url
    const existing = saved.find(item => publicObjectUrl(item)?.url === url)
    if (existing) return await verifyObject(file) ? existing : null
    const result = await register(caller, file)
    return result instanceof Response ? null : result
  }))
  const failed = documents.flatMap((doc, i) => doc ? [] : [i + 1])
  const extra = [...draft.extra]
  for (const doc of documents) {
    if (doc && !extra.some(cap => documentId(cap.path) === doc.id)) {
      const route = documentRoute(doc)
      extra.push({ ...route, kind: 'read', dataClass: 'public', orderAmountExempt: false })
    }
  }
  if (extra.length !== draft.extra.length) {
    const payload = { hidden: draft.hidden, extra }
    if (!validateCapabilities(payload).ok) return Response.json({ reason: 'A document conflicts with an existing capability. Review the draft.' }, { status: 409 })
    const update = await putDraftDb(caller.tenantId, 'capabilities', payload, draft.updatedAt)
    if (!update || update === 'conflict') return Response.json({
      reason: 'The document links were saved but the draft could not be updated. Refresh and retry the same links.',
    }, { status: 409 })
  }
  return Response.json({ added: documents.length - failed.length, failed })
}

export async function POST(req: Request) {
  const blocked = guardStateChange(req, 'storage:write')
  if (blocked) return blocked
  const caller = await manager()
  if (caller instanceof Response) return caller
  const input = await req.json().catch(() => null)
  if (input?.links !== undefined) {
    if (input.tenantId !== caller.tenantId) return Response.json({ reason: 'Workspace changed. Reload before adding documents.' }, { status: 409 })
    return addDocuments(caller, input.links)
  }
  const object = publicObjectUrl(input)
  if (!object) return Response.json({ reason: 'Check the bucket, region or project reference, and public file path.' }, { status: 400 })
  const source = await register(caller, object.source)
  return source instanceof Response ? source : Response.json({ source }, { status: 201 })
}

export async function DELETE(req: Request) {
  const blocked = guardStateChange(req, 'storage:write')
  if (blocked) return blocked
  const caller = await manager()
  if (caller instanceof Response) return caller
  const params = new URL(req.url).searchParams
  const id = params.get('id')
  if (params.has('tenantId') && params.get('tenantId') !== caller.tenantId) {
    return Response.json({ reason: 'Workspace changed. Reload before removing the document.' }, { status: 409 })
  }
  if (!id || !/^[a-f0-9-]{36}$/i.test(id)) return Response.json({ reason: 'Invalid connection ID.' }, { status: 400 })
  const draft = await draftFor(caller.tenantId).catch(() => null)
  if (!draft) return Response.json({ reason: 'Could not check the draft. Retry before removing the document.' }, { status: 503 })
  const removed = draft.extra.find(cap => documentId(cap.path) === id)
  if (removed) {
    const hidden = { ...draft.hidden }
    delete hidden[removed.name]
    const update = await putDraftDb(caller.tenantId, 'capabilities', {
      hidden, extra: draft.extra.filter(cap => cap !== removed),
    }, draft.updatedAt)
    if (!update || update === 'conflict') return Response.json({ reason: 'The draft changed. Refresh and try again.' }, { status: 409 })
  }
  const { data, error } = await caller.supabase.from('tenant_storage_sources')
    .delete().eq('tenant_id', caller.tenantId).eq('id', id).select('id').maybeSingle()
  if (error || !data) return Response.json({ reason: 'Could not remove this connection.' }, { status: 409 })
  return Response.json({ removed: true })
}
