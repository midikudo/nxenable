// Run on Linux with the same Node major and CPU architecture as the destination.
import {existsSync,cpSync,mkdirSync,rmSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {basename} from 'node:path';
if(process.platform!=='linux'){console.error('Build cPanel bundle in Linux matching target architecture.');process.exit(1);}
const run=(cmd,args,env=process.env)=>{const r=spawnSync(cmd,args,{stdio:'inherit',env});if(r.status!==0)process.exit(r.status||1);};
run('npm',['run','build'],{...process.env,NX_HUB_STANDALONE:'1'});
if(!existsSync('.next/standalone/server.js')){console.error('Standalone server missing');process.exit(1);}
const target='artifacts/cpanel-uat';
rmSync(target,{recursive:true,force:true});mkdirSync(target,{recursive:true});
cpSync('.next/standalone',target,{recursive:true,filter:src=>!basename(src).startsWith('.env')});
mkdirSync(target+'/.next',{recursive:true});cpSync('.next/static',target+'/.next/static',{recursive:true});
if(existsSync('public'))cpSync('public',target+'/public',{recursive:true});
console.log('Bundle ready at '+target+'; configure runtime environment separately. Do not upload to public_html.');
