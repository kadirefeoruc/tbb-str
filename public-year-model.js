// Public projection shared by the annual pages and their printable copies.
// Only the glossary and the numeric observations needed in these views leave this module.
import {strategyRows} from './strategy-model.js?v=plan69';
import {attainment} from './budget-progress.js?v=plan69';
import {goals as referenceGoals} from './plan-data.js?v=plan69';
import {directory} from './directorates.js?v=plan69';

const key=r=>r.unit+'/'+r.code;
const text=v=>typeof v==='string'?v.trim():'';
const number=v=>v!=null&&v!==''&&Number.isFinite(+v)?+v:null;
const named=({code,name,measure,lower,unit})=>({code,name,measure,lower:!!lower,unit});
const coverage=({count,expected,complete})=>({count,expected,complete});

function publicReports(docs,year){
 return docs.filter(d=>d?.published===true&&d.kind==='activity'&&d.data&&
  String(d.data.year)===String(year)&&(d.data.unit===null||Number.isInteger(d.data.unit))&&
  d.key==='FR-'+year+'-'+(d.data.unit??'all'));
}
function narrativeFor(reports){
 const doc=reports.filter(d=>d.data.unit===null).sort((a,b)=>b.revision-a.revision)[0];
 return doc?Object.fromEntries(['summary','assessment','measures','debts','subsidiaries'].map(f=>[f,text(doc.data[f])])):null;
}

export function publicYear({year,registry={},goals=referenceGoals,people=directory,allowSample=true}){
 if(!/^202[5-9]$/.test(String(year)))return {goals:[],indicators:[],budget:[],narrative:null,sample:false};
 const {events=[],docs=[],custom=[]}=registry;
 // Do not admit an unpublished annual plan merely because an alias, a different
 // directorate or a different year happens to have a published observation.
 const results=events.filter(e=>e?.action==='publish'&&e.data&&
  String(e.period).startsWith(year+'-')&&/^202[5-9]-(0[1-9]|1[0-2])$/.test(e.period));
 const keys=new Set(results.map(key));
 const plans=events.filter(e=>e?.action==='plan'&&String(e.period)===String(year)&&keys.has(key(e)));
 const rows=strategyRows({year,goals,publicOnly:true,events:[...plans,...results],
  custom:custom.filter(r=>r&&keys.has(key(r))&&['plan','process','budget'].includes(r.area))});
 const reports=publicReports(docs,year);
 // The November 2026 exercise is a snapshot, never a completed annual observation.
 const sample=!!allowSample&&+year===2026&&!reports.length&&!results.length;
 const byCode=new Map(goals.map(g=>[g.code,g]));
 const strategic=rows.strategy.map(r=>{
  const target=number(r.annualTarget??r.referenceTarget);
  const actual=sample?number(byCode.get(r.code)?.value):r.actual;
  return {...named(r),title:r.title,target,source:r.annualTarget==null?'Stratejik plan':'Program',
   actual,score:r.complete?attainment(actual,target,r.lower):null,...coverage(r),sample:sample&&actual!=null};
 });
 // A linked PG may already be present in the strategic table. Retain the 48
 // primary departmental codes and add only supplementary published measures.
 const linked=new Set(rows.strategy.map(r=>r.unit+'/'+r.canonicalCode));
 const indicators=[];
 for(const r of rows.performance){
  if(!r.primary&&linked.has(r.unit+'/'+r.canonicalCode))continue;
  const target=number(r.annualTarget??(r.primary?r.annual?.[year]:null));
  if(target!=null)indicators.push({...named(r),target,source:r.annualTarget==null?'Eğitim hedefi':'Program'});
 }
 const budget=sample?people.filter(p=>p.id>=0&&p.id<directory.length&&number(p.budget)!=null&&number(p.spent)!=null)
  .map(p=>({name:p.name,unit:p.id,budget:+p.budget,spent:+p.spent,count:0,expected:12,complete:false,sample:true})):
  rows.budget.filter(r=>r.count>0).map(r=>({
   name:[r.activity||r.name,r.economic,r.code].filter(Boolean).join(' · '),unit:r.unit,budget:r.budget,spent:r.spent,
   ...coverage(r),sample:false
  }));
 return {goals:strategic,indicators,budget,narrative:narrativeFor(reports),sample};
}
