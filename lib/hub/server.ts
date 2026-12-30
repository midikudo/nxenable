import 'server-only';
import { createClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import { createHash } from 'node:crypto';
export const cookieName='nx_hub_session';
export function database(){
 const url=process.env.SUPABASE_URL,key=process.env.SUPABASE_SERVICE_ROLE_KEY;
 if(!url||!key) throw new Error('Database not configured');
 return createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
}
export function authClient(){
 const url=process.env.SUPABASE_URL,key=process.env.SUPABASE_ANON_KEY;
 if(!url||!key||!process.env.NX_HUB_ADMIN_EMAIL) throw new Error('Admin auth not configured');
 return createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
}
export function allowed(email?:string){return Boolean(email&&process.env.NX_HUB_ADMIN_EMAIL&&email.toLowerCase()===process.env.NX_HUB_ADMIN_EMAIL.trim().toLowerCase());}
export async function admin(){
 const token=(await cookies()).get(cookieName)?.value;
 if(!token)return false;
 const {data,error}=await authClient().auth.getUser(token);
 return !error&&allowed(data.user?.email);
}
export const hashToken=(token:string)=>createHash('sha256').update(token).digest('hex');
export function sameOrigin(request:Request){
 const origin=request.headers.get('origin');
 return Boolean(origin&&origin===new URL(request.url).origin&&request.headers.get('content-type')?.startsWith('application/json'));
}

export const documentBucket='nxenable-private-docs';
export function pdfHeaders(filename:string){
 return {'Cache-Control':'no-store','Content-Type':'application/pdf','Content-Disposition':"attachment; filename=document.pdf; filename*=UTF-8''"+encodeURIComponent(filename),'X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'none'; frame-ancestors 'none'"};
}
