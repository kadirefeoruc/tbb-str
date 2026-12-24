// Gösterge bazlı hedefe ulaşma oranı. Eksik ölçüm sıfır gerçekleşme sayılmaz.
export function attainment(value,target,lower=false){
 if([value,target].some(n=>n==null||n===''||!Number.isFinite(+n)||+n<0))return null;
 if(lower)return +value<=+target?100:100*target/value;
 return +target===0?null:Math.min(100,100*value/target);
}
export function unitMeasures(d,records,measure){
 return d.kpis.map(k=>{
  const r=records.find(row=>row.data.ref===k.ref);
  const m=r?.data.metrics.find(m=>+m.year===2026&&m.type===k.type&&m.unit===k.unit&&m.baseUnit===k.baseUnit&&m.step===3);
  const raw=m?measure(m):null;
  const value=raw==null||!Number.isFinite(+raw)?null:+Number(raw).toFixed(4);
  return {k,r,m,value,score:attainment(value,k.target,k.lower)};
 });
}
export function summarize(rows){
 const valid=rows.filter(r=>r.score!=null);
 return {total:rows.length,count:valid.length,hits:valid.filter(r=>r.score>=100).length,
  average:valid.length?valid.reduce((a,b)=>a+b.score,0)/valid.length:null};
}
export function unitAttainment(d,records,measure){
 return summarize(unitMeasures(d,records,measure)).average;
}
export function strategicMeasure(g,results,period){
 const model=period==='model';
 const row=results.find(r=>r.report_year+'-'+r.quarter===period&&r.code===(g.performanceCode??'PG'+g.code.slice(1)+'.1'));
 const target=model?g.annual[2026]:row?.period_target,value=model?g.value:row?.realized;
 return {value,target,score:attainment(value,target,g.lower)};
}
export function overview(people,records,measure,goals,results,summary,sample){
 const period=results.map(r=>r.report_year+'-'+r.quarter).sort().at(-1)||'model';
 const strategy=summarize(goals.map(g=>strategicMeasure(g,results,period)));
 const program=summarize(people.flatMap(d=>unitMeasures(d,records,measure)));
 const sum=k=>people.reduce((v,d)=>v+Number(d[k]),0);
 const budget=sum('budget'),spent=sum('spent');
 const actions={};
 for(const area of ['control','risk']){
  const data=summary.filter(r=>r.area===area),month=data.map(r=>r.period).sort().at(-1);
  const rows=data.filter(r=>r.period===month),count=rows.reduce((a,r)=>a+Number(r.published),0);
  const examples=sample.filter(r=>r.area===area);
  actions[area]=count?{month,count,units:rows.length,average:rows.reduce((a,r)=>a+r.average_progress*r.published,0)/count}
   :{count:examples.length,average:summarize(examples).average};
 }
 return {period,strategy,program,budget,spent,cash:attainment(spent,budget),actions};
}
