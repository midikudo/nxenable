'use client';
import {useEffect,useState} from 'react';
import {usePathname} from 'next/navigation';
import Link from 'next/link';
import {useLanguage} from './LanguageContext';
import {CONSENT_KEY,isPublicAnalyticsPath,measurementId,startAnalytics,suspendAnalytics,trackAnalytics} from '@/lib/analytics';
type Choice='granted'|'denied'|null;
export default function AnalyticsConsent(){
 const pathname=usePathname(),{lang}=useLanguage(),th=lang==='th';
 const allowed=isPublicAnalyticsPath(pathname);
 const [id,setId]=useState<string|null>(null);
 const [choice,setChoice]=useState<Choice>(null);
 const [open,setOpen]=useState(false);
 useEffect(()=>{
  if(!allowed)return;
  let cancelled=false;
  try{const saved=localStorage.getItem(CONSENT_KEY);setChoice(saved==='granted'||saved==='denied'?saved:null);}catch{}
  fetch('/api/analytics-config',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(data=>{if(!cancelled)setId(measurementId(data?.measurementId));}).catch(()=>{});
  return ()=>{cancelled=true;};
 },[allowed]);
 useEffect(()=>{
  if(!allowed||choice!=='granted'||!id){suspendAnalytics();return;}
  startAnalytics(id,pathname);
  const click=(event:MouseEvent)=>{
   if(!(event.target instanceof Element))return;
   const anchor=event.target.closest('a[href]');
   if(anchor instanceof HTMLAnchorElement&&anchor.origin===location.origin&&anchor.pathname==='/contact'&&pathname!=='/contact')trackAnalytics('contact_click');
  };
  document.addEventListener('click',click);
  return ()=>{document.removeEventListener('click',click);};
 },[allowed,choice,id,pathname]);
 function select(next:Exclude<Choice,null>){
  let stored=false;
  try{localStorage.setItem(CONSENT_KEY,next);stored=true;}catch{}
  if(next==='denied'){
   suspendAnalytics();
   for(const cookie of document.cookie.split(';')){
    const name=cookie.split('=')[0].trim();
    if(name==='_ga'||/^_ga_[A-Z0-9]+$/.test(name)){
     document.cookie=name+'=; Max-Age=0; path=/; SameSite=Lax; Secure';
     document.cookie=name+'=; Max-Age=0; path=/; domain=exnable.com; SameSite=Lax; Secure';
    }
   }
  }
  const wasGranted=choice==='granted';
  setChoice(next);setOpen(false);
  // Remove already loaded third-party code, even on an SPA, after withdrawal.
  if(wasGranted&&next==='denied'&&stored)location.reload();
 }
 if(!allowed||!id)return null;
 return <>
  <button className="analytics-settings" type="button" onClick={()=>setOpen(v=>!v)}>{th?'ตั้งค่าคุกกี้':'Cookie settings'}</button>
  {(choice===null||open)&&<section className="analytics-consent" aria-label={th?'ตั้งค่าการวิเคราะห์เว็บไซต์':'Analytics preferences'}>
   <strong>{th?'คุกกี้เพื่อวิเคราะห์เว็บไซต์':'Optional analytics'}</strong>
   <p>{th?'เราใช้ Google Analytics เพื่อวัดการเข้าชมและการส่งคำสอบถามเมื่อคุณอนุญาต คุณยังใช้เว็บไซต์และติดต่อเราได้แม้ไม่อนุญาต':'We use Google Analytics to measure visits and successful enquiries only if you allow it. Declining does not affect website or contact access.'} <Link href="/privacy">{th?'ความเป็นส่วนตัว':'Privacy policy'}</Link></p>
   <div><button type="button" className="btn btn-outline" onClick={()=>select('denied')}>{th?'ไม่อนุญาต':'Decline'}</button><button type="button" className="btn btn-primary" onClick={()=>select('granted')}>{th?'อนุญาตการวิเคราะห์':'Allow analytics'}</button></div>
  </section>}
 </>;
}
