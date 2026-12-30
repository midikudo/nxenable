-- Run with the Supabase SQL Editor after BOTH migrations. Read-only.
-- All rows must be true. No customer data is selected.
select 'tables and RLS enabled' as check_name,
 (select count(*)=4 from pg_class c join pg_namespace n on n.oid=c.relnamespace
 where n.nspname='public' and c.relname in ('leads','hub_records','hub_shares','hub_attachments') and c.relrowsecurity) as passed
union all
select 'anon/authenticated no direct table privileges', not exists (
 select 1 from (values ('leads'),('hub_records'),('hub_shares'),('hub_attachments')) t(name)
 cross join (values ('anon'),('authenticated')) r(role)
 cross join (values ('SELECT'),('INSERT'),('UPDATE'),('DELETE'),('TRUNCATE'),('REFERENCES'),('TRIGGER')) p(priv)
 where has_table_privilege(r.role,'public.'||t.name,p.priv)
)
union all
select 'private PDF bucket', exists(select 1 from storage.buckets where id='nxenable-private-docs' and not public and file_size_limit=3000000 and allowed_mime_types=array['application/pdf']::text[])
union all
select 'storage objects RLS enabled', exists(select 1 from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='storage' and c.relname='objects' and c.relrowsecurity)
union all
select 'storage restrictive deny policy', exists(select 1 from pg_policies where schemaname='storage' and tablename='objects' and policyname='nxhub_private_docs_deny_direct' and permissive='RESTRICTIVE' and cmd='ALL' and roles @> array['anon','authenticated']::name[])
union all
select 'share revoke trigger enabled', exists(select 1 from pg_trigger where tgrelid='public.hub_records'::regclass and tgname='hub_revoke_void' and tgenabled in ('O','A'))
union all
select 'service role has required privileges', not exists (
 select 1 from (values ('leads'),('hub_records'),('hub_shares'),('hub_attachments')) t(name)
 cross join (values ('SELECT'),('INSERT'),('UPDATE'),('DELETE')) p(priv)
 where not has_table_privilege('service_role','public.'||t.name,p.priv)
);
