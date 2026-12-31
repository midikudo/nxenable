/** Public document identity only. Never store bank credentials or private secrets here. */
export const companyFields=['legalName','address','taxId','email','phone','logo'] as const;
export type CompanyProfile=Record<typeof companyFields[number],string>;
export const defaultCompany:CompanyProfile={legalName:'',address:'',taxId:'',email:'',phone:'',logo:''};
export const MAX_LOGO_BYTES=32768;
export const MAX_LOGO_WIDTH=640;
export const MAX_LOGO_HEIGHT=320;
const logoPrefix='data:image/png;base64,';

/** Reject remote URLs, SVG and oversized payloads. Check PNG signature and IHDR bounds.
 * The upload UI rasterizes actual decoded images; no untrusted markup is rendered.
 */
export function validLogo(value:string):boolean {
 if(value==='')return true;
 if(!value.startsWith(logoPrefix))return false;
 const b64=value.slice(logoPrefix.length);
 if(!b64||b64.length>Math.ceil(MAX_LOGO_BYTES/3)*4||!(/^[A-Za-z0-9+/]+={0,2}$/).test(b64)||b64.length%4!==0)return false;
 try{
  const raw=atob(b64);
  if(raw.length<33||raw.length>MAX_LOGO_BYTES||btoa(raw)!==b64)return false;
  const bytes=Uint8Array.from(raw,c=>c.charCodeAt(0));
  const png=[137,80,78,71,13,10,26,10];
  if(!png.every((v,i)=>bytes[i]===v))return false;
  const view=new DataView(bytes.buffer);
  if(view.getUint32(8)!==13||String.fromCharCode(...bytes.slice(12,16))!=='IHDR')return false;
  const width=view.getUint32(16),height=view.getUint32(20);
  return width>0&&height>0&&width<=MAX_LOGO_WIDTH&&height<=MAX_LOGO_HEIGHT;
 }catch{return false;}
}

export function validateCompany(value:unknown):CompanyProfile {
 if(!value||typeof value!=='object'||Array.isArray(value))throw new Error('Invalid company details');
 const input=value as Record<string,unknown>,profile={...defaultCompany};
 const limits={legalName:200,address:1000,taxId:13,email:254,phone:60,logo:logoPrefix.length+Math.ceil(MAX_LOGO_BYTES/3)*4};
 for(const key of companyFields){
  const val=input[key]??'';
  if(typeof val!=='string'||val.length>limits[key])throw new Error('Invalid company field: '+key);
  profile[key]=val.trim();
 }
 if(profile.taxId&&!/^\d{13}$/.test(profile.taxId))throw new Error('Tax ID must be 13 digits');
 if(profile.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email))throw new Error('Invalid company email');
 if(!validLogo(profile.logo))throw new Error('Logo must be an optimized PNG (max 32 KB, 640 × 320)');
 return profile;
}

/** Stored snapshots are immutable for issued/void documents; invalid legacy values fall back safely. */
export function readCompany(value:unknown):CompanyProfile|undefined {
 try{
  if(typeof value==='string')return validateCompany(JSON.parse(value));
  if(value&&typeof value==='object')return validateCompany(value);
 }catch{/* Legacy rows without a usable profile retain the default brand. */}
 return undefined;
}

export function documentCompanySnapshot(previous:{status:string;data:Record<string,string>}|undefined, current:CompanyProfile):string|undefined {
 if(previous&&previous.status!=='DRAFT')return previous.data.companyProfile;
 return JSON.stringify(current);
}
