// Read-only. Do not print project secrets or customer information.
const required=['SUPABASE_URL','SUPABASE_SERVICE_ROLE_KEY','SUPABASE_ANON_KEY','NX_HUB_ADMIN_EMAIL','NX_HUB_ADMIN_USER_ID','NX_HUB_PUBLIC_ORIGIN','IP_HASH_SECRET'];
let failed=false;
const check=(label,result)=>{console.log((result?'PASS ':'FAIL ')+label);if(!result)failed=true;};
for(const name of required)check(name+' configured',Boolean(process.env[name]?.trim()));
if(failed)process.exit(1);
try{
 const {createClient}=await import('@supabase/supabase-js');
 const url=new URL(process.env.SUPABASE_URL),origin=new URL(process.env.NX_HUB_PUBLIC_ORIGIN);
 check('HTTPS Supabase and exact public origin',url.protocol==='https:'&&origin.protocol==='https:'&&origin.pathname==='/'&&!origin.search&&!origin.hash&&!origin.username&&!origin.password);
 if(failed)process.exit(1);
 const options={auth:{persistSession:false,autoRefreshToken:false}};
 const service=createClient(url.origin,process.env.SUPABASE_SERVICE_ROLE_KEY,options);
 const anon=createClient(url.origin,process.env.SUPABASE_ANON_KEY,options);
 for(const table of ['leads','hub_records','hub_shares','hub_attachments']){
  const access=await service.from(table).select(table==='hub_shares'?'token_hash':'id',{head:true,count:'exact'}).limit(1);
  check('service role reads '+table,!access.error);
  const denied=await anon.from(table).select(table==='hub_shares'?'token_hash':'id',{head:true,count:'exact'}).limit(1);
  check('anon denied '+table,Boolean(denied.error));
 }
 const bucket=await service.storage.getBucket('nxenable-private-docs');
 check('private PDF bucket',!bucket.error&&bucket.data?.public===false&&bucket.data?.file_size_limit===3000000);
 const user=await service.auth.admin.getUserById(process.env.NX_HUB_ADMIN_USER_ID);
 check('verified owner UUID/email match',!user.error&&!!user.data.user?.email_confirmed_at&&user.data.user?.email?.toLowerCase()===process.env.NX_HUB_ADMIN_EMAIL.trim().toLowerCase());
}catch{check('database connectivity / preflight',false);}
process.exit(failed?1:0);
