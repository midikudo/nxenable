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
create index if not exists hub_share_record_idx on public.hub_shares(record_id);
alter table public.hub_records enable row level security;
alter table public.hub_shares enable row level security;
revoke all on public.hub_records, public.hub_shares from anon, authenticated;
grant select, insert, update, delete on public.hub_records, public.hub_shares to service_role;
create or replace function public.hub_revoke_void_document() returns trigger language plpgsql security invoker set search_path=public as $
begin
 if new.kind='document' and new.status<>'ISSUED' then
  delete from public.hub_shares where record_id=new.id;
 end if;
 return new;
end;
$;
drop trigger if exists hub_revoke_void on public.hub_records;
create trigger hub_revoke_void after update of status on public.hub_records for each row execute function public.hub_revoke_void_document();
commit;
