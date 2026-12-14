create extension if not exists pgcrypto with schema extensions;

create table if not exists public.zt3_license_admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.zt3_license_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  email text not null,
  claimed_model text not null,
  bluetooth_device_name text not null,
  bluetooth_device_id text not null,
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists zt3_license_requests_user_created_idx
  on public.zt3_license_requests (user_id, created_at desc);
create index if not exists zt3_license_requests_status_created_idx
  on public.zt3_license_requests (status, created_at desc);
create unique index if not exists zt3_license_requests_one_pending_per_device_idx
  on public.zt3_license_requests (user_id, bluetooth_device_id)
  where status = 'pending';

create table if not exists public.zt3_licenses (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null unique references public.zt3_license_requests (id),
  user_id uuid not null references auth.users (id) on delete cascade,
  bluetooth_device_id text not null,
  license_code_hash text not null unique,
  expires_at timestamptz not null,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists zt3_licenses_user_device_idx
  on public.zt3_licenses (user_id, bluetooth_device_id, expires_at);

alter table public.zt3_license_admins enable row level security;
alter table public.zt3_license_requests enable row level security;
alter table public.zt3_licenses enable row level security;

revoke all on table public.zt3_license_admins from public, anon, authenticated;
revoke all on table public.zt3_license_requests from public, anon, authenticated;
revoke all on table public.zt3_licenses from public, anon, authenticated;
grant all on table public.zt3_license_admins to service_role;
grant all on table public.zt3_license_requests to service_role;
grant all on table public.zt3_licenses to service_role;

create or replace function public.zt3_approve_license(
  p_request_id uuid,
  p_code_hash text,
  p_expires_at timestamptz
)
returns public.zt3_licenses
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_request public.zt3_license_requests;
  v_license public.zt3_licenses;
begin
  if coalesce(auth.role(), '') <> 'service_role' then
    raise exception 'service role required';
  end if;
  if p_expires_at <= now() then
    raise exception 'expiration must be in the future';
  end if;
  if length(p_code_hash) <> 64 then
    raise exception 'invalid license code hash';
  end if;

  select * into v_request
  from public.zt3_license_requests
  where id = p_request_id
  for update;

  if not found or v_request.status <> 'pending' then
    raise exception 'pending license request not found';
  end if;

  insert into public.zt3_licenses (
    request_id,
    user_id,
    bluetooth_device_id,
    license_code_hash,
    expires_at
  )
  values (
    v_request.id,
    v_request.user_id,
    v_request.bluetooth_device_id,
    p_code_hash,
    p_expires_at
  )
  returning * into v_license;

  update public.zt3_license_requests
  set status = 'approved', updated_at = now()
  where id = v_request.id;

  return v_license;
end;
$$;

create or replace function public.zt3_reject_license(p_request_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if coalesce(auth.role(), '') <> 'service_role' then
    raise exception 'service role required';
  end if;

  update public.zt3_license_requests
  set status = 'rejected', updated_at = now()
  where id = p_request_id and status = 'pending';

  if not found then
    raise exception 'pending license request not found';
  end if;
end;
$$;

create or replace function public.zt3_revoke_license(p_license_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if coalesce(auth.role(), '') <> 'service_role' then
    raise exception 'service role required';
  end if;

  update public.zt3_licenses
  set revoked_at = now()
  where id = p_license_id and revoked_at is null;

  if not found then
    raise exception 'active license not found';
  end if;
end;
$$;

revoke all on function public.zt3_approve_license(uuid, text, timestamptz) from public, anon, authenticated;
revoke all on function public.zt3_reject_license(uuid) from public, anon, authenticated;
revoke all on function public.zt3_revoke_license(uuid) from public, anon, authenticated;
grant execute on function public.zt3_approve_license(uuid, text, timestamptz) to service_role;
grant execute on function public.zt3_reject_license(uuid) to service_role;
grant execute on function public.zt3_revoke_license(uuid) to service_role;
