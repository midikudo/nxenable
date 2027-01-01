'use client';
import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';
import { LayoutDashboard, Users, ContactRound, BriefcaseBusiness, FileText, Wallet, Globe2, LogOut, Plus, Search, ArrowUpRight, RefreshCw, Copy, Download, Printer, Link2, ShieldCheck, Building2 } from 'lucide-react';
import { defaultLanding, sectionKeys, states, fields, leadStates, docTypes, documentSnapshot, documentHtml, type Fields, type HubRecord, type Kind } from '@/lib/hub/model';
import CompanySettings from './CompanySettings';
import Dashboard from './Dashboard';
import LeadWorkspace from './LeadWorkspace';
import type {Lead} from '@/lib/hub/crm';
import { defaultCompany, readCompany, type CompanyProfile } from '@/lib/hub/company';
type Tab='dashboard'|'leads'|'company'|Kind;
const nav=[{id:'dashboard',title:'ภาพรวม',Icon:LayoutDashboard},{id:'leads',title:'ลูกค้าใหม่ / Leads',Icon:ContactRound},{id:'customer',title:'ลูกค้า',Icon:Users},{id:'project',title:'โปรเจกต์',Icon:BriefcaseBusiness},{id:'document',title:'เอกสาร',Icon:FileText},{id:'finance',title:'การเงิน',Icon:Wallet},{id:'landing',title:'Landing CMS',Icon:Globe2},{id:'company',title:'ข้อมูลบริษัท',Icon:Building2}] as const;
const labels:Record<string,string>={company:'บริษัท',email:'อีเมล',phone:'โทรศัพท์',line:'LINE ID',notes:'รายละเอียด / บันทึก',customer:'ลูกค้า / ผู้รับเอกสาร',budget:'งบโครงการ (บาท)',deadline:'กำหนดส่ง',type:'ประเภท',number:'เลขที่เอกสาร',issuer:'ชื่อจริงผู้จัดทำ / คู่สัญญา',date:'วันที่',amount:'จำนวนเงิน (บาท)',body:'เนื้อหา / ขอบเขต / เงื่อนไข',heroTh:'หัวข้อหลัก (TH)',heroEn:'หัวข้อหลัก (EN)',descriptionTh:'คำอธิบาย (TH)',descriptionEn:'คำอธิบาย (EN)',ctaTh:'ปุ่มติดต่อ (TH)',ctaEn:'ปุ่มติดต่อ (EN)'};
const names:Record<Kind,string>={customer:'ลูกค้า',project:'โปรเจกต์',document:'เอกสาร',finance:'รายการการเงิน',landing:'Landing Page'};
const template:Record<string,string>={'ใบเสนอราคา':'รายละเอียดงาน:\n\nขอบเขตงาน:\n\nระยะเวลาดำเนินการ:\n\nเงื่อนไขการชำระเงิน:\n\nระยะเวลายืนราคา:', 'สัญญาจ้าง':'คู่สัญญา:\n\nขอบเขตและสิ่งส่งมอบ:\n\nงวดชำระเงิน:\n\nการแก้ไขและรับประกัน:\n\nเงื่อนไขยกเลิก:\n\nลงชื่อผู้ว่าจ้าง / ผู้รับจ้าง:', 'ใบแจ้งหนี้':'รายการเรียกเก็บ:\n\nวันครบกำหนด:\n\nช่องทางชำระเงิน:', 'ใบรับเงิน':'รายการที่ได้รับชำระ:\n\nวันที่รับเงิน / วิธีชำระ:\n\nอ้างอิง:', 'Company Profile':'EXNABLE — Independent Software Development\n\nบริการ:\n\nประสบการณ์และผลงาน:\n\nช่องทางติดต่อ:', 'เอกสารส่งมอบ':'รายการส่งมอบ:\n\nผลทดสอบ / UAT:\n\nรายการคงค้าง:\n\nผู้รับมอบ:', 'NDA':'คู่สัญญา:\n\nข้อมูลที่เป็นความลับ:\n\nขอบเขตการเปิดเผย:\n\nระยะเวลา:\n\nลายมือชื่อ:', 'อื่น ๆ':''};
const money=(n:number)=>new Intl.NumberFormat('th-TH',{maximumFractionDigits:2}).format(n);
const date=()=>new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Bangkok'});
async function api(payload?:Record<string,unknown>){
 const response=await fetch('/api/hub',payload?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)}:{cache:'no-store'});
 const data=await response.json();
 if(!response.ok)throw Object.assign(new Error(data.error||'เกิดข้อผิดพลาด'),{status:response.status});
 return data;
}
export default function Admin(){
 const [authenticated,setAuthenticated]=useState(false),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false);
 const [email,setEmail]=useState(''),[password,setPassword]=useState(''),[notice,setNotice]=useState('');
 const [tab,setTab]=useState<Tab>('dashboard'),[records,setRecords]=useState<HubRecord[]>([]),[leads,setLeads]=useState<Lead[]>([]);
 const [selectedLead,setSelectedLead]=useState('');
 const [company,setCompany]=useState<CompanyProfile>(defaultCompany);
 const [attachments,setAttachments]=useState<{id:string;filename:string;bytes:number}[]>([]);
 const [q,setQ]=useState(''),[editing,setEditing]=useState<{kind:Kind;id?:string;title:string;status:string;data:Fields}|null>(null),[share,setShare]=useState('');
 async function reload(){
  try{const data=await api();setRecords(data.records);setLeads(data.leads);setCompany(readCompany(data.company)||defaultCompany);setAuthenticated(true);}
  catch(e){setAuthenticated(false);setRecords([]);setLeads([]);setSelectedLead('');setCompany(defaultCompany);if((e as {status?:number}).status!==401)setNotice((e as Error).message);}
  finally{setLoading(false);}
 }
 useEffect(()=>{void reload();},[]);
 const documentId=editing?.kind==='document'?editing.id:undefined;
 useEffect(()=>{let active=true;setAttachments([]);if(documentId)fetch('/api/hub/files?record='+encodeURIComponent(documentId),{cache:'no-store'}).then(r=>r.ok?r.json():Promise.reject(new Error('โหลดเอกสารแนบไม่ได้'))).then(d=>{if(active)setAttachments(d.files);}).catch(e=>{if(active)setNotice(e.message);});return ()=>{active=false;};},[documentId]);
 async function transact(fn:()=>Promise<void>){setBusy(true);setNotice('');try{await fn();}catch(e){if((e as {status?:number}).status===401){setAuthenticated(false);setRecords([]);setLeads([]);setSelectedLead('');setCompany(defaultCompany);setEditing(null);setShare('');}setNotice((e as Error).message);}finally{setBusy(false);}}
 async function login(e:FormEvent){e.preventDefault();await transact(async()=>{await api({action:'login',email,password});setPassword('');await reload();});}
 function open(kind:Kind,row?:HubRecord,seed?:Fields){
  setShare('');
  setEditing(row?{kind,id:row.id,title:row.title,status:row.status,data:{...row.data}}:{kind,title:kind==='landing'?'Homepage':'',status:states[kind][0],data:kind==='landing'?{...defaultLanding}:kind==='document'?{type:docTypes[0],date:date(),issuer:company.legalName,body:template[docTypes[0]],...seed}:kind==='finance'?{type:'income',date:date(),...seed}:{...seed}});
 }
 function switchTab(t:Tab){setSelectedLead('');setTab(t);setQ('');setEditing(null);setShare('');setNotice('');if(t==='landing')open('landing',records.find(r=>r.kind==='landing'));}
 async function save(e?:FormEvent,publish=false){e?.preventDefault();if(!editing)return;const record={...editing,status:editing.kind==='landing'?(publish?'PUBLISHED':'DRAFT'):editing.status};await transact(async()=>{const result=await api({action:'save',id:editing.id,record});await reload();if(record.kind==='landing')open('landing',result.record);else setEditing(null);setNotice(publish?'เผยแพร่แล้ว':'บันทึกแล้ว');});}
 const download=(r:HubRecord,print=false)=>{
  const d=documentSnapshot(r);
  const status=r.status==='ISSUED'?'ISSUED':r.status==='VOID'?'VOID':'DRAFT';
  const url=URL.createObjectURL(new Blob([documentHtml(d,{status,autoPrint:print})],{type:'text/html;charset=utf-8'}));
  if(print){window.open(url,'_blank','noopener,noreferrer');setNotice('เปิดหน้าพิมพ์แล้ว หากไม่เห็นหน้าต่างพิมพ์ ให้ตรวจสอบ Pop-up หรือกดพิมพ์ในหน้าเอกสาร');}
  else{const a=document.createElement('a');a.href=url;a.download='EXNABLE-'+(d.number||r.id).replace(/[^a-zA-Z0-9_-]/g,'_')+'.html';a.click();}
  setTimeout(()=>URL.revokeObjectURL(url),60000);
 };
 const list=records.filter(r=>r.kind===tab&&JSON.stringify(r).toLowerCase().includes(q.toLowerCase()));
 const filteredLeads=leads.filter(r=>JSON.stringify(r).toLowerCase().includes(q.toLowerCase()));
 if(loading)return <main className="hub-auth"><div className="hub-login"><strong>EXNABLE</strong><p>กำลังโหลด Business Hub…</p></div></main>;
 if(!authenticated)return <main className="hub-auth"><form className="hub-login" onSubmit={login}><span className="hub-mark hub-brand-icon" aria-label="EXNABLE"/><h1>Business Hub</h1><p>เข้าสู่ระบบผู้ดูแล EXNABLE</p><label>อีเมล<input type="email" required value={email} onChange={e=>setEmail(e.target.value)} autoComplete="username"/></label><label>รหัสผ่าน<input type="password" required value={password} onChange={e=>setPassword(e.target.value)} autoComplete="current-password"/></label><button className="hub-primary" disabled={busy}>เข้าสู่ระบบ</button>{notice&&<p role="alert" className="hub-notice">{notice}</p>}<small><ShieldCheck size={15}/> Secure admin access</small><Link href="/">กลับหน้าเว็บไซต์</Link></form></main>;
 return <main className="hub-app">
  <aside className="hub-sidebar"><div className="hub-brand"><span className="hub-mark hub-brand-icon" aria-label="EXNABLE"/><div><strong>EXNABLE</strong><small>Business Hub</small></div></div><nav>{nav.map(({id,title,Icon})=><button key={id} className={tab===id?'active':''} onClick={()=>switchTab(id)}><Icon size={19}/><span>{title}</span></button>)}</nav><div className="hub-sidebottom"><a href="/" target="_blank" rel="noreferrer"><ArrowUpRight size={17}/> เว็บไซต์</a><button onClick={()=>transact(async()=>{await api({action:'logout'});setAuthenticated(false);setRecords([]);setLeads([]);setSelectedLead('');setCompany(defaultCompany);setEditing(null);setShare('');})}><LogOut size={17}/> ออกจากระบบ</button></div></aside>
  <section className="hub-content"><header className="hub-top"><div><span>WORKSPACE / EXNABLE</span><h1>{nav.find(n=>n.id===tab)?.title}</h1></div><button className="hub-secondary" disabled={busy} onClick={()=>void reload()}><RefreshCw size={16}/> รีเฟรช</button></header>
   {notice&&<div className="hub-notice" role="status">{notice}</div>}
   {tab==='dashboard'&&<Dashboard records={records} leads={leads} navigate={switchTab} create={kind=>{switchTab(kind);open(kind);}} selectLead={id=>{switchTab('leads');setSelectedLead(id);}}/>}
   {tab==='company'&&<CompanySettings profile={company} busy={busy} onSave={profile=>transact(async()=>{const result=await api({action:'company',profile});setCompany(readCompany(result.company)||defaultCompany);setNotice('บันทึกข้อมูลบริษัทแล้ว');})}/>}
   {tab!=='dashboard'&&tab!=='landing'&&tab!=='company'&&<div className="hub-card"><div className="hub-toolbar"><div className="hub-search"><Search size={16}/><input placeholder="ค้นหา..." value={q} onChange={e=>setQ(e.target.value)}/></div>{tab!=='leads'&&<button className="hub-primary" onClick={()=>open(tab)}><Plus size={17}/> เพิ่ม{names[tab]}</button>}</div>
   {tab==='leads'?<LeadWorkspace leads={filteredLeads} allLeads={leads} records={records} selected={selectedLead} select={setSelectedLead} busy={busy} api={api} run={transact} reload={reload} notice={setNotice} openCustomer={id=>{const customer=records.find(r=>r.id===id&&r.kind==='customer');if(customer){switchTab('customer');open('customer',customer);}else setNotice('ลูกค้าอยู่นอกชุดข้อมูลที่โหลด');}}/>:<div className="hub-table"><table><thead><tr><th>{names[tab]}</th><th>รายละเอียด</th><th>สถานะ</th><th>การจัดการ</th></tr></thead><tbody>{list.map(r=><tr key={r.id}><td><strong>{r.title}</strong><small>{r.data.number||r.data.company||r.data.customer||''}</small></td><td>{r.data.amount?'฿'+money(Number(r.data.amount)):r.data.budget?'฿'+money(Number(r.data.budget)):r.data.email||r.data.type||r.data.deadline||'—'}</td><td><span className="hub-chip">{r.status}</span></td><td><div className="hub-actions"><button className="hub-secondary" onClick={()=>open(r.kind,r)}>แก้ไข</button>{r.kind==='document'&&<><button title="ดาวน์โหลด HTML" className="hub-icon" onClick={()=>download(r)}><Download size={16}/></button><button title="พิมพ์หรือ Save as PDF" className="hub-icon" onClick={()=>download(r,true)}><Printer size={16}/></button><button title="สร้างลิงก์แชร์ 7 วัน" className="hub-icon" disabled={busy||r.status!=='ISSUED'} onClick={()=>transact(async()=>{const res=await api({action:'share',id:r.id});setShare(location.origin+res.path);})}><Link2 size={16}/></button><button className="hub-secondary" disabled={busy} onClick={()=>{if(confirm('ยกเลิกลิงก์ทั้งหมดของเอกสารนี้?'))void transact(async()=>{await api({action:'revoke',id:r.id});setShare('');setNotice('ยกเลิกลิงก์แล้ว');});}}>ยกเลิกลิงก์</button></>}</div></td></tr>)}</tbody></table>{!list.length&&<div className="hub-empty">ยังไม่มีรายการ</div>}</div>}
   {share&&<div className="hub-share"><label>ลิงก์สำหรับส่งลูกค้า (หมดอายุ 7 วัน)<input readOnly value={share}/></label><button className="hub-primary" onClick={()=>transact(async()=>{await navigator.clipboard.writeText(share);setNotice('คัดลอกลิงก์แล้ว');})}><Copy size={16}/> คัดลอก</button></div>}
   </div>}
   {editing&&<form className="hub-card hub-editor" onSubmit={e=>void save(e)}><div className="hub-toolbar"><h2>{editing.kind==='landing'?'แก้ไขหน้าแรก':(editing.id?'แก้ไข':'เพิ่ม')+names[editing.kind]}</h2>{editing.kind!=='landing'&&<button type="button" className="hub-secondary" onClick={()=>setEditing(null)}>ปิด</button>}</div>
    {editing.kind==='landing'?<p className="hub-muted">บันทึกฉบับร่างก่อน หรือเผยแพร่ให้หน้าเว็บจริงแสดงเนื้อหาใหม่ได้เมื่อระบบเชื่อมฐานข้อมูลแล้ว</p>:<label>ชื่อรายการ<input required maxLength={200} value={editing.title} onChange={e=>setEditing({...editing,title:e.target.value})}/></label>}
    <div className="hub-formgrid">{fields[editing.kind].filter(k=>!['sections','published'].includes(k)).map(k=><label className={['body','notes','descriptionTh','descriptionEn'].includes(k)?'wide':''} key={k}>{labels[k]||k}
     {k==='type'&&(editing.kind==='document'||editing.kind==='finance')?<select value={editing.data[k]||''} onChange={e=>{const value=e.target.value;setEditing({...editing,data:{...editing.data,[k]:value,...(editing.kind==='document'&&!editing.id?{body:template[value]||''}:{})}})}}>{(editing.kind==='document'?docTypes:['income','expense']).map(s=><option key={s} value={s}>{s==='income'?'รายรับ':s==='expense'?'รายจ่าย':s}</option>)}</select>:['body','notes','descriptionTh','descriptionEn'].includes(k)?<textarea rows={k==='body'?12:4} value={editing.data[k]||''} onChange={e=>setEditing({...editing,data:{...editing.data,[k]:e.target.value}})}/>:<input type={['date','deadline'].includes(k)?'date':k==='email'?'email':['amount','budget'].includes(k)?'number':'text'} min={['amount','budget'].includes(k)?0:undefined} step={['amount','budget'].includes(k)?'0.01':undefined} value={editing.data[k]||''} onChange={e=>setEditing({...editing,data:{...editing.data,[k]:e.target.value}})}/>}</label>)}</div>
    {editing.kind==='landing'?<div className="hub-checks">{sectionKeys.map(k=><label key={k}><input type="checkbox" checked={(editing.data.sections||'').split(',').includes(k)} onChange={e=>{const s=(editing.data.sections||'').split(',').filter(Boolean);setEditing({...editing,data:{...editing.data,sections:(e.target.checked?[...s,k]:s.filter(x=>x!==k)).join(',')}})}}/>{k}</label>)}</div>:<label>สถานะ<select value={editing.status} onChange={e=>setEditing({...editing,status:e.target.value})}>{states[editing.kind].map(s=><option key={s}>{s}</option>)}</select></label>}
    {editing.kind==='document'&&editing.id&&<section className="hub-attachments"><h2>ไฟล์ PDF แนบ</h2><p className="hub-muted">ไฟล์ส่วนตัว ไม่เกิน 3 MB ต่อไฟล์ ลิงก์ลูกค้ารวมเฉพาะไฟล์ที่แนบก่อนสร้างลิงก์</p>{attachments.map(a=><div className="hub-line" key={a.id}><a href={'/api/hub/files?file='+encodeURIComponent(a.id)}>{a.filename} <Download size={14}/></a><small>{Math.ceil(a.bytes/1024)} KB</small></div>)}<label>เพิ่ม PDF<input type="file" accept=".pdf,application/pdf" disabled={busy||editing.status==='VOID'} onChange={e=>{const file=e.target.files?.[0];e.target.value='';const id=editing.id;if(!file||!id)return;void transact(async()=>{const form=new FormData();form.append('record',id);form.append('file',file);const response=await fetch('/api/hub/files',{method:'POST',body:form});const data=await response.json();if(!response.ok)throw Object.assign(new Error(data.error),{status:response.status});setAttachments(prev=>[data.file,...prev]);setNotice('แนบเอกสารแล้ว');});}}/></label></section>}
    {editing.kind==='document'&&<p className="hub-muted">แม่แบบเป็นฉบับร่าง ต้องตรวจรายละเอียด คู่สัญญา และภาษีก่อนออกเอกสารจริง ไม่ใช่ใบกำกับภาษีอัตโนมัติ</p>}
    <div className="hub-actions"><button className="hub-primary" disabled={busy}>{editing.kind==='landing'?'บันทึกฉบับร่าง':'บันทึก'}</button>{editing.kind==='landing'&&<button type="button" className="hub-secondary" disabled={busy} onClick={()=>{if(confirm('เผยแพร่เนื้อหาที่แก้ไขไปยังหน้าแรก?'))void save(undefined,true);}}>เผยแพร่</button>}</div>
   </form>}
  </section>
 </main>;
}
