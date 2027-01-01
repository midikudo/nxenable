-- Run after supabase-schema.sql. No seed customer data or credentials.
begin;
alter table public.leads enable row level security;
revoke all on public.leads from anon, authenticated;
grant select, insert, update, delete on public.leads to service_role;
create table if not exists public.hub_records (
 id uuid primary key default gen_random_uuid(),
 kind text not null check (kind in ('customer','project','document','finance','landing')),
 title text not null check (length(title) between 1 and 200),
 status text not null,
 data jsonb not null default '{}'::jsonb,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create index if not exists hub_records_kind_idx on public.hub_records(kind,updated_at desc);
create unique index if not exists hub_landing_singleton on public.hub_records(kind) where kind='landing';
create table if not exists public.hub_shares (
 token_hash text primary key,
 record_id uuid not null references public.hub_records(id) on delete cascade,
 snapshot jsonb not null,
 expires_at timestamptz not null,
 created_at timestamptz not null default now()
);
alter table public.hub_shares add column if not exists attachments jsonb not null default '[]'::jsonb;
create table if not exists public.hub_attachments (
 id uuid primary key default gen_random_uuid(),
 record_id uuid not null references public.hub_records(id) on delete restrict,
 filename text not null,
 object_path text not null unique,
 bytes integer not null check (bytes between 1 and 3000000),
 created_at timestamptz not null default now()
);
alter table public.hub_attachments enable row level security;
revoke all on public.hub_attachments from anon,authenticated;
grant select,insert,update,delete on public.hub_attachments to service_role;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('nxenable-private-docs','nxenable-private-docs',false,3000000,array['application/pdf'])
on conflict(id) do update set public=false,file_size_limit=3000000,allowed_mime_types=array['application/pdf'];
-- Restrictive policies protect this bucket even if another permissive policy
-- grants anon/authenticated users access to storage.objects elsewhere.
-- Hosted Supabase owns storage.objects and enables RLS itself. Do not ALTER it.
-- Fail closed if a self-hosted or unusual environment has disabled RLS.
do $storage_guard$
begin
 if not exists (
  select 1 from pg_class c join pg_namespace n on n.oid=c.relnamespace
  where n.nspname='storage' and c.relname='objects' and c.relrowsecurity
 ) then
  raise exception 'Storage RLS is not enabled; contact the storage schema administrator';
 end if;
end;
$storage_guard$;
drop policy if exists nxhub_private_docs_deny_direct on storage.objects;
create policy nxhub_private_docs_deny_direct on storage.objects
 as restrictive for all to anon, authenticated
 using (bucket_id <> 'nxenable-private-docs')
 with check (bucket_id <> 'nxenable-private-docs');
create index if not exists hub_attachments_record_idx on public.hub_attachments(record_id);
create index if not exists hub_share_record_idx on public.hub_shares(record_id);
alter table public.hub_records enable row level security;
alter table public.hub_shares enable row level security;
revoke all on public.hub_records, public.hub_shares from anon, authenticated;
grant select, insert, update, delete on public.hub_records, public.hub_shares to service_role;
create or replace function public.hub_revoke_void_document() returns trigger language plpgsql security invoker set search_path=public as $hub_revoke$
begin
 if new.kind='document' and new.status<>'ISSUED' then
  delete from public.hub_shares where record_id=new.id;
 end if;
 return new;
end;
$hub_revoke$;
drop trigger if exists hub_revoke_void on public.hub_records;
create trigger hub_revoke_void after update of status on public.hub_records for each row execute function public.hub_revoke_void_document();
commit;
