import {strategyRows} from './strategy-model.js?v=route66';
import {summarize} from './budget-progress.js?v=denk31';

// Never insert sample data into a real period. A panel may use accepted results,
// while the public portal receives only the published numeric observations.
export function periodSummary(data,goals,selected='auto'){
 const events=data?.events||[],custom=data?.custom||[];
 const inputs=events.filter(e=>e.action==='accept'||e.action==='publish');
 const financial=new Set(custom.filter(i=>i.area==='budget').map(i=>i.code));
 const periods=[...new Set(inputs.filter(e=>financial.has(e.code)||!(/^(IK-|RK-)/.test(e.code))&&!custom.some(i=>i.code===e.code&&['risk','control'].includes(i.area))).map(e=>e.period))].sort().reverse();
 const period=periods.includes(selected)?selected:periods[0];
 if(!period)return null;
 const [year,m]=period.split('-').map(Number);
 const rows=strategyRows({year,from:m,to:m,goals,custom,events});
 const budgetRows=rows.budget.filter(r=>r.count>0&&r.target!=null);
 function totals(unit=null){
  const match=r=>unit==null||r.unit===unit;
  const b=budgetRows.filter(match);
  const sum=key=>b.length?Math.round(b.reduce((t,r)=>t+r[key],0)*100)/100:null;
  const budget=sum('target'),spent=sum('actual');
  return {program:summarize(rows.performance.filter(match)),strategy:summarize(rows.strategy.filter(match)),budget,spent,cash:budget>0?spent*100/budget:null};
 }
 return {...totals(),rows,totals,period,periods,label:period+' · '+(data.internal?'Kesinleşen':'Yayımlanan')};
}
