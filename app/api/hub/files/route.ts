import { NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import { admin,database,documentBucket,pdfHeaders } from '@/lib/hub/server';
export const dynamic='force-dynamic';
const uuid=(value:string|null):value is string=>Boolean(value&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value));
const response=(body:unknown,status=200)=>NextResponse.json(body,{status,headers:{'Cache-Control':'no-store'}});
export async function GET(request:Request){
 try{
 if(!await admin())return response({error:'Unauthorized'},401);
 const query=new URL(request.url).searchParams;const file=query.get('file'),record=query.get('record');const db=database();
 if(file&&uuid(file)){
  const r=await db.from('hub_attachments').select('object_path,filename').eq('id',file).single();
  if(r.error||!r.data)return response({error:'Not found'},404);
  const content=await db.storage.from(documentBucket).download(r.data.object_path);
  if(content.error||!content.data)return response({error:'File unavailable'},404);
  return new Response(content.data,{headers:pdfHeaders(r.data.filename)});
 }
 if(!uuid(record))return response({error:'Invalid record'},400);
 const r=await db.from('hub_attachments').select('id,filename,bytes,created_at').eq('record_id',record).order('created_at',{ascending:false});
 return r.error?response({error:'Storage unavailable'},503):response({files:r.data});
 }catch{return response({error:'Storage unavailable'},503);}
}
export async function POST(request:Request){
 try{
 if(request.headers.get('origin')!==new URL(request.url).origin||!request.headers.get('content-type')?.startsWith('multipart/form-data'))return response({error:'Invalid origin or content type'},403);
 if(!await admin())return response({error:'Unauthorized'},401);
 const size=Number(request.headers.get('content-length')||0);if(size>3100000)return response({error:'Maximum PDF 3 MB'},413);
 const form=await request.formData(),record=form.get('record'),file=form.get('file');
 if(typeof record!=='string'||!uuid(record)||!(file instanceof File)||file.size<5||file.size>3000000||file.type!=='application/pdf'||!file.name.toLowerCase().endsWith('.pdf'))return response({error:'Upload PDF only, max 3 MB'},400);
 const prefix=await file.slice(0,5).text();if(prefix!=='%PDF-')return response({error:'Invalid PDF'},400);
 const db=database(),doc=await db.from('hub_records').select('id,status').eq('id',record).eq('kind','document').single();
 if(doc.error||!doc.data||doc.data.status==='VOID')return response({error:'Document unavailable'},404);
 const id=randomUUID(),objectPath=record+'/'+id+'.pdf',filename=file.name.replace(/[\x00-\x1f\x7f]/g,'').slice(0,180)||'document.pdf';
 const uploaded=await db.storage.from(documentBucket).upload(objectPath,file,{contentType:'application/pdf',upsert:false});
 if(uploaded.error)return response({error:'Upload failed'},503);
 const inserted=await db.from('hub_attachments').insert({id,record_id:record,filename,object_path:objectPath,bytes:file.size}).select('id,filename,bytes,created_at').single();
 if(inserted.error){await db.storage.from(documentBucket).remove([objectPath]);return response({error:'Save failed'},503);}
 return response({file:inserted.data});
 }catch{return response({error:'Storage unavailable'},503);}
}
