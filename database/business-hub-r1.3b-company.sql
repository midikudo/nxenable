-- R1.3B: apply before deploying the updated application. No changes to existing records.
begin;
create table if not exists public.hub_company_profile (
  id smallint primary key check (id = 1),
  data jsonb not null check (jsonb_typeof(data) = 'object' and octet_length(data::text) <= 60000),
  updated_at timestamptz not null default now()
);
alter table public.hub_company_profile enable row level security;
revoke all on public.hub_company_profile from public, anon, authenticated;
grant select, insert, update on public.hub_company_profile to service_role;
commit;
