import { database, hashToken } from '@/lib/hub/server';
import { documentHtml, type Snapshot } from '@/lib/hub/model';
export const dynamic='force-dynamic';
export async function GET(_request:Request,{params}:{params:Promise<{token:string}>}){
 const {token}=await params;
 const headers={'Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'",'X-Content-Type-Options':'nosniff'};
 if(!/^[A-Za-z0-9_-]{43}$/.test(token))return new Response('Document unavailable',{status:404,headers});
 try{
  const {data,error}=await database().from('hub_shares').select('snapshot,hub_records!inner(status)').eq('hub_records.status','ISSUED').eq('token_hash',hashToken(token)).gt('expires_at',new Date().toISOString()).maybeSingle();
  if(error||!data)return new Response('Document unavailable',{status:404,headers});
  return new Response(documentHtml(data.snapshot as Snapshot),{headers:{...headers,'Content-Type':'text/html; charset=utf-8'}});
 }catch{return new Response('Document unavailable',{status:503,headers});}
}
