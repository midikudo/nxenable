import {leadStates,type HubRecord} from './model';
export type Lead = {id:string;name:string;company:string|null;email:string;phone:string|null;project_type:string|null;estimated_budget:string|null;expected_timeline:string|null;message:string;status:string;created_at:string;follow_up_date:string|null;customer_record_id:string|null};
export type Activity={id:string;note:string;created_at:string};
export const activeStages=leadStates.slice(0,4);
export const stageNames:Record<string,string>={NEW:'ลูกค้าใหม่',CONTACTED:'ติดต่อแล้ว',QUALIFIED:'ประเมินงาน',PROPOSAL:'เสนอราคา',WON:'ปิดงานได้',LOST:'ไม่สำเร็จ',SPAM:'สแปม'};
export const isActive=(l:Lead)=>activeStages.includes(l.status);
export function bangkokDate(now=new Date()){
 const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Bangkok',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);
 const get=(type:string)=>parts.find(p=>p.type===type)?.value;
 return get('year')+'-'+get('month')+'-'+get('day');
}
export function validDate(value:unknown):value is string {
 if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value)||value<'1900-01-01'||value>'9999-12-31')return false;
 const d=new Date(value+'T00:00:00Z');return !Number.isNaN(d.getTime())&&d.toISOString().slice(0,10)===value;
}
export function dueLeads(leads:Lead[],today=bangkokDate()){
 return leads.filter(l=>isActive(l)&&l.follow_up_date&&validDate(l.follow_up_date)&&l.follow_up_date<=today).sort((a,b)=>a.follow_up_date!.localeCompare(b.follow_up_date!));
}
export function dashboardData(records:HubRecord[],leads:Lead[],today=bangkokDate()){
 const months=Array.from({length:6},(_,i)=>{
  const d=new Date(today.slice(0,7)+'-01T00:00:00Z');d.setUTCMonth(d.getUTCMonth()-5+i);
  return {month:d.toISOString().slice(0,7),income:0,expense:0};
 });
 let income=0,expense=0;
 for(const r of records){
  if(r.kind!=='finance'||r.status!=='PAID')continue;
  const amount=Number(r.data.amount||0);if(!Number.isFinite(amount)||amount<0)continue;
  const m=validDate(r.data.date)?months.find(m=>m.month===r.data.date.slice(0,7)):undefined;
  if(r.data.type==='income'){income+=amount;if(m)m.income+=amount;}
  if(r.data.type==='expense'){expense+=amount;if(m)m.expense+=amount;}
 }
 return {months,income,expense,active:leads.filter(isActive).length,customers:records.filter(r=>r.kind==='customer').length,projects:records.filter(r=>r.kind==='project'&&!['DELIVERED','CANCELLED'].includes(r.status)).length,due:dueLeads(leads,today),stages:leadStates.map(status=>({status,count:leads.filter(l=>l.status===status).length}))};
}
