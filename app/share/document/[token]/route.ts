import { database, hashToken, documentBucket, pdfHeaders } from '@/lib/hub/server';
import { documentHtml, escapeHtml, type Snapshot } from '@/lib/hub/model';
export const dynamic='force-dynamic';
export async function GET(request:Request,{params}:{params:Promise<{token:string}>}){
 const {token}=await params;
 const headers={'Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'",'X-Content-Type-Options':'nosniff'};
 if(!/^[A-Za-z0-9_-]{43}$/.test(token))return new Response('Document unavailable',{status:404,headers});
 try{
  const db=database();
  const {data,error}=await db.from('hub_shares').select('snapshot,attachments,hub_records!inner(status)').eq('hub_records.status','ISSUED').eq('token_hash',hashToken(token)).gt('expires_at',new Date().toISOString()).maybeSingle();
  if(error||!data)return new Response('Document unavailable',{status:404,headers});
  const attachments=(data.attachments||[]) as {id:string;filename:string;object_path:string}[];
  const file=new URL(request.url).searchParams.get('file');
  if(file){const attachment=attachments.find(a=>a.id===file);if(!attachment)return new Response('File unavailable',{status:404,headers});const content=await db.storage.from(documentBucket).download(attachment.object_path);if(content.error||!content.data)return new Response('File unavailable',{status:404,headers});return new Response(content.data,{headers:pdfHeaders(attachment.filename)});}
  const links=attachments.length?'<section><h2>เอกสารแนบ PDF</h2><ul>'+attachments.map(a=>'<li><a href="?file='+encodeURIComponent(a.id)+'">'+escapeHtml(a.filename)+'</a></li>').join('')+'</ul></section>':'';
  return new Response(documentHtml(data.snapshot as Snapshot).replace('</html>',links+'</html>'),{headers:{...headers,'Content-Type':'text/html; charset=utf-8'}});
 }catch{return new Response('Document unavailable',{status:503,headers});}
}
