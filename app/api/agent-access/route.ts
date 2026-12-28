import { normaliseWorkerUrl } from '@/lib/install-package'
import { guardStateChange } from '@/lib/request-guard'
import { createAdminClient } from '@/lib/supabase/admin'
import { canManageWorkspace } from '@/lib/tenant'
import { resolveRequestTenant, tenantRefusalResponse } from '@/lib/tenant-server'

export const dynamic = 'force-dynamic'
const reply = (data: object, status = 200) => Response.json(data, { status, headers: { 'Cache-Control': 'private, no-store' } })
const unavailable = () => reply({ reason: 'Could not verify agent access. Refresh before continuing.' }, 503)

async function manager() {
  const { active, supabase, userId } = await resolveRequestTenant()
  if (active.status !== 'active' || !userId) return tenantRefusalResponse(active)
  if (!canManageWorkspace(active.membership.role)) return reply({ reason: 'Only owners and admins manage agent access.' }, 403)
  const tenantId = active.tenantId
  const { data: role, error } = await supabase.rpc('agentport_tenant_role', { target_tenant: tenantId })
  if (error || !canManageWorkspace(role)) return reply({ reason: 'Workspace permission could not be verified.' }, 403)
  return { supabase, tenantId }
}

async function current(tenantId: string) {
  const db = createAdminClient()
  const runtime = await db.from('tenant_runtime').select('active_config_version,status').eq('tenant_id', tenantId).maybeSingle()
  if (runtime.error) return null
  const version = runtime.data?.active_config_version
  if (!version || runtime.data?.status !== 'active') return { version: null, capabilities: [] }
  const row = await db.from('tenant_config_versions').select('capabilities').eq('tenant_id', tenantId).eq('version', version).single()
  if (row.error || !Array.isArray(row.data.capabilities)) return null
  const capabilities = row.data.capabilities.filter(cap => typeof cap?.name === 'string'
    && /^[A-Za-z][A-Za-z0-9_]{2,63}$/.test(cap.name) && (cap.kind === 'read' || cap.kind === 'write'))
    .map(cap => ({ name: cap.name, kind: cap.kind, path: cap.path, method: cap.method,
      requiresApproval: cap.requiresApproval === true }))
  return { version, capabilities }
}

export async function GET() {
  const caller = await manager()
  if (caller instanceof Response) return caller
  const { tenantId, supabase } = caller
  const worker = normaliseWorkerUrl(process.env.AGENTPORT_WORKER_URL ?? '', tenantId)
  const [config, grants] = await Promise.all([current(tenantId), supabase.from('agent_credentials')
    .select('credential_id,agent_label,scopes,expires_at').eq('tenant_id', tenantId)
    .is('revoked_at', null).gt('expires_at', new Date().toISOString()).order('issued_at', { ascending: false })])
  if (!config || grants.error || !worker.ok) return unavailable()
  return reply({ tenantId, ...config, grants: grants.data, mcp: worker.url + '/mcp' })
}

export async function POST(req: Request) {
  const blocked = guardStateChange(req, 'agent-access:write')
  if (blocked) return blocked
  const caller = await manager()
  if (caller instanceof Response) return caller
  const { tenantId, supabase } = caller
  const body = await req.json().catch(() => null) as Record<string, unknown> | null
  if (body?.tenantId !== tenantId) return reply({ reason: 'Your workspace changed. Reload before continuing.' }, 409)
  let payload: Record<string, unknown>
  if (body?.action === 'revoke' && typeof body.id === 'string' && /^[a-f0-9-]{36}$/i.test(body.id)) {
    payload = { action: 'revoke', tenantId, credentialId: body.id }
  } else if (body?.action === 'issue' && typeof body.name === 'string' && typeof body.label === 'string'
    && /^[A-Za-z0-9][A-Za-z0-9 ._-]{0,59}$/.test(body.label) && typeof body.days === 'number'
    && Number.isInteger(body.days) && body.days >= 1 && body.days <= 30) {
    const config = await current(tenantId)
    if (!config || config.version !== body.version || !config.capabilities.some(cap => cap.name === body.name)) {
      return reply({ reason: 'The published capability changed. Reload before granting access.' }, 409)
    }
    payload = { action: 'issue', tenantId, scopes: ['capability:' + body.name], agentLabel: body.label,
      expiresInDays: body.days, integrationRef: 'agentport.dashboard.v.' + config.version }
  } else return reply({ reason: 'Choose one published capability, a label and an expiry of 1–30 days.' }, 422)

  const { data: { session } } = await supabase.auth.getSession()
  if (!session) return reply({ reason: 'Sign in again.' }, 401)
  const base = (process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL ?? '').trim().replace(/\/$/, '')
  if (!base) return unavailable()
  try {
    const res = await fetch(base + '/functions/v1/agentport-credentials', {
      method: 'POST', redirect: 'error', cache: 'no-store',
      headers: { authorization: 'Bearer ' + session.access_token, 'content-type': 'application/json' },
      body: JSON.stringify(payload),
    })
    if (!res.ok) return reply({ reason: 'The credential service declined this request. Check the workspace and try again.' }, res.status)
    const data = await res.json()
    if (!data.ok) return unavailable()
    if (payload.action === 'revoke') return data.revoked === true && data.credentialId === payload.credentialId
      ? reply({ revoked: true }) : unavailable()
    if (data.tenantId !== tenantId) return unavailable()
    if (typeof data.secret !== 'string' || typeof data.credentialId !== 'string') return unavailable()
    return reply({ id: data.credentialId, expiresAt: data.expiresAt, secret: data.secret }, 201)
  } catch {
    return unavailable()
  }
}
