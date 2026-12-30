import {describe,it,expect} from 'vitest';
import {trustedOrigin,validOwner} from './origin';
const req=(origin?:string)=>new Request('http://127.0.0.1:3000/api/hub',{headers:origin?{origin}:{}});
const user={id:'u1',email:'owner@example.com',email_confirmed_at:'2026-01-01'};
describe('cPanel origin and owner guard',()=>{
 it('accepts exact configured external origin',()=>expect(trustedOrigin(req('https://uat.example.com'),'https://uat.example.com',true)).toBe(true));
 it('rejects foreign or missing Origin',()=>{expect(trustedOrigin(req('https://evil.example.com'),'https://uat.example.com',true)).toBe(false);expect(trustedOrigin(req(),'https://uat.example.com',true)).toBe(false);});
 it('rejects insecure explicit production origin',()=>expect(trustedOrigin(req('http://uat.example.com'),'http://uat.example.com',true)).toBe(false));
 it('rejects configured path or malformed URL',()=>{expect(trustedOrigin(req('https://uat.example.com'),'https://uat.example.com/foo',true)).toBe(false);expect(trustedOrigin(req(),'invalid',true)).toBe(false);});
 it('supports same-origin local dev',()=>expect(trustedOrigin(req('http://127.0.0.1:3000'))).toBe(true));
 it('allows verified exact owner',()=>expect(validOwner(user,'OWNER@example.com','u1',true)).toBe(true));
 it('rejects wrong user UUID even with matching email',()=>expect(validOwner(user,'owner@example.com','u2',true)).toBe(false));
 it('rejects unverified user and missing prod UUID',()=>{expect(validOwner({...user,email_confirmed_at:undefined},'owner@example.com','u1',true)).toBe(false);expect(validOwner(user,'owner@example.com',undefined,true)).toBe(false);});
});
