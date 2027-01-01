'use client';
import { CalendarClock, ContactRound, Users, BriefcaseBusiness, Wallet, Plus, ArrowUpRight } from 'lucide-react';
import { dashboardData, stageNames, bangkokDate, type Lead } from '@/lib/hub/crm';
import type {HubRecord,Kind} from '@/lib/hub/model';
const money=(n:number)=>new Intl.NumberFormat('th-TH',{maximumFractionDigits:2}).format(n);
const monthLabel=(month:string)=>new Intl.DateTimeFormat('th-TH',{month:'short',timeZone:'UTC'}).format(new Date(month+'-01T00:00:00Z'));
export default function Dashboard({records,leads,navigate,create,selectLead}:{records:HubRecord[];leads:Lead[];navigate:(tab:Kind|'leads')=>void;create:(kind:Kind)=>void;selectLead:(id:string)=>void}){
 const today=bangkokDate(),d=dashboardData(records,leads,today),max=Math.max(1,...d.months.flatMap(m=>[m.income,m.expense]));
 const metrics=[{label:'Lead ที่ต้องติดตาม',value:d.active,Icon:ContactRound,tab:'leads'},{label:'ลูกค้า',value:d.customers,Icon:Users,tab:'customer'},{label:'โปรเจกต์ที่ดำเนินการ',value:d.projects,Icon:BriefcaseBusiness,tab:'project'},{label:'เงินรับสุทธิ (บาท)',value:money(d.income-d.expense),Icon:Wallet,tab:'finance'}] as const;
 return <div className="crm-dashboard">
 <div className="crm-intro"><div><h2>ภาพรวมธุรกิจของคุณ</h2><p>ข้อมูลการขาย งาน และการเงินในที่เดียว</p></div><span>{new Intl.DateTimeFormat('th-TH',{dateStyle:'long',timeZone:'Asia/Bangkok'}).format(new Date())}</span></div>
 {(records.length>=500||leads.length>=500)&&<p className="hub-notice">ข้อมูลสรุปจากรายการล่าสุดสูงสุด 500 รายการต่อประเภทข้อมูลที่โหลด ยอดอาจไม่ครบทั้งหมด</p>}
 <div className="hub-metrics crm-metrics">{metrics.map(({label,value,Icon,tab})=><button key={tab} onClick={()=>navigate(tab)}><span className="crm-metric-top"><span className="crm-metric-icon"><Icon size={19}/></span><ArrowUpRight size={16}/></span><small>{label}</small><strong>{value}</strong></button>)}</div>
 <div className="crm-grid">
 <article className="hub-card crm-chart"><div className="crm-card-heading"><div><h2>รายรับและรายจ่าย</h2><p className="hub-muted">6 เดือนล่าสุด · เฉพาะรายการสถานะ PAID</p></div><button className="hub-secondary" onClick={()=>navigate('finance')}>ดูการเงิน</button></div>
 <div className="crm-chart-legend"><span><i/>รายรับ</span><span><i/>รายจ่าย</span></div>
 <div className="crm-bars" aria-label="รายรับและรายจ่ายรายเดือน">{d.months.map(m=><div className="crm-bar-group" key={m.month}><div className="crm-bar-pair"><div className="crm-bar income" style={{height:(m.income/max*100)+'%'}} title={monthLabel(m.month)+' รายรับ '+money(m.income)}/><div className="crm-bar expense" style={{height:(m.expense/max*100)+'%'}} title={monthLabel(m.month)+' รายจ่าย '+money(m.expense)}/></div><small>{monthLabel(m.month)}</small></div>)}</div>
 <details className="crm-chart-values"><summary>ดูยอดแต่ละเดือน</summary>{d.months.map(m=><div className="hub-line" key={m.month}><span>{m.month}</span><span>รับ ฿{money(m.income)} · จ่าย ฿{money(m.expense)}</span></div>)}</details>
 <div className="crm-totals"><div><small>รายรับสะสมที่บันทึก</small><strong>฿{money(d.income)}</strong></div><div><small>รายจ่ายสะสมที่บันทึก</small><strong>฿{money(d.expense)}</strong></div></div>
 <p className="hub-muted">ไม่ใช่ยอดบัญชีธนาคารหรืองบการเงิน</p></article>
 <article className="hub-card"><div className="crm-card-heading"><h2>Sales Pipeline</h2><button className="hub-secondary" onClick={()=>navigate('leads')}>เปิด Leads</button></div>{d.stages.filter(s=>s.status!=='SPAM').map(s=><div className="crm-stage-row" key={s.status}><div><span>{stageNames[s.status]}</span><strong>{s.count}</strong></div><div className="crm-track"><i style={{width:(s.count/Math.max(1,leads.length)*100)+'%'}}/></div></div>)}</article>
 </div>
 <div className="hub-panels"><article className="hub-card"><div className="crm-card-heading"><h2><CalendarClock size={19}/> ถึงกำหนดติดตาม ({d.due.length})</h2><button className="hub-secondary" onClick={()=>navigate('leads')}>ดูทั้งหมด</button></div>{d.due.slice(0,5).map(l=><button className="crm-lead-row" key={l.id} onClick={()=>selectLead(l.id)}><span><strong>{l.name}</strong><small>{l.company||l.email}</small></span><span className="crm-due">{l.follow_up_date===today?'วันนี้':l.follow_up_date}</span></button>)}{!d.due.length&&<p className="hub-muted">ไม่มีรายการถึงกำหนดติดตาม</p>}</article><article className="hub-card"><div className="crm-card-heading"><h2>Lead ล่าสุด</h2></div>{leads.slice(0,5).map(l=><button className="crm-lead-row" key={l.id} onClick={()=>selectLead(l.id)}><span><strong>{l.name}</strong><small>{l.company||l.email}</small></span><span className="hub-chip">{stageNames[l.status]||l.status}</span></button>)}{!leads.length&&<p className="hub-muted">ยังไม่มี Lead</p>}</article></div>
 <article className="hub-card"><h2>เริ่มต้นทำงาน</h2><div className="hub-actions">{([['customer','ลูกค้า'],['project','โปรเจกต์'],['document','เอกสาร'],['finance','รายการการเงิน']] as const).map(([kind,label])=><button className="hub-secondary" key={kind} onClick={()=>create(kind)}><Plus size={16}/> เพิ่ม{label}</button>)}</div></article>
 </div>
}
