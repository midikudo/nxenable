export const kinds = ['customer','project','document','finance','landing'] as const;
export type Kind = typeof kinds[number];
export type Fields = Record<string,string>;
export type HubRecord = {id:string;kind:Kind;title:string;status:string;data:Fields;updated_at:string;created_at:string};
export const states: Record<Kind,readonly string[]> = {
 customer:['ACTIVE','PROSPECT','INACTIVE'], project:['PLANNED','IN_PROGRESS','UAT','DELIVERED','CANCELLED'],
 document:['DRAFT','ISSUED','VOID'],finance:['PENDING','PAID','CANCELLED'], landing:['DRAFT','PUBLISHED']
};
export const leadStates = ['NEW','CONTACTED','QUALIFIED','PROPOSAL','WON','LOST','SPAM'];
export const docTypes = ['ใบเสนอราคา','สัญญาจ้าง','ใบแจ้งหนี้','ใบรับเงิน','Company Profile','เอกสารส่งมอบ','NDA','อื่น ๆ'];
export const fields:Record<Kind,readonly string[]> = {
 customer:['company','email','phone','line','notes'],
 project:['customer','budget','deadline','notes'],
 document:['type','number','customer','issuer','date','amount','body'],
 finance:['type','customer','amount','date','notes'],
 landing:['heroTh','heroEn','descriptionTh','descriptionEn','ctaTh','ctaEn','sections','published']
};
export const defaultLanding:Fields = {
 heroTh:'สร้างสิ่งที่เป็นไปได้.',heroEn:"Enable What’s Next.", descriptionTh:'Custom Software, Web & Mobile Application, Business Platform และ AI & Automation เพื่อธุรกิจที่ฉลาดและเชื่อมต่อมากขึ้น',
 descriptionEn:'Custom software, web & mobile applications, business platforms, and AI & automation for a smarter, more connected future.',
 ctaTh:'ขอใบเสนอราคา →',ctaEn:'Get a Proposal →',sections:'trust,services,solutions,process,work,why,cta'
};
export const sectionKeys=['trust','services','solutions','process','work','why','cta'];
export function validateRecord(value:unknown) {
 if (!value || typeof value!=='object' || Array.isArray(value)) throw new Error('Invalid record');
 const v=value as Record<string,unknown>; const kind=v.kind as Kind;
 if (!kinds.includes(kind)) throw new Error('Invalid kind');
 if(typeof v.title!=='string'||!v.title.trim()||v.title.length>200) throw new Error('Invalid title');
 if(typeof v.status!=='string'||!states[kind].includes(v.status)) throw new Error('Invalid status');
 if(!v.data||typeof v.data!=='object'||Array.isArray(v.data)) throw new Error('Invalid fields');
 const data:Fields={};
 for(const key of fields[kind]){
   if(key==='published') continue;
   const val=(v.data as Record<string,unknown>)[key];
   if(val===undefined) continue;
   if(typeof val!=='string'||val.length>(key==='body'?25000:key==='notes'?5000:1000)) throw new Error('Invalid field: '+key);
   data[key]=val.trim();
 }
 if(kind==='document' && (!docTypes.includes(data.type)||!data.customer||!data.issuer||!data.number||!data.date||!data.body)) throw new Error('Document requires type, number, issuer, recipient, date and body');
 if(kind==='finance'&&!['income','expense'].includes(data.type)) throw new Error('Invalid transaction type');
 for(const key of ['amount','budget']) if(data[key] && (!/^\d+(\.\d{1,2})?$/.test(data[key])||Number(data[key])>1e9)) throw new Error('Invalid amount');
 for(const key of ['date','deadline']) if(data[key]&&!/^\d{4}-\d{2}-\d{2}$/.test(data[key])) throw new Error('Invalid date');
 if(kind==='landing' && (!data.heroTh||!data.heroEn||!data.descriptionTh||!data.descriptionEn||!data.ctaTh||!data.ctaEn|| (data.sections||'').split(',').filter(Boolean).some(k=>!sectionKeys.includes(k)))) throw new Error('Invalid landing content');
 return {kind,title:v.title.trim(),status:v.status,data};
}
export function documentSnapshot(record:HubRecord){const {type,number,customer,issuer,date,amount,body}=record.data;return {title:record.title,type,number,customer,issuer,date,amount,body};}
export type Snapshot=ReturnType<typeof documentSnapshot>;
export function escapeHtml(value:string){return value.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]||c));}
export function documentHtml(d:Snapshot){
 const escape=(value:string|undefined)=>escapeHtml(value||'');
 return '<!doctype html><html lang="th"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+escape(d.title)+'</title><style>body{font:16px/1.7 system-ui,sans-serif;color:#14263c;margin:48px auto;padding:24px;max-width:760px}header{border-bottom:3px solid #2563eb;padding-bottom:18px}h1{font-size:28px}pre{white-space:pre-wrap;font:inherit}dt{font-weight:bold}dd{margin:0 0 12px}footer{border-top:1px solid #ccc;padding-top:18px}@media print{body{margin:0;max-width:none}}</style><header><strong>NXENABLE</strong><h1>'+escape(d.type)+'</h1><p>'+escape(d.title)+'</p></header><dl><dt>เลขที่ / วันที่</dt><dd>'+escape(d.number)+' / '+escape(d.date)+'</dd><dt>ผู้จัดทำ</dt><dd>'+escape(d.issuer)+'</dd><dt>ลูกค้า</dt><dd>'+escape(d.customer)+'</dd><dt>จำนวนเงิน (บาท)</dt><dd>'+escape(d.amount||'-')+'</dd></dl><pre>'+escape(d.body)+'</pre><footer>NXENABLE · Enable What’s Next.</footer></html>';
}
