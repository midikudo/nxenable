import {describe,it,expect,vi} from 'vitest';
import {measurementId,pageLocation,safeReferrer,leadAccepted,PUBLIC_PATHS,trackAnalytics,startAnalytics,suspendAnalytics} from '@/lib/analytics';
import sitemap from '@/app/sitemap';
import {GET} from '@/app/api/analytics-config/route';
describe('optional public analytics',()=>{
 it('only accepts valid measurement ID and rejects injection',()=>{expect(measurementId(' G-ABC1234567 ')).toBe('G-ABC1234567');for(const v of [null,'G-abc','UA-1234567','G-ABC123<script>','https://example.com'])expect(measurementId(v)).toBeNull();});
 it('allows sitemap routes only',()=>{expect([...PUBLIC_PATHS].sort()).toEqual(sitemap().map(x=>new URL(x.url).pathname).sort());for(const p of ['/admin','/api/hub','/share/document/token','/contact?email=secret','/work/unknown'])expect(pageLocation(p)).toBeNull();});
 it('referrer strips tokens, query and external paths',()=>{expect(safeReferrer('https://exnable.com/admin')).toBe('');expect(safeReferrer('https://exnable.com/contact?email=hidden')).toBe('https://exnable.com/contact');expect(safeReferrer('https://example.org/private?x=y')).toBe('https://example.org/');});
 it('conversion requires success and excludes honeypot',()=>{expect(leadAccepted(true,{success:true},'')).toBe(true);expect(leadAccepted(false,{success:true},'')).toBe(false);expect(leadAccepted(true,{success:false},'')).toBe(false);expect(leadAccepted(true,{success:true},'spam')).toBe(false);});
 it('runtime config returns only valid public ID and is no-store',async()=>{vi.stubEnv('EXNABLE_GA4_ID','G-ABC1234567');try{const r=GET();expect(await r.json()).toEqual({measurementId:'G-ABC1234567'});expect(r.headers.get('Cache-Control')).toBe('no-store');vi.stubEnv('EXNABLE_GA4_ID','secret');expect(await GET().json()).toEqual({measurementId:null});}finally{vi.unstubAllEnvs();}});
 it('queues only consented public events with sanitized fields and disables on private entry',()=>{
  const fake={location:{pathname:'/contact'},dataLayer:[] as IArguments[],gtag:undefined as ((...args:unknown[])=>void)|undefined};
  const appended:unknown[]=[];
  vi.stubGlobal('window',fake);vi.stubGlobal('document',{referrer:'https://exnable.com/share/document/private-token',createElement:()=>({}),head:{appendChild:(x:unknown)=>appended.push(x)}});
  try{
   trackAnalytics('generate_lead');expect(fake.dataLayer).toHaveLength(0);
   startAnalytics('G-ABC1234567','/admin');expect(appended).toHaveLength(0);
   startAnalytics('G-ABC1234567','/contact');startAnalytics('G-ABC1234567','/contact');
   trackAnalytics('generate_lead');expect(appended).toHaveLength(1);
   const calls=fake.dataLayer.map(x=>Array.from(x));expect(calls.filter(x=>x[1]==='page_view')).toHaveLength(1);expect(calls.filter(x=>x[1]==='generate_lead')).toHaveLength(1);expect(JSON.stringify(calls)).not.toContain('private-token');
   suspendAnalytics();trackAnalytics('generate_lead');expect(fake.dataLayer).toHaveLength(calls.length);
  }finally{vi.unstubAllGlobals();}
 });
});
