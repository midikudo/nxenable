import {describe,it,expect} from 'vitest';
import {documentHtml,type Snapshot} from './model';

const doc:Snapshot={title:'พัฒนาเว็บไซต์',type:'ใบเสนอราคา',number:'QT-0001',issuer:'EXNABLE',customer:'ลูกค้าทดสอบ',date:'2026-12-31',amount:'35000',body:'รายละเอียดงาน\n1. ออกแบบ UI/UX\n2. พัฒนาเว็บไซต์'};

describe('R1.3A A4 business documents',()=>{
 it('renders a self-contained A4 document with the existing data model',()=>{
  const html=documentHtml(doc);
  expect(html).toContain('@page { size:A4 portrait');
  expect(html).toContain('35,000.00');
  expect(html).toContain('31 ธันวาคม 2569');
  expect(html).toContain('รายละเอียดงาน\n1. ออกแบบ UI/UX');
  expect(html).toContain('<strong>EXNABLE</strong>');
  expect(html).not.toContain('<script>');
  expect(html).not.toContain('print-document');
 });
 it('shows one distinct draft label and never marks issued documents as drafts',()=>{
  const draft=documentHtml(doc,{status:'DRAFT'});
  expect(draft.match(/ฉบับร่าง \/ DRAFT/g)).toHaveLength(1);
  expect(draft).not.toContain('DRAFT / DRAFT');
  expect(documentHtml(doc,{status:'ISSUED'})).not.toContain('ฉบับร่าง / DRAFT');
  expect(documentHtml(doc,{status:'VOID'})).toContain('ยกเลิก / VOID');
 });
 it('adds self-contained print behavior only for the admin print preview',()=>{
  const html=documentHtml(doc,{status:'DRAFT',autoPrint:true});
  expect(html).toContain('id="print-document"');
  expect(html).toContain('window.print()');
  expect(html).toContain('document.fonts?.ready');
  expect(html).toContain('.print-toolbar { display:none!important }');
  expect(documentHtml(doc,{status:'DRAFT'})).not.toContain('window.print()');
 });
 it('escapes all document fields, including title, date and legacy values',()=>{
  const malicious='<img src=x onerror=alert(1)>';
  const html=documentHtml({title:malicious,type:malicious,number:malicious,issuer:malicious,customer:malicious,date:malicious,amount:malicious,body:malicious});
  expect(html).not.toContain(malicious);
  expect(html).toContain('&lt;img');
  expect(html).not.toContain('<script>');
 });
 it('retains valid zero amounts and omits missing / invalid legacy amounts',()=>{
  expect(documentHtml({...doc,amount:'0'})).toContain('0.00');
  expect(documentHtml({...doc,amount:''})).not.toContain('จำนวนเงินตามเอกสาร');
  expect(documentHtml({...doc,amount:'NaN'})).not.toContain('จำนวนเงินตามเอกสาร');
 });
 it('renders private attachment links inside the shared paper without scripts or object paths',()=>{
  const html=documentHtml(doc,{attachments:[{id:'a&b',filename:'<test>.pdf'}]});
  expect(html).toContain('href="?file=a%26b"');
  expect(html).toContain('&lt;test&gt;.pdf');
  expect(html.indexOf('class="attachments"')).toBeLessThan(html.indexOf('</main>'));
  expect(html).not.toContain('<script>');
 });
});
