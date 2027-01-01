import { brandWordmarkSvg } from '../brand';
import { readCompany, validLogo } from './company';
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
export function documentSnapshot(record:HubRecord){const {type,number,customer,issuer,date,amount,body}=record.data;return {title:record.title,type,number,customer,issuer,date,amount,body,company:readCompany(record.data.companyProfile)};}
export type Snapshot=Omit<ReturnType<typeof documentSnapshot>,'company'>&{company?:ReturnType<typeof readCompany>};
export function escapeHtml(value:string){return value.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]||c));}
type DocumentRenderOptions = {
 status?: 'DRAFT'|'ISSUED'|'VOID';
 autoPrint?: boolean;
 attachments?: readonly {id:string;filename:string}[];
};

/** Self-contained documents; shared/downloaded HTML contains no interactive script. */
export function documentHtml(d:Snapshot, options:DocumentRenderOptions={}) {
 const escape=(value:string|undefined)=>escapeHtml(typeof value==='string'?value:'');
 const amount=typeof d.amount==='string' && /^\d+(\.\d{1,2})?$/.test(d.amount) && Number.isFinite(Number(d.amount))
   ? new Intl.NumberFormat('th-TH',{minimumFractionDigits:2,maximumFractionDigits:2}).format(Number(d.amount))
   : '—';
 const iso=typeof d.date==='string' && /^\d{4}-\d{2}-\d{2}$/.test(d.date)?new Date(d.date+'T00:00:00Z'):null;
 const date=iso && !Number.isNaN(iso.getTime()) && iso.toISOString().slice(0,10)===d.date
   ? new Intl.DateTimeFormat('th-TH-u-ca-buddhist',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(iso)
   : d.date||'—';
 const company=readCompany(d.company);
 const logo=company?.logo&&validLogo(company.logo)?'<img class="brand-logo" src="'+escape(company.logo)+'" alt="EXNABLE logo">':'<div class="brand-default-wordmark">'+brandWordmarkSvg('light')+'</div>';
 const companyDetails=company?[company.legalName,company.address,company.taxId?'เลขประจำตัวผู้เสียภาษี '+company.taxId:'',company.email,company.phone].filter(Boolean):[];
 const identity=companyDetails.length?'<div class="company-details">'+companyDetails.map(v=>'<div>'+escape(v)+'</div>').join('')+'</div>':'';
 const badge=options.status==='DRAFT'?'ฉบับร่าง / DRAFT':options.status==='VOID'?'ยกเลิก / VOID':'';
 const attachments=options.attachments?.length
   ? '<section class="attachments"><h2>เอกสารแนบ PDF</h2><ul>'+options.attachments.map(a=>'<li><a href="?file='+encodeURIComponent(a.id)+'">'+escape(a.filename)+'</a></li>').join('')+'</ul></section>' : '';
 const toolbar=options.autoPrint?'<div class="print-toolbar"><span>พิมพ์เอกสาร หรือเลือก Save as PDF</span><button type="button" id="print-document">พิมพ์ / บันทึก PDF</button></div>':'';
 // Only the authenticated admin's print preview opts in. No data enters this fixed script.
 const printScript=options.autoPrint?'<script>document.getElementById("print-document").addEventListener("click",()=>window.print());window.addEventListener("load",()=>{Promise.resolve(document.fonts?.ready).then(()=>setTimeout(()=>window.print(),100));},{once:true});</script>':'';
 return `<!doctype html>
<html lang="th"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><meta name="robots" content="noindex,nofollow"><title>${escape(d.number)} — ${escape(d.title)}</title>
<style>
@page { size:A4 portrait; margin:14mm 16mm }
* { box-sizing:border-box }
html { color-scheme:light }
body { margin:0;background:#edf2f8;color:#15283d;font:14px/1.65 "Noto Sans Thai","Thonburi","Leelawadee UI",system-ui,sans-serif;overflow-wrap:anywhere }
.paper { width:min(210mm,100%);min-height:297mm;margin:24px auto;padding:16mm;background:#fff;box-shadow:0 8px 38px #172b421e }
.doc-header { display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.25fr);gap:16px;align-items:start;padding-bottom:22px;border-bottom:3px solid #2563eb;break-inside:avoid }
.brand { display:flex;align-items:center;gap:12px }
.brand-default-wordmark { width:min(100%,190px);flex-shrink:0 }
.brand-default-wordmark svg { display:block;width:100%;height:auto }
.brand:has(.brand-default-wordmark) { flex-direction:column;align-items:flex-start;gap:7px }
.brand-logo { display:block;max-width:130px;max-height:66px;object-fit:contain;flex-shrink:0 }
.company-details { font-size:11px;color:#52657c;white-space:pre-wrap;margin-top:10px;overflow-wrap:anywhere }
.brand strong { font-size:19px;letter-spacing:.6px;color:#102a49 }
.brand small { display:block;color:#52657c;font-size:11px }
.doc-meta { text-align:right }
h1 { margin:0;font-size:26px;line-height:1.35;color:#102a49 }
h2 { font-size:15px;line-height:1.5;color:#102a49;margin:0 0 10px }
.meta-grid { display:grid;grid-template-columns:auto minmax(0,1fr);gap:4px 10px;margin:12px 0 0;text-align:left;font-size:12px }
.meta-grid dt { color:#52657c }
.meta-grid dd { margin:0;text-align:right;font-weight:650 }
.status { display:inline-block;padding:2px 11px;margin-top:8px;border:1px solid #9a4b14;border-radius:4px;color:#9a4b14;font-size:12px;font-weight:700 }
.subject { font-size:18px;font-weight:700;margin:22px 0 16px;color:#102a49 }
.parties { display:grid;grid-template-columns:1fr 1fr;gap:16px;break-inside:avoid;margin-bottom:24px }
.party { border:1px solid #dce4ee;border-radius:7px;padding:12px 14px;min-width:0 }
.party span,.total span { display:block;color:#52657c;font-size:12px }
.party p { margin:5px 0 0;white-space:pre-wrap;font-weight:650 }
.details { border-top:1px solid #dce4ee;padding-top:15px }
.details h2 { border-bottom:1px solid #dce4ee;padding-bottom:8px }
.document-body { margin:0;white-space:pre-wrap;overflow-wrap:anywhere;widows:3;orphans:3 }
.total { display:flex;align-items:center;justify-content:space-between;gap:12px;margin:24px 0 18px;padding:14px 16px;border:1px solid #bfcee1;border-left:4px solid #2563eb;border-radius:6px;break-inside:avoid }
.total strong { font-size:24px;font-variant-numeric:tabular-nums;text-align:right;color:#102a49 }
.total strong small { font-size:12px }
.attachments { margin-top:20px;padding-top:15px;border-top:1px solid #dce4ee }
.attachments ul { padding-left:18px }
.attachments a { color:#174dab }
footer { border-top:1px solid #dce4ee;margin-top:26px;padding-top:12px;color:#52657c;font-size:11px;break-inside:avoid }
.print-toolbar { display:flex;align-items:center;justify-content:space-between;gap:12px;width:min(210mm,100%);margin:16px auto 0;padding:0 10px;font-size:13px }
.print-toolbar button { border:0;border-radius:6px;background:#2563eb;color:white;padding:10px 15px;font:inherit;font-weight:650;cursor:pointer }
@media screen and (max-width:600px) { .paper { margin:8px auto;padding:20px;min-height:auto }.doc-header,.parties { grid-template-columns:1fr }.doc-meta { text-align:left }.meta-grid dd { text-align:left }.total strong {font-size:20px} }
@media print { body { background:white;font-size:11pt }.paper { width:auto;min-height:0;margin:0;padding:0;box-shadow:none }.print-toolbar { display:none!important }.doc-header,.parties,.total,footer{break-inside:avoid} }
</style></head><body>${toolbar}<main class="paper">
<header class="doc-header"><div><div class="brand">${logo}<div>${company?.logo&&validLogo(company.logo)?'<strong>EXNABLE</strong>':''}<small>Enable What’s Next.</small><small>exnable.com</small></div></div>${identity}</div><div class="doc-meta"><h1>${escape(d.type)}</h1>${badge?'<span class="status">'+badge+'</span>':''}<dl class="meta-grid"><dt>เลขที่เอกสาร</dt><dd>${escape(d.number)}</dd><dt>วันที่</dt><dd>${escape(date)}</dd></dl></div></header>
<div class="subject">${escape(d.title)}</div>
<section class="parties"><div class="party"><span>ผู้จัดทำ / ผู้ให้บริการ</span><p>${escape(d.issuer)}</p></div><div class="party"><span>ลูกค้า / ผู้รับเอกสาร</span><p>${escape(d.customer)}</p></div></section>
<section class="details"><h2>รายละเอียดเอกสาร</h2><div class="document-body">${escape(d.body)}</div></section>
${amount==='—'?'':'<div class="total"><span>จำนวนเงินตามเอกสาร</span><strong>'+amount+' <small>บาท</small></strong></div>'}
${attachments}<footer>EXNABLE · Enable What’s Next. · exnable.com</footer></main>${printScript}</body></html>`;
}
