// Tek birim ve gösterge için kesinleşen her ölçüm ayda bir kez sayılır.
// PG, BH ve süreç kodları aynı ölçüme farklı ölçü birimleriyle başvurabilir.
import {baseItems,canonicalCode,canonicalFactor,dueMonth,available,round,value,aggregate} from './monthly-model.js?v=plan69';
import {attainment} from './budget-progress.js?v=plan69';
import {goals as referenceGoals} from './plan-data.js?v=plan69';

const valid=v=>v!==null&&v!==undefined&&v!==''&&Number.isFinite(+v);
const key=(u,c)=>u+'/'+canonicalCode(c);
const scale=(n,f)=>valid(n)?round(+n*f):null;
const month=(year,n)=>year+'-'+String(n).padStart(2,'0');
const priority=e=>e.code===canonicalCode(e.code)?2:e.code.startsWith('BH-')?1:0;

function indexEvents(events,items,year,publicOnly){
 const buckets=new Map();
 for(const e of events){
  const source=items.get(e.code);
  if(!source||source.unit!==e.unit||!e.data)continue;
  const plan=e.action==='plan';
  if(plan?String(e.period)!==String(year):
   !(e.action==='publish'||!publicOnly&&e.action==='accept')||
   !String(e.period).startsWith(year+'-')||!available(source,e.period))continue;
  const id=key(e.unit,e.code);
  if(!buckets.has(id))buckets.set(id,new Map());
  const byMonth=buckets.get(id),period=plan?'plan':e.period;
  const old=byMonth.get(period);
  // An archived local code cannot supersede a canonical observation.
  if(!old||priority(e)>priority(old)||priority(e)===priority(old)&&
    (old.id==null||e.id==null||+e.id>=+old.id))byMonth.set(period,e);
 }
 return buckets;
}

function periodTarget(item,annual,wholeYear,targets,entries){
 if(!targets.length)return null;
 if(wholeYear&&annual!=null)return annual;
 if(item.mode==='progress'||item.mode==='last')return targets.at(-1);
 if(targets.includes(null))return null;
 if(item.mode==='sum')return round(targets.reduce((a,b)=>a+b,0));
 if(targets.every(v=>v===targets[0]))return targets[0];
 // Changing rate targets require the denominators of all scheduled observations.
 if(targets.length!==entries.length)return null;
 const weight=entries.reduce((a,e)=>a+Number(e.data.base),0);
 return weight>0?round(entries.reduce((a,e,i)=>a+Number(e.data.base)*targets[i],0)/weight):null;
}

function observation(e,factor){
 const f=factor/canonicalFactor(e.code);
 if(f===1)return e;
 return {...e,data:{...e.data,amount:scale(e.data.amount,f),target:scale(e.data.target,f)}};
}

function measure(item,byMonth,periods,wholeYear){
 const planEvent=byMonth?.get('plan'),plan=planEvent?.data;
 const factor=canonicalFactor(item.code);
 const convert=planEvent?factor/canonicalFactor(planEvent.code):1;
 const frequency=plan?.frequency||'month';
 const scheduled=periods.filter(p=>available(item,p)&&dueMonth(p,frequency));
 const entries=[],targets=[];
 for(const p of scheduled){
  const event=byMonth?.get(p);
  const accepted=event&&value(item.mode,event.data)!=null?observation(event,factor):null;
  if(accepted)entries.push(accepted);
  // Historical final entries may predate the mandatory yearly distribution.
  targets.push(plan?scale(plan.values?.[Number(p.slice(-2))-1],convert):scale(accepted?.data.target,1));
 }
 // The yearly revision replaces the original net appropriation change, even
 // when a revision restores the initial appropriation (change === 0).
 if(item.area==='budget')item={...item,change:plan?.change??item.change??0};
 const annualTarget=item.area==='budget'&&valid(item.initialBudget)&&valid(item.change)?
  round(+item.initialBudget+Number(item.change)):scale(plan?.annual,convert);
 const expected=scheduled.length,count=entries.length,complete=expected>0&&expected===count;
 const target=periodTarget(item,annualTarget,wholeYear,targets,entries);
 const actual=aggregate(item,entries);
 const score=!complete||target==null||actual==null?null:item.area==='budget'?
  target>0?round(100*actual/target):null:attainment(actual,target,item.lower);
 return {...item,canonicalCode:canonicalCode(item.code),annualTarget,target,actual,score,
  entries,count,expected,complete,frequency,scheduled};
}

