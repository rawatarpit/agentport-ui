begin;
create table public.tenant_storage_sources (
  tenant_id uuid not null references public.tenants(tenant_id) on delete cascade,
  id uuid not null default gen_random_uuid(),
  provider text not null check (provider in ('supabase','s3')),
  bucket text not null check (bucket ~ '^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$'),
  location text not null check (location ~ '^[a-z0-9-]{2,32}$'),
  object_path text not null check (length(object_path) between 1 and 256 and object_path ~ '^[a-zA-Z0-9_./-]+$'),
  verified_at timestamptz not null default now(),
  primary key (tenant_id,id),
  unique (tenant_id,provider,location,bucket)
);
alter table public.tenant_storage_sources enable row level security;
revoke all on public.tenant_storage_sources from public, anon, authenticated;
grant select, delete on public.tenant_storage_sources to authenticated;
grant select on public.tenant_storage_sources to service_role;
create function public.agentport_register_storage(
  actor uuid, workspace uuid, source_provider text, source_bucket text, source_location text, source_path text
) returns public.tenant_storage_sources
language plpgsql security definer set search_path = pg_catalog, public as $$
declare result public.tenant_storage_sources;
begin
  perform 1 from public.tenant_members
    where user_id = actor and tenant_id = workspace and role in ('owner','admin') for update;
  if not found then raise exception 'Storage manager required' using errcode = '42501'; end if;
  insert into public.tenant_storage_sources(tenant_id,provider,bucket,location,object_path)
    values(workspace,source_provider,source_bucket,source_location,source_path)
    returning * into result;
  return result;
end;
$$;
revoke all on function public.agentport_register_storage(uuid,uuid,text,text,text,text) from public, anon, authenticated;
grant execute on function public.agentport_register_storage(uuid,uuid,text,text,text,text) to service_role;
create policy storage_managers on public.tenant_storage_sources for all to authenticated
  using (public.agentport_is_tenant_member(tenant_id) and public.agentport_tenant_role(tenant_id) in ('owner','admin'))
  with check (public.agentport_is_tenant_member(tenant_id) and public.agentport_tenant_role(tenant_id) in ('owner','admin'));
-- Keep the original RPC's actor, role and policy checks. A mismatched
-- version must roll back the entire transaction, including the inventory.
create function public.agentport_apply_tenant_config_reviewed(
  p_tenant_id uuid, p_policy jsonb, p_capabilities jsonb, p_digest text,
  p_config_hash text, p_risk_tier text, p_base_url text, p_admin_name text, p_expected_version bigint
) returns bigint
language plpgsql security invoker set search_path = pg_catalog, public as $$
declare applied bigint;
begin
  applied := public.agentport_apply_tenant_config(p_tenant_id, p_policy, p_capabilities, p_digest,
    p_config_hash, p_risk_tier, p_base_url, p_admin_name);
  if applied is distinct from p_expected_version then
    raise exception 'Configuration version changed' using errcode = '40001';
  end if;
  return applied;
end;
$$;
revoke all on function public.agentport_apply_tenant_config_reviewed(uuid,jsonb,jsonb,text,text,text,text,text,bigint) from public, anon;
grant execute on function public.agentport_apply_tenant_config_reviewed(uuid,jsonb,jsonb,text,text,text,text,text,bigint) to authenticated;
commit;
