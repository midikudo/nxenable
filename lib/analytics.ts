// Public-only analytics helpers; never pass form values, queries, IDs or shared tokens.
export const CONSENT_KEY='exnable-analytics-consent-v1';
export const PUBLIC_PATHS=['/','/services','/solutions','/industries','/process','/work','/about','/contact','/privacy','/terms','/work/retail-pos-platform','/work/booking-membership','/work/operations-dashboard'] as const;
export function isPublicAnalyticsPath(path:string){return (PUBLIC_PATHS as readonly string[]).includes(path);}
export function measurementId(value:unknown):string|null{return typeof value==='string'&&/^G-[A-Z0-9]{6,20}$/.test(value.trim())?value.trim():null;}
export function pageLocation(path:string){return isPublicAnalyticsPath(path)?'https://exnable.com'+path:null;}
export function safeReferrer(value:string){
 try{const url=new URL(value);if(!['https:','http:'].includes(url.protocol))return '';
 if(url.hostname==='exnable.com'||url.hostname==='www.exnable.com')return pageLocation(url.pathname)||'';
 return url.origin+'/';
 }catch{return '';}
}
export function leadAccepted(ok:boolean,result:unknown,honeypot:unknown){return ok&&typeof result==='object'&&result!==null&&(result as {success?:unknown}).success===true&&!(typeof honeypot==='string'&&honeypot.trim());}
export type AnalyticsEvent='generate_lead'|'contact_click';
type AnalyticsWindow=Window&{gtag?:(...args:unknown[])=>void;dataLayer?:unknown[];[key:`ga-disable-${string}`]:unknown};
let activeId:string|null=null;
let previousPath:string|null=null;
export function suspendAnalytics(){
 if(typeof window==='undefined'||!activeId)return;
 (window as unknown as AnalyticsWindow)[`ga-disable-${activeId}`]=true;
 previousPath=null;
}
export function startAnalytics(id:string,path:string){
 const url=pageLocation(path);
 if(typeof window==='undefined'||!measurementId(id)||!url)return;
 const w=window as unknown as AnalyticsWindow;
 if(activeId&&activeId!==id){suspendAnalytics();return;}
 w[`ga-disable-${id}`]=false;
 if(!activeId){
  activeId=id;
  w.dataLayer=w.dataLayer||[];
  w.gtag=function(){w.dataLayer!.push(arguments);};
  w.gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
  w.gtag('consent','update',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
  w.gtag('js',new Date());
  w.gtag('config',id,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,page_location:url,page_referrer:safeReferrer(document.referrer)});
  const tag=document.createElement('script');
  tag.async=true;tag.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(id);
  document.head.appendChild(tag);
 }
 if(previousPath!==path){w.gtag?.('event','page_view',{page_location:url,page_referrer:previousPath?pageLocation(previousPath):safeReferrer(document.referrer)});previousPath=path;}
}
export function trackAnalytics(event:AnalyticsEvent){
 if(typeof window==='undefined'||!activeId)return;
 const w=window as unknown as AnalyticsWindow;
 const path=window.location.pathname,url=pageLocation(path);
 if(!url||w[`ga-disable-${activeId}`]===true||previousPath!==path)return;
 if(event==='generate_lead'&&path!=='/contact')return;
 try{w.gtag?.('event',event,{page_location:url});}catch{/* Measurement must never interrupt the contact form. */}
}
