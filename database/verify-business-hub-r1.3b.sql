-- Read-only. Run after the R1.3B migration. Both rows must pass.
select 'company profile RLS enabled' as check_name,
 exists(select 1 from pg_class c join pg_namespace n on n.oid=c.relnamespace
 where n.nspname='public' and c.relname='hub_company_profile' and c.relrowsecurity) as passed
union all
select 'no direct anon/authenticated access; service role may read/write',
 not exists(
  select 1 from (values ('anon'),('authenticated')) r(role)
  cross join (values ('SELECT'),('INSERT'),('UPDATE'),('DELETE'),('TRUNCATE'),('REFERENCES'),('TRIGGER')) p(priv)
  where has_table_privilege(r.role,'public.hub_company_profile',p.priv)
 ) and has_table_privilege('service_role','public.hub_company_profile','SELECT')
 and has_table_privilege('service_role','public.hub_company_profile','INSERT')
 and has_table_privilege('service_role','public.hub_company_profile','UPDATE');
