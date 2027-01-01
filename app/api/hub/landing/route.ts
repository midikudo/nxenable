import { NextResponse } from 'next/server';
import { database } from '@/lib/hub/server';
import { validateRecord } from '@/lib/hub/model';
export const dynamic='force-dynamic';
export async function GET(){
 let content:Record<string,string>|null=null;
 try{
  const {data}=await database().from('hub_records').select('data').eq('kind','landing').maybeSingle();
  if(data?.data?.published){const p=JSON.parse(data.data.published);content=validateRecord({kind:'landing',title:'Home',status:'PUBLISHED',data:p}).data;}
 }catch{/* Keep existing public homepage available during migration/outage. */}
 return NextResponse.json(content,{headers:{'Cache-Control':'no-store'}});
}
