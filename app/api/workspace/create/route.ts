import { guardStateChange } from '@/lib/request-guard'
import { resolveRequestTenant, writeSelectedTenantId } from '@/lib/tenant-server'
import { normaliseSelectedTenantId } from '@/lib/tenant'

export async function POST(req: Request) {
  const guarded = guardStateChange(req, 'auth:signup')
  if (guarded) return guarded
  const tenant = await resolveRequestTenant()
  if (!tenant.userId) return Response.json({ reason: 'Sign in first.' }, { status: 401 })
  const existing = Response.json({ reason: 'A workspace already exists. Reload to open it.' }, { status: 409 })
  if (tenant.memberships.length) return existing

  const body = await req.json().catch(() => null)
  const name = typeof body?.businessName === 'string' ? body.businessName.trim() : ''
  if (!name || name.length > 120 || Object.keys(body).length !== 1) {
    return Response.json({ reason: 'Enter a business name up to 120 characters.' }, { status: 400 })
  }

  const { data, error } = await tenant.supabase.rpc('agentport_create_first_workspace', { p_name: name })
  if (error?.code === '22023') {
    return Response.json({ reason: 'Enter a valid business name.' }, { status: 400 })
  }
  if (error?.code === '23505') return existing
  if (error?.code === '42501') {
    return Response.json({ reason: 'A verified account is required to create a workspace.' }, { status: 403 })
  }
  const tenantId = normaliseSelectedTenantId(data)
  if (error || !tenantId) {
    return Response.json({ reason: 'Could not create the workspace. Reload and try again.' }, { status: 503 })
  }
  writeSelectedTenantId(tenantId)
  return Response.json({ status: 'ok' }, { status: 201 })
}
