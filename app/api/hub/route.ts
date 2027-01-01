import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { randomBytes } from 'node:crypto';
import { admin, allowed, allowedUser, authClient, database, cookieName, hashToken, sameOrigin } from '@/lib/hub/server';
import { defaultCompany, validateCompany, readCompany, documentCompanySnapshot } from '@/lib/hub/company';
import { validDate } from '@/lib/hub/crm';
import { validateRecord, leadStates, documentSnapshot, type HubRecord } from '@/lib/hub/model';
export const dynamic='force-dynamic';
const json=(value:unknown,status=200)=>NextResponse.json(value,{status,headers:{'Cache-Control':'no-store'}});
const fail=(message:string,status=400)=>json({error:message},status);
const uuid=(v:unknown):v is string=>typeof v==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
export async function GET(){
 try{
  if(!await admin())return fail('Unauthorized',401);
  const db=database();
  const [records,leads,company]=await Promise.all([
   db.from('hub_records').select('*').order('updated_at',{ascending:false}).limit(500),
   db.from('leads').select('id,name,company,email,phone,project_type,estimated_budget,expected_timeline,message,status,created_at,follow_up_date,customer_record_id').order('created_at',{ascending:false}).limit(500),
   db.from('hub_company_profile').select('data').eq('id',1).maybeSingle()
  ]);
  if(records.error||leads.error||company.error)return fail('Database unavailable',503);
  return json({records:records.data,leads:leads.data,company:readCompany(company.data?.data)||defaultCompany});
 }catch{return fail('Service unavailable',503);}
}
export async function POST(request:Request){
 if(!sameOrigin(request))return fail('Invalid origin',403);
 if(Number(request.headers.get('content-length')||0)>120000)return fail('Too large',413);
 let v:Record<string,unknown>;
 try{const raw=await request.text();if(raw.length>120000)return fail('Too large',413);const parsed=JSON.parse(raw);if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))return fail('Invalid payload');v=parsed;}catch{return fail('Invalid JSON');}
 try{
  if(v.action==='login'){
   if(typeof v.email!=='string'||typeof v.password!=='string'||v.password.length>1024||!allowed(v.email))return fail('Invalid credentials',401);
   const {data,error}=await authClient().auth.signInWithPassword({email:v.email,password:v.password});
   if(error||!data.session||!allowedUser(data.user))return fail('Invalid credentials',401);
   (await cookies()).set(cookieName,data.session.access_token,{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'strict',path:'/',maxAge:Math.min(data.session.expires_in,3600)});
   return json({ok:true});
  }
  if(v.action==='logout'){(await cookies()).delete(cookieName);return json({ok:true});}
  if(!await admin())return fail('Unauthorized',401);
  const db=database();
  if(v.action==='company'){
   let profile;try{profile=validateCompany(v.profile);}catch(e){return fail(e instanceof Error?e.message:'Invalid company');}
   const result=await db.from('hub_company_profile').upsert({id:1,data:profile,updated_at:new Date().toISOString()},{onConflict:'id'}).select('data').single();
   if(result.error)return fail('Company settings unavailable',503);
   return json({company:result.data.data});
  }
  if(v.action==='save'){
   let row;try{row=validateRecord(v.record);}catch(e){return fail(e instanceof Error?e.message:'Invalid record');}
   const updated={...row,updated_at:new Date().toISOString()};
   if(v.id!==undefined&&!uuid(v.id))return fail('Invalid ID');
   let result;
   if(row.kind==='landing'){
    // Draft updates preserve the previous published snapshot; only Publish replaces it.
    const current=await db.from('hub_records').select('*').eq('kind','landing').maybeSingle();
    if(current.error)return fail('Database unavailable',503);
    const published=row.status==='PUBLISHED'?JSON.stringify(row.data):current.data?.data?.published||'';
    const landing={...updated,data:{...row.data,published}};
    result=current.data?await db.from('hub_records').update(landing).eq('id',current.data.id).select().single():await db.from('hub_records').insert(landing).select().single();
   }else if(v.id){
    const existing=await db.from('hub_records').select('kind,status,data').eq('id',v.id).single();
    if(existing.error||existing.data?.kind!==row.kind)return fail('Record not found',404);
    if(row.kind==='document'){
     const profile=existing.data.status==='DRAFT'?await db.from('hub_company_profile').select('data').eq('id',1).maybeSingle():null;
     if(profile?.error)return fail('Company settings unavailable',503);
     const snapshot=documentCompanySnapshot(existing.data,readCompany(profile?.data?.data)||defaultCompany);
     if(snapshot!==undefined)updated.data.companyProfile=snapshot;
    }
    result=await db.from('hub_records').update(updated).eq('id',v.id).select().single();
   }else{
    if(row.kind==='document'){
     const profile=await db.from('hub_company_profile').select('data').eq('id',1).maybeSingle();
     if(profile.error)return fail('Company settings unavailable',503);
     updated.data.companyProfile=documentCompanySnapshot(undefined,readCompany(profile.data?.data)||defaultCompany)!;
    }
    result=await db.from('hub_records').insert(updated).select().single();
   }
   if(result.error)return fail('Save failed',503);return json({record:result.data});
  }
  if(v.action==='crm_history'){
   if(!uuid(v.id))return fail('Invalid lead');
   const r=await db.from('hub_lead_activities').select('id,note,created_at').eq('lead_id',v.id).order('created_at',{ascending:false}).limit(100);
   return r.error?fail('History unavailable',503):json({activities:r.data});
  }
  if(v.action==='crm_followup'){
   if(!uuid(v.id)||(v.date!==null&&!validDate(v.date))||typeof v.note!=='string'||v.note.length>2000)return fail('Invalid follow-up');
   const r=await db.rpc('hub_crm_followup',{p_lead:v.id,p_date:v.date,p_note:v.note.trim()});
   return r.error?fail('Follow-up unavailable',503):r.data===true?json({ok:true}):fail('Lead not found',404);
  }
  if(v.action==='crm_convert'){
   if(!uuid(v.id)||(v.customerId!==null&&!uuid(v.customerId)))return fail('Invalid lead or customer');
   const r=await db.rpc('hub_crm_convert',{p_lead:v.id,p_customer:v.customerId});
   return r.error?fail('Conversion unavailable',503):r.data?json({customerId:r.data}):fail('Lead or customer not available',409);
  }
  if(v.action==='lead'){
   if(!uuid(v.id)||typeof v.status!=='string'||!leadStates.includes(v.status))return fail('Invalid lead');
   const r=await db.from('leads').update({status:v.status}).eq('id',v.id).is('customer_record_id',null).select('id').single();
   return r.error?fail('Update failed',404):json({ok:true});
  }
  if(v.action==='share'||v.action==='revoke'){
   if(!uuid(v.id))return fail('Invalid ID');
   const {data,error}=await db.from('hub_records').select('*').eq('id',v.id).eq('kind','document').single();
   if(error||!data)return fail('Document not found',404);
   if(v.action==='revoke'){const r=await db.from('hub_shares').delete().eq('record_id',v.id);return r.error?fail('Revoke failed',503):json({ok:true});}
   if(data.status!=='ISSUED')return fail('Issue the document before sharing');
   const attachments=await db.from('hub_attachments').select('id,filename,object_path').eq('record_id',v.id);if(attachments.error)return fail('Attachment unavailable',503);
   const token=randomBytes(32).toString('base64url');
   const r=await db.from('hub_shares').insert({record_id:v.id,token_hash:hashToken(token),snapshot:documentSnapshot(data as HubRecord),attachments:attachments.data,expires_at:new Date(Date.now()+7*86400000).toISOString()});
   return r.error?fail('Share failed',503):json({path:'/share/document/'+token});
  }
  return fail('Unknown action');
 }catch{return fail('Service unavailable',503);}
}
