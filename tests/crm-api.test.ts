import {beforeEach,describe,expect,it,vi} from 'vitest';
const mock=vi.hoisted(()=>({admin:vi.fn(),database:vi.fn(),sameOrigin:vi.fn()}));
vi.mock('@/lib/hub/server',()=>({...mock,allowed:vi.fn(),allowedUser:vi.fn(),authClient:vi.fn(),cookieName:'test',hashToken:vi.fn()}));
import {POST} from '@/app/api/hub/route';
const id='16310597-e6ad-4170-9832-1ff8129f2655';
const req=(value:unknown)=>new Request('https://exnable.com/api/hub',{method:'POST',headers:{'content-type':'application/json','origin':'https://exnable.com'},body:JSON.stringify(value)});
const follow={action:'crm_followup',id,date:'2027-01-02',note:'  ติดต่อแล้ว  '};
beforeEach(()=>{mock.admin.mockReset().mockResolvedValue(true);mock.sameOrigin.mockReset().mockReturnValue(true);mock.database.mockReset()});
describe('CRM protected actions',()=>{
 it.each(['crm_history','crm_followup','crm_convert'])('rejects unauthenticated %s before DB',async action=>{mock.admin.mockResolvedValue(false);expect((await POST(req({action,id}))).status).toBe(401);expect(mock.database).not.toHaveBeenCalled()});
 it('rejects cross origin before DB',async()=>{mock.sameOrigin.mockReturnValue(false);expect((await POST(req(follow))).status).toBe(403);expect(mock.database).not.toHaveBeenCalled()});
 it.each([{...follow,date:'2027-02-30'},{...follow,note:'x'.repeat(2001)},{...follow,id:'bad'},{action:'crm_convert',id,customerId:'bad'}])('rejects invalid payload %#',async payload=>{const rpc=vi.fn();mock.database.mockReturnValue({rpc});expect((await POST(req(payload))).status).toBe(400);expect(rpc).not.toHaveBeenCalled()});
 it('uses atomic follow-up RPC including trimmed note and calendar date',async()=>{const rpc=vi.fn().mockResolvedValue({data:true,error:null});mock.database.mockReturnValue({rpc});expect((await POST(req(follow))).status).toBe(200);expect(rpc).toHaveBeenCalledWith('hub_crm_followup',{p_lead:id,p_date:'2027-01-02',p_note:'ติดต่อแล้ว'})});
 it('supports clearing the date',async()=>{const rpc=vi.fn().mockResolvedValue({data:true,error:null});mock.database.mockReturnValue({rpc});expect((await POST(req({...follow,date:null,note:''}))).status).toBe(200);expect(rpc).toHaveBeenCalledWith('hub_crm_followup',{p_lead:id,p_date:null,p_note:''})});
 it('converts through database RPC only',async()=>{const rpc=vi.fn().mockResolvedValue({data:id,error:null});mock.database.mockReturnValue({rpc});const r=await POST(req({action:'crm_convert',id,customerId:null}));expect(await r.json()).toEqual({customerId:id});expect(rpc).toHaveBeenCalledWith('hub_crm_convert',{p_lead:id,p_customer:null})});
 it('fails closed on unavailable conversion',async()=>{mock.database.mockReturnValue({rpc:vi.fn().mockResolvedValue({data:null,error:null})});expect((await POST(req({action:'crm_convert',id,customerId:null}))).status).toBe(409)});
 it('does not leak database errors',async()=>{mock.database.mockReturnValue({rpc:vi.fn().mockResolvedValue({data:null,error:{message:'private'}})});const r=await POST(req(follow));expect(r.status).toBe(503);expect(await r.json()).toEqual({error:'Follow-up unavailable'})});
 it('scopes history by lead and bounds results',async()=>{const limit=vi.fn().mockResolvedValue({data:[],error:null}),order=vi.fn(()=>({limit})),eq=vi.fn(()=>({order})),select=vi.fn(()=>({eq}));mock.database.mockReturnValue({from:vi.fn(()=>({select}))});expect((await POST(req({action:'crm_history',id}))).status).toBe(200);expect(eq).toHaveBeenCalledWith('lead_id',id);expect(limit).toHaveBeenCalledWith(100)});
});
