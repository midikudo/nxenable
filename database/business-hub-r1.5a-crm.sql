-- Additive migration; run only after R1.3B. R1.4A can still use the existing tables.
begin;
alter table public.leads add column if not exists follow_up_date date;
alter table public.leads add column if not exists customer_record_id uuid references public.hub_records(id) on delete restrict;
create table if not exists public.hub_lead_activities (
 id uuid primary key default gen_random_uuid(),
 lead_id uuid not null references public.leads(id) on delete cascade,
 note text not null check (char_length(btrim(note)) between 1 and 2000),
 created_at timestamptz not null default now()
);
create index if not exists hub_lead_activities_lead_idx on public.hub_lead_activities(lead_id,created_at desc);
alter table public.hub_lead_activities enable row level security;
revoke all on public.hub_lead_activities from public,anon,authenticated;
grant select,insert on public.hub_lead_activities to service_role;

create or replace function public.hub_crm_followup(p_lead uuid,p_date date,p_note text)
returns boolean language plpgsql security invoker set search_path = '' as $$
begin
 if p_note is null or char_length(btrim(p_note))>2000 then raise exception 'Invalid note'; end if;
 perform 1 from public.leads where id=p_lead for update;
 if not found then return false; end if;
 update public.leads set follow_up_date=p_date where id=p_lead;
 if btrim(p_note)<>'' then
  insert into public.hub_lead_activities(lead_id,note) values (p_lead,btrim(p_note));
 end if;
 return true;
end;
$$;

create or replace function public.hub_crm_convert(p_lead uuid,p_customer uuid default null)
returns uuid language plpgsql security invoker set search_path = '' as $$
declare
 l public.leads%rowtype;
 customer_id uuid;
begin
 select * into l from public.leads where id=p_lead for update;
 if not found then return null; end if;
 if l.customer_record_id is not null then return l.customer_record_id; end if;
 if l.status in ('LOST','SPAM') then return null; end if;
 if p_customer is not null then
  select id into customer_id from public.hub_records where id=p_customer and kind='customer' for key share;
  if not found then return null; end if;
 else
  insert into public.hub_records(kind,title,status,data)
   values('customer',l.name,'ACTIVE',jsonb_build_object('company',coalesce(l.company,''),'email',l.email,'phone',coalesce(l.phone,''),'notes',l.message))
   returning id into customer_id;
 end if;
 update public.leads set customer_record_id=customer_id,status='WON',follow_up_date=null where id=p_lead;
 insert into public.hub_lead_activities(lead_id,note) values(p_lead,'แปลง Lead เป็นลูกค้า');
 return customer_id;
end;
$$;
revoke all on function public.hub_crm_followup(uuid,date,text) from public,anon,authenticated;
revoke all on function public.hub_crm_convert(uuid,uuid) from public,anon,authenticated;
grant execute on function public.hub_crm_followup(uuid,date,text) to service_role;
grant execute on function public.hub_crm_convert(uuid,uuid) to service_role;
commit;
