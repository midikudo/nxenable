import {describe,it,expect} from 'vitest';
import {defaultCompany,validateCompany,readCompany,validLogo,documentCompanySnapshot,MAX_LOGO_BYTES} from './company';
import {documentHtml,documentSnapshot,validateRecord,type HubRecord} from './model';

// 1×1 PNG, synthetic fixture only.
const logo='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jXxkAAAAASUVORK5CYII=';
const doc:HubRecord={id:'test',kind:'document',title:'Quotation',status:'DRAFT',created_at:'',updated_at:'',data:{type:'ใบเสนอราคา',number:'QT-1',issuer:'EXNABLE',customer:'Test',date:'2026-12-31',amount:'35000',body:'Scope'}};
const profile={...defaultCompany,legalName:'ทดสอบ',email:'test@example.com',taxId:'1234567890123',address:'ที่อยู่ทดสอบ',logo};

describe('R1.3B company profile',()=>{
 it('allows an empty official identity without inventing legal data',()=>expect(validateCompany({})).toEqual(defaultCompany));
 it('accepts a bounded PNG and declared fields only',()=>{
  expect(validLogo(logo)).toBe(true);
  expect(validateCompany({...profile,secret:'ignored'})).toEqual(profile);
 });
 it('rejects external URLs, SVG, bad base64 and oversized images',()=>{
  for(const value of ['https://example.com/logo.png','data:image/svg+xml;base64,AAAA','data:image/png;base64,!!','data:image/png;base64,'+'A'.repeat(MAX_LOGO_BYTES*2)])expect(validLogo(value)).toBe(false);
 });
 it('rejects invalid PNG dimensions and missing IHDR',()=>{
  const raw=Buffer.from(logo.split(',')[1],'base64');raw.writeUInt32BE(641,16);
  expect(validLogo('data:image/png;base64,'+raw.toString('base64'))).toBe(false);
  raw.write('IDAT',12);
  expect(validLogo('data:image/png;base64,'+raw.toString('base64'))).toBe(false);
 });
 it('validates optional Thai tax ID shape, email and input lengths',()=>{
  expect(()=>validateCompany({taxId:'123'})).toThrow();
  expect(()=>validateCompany({email:'not-an-email'})).toThrow();
  expect(()=>validateCompany({legalName:'x'.repeat(201)})).toThrow();
 });
 it('creates a profile snapshot for new and resaved draft documents',()=>{
  expect(JSON.parse(documentCompanySnapshot(undefined,profile)!)).toEqual(profile);
  expect(JSON.parse(documentCompanySnapshot(doc,profile)!)).toEqual(profile);
 });
 it('preserves issued/void snapshots and legacy issued documents',()=>{
  const old=JSON.stringify({...defaultCompany,legalName:'Original'});
  expect(documentCompanySnapshot({...doc,status:'ISSUED',data:{...doc.data,companyProfile:old}},profile)).toBe(old);
  expect(documentCompanySnapshot({...doc,status:'VOID',data:{...doc.data,companyProfile:old}},profile)).toBe(old);
  expect(documentCompanySnapshot({...doc,status:'ISSUED'},profile)).toBeUndefined();
 });
 it('does not trust profile snapshots supplied by the client',()=>{
  expect(validateRecord({...doc,data:{...doc.data,companyProfile:JSON.stringify(profile)}}).data.companyProfile).toBeUndefined();
 });
 it('prints legal fields escaped and embeds only safe raster logos',()=>{
  const html=documentHtml(documentSnapshot({...doc,data:{...doc.data,companyProfile:JSON.stringify({...profile,legalName:'<script>evil</script>'})}}));
  expect(html).toContain('&lt;script&gt;evil&lt;/script&gt;');
  expect(html).toContain('src="'+logo+'"');
  expect(html).toContain('เลขประจำตัวผู้เสียภาษี 1234567890123');
  expect(html).not.toContain('<script>');
 });
 it('handles old and malformed snapshots with the existing EXNABLE mark',()=>{
  expect(readCompany('bad')).toBeUndefined();
  const legacy=documentHtml(documentSnapshot(doc));
  expect(legacy).toContain('class="brand-default-wordmark"');
  expect(legacy).not.toContain('เลขประจำตัวผู้เสียภาษี');
  expect(documentHtml({...documentSnapshot(doc),company:{...profile,logo:'https://example.com'}})).not.toContain('https://example.com');
 });
});
