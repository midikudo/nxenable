-- Read-only permission and schema checks after applying the R1.5A migration.
select 'Activity RLS' as check_name, relrowsecurity as passed
from pg_class where oid='public.hub_lead_activities'::regclass
union all
select 'Activity ACL',not has_table_privilege('anon','public.hub_lead_activities','SELECT,INSERT,UPDATE,DELETE')
 and not has_table_privilege('authenticated','public.hub_lead_activities','SELECT,INSERT,UPDATE,DELETE')
 and has_table_privilege('service_role','public.hub_lead_activities','SELECT')
 and has_table_privilege('service_role','public.hub_lead_activities','INSERT')
union all
select 'CRM RPC ACL',not has_function_privilege('anon','public.hub_crm_convert(uuid,uuid)','EXECUTE')
 and not has_function_privilege('authenticated','public.hub_crm_convert(uuid,uuid)','EXECUTE')
 and not has_function_privilege('anon','public.hub_crm_followup(uuid,date,text)','EXECUTE')
 and not has_function_privilege('authenticated','public.hub_crm_followup(uuid,date,text)','EXECUTE')
 and has_function_privilege('service_role','public.hub_crm_convert(uuid,uuid)','EXECUTE')
 and has_function_privilege('service_role','public.hub_crm_followup(uuid,date,text)','EXECUTE')
union all
select 'Lead CRM columns',count(*)=2 from information_schema.columns
where table_schema='public' and table_name='leads' and column_name in ('customer_record_id','follow_up_date');
