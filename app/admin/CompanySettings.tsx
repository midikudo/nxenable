'use client';

import {useEffect,useState,type FormEvent} from 'react';
import {ImagePlus,Save,Trash2} from 'lucide-react';
import {type CompanyProfile,validLogo,validateCompany} from '@/lib/hub/company';

const inputs=[
 {key:'legalName',label:'ชื่อผู้ประกอบการ / ชื่อนิติบุคคลจริง',type:'text',max:200},
 {key:'taxId',label:'เลขประจำตัวผู้เสียภาษี (ถ้ามี)',type:'text',max:13},
 {key:'email',label:'อีเมลติดต่อสำหรับเอกสาร',type:'email',max:254},
 {key:'phone',label:'โทรศัพท์',type:'tel',max:60},
] as const;

async function prepareLogo(file:File):Promise<string> {
 if(!['image/png','image/jpeg'].includes(file.type)||file.size>5*1024*1024)throw new Error('เลือกรูป PNG หรือ JPEG ไม่เกิน 5 MB');
 const image=await createImageBitmap(file);
 try{
  if(image.width*image.height>16000000)throw new Error('รูปมีขนาดใหญ่เกินไป');
  for(const width of [640,480,320,240]){
   const ratio=Math.min(1,width/image.width,(width/2)/image.height);
   const canvas=document.createElement('canvas');
   canvas.width=Math.max(1,Math.round(image.width*ratio));
   canvas.height=Math.max(1,Math.round(image.height*ratio));
   const ctx=canvas.getContext('2d');
   if(!ctx)throw new Error('ไม่สามารถเตรียมรูปภาพได้');
   ctx.drawImage(image,0,0,canvas.width,canvas.height);
   const logo=canvas.toDataURL('image/png');
   if(validLogo(logo))return logo;
  }
  throw new Error('รูปยังมีขนาดใหญ่เกิน 32 KB กรุณาใช้โลโก้ PNG แบบเรียบง่าย');
 }finally{image.close();}
}

export default function CompanySettings({profile,busy,onSave}:{profile:CompanyProfile;busy:boolean;onSave:(profile:CompanyProfile)=>Promise<void>}) {
 const [value,setValue]=useState(profile),[error,setError]=useState(''),[uploading,setUploading]=useState(false);
 useEffect(()=>{setValue(profile);},[profile]);
 const locked=busy||uploading;
 const update=(key:keyof CompanyProfile,text:string)=>setValue(v=>({...v,[key]:text}));
 async function save(e:FormEvent){
  e.preventDefault();setError('');
  try{await onSave(validateCompany(value));}catch(e){setError(e instanceof Error?e.message:'บันทึกไม่ได้');}
 }
 return <form className="hub-card hub-editor hub-company" onSubmit={e=>void save(e)}>
  <div className="hub-toolbar"><div><h2>ข้อมูลบริษัทและโลโก้</h2><p className="hub-muted">ใช้เป็นข้อมูลบนเอกสารธุรกิจใหม่และฉบับร่างที่บันทึกอีกครั้ง ไม่เปลี่ยนเอกสารที่ออกแล้วหรือโลโก้หน้าเว็บไซต์</p></div></div>
  <section className="hub-company-brand">
   <div className="hub-company-logo">{value.logo&&validLogo(value.logo)?<img src={value.logo} alt="ตัวอย่างโลโก้ EXNABLE"/>:<span className="hub-default-logo" role="img" aria-label="EXNABLE"/>}</div>
   <div><strong>EXNABLE</strong><small>exnable.com</small><p className="hub-muted">เลือก PNG หรือ JPEG ไม่เกิน 5 MB ระบบจะย่อและแปลงเป็น PNG สำหรับเอกสาร</p>
    <div className="hub-actions">
     <label className="hub-secondary hub-company-upload"><ImagePlus size={16}/> เลือกโลโก้<input type="file" accept="image/png,image/jpeg" disabled={locked} onChange={async e=>{const file=e.target.files?.[0];e.target.value='';if(!file)return;setUploading(true);setError('');try{update('logo',await prepareLogo(file));}catch(e){setError(e instanceof Error?e.message:'ไม่สามารถอ่านรูปได้');}finally{setUploading(false);}}}/></label>
     <button className="hub-secondary" type="button" disabled={locked||!value.logo} onClick={()=>update('logo','')}><Trash2 size={15}/> ใช้ตราเดิม</button>
    </div>
   </div>
  </section>
  <div className="hub-formgrid">
   {inputs.map(f=><label key={f.key}>{f.label}<input type={f.type} maxLength={f.max} value={value[f.key]} inputMode={f.key==='taxId'?'numeric':undefined} onChange={e=>update(f.key,e.target.value)} disabled={locked}/></label>)}
   <label className="wide">ที่อยู่สำหรับออกเอกสาร<textarea rows={4} maxLength={1000} value={value.address} onChange={e=>update('address',e.target.value)} disabled={locked}/></label>
  </div>
  <p className="hub-muted">กรอกเฉพาะข้อมูลที่อนุญาตให้แสดงแก่ผู้รับเอกสาร ไม่จำเป็นต้องกรอกเลขภาษีหรือชื่อนิติบุคคลหากยังไม่มี</p>
  {error&&<p role="alert" className="hub-notice">{error}</p>}
  <button className="hub-primary" disabled={locked}><Save size={16}/>{uploading?'กำลังเตรียมโลโก้…':'บันทึกข้อมูลบริษัท'}</button>
 </form>;
}
