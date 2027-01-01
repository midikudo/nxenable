-- Run on UAT database only, after migration. All synthetic rows roll back.
begin;
do $test$
declare
 v_lead uuid := gen_random_uuid();
 other_lead uuid := gen_random_uuid();
 lost_lead uuid := gen_random_uuid();
 customer_id uuid;
 repeat_id uuid;
 linked_id uuid;
begin
 insert into public.leads(id,name,email,message,status) values
 (v_lead,'UAT-R15A CRM','r15a@example.com','CRM test','NEW'),
 (other_lead,'UAT-R15A existing','r15a-existing@example.com','CRM test','QUALIFIED'),
 (lost_lead,'UAT-R15A lost','r15a-lost@example.com','CRM test','LOST');
 if not public.hub_crm_followup(v_lead,'2027-01-05','UAT note') then raise exception 'follow-up failed'; end if;
 if not exists(select 1 from public.leads where id=v_lead and follow_up_date='2027-01-05') then raise exception 'date not saved'; end if;
 if (select count(*) from public.hub_lead_activities where hub_lead_activities.lead_id=v_lead and note='UAT note')<>1 then raise exception 'note not saved'; end if;
 customer_id:=public.hub_crm_convert(v_lead,null);
 if customer_id is null then raise exception 'conversion failed'; end if;
 repeat_id:=public.hub_crm_convert(v_lead,null);
 if repeat_id is distinct from customer_id then raise exception 'conversion not idempotent'; end if;
 if not exists(select 1 from public.leads where id=v_lead and status='WON' and customer_record_id=customer_id and follow_up_date is null) then raise exception 'lead not linked'; end if;
 if (select count(*) from public.hub_records where kind='customer' and title='UAT-R15A CRM' and data->>'email'='r15a@example.com')<>1 then raise exception 'duplicate customer'; end if;
 linked_id:=public.hub_crm_convert(other_lead,customer_id);
 if linked_id is distinct from customer_id then raise exception 'existing customer link failed'; end if;
 if public.hub_crm_convert(lost_lead,null) is not null then raise exception 'lost conversion should be rejected'; end if;
 raise notice 'EXNABLE_R15A_CRM_DB_PASS';
end;
$test$;
rollback;
