// Gösterge bazlı hedefe ulaşma oranı. Eksik ölçüm sıfır gerçekleşme sayılmaz.
export function attainment(value,target,lower=false){
 if([value,target].some(n=>n==null||n===''||!Number.isFinite(+n)||+n<0))return null;
 if(lower)return +value<=+target?100:100*target/value;
 return +target===0?null:Math.min(100,100*value/target);
}
export function unitAttainment(d,records,measure){
 const scores=d.kpis.map(k=>{
  const m=records.find(row=>row.data.ref===k.ref)?.data.metrics.find(m=>+m.year===2026&&m.type===k.type&&m.unit===k.unit&&m.baseUnit===k.baseUnit&&m.step===3);
  return m?attainment(measure(m),k.target,k.lower):null;
 });
 return scores.length&&scores.every(n=>n!==null)?scores.reduce((a,b)=>a+b,0)/scores.length:null;
}
