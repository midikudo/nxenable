import {beforeEach,describe,expect,it,vi} from 'vitest';
import {defaultCompany} from '@/lib/hub/company';

const mock=vi.hoisted(()=>({admin:vi.fn(),database:vi.fn(),sameOrigin:vi.fn()}));
vi.mock('@/lib/hub/server',()=>({...mock,allowed:vi.fn(),allowedUser:vi.fn(),authClient:vi.fn(),cookieName:'test',hashToken:vi.fn()}));
import {GET,POST} from '@/app/api/hub/route';

const current={...defaultCompany,legalName:'Verified owner'};
const id='16310597-e6ad-4170-9832-1ff8129f2655';
const row={kind:'document',title:'Test',status:'ISSUED',data:{type:'ใบเสนอราคา',number:'T-1',issuer:'Owner',customer:'Test',date:'2026-12-31',body:'Scope',amount:'100'}};
const req=(data:unknown)=>new Request('https://exnable.com/api/hub',{method:'POST',headers:{'Content-Type':'application/json','Origin':'https://exnable.com'},body:JSON.stringify(data)});

beforeEach(()=>{
 mock.admin.mockReset().mockResolvedValue(true);
 mock.database.mockReset();
 mock.sameOrigin.mockReset().mockReturnValue(true);
});

describe('R1.3B company API',()=>{
 it('does not query company data when unauthenticated',async()=>{
  mock.admin.mockResolvedValue(false);
  expect((await GET()).status).toBe(401);
  expect((await POST(req({action:'company',profile:current}))).status).toBe(401);
  expect(mock.database).not.toHaveBeenCalled();
 });
 it('rejects cross-origin settings writes before database access',async()=>{
  mock.sameOrigin.mockReturnValue(false);
  expect((await POST(req({action:'company',profile:current}))).status).toBe(403);
  expect(mock.database).not.toHaveBeenCalled();
 });
 it('writes a validated singleton only',async()=>{
  const single=vi.fn().mockResolvedValue({data:{data:current},error:null});
  const upsert=vi.fn().mockReturnValue({select:()=>({single})});
  mock.database.mockReturnValue({from:vi.fn().mockReturnValue({upsert})});
  const response=await POST(req({action:'company',profile:{...current,secret:'ignore'}}));
  expect(response.status).toBe(200);
  expect(upsert).toHaveBeenCalledWith({id:1,data:current,updated_at:expect.any(String)},{onConflict:'id'});
  expect(await response.json()).toEqual({company:current});
 });
 it('rejects unsafe logos without writing settings',async()=>{
  const from=vi.fn();
  mock.database.mockReturnValue({from});
  const response=await POST(req({action:'company',profile:{...current,logo:'https://evil.example/logo.png'}}));
  expect(response.status).toBe(400);
  expect(from).not.toHaveBeenCalled();
 });
 it('captures server-side settings instead of a client-supplied document snapshot',async()=>{
  const insert=vi.fn().mockReturnValue({select:()=>({single:async()=>({data:{id},error:null})})});
  const maybeSingle=vi.fn().mockResolvedValue({data:{data:current},error:null});
  const from=vi.fn((table:string)=>table==='hub_company_profile'?{select:()=>({eq:()=>({maybeSingle})})}:{insert});
  mock.database.mockReturnValue({from});
  expect((await POST(req({action:'save',record:{...row,data:{...row.data,companyProfile:'forged'}}}))).status).toBe(200);
  expect(insert.mock.calls[0][0].data.companyProfile).toBe(JSON.stringify(current));
 });
 it('keeps the issued snapshot when settings change',async()=>{
  const old=JSON.stringify({...defaultCompany,legalName:'Old profile'});
  const single=vi.fn().mockResolvedValue({data:{kind:'document',status:'ISSUED',data:{companyProfile:old}},error:null});
  const update=vi.fn().mockReturnValue({eq:()=>({select:()=>({single:async()=>({data:{id},error:null})})})});
  const from=vi.fn().mockReturnValue({select:()=>({eq:()=>({single})}),update});
  mock.database.mockReturnValue({from});
  expect((await POST(req({action:'save',id,record:row}))).status).toBe(200);
  expect(update.mock.calls[0][0].data.companyProfile).toBe(old);
  expect(from).not.toHaveBeenCalledWith('hub_company_profile');
 });
});
