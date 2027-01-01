import {describe,it,expect} from 'vitest';
import {bangkokDate,validDate,dueLeads,dashboardData,type Lead} from '@/lib/hub/crm';
import type {HubRecord} from '@/lib/hub/model';
const lead=(over:Partial<Lead>={}):Lead=>({id:'1',name:'Test',company:null,email:'test@example.com',phone:null,project_type:null,estimated_budget:null,expected_timeline:null,message:'Test',status:'NEW',created_at:'2026-12-01',follow_up_date:null,customer_record_id:null,...over});
const finance=(type:string,amount:string,date:string,status='PAID'):HubRecord=>({id:'1',kind:'finance',title:'test',status,data:{type,amount,date},created_at:'',updated_at:''});
describe('CRM dashboard',()=>{
 it('uses Bangkok calendar date',()=>{expect(bangkokDate(new Date('2026-12-31T18:00:00Z'))).toBe('2027-01-01')});
 it('validates actual dates',()=>{expect(validDate('2027-02-29')).toBe(false);expect(validDate('2028-02-29')).toBe(true);expect(validDate('2027-1-01')).toBe(false);expect(validDate(null)).toBe(false)});
 it('includes only active due dates, sorted earliest first',()=>{expect(dueLeads([lead({id:'today',follow_up_date:'2027-01-01'}),lead({id:'late',follow_up_date:'2026-12-30'}),lead({status:'WON',follow_up_date:'2026-12-20'}),lead({follow_up_date:'2027-01-02'}),lead()], '2027-01-01').map(l=>l.id)).toEqual(['late','today'])});
 it('aggregates only recorded paid receipt and expense, separate from monthly window',()=>{
  const d=dashboardData([finance('income','35000','2027-01-01'),finance('expense','500','2026-12-01'),finance('income','5000','2026-01-01'),finance('income','999','2027-01-01','PENDING'),finance('expense','bad','2027-01-01'),finance('expense','100','2027-01-01','CANCELLED')],[lead(),lead({status:'WON'})],'2027-01-01');
  expect(d.months.map(m=>m.month)).toEqual(['2026-08','2026-09','2026-10','2026-11','2026-12','2027-01']);
  expect(d.income).toBe(40000);expect(d.expense).toBe(500);expect(d.months.at(-1)?.income).toBe(35000);expect(d.active).toBe(1);
 });
 it('reports empty data without fabricated figures',()=>{const d=dashboardData([],[],'2027-01-01');expect(d.months.every(m=>m.income===0&&m.expense===0)).toBe(true);expect(d.stages.every(s=>s.count===0)).toBe(true)});
});
