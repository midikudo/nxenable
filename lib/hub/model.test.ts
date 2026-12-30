import {describe,it,expect} from 'vitest';
import {validateRecord,documentHtml,documentSnapshot,defaultLanding,type HubRecord} from './model';
const doc={kind:'document',title:'Quote',status:'ISSUED',data:{type:'ใบเสนอราคา',number:'Q-001',customer:'Customer',issuer:'Owner',date:'2026-12-30',body:'Scope',amount:'100.00'}};
describe('Business Hub validation',()=>{
 it('accepts valid document',()=>expect(validateRecord(doc).data.amount).toBe('100.00'));
 it('rejects unknown kind',()=>expect(()=>validateRecord({...doc,kind:'unknown'})).toThrow());
 it('rejects unknown status',()=>expect(()=>validateRecord({...doc,status:'HACK'})).toThrow());
 it('requires issuer',()=>expect(()=>validateRecord({...doc,data:{...doc.data,issuer:''}})).toThrow());
 it('rejects invalid amount',()=>expect(()=>validateRecord({...doc,data:{...doc.data,amount:'-1'}})).toThrow());
 it('rejects unsupported finance type',()=>expect(()=>validateRecord({kind:'finance',title:'x',status:'PAID',data:{type:'x'}})).toThrow());
 it('drops undeclared fields',()=>expect(validateRecord({...doc,data:{...doc.data,secret:'x'}}).data.secret).toBeUndefined());
 it('escapes HTML in document',()=>expect(documentHtml(documentSnapshot({...doc,kind:'document',id:'test',created_at:'',updated_at:'',data:{...doc.data,body:'<script>alert(1)</script>'}} as HubRecord))).toContain('&lt;script&gt;'));
 it('renders new brand on generated documents',()=>{const html=documentHtml(documentSnapshot({...doc,kind:'document',id:'test',created_at:'',updated_at:''} as HubRecord));expect(html).toContain('<strong>EXNABLE</strong>');expect(html).not.toContain('NXENABLE');});
 it('rejects bad CMS sections',()=>expect(()=>validateRecord({kind:'landing',title:'Home',status:'PUBLISHED',data:{...defaultLanding,sections:'script'}})).toThrow());
 it('does not accept a client-supplied published snapshot',()=>expect(validateRecord({kind:'landing',title:'Home',status:'DRAFT',data:{...defaultLanding,published:'bad'}}).data.published).toBeUndefined());
});