// A March observation for a quarterly KPI covers January–March. It cannot
// be compared with March expenses alone, even if both entries are final.
function windowKey(r){
 if(!r?.scheduled.length)return null;
 const first=r.scheduled[0],last=r.scheduled.at(-1);
 const stride={month:1,quarter:3,half:6,year:12}[r.frequency];
 const start=month(first.slice(0,4),Number(first.slice(-2))-stride+1);
 return [r.start>start?r.start:start,last].join('/');
}

export function strategyRows({year,from=1,to=12,unit=null,units=null,goals=referenceGoals,
 custom=[],events=[],publicOnly=false}){
 const result={strategy:[],performance:[],budget:[],process:[],control:[],risk:[]};
 const allowed=u=>Number.isInteger(u)&&u>=0&&u<16&&(unit==null||u===Number(unit))&&
   (units==null||units.includes(u));
 if(!/^202[5-9]$/.test(String(year))||!Number.isInteger(+from)||!Number.isInteger(+to)||
    +from<1||+to>12||+from>+to)return result;
 const periods=Array.from({length:+to-from+1},(_,i)=>month(year,+from+i));
 const wholeYear=+from===1&&+to===12;
 const items=new Map(baseItems.map(i=>[i.code,i]));
 for(const i of custom)if(i?.code&&!items.has(i.code))items.set(i.code,i);
 const buckets=indexEvents(events,items,year,publicOnly);
 const active=i=>allowed(i.unit)&&periods.some(p=>available(i,p));
 const row=i=>measure(i,buckets.get(key(i.unit,i.code)),periods,wholeYear);
 const metrics=new Map();
 // Preserve the 48 departmental display codes even when data comes from
 // a plan or process indicator. Extra planned indicators appear only once.
 for(const i of baseItems)if(i.primary&&active(i))metrics.set(key(i.unit,i.code),row(i));
 const customCodes=new Set(custom.map(i=>i.code));
 for(const i of items.values()){
  if(!active(i))continue;
  const id=key(i.unit,i.code);
  if(i.area==='plan'){
   if(!metrics.has(id)&&(customCodes.has(i.code)||buckets.has(id)))metrics.set(id,row(i));
  }else if(['process','control','risk'].includes(i.area)){
   result[i.area].push(row(i));
  }
 }
 result.performance=[...metrics.values()].sort((a,b)=>a.unit-b.unit);
 for(const g of goals){
  const code=g.performanceCode??'PG'+g.code.slice(1)+'.1';
  const source=items.get(code);
  const owner=g.owner??source?.unit;
  if(!allowed(owner))continue;
  // Never borrow another department's actuals when a goal gets reassigned.
  const linked=source&&source.unit===owner&&['plan','process'].includes(source.area)&&
   (!g.unit||source.measure===g.unit);
  const item=linked?source:{code:'',unit:owner,area:'plan',mode:'sum',measure:g.unit};
  const r=row({...item,lower:g.lower??item.lower});
  result.strategy.push({...r,code:g.code,name:g.kpi,title:g.title,goals:[g.code],performanceCode:code,
   referenceTarget:g.annual?.[year]??null});
 }
 const finance=[...items.values()].filter(i=>i.area==='budget'&&active(i));
 for(const item of finance){
  const r=row(item);
  const linked=metrics.get(key(item.unit,item.performanceCode))||
   result.process.find(p=>p.unit===item.unit&&p.code===item.performanceCode);
  const job=linked&&windowKey(linked)===windowKey(r)?linked.score:null,cash=r.score;
  result.budget.push({...r,budget:r.annualTarget,spent:r.actual,job,cash,
   gap:job==null||cash==null?null:round(job-cash)});
 }
 return result;
}
