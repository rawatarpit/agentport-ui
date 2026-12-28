import { randomBytes } from 'node:crypto'
import { bearerToken, supportsToken, tokenBase, tokenId } from '@/lib/backend-token'
import { guardStateChange } from '@/lib/request-guard'
import { resolveRequestTenant, tenantRefusalResponse } from '@/lib/tenant-server'
import { canManageWorkspace } from '@/lib/tenant'
import { createAdminClient } from '@/lib/supabase/admin'

export const dynamic = 'force-dynamic'

function reply(data: object, status = 200) {
  return Response.json(data, { status, headers: { 'Cache-Control': 'private, no-store' } })
}

async function manager() {
  const { active, userId, supabase } = await resolveRequestTenant()
  if (active.status !== 'active' || !userId) return tenantRefusalResponse(active)
  if (!canManageWorkspace(active.membership.role)) return reply({ reason: 'Only owners and admins can manage backend tokens.' }, 403)
  const { data, error } = await supabase.rpc('agentport_tenant_role', { target_tenant: active.tenantId })
  if (error || !canManageWorkspace(data)) return reply({ reason: 'Workspace permission could not be verified.' }, 403)
  return { db: createAdminClient(), tenant: active.tenantId, actor: userId }
}

export async function GET() {
  const caller = await manager()
  if (caller instanceof Response) return caller
  const { data, error } = await caller.db.from('merchant_backend_tokens')
    .select('id,capability,method,path,base_url,created_at').eq('tenant_id', caller.tenant).order('created_at', { ascending: false })
  if (error) return reply({ reason: 'Could not check backend tokens.' }, 503)
  return reply({ bindings: data })
}

export async function POST(req: Request) {
  const blocked = guardStateChange(req, 'backend-token:write')
  if (blocked) return blocked
  const caller = await manager()
  if (caller instanceof Response) return caller
  const body = await req.json().catch(() => null) as Record<string, unknown> | null
  if (!body || typeof body.name !== 'string' || !/^[a-zA-Z][a-zA-Z0-9_]{2,63}$/.test(body.name)
    || typeof body.method !== 'string' || !['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE'].includes(body.method)
    || typeof body.path !== 'string' || !supportsToken(body.path)
    || typeof body.base !== 'string' || !tokenBase.test(body.base)) {
    return reply({ reason: 'Choose a saved capability with a fixed HTTPS endpoint.' }, 422)
  }
  const generated = body.mode === 'generate'
  const token = generated ? `ap_backend_${randomBytes(32).toString('base64url')}` : body.token
  if ((!generated && body.mode !== 'import') || typeof token !== 'string' || !bearerToken.test(token)) {
    return reply({ reason: 'Enter the token only, without “Bearer”. Use 16–4096 characters and no spaces.' }, 422)
  }
  const { data, error } = await caller.db.rpc('agentport_store_backend_token', {
    p_tenant_id: caller.tenant, p_actor: caller.actor, p_capability: body.name, p_base_url: body.base,
    p_method: body.method, p_path: body.path, p_token: token,
  })
  if (error?.code === '42501') return reply({ reason: 'Workspace permission changed.' }, 403)
  if (error?.code === '40001') return reply({ reason: 'Save this scoped capability first, then reconnect the token.' }, 409)
  if (error || typeof data !== 'string' || !tokenId.test(data)) return reply({ reason: 'Could not store the backend token.' }, 503)
  return reply({ id: data, ...(generated ? { token } : {}) }, 201)
}

export async function DELETE(req: Request) {
  const blocked = guardStateChange(req, 'backend-token:write')
  if (blocked) return blocked
  const caller = await manager()
  if (caller instanceof Response) return caller
  const id = new URL(req.url).searchParams.get('id')
  if (!id || !tokenId.test(id)) return reply({ reason: 'Invalid token reference.' }, 422)
  const { data, error } = await caller.db.rpc('agentport_revoke_backend_token', {
    p_tenant_id: caller.tenant, p_actor: caller.actor, p_id: id,
  })
  if (error?.code === '42501') return reply({ reason: 'Workspace permission changed.' }, 403)
  if (error) return reply({ reason: 'Could not revoke the backend token.' }, 503)
  return reply({ revoked: data === true })
}
