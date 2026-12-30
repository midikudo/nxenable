/** Trust the configured external origin behind cPanel/Passenger. Never trust arbitrary forwarded host headers. */
export function trustedOrigin(request: Request, configured?: string, production=false): boolean {
 try {
   const target=new URL(configured||request.url);
   if(configured && (target.username || target.password || target.pathname!=='/' || target.search || target.hash))return false;
   if(configured && production && target.protocol!=='https:')return false;
   return request.headers.get('origin')===target.origin;
 } catch{return false;}
}
export function validOwner(user:{id?:string;email?:string;email_confirmed_at?:string}|null|undefined, email?:string, ownerId?:string, production=false):boolean {
 if(!user?.id||!user.email_confirmed_at||!user.email||!email)return false;
 if(user.email.toLowerCase()!==email.trim().toLowerCase())return false;
 if(production&&!ownerId)return false;
 return !ownerId||user.id===ownerId.trim();
}
