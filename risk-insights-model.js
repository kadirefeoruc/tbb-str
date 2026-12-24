// All charts, exports and the assistant use the same snapshot of the visible plan.
export const colors=['#be0113','#fa2e00','#ffd625','#d0d920','#6dc723'];
export const levels=['A · Çok yüksek','B · Yüksek','C · Orta','D · Düşük','E · Çok düşük'];
export const ranges=['20–25','12–19','6–11','3–5','1–2'];
const effects={effective:'Etkili',partial:'Kısmen etkili',ineffective:'Etkisiz'};
export const num=n=>n==null?'—':n.toLocaleString('tr-TR',{maximumFractionDigits:1});
export const percent=(a,b)=>b?'%'+num(100*a/b):'—';
export const band=n=>!n?-1:n>=20?0:n>=12?1:n>=6?2:n>=3?3:4;
const value=x=>x!==''&&x!=null&&Number.isFinite(+x)?+x:null;
const step=v=>Number.isInteger(+v)&&+v>0&&+v<=5?+v:null;
const pair=(p,s)=>step(p)&&step(s)?{p:+p,s:+s,n:p*s,level:band(p*s)}:null;
const clean=list=>[...new Set(list.filter(v=>v!=null&&v!==''))];
const avg=list=>list.length?list.reduce((a,b)=>a+b,0)/list.length:null;
const unique=(rows,key)=>[...new Map(rows.map(r=>[key(r)??r,r])).values()];
const items=a=>Array.isArray(a)?a:[];
const localDay=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Istanbul'});
const fmt=v=>String(v||'').trim()||'Belirtilmedi';
function group(rows,key){
 const groups=new Map();
 for(const r of rows){
  const labels=key(r);
  for(const label of clean(Array.isArray(labels)&&labels.length?labels:[fmt(labels)])){
   groups.set(label,(groups.get(label)||0)+1);
  }
 }
 return [...groups].sort(([a,n],[b,m])=>m-n||a.localeCompare(b,'tr'));
}
function distribution(risks,kind){
 const counts=levels.map(()=>0);
 const matrix=Array.from({length:5},()=>Array.from({length:5},()=>[]));
 for(const r of risks){
  const q=r[kind];
  if(!q)continue;
  matrix[5-q.p][q.s-1].push(r);
  counts[q.level]++;
 }
 return {counts,matrix,total:counts.reduce((a,b)=>a+b,0)};
}
export function insightModel(opts={}){
 const {rows=[],scope='unit',people=[],goals=[],history=[],asOf=localDay(),space}=opts;
 const units=new Map(people.map((u,i)=>[String(u?.id??i),u?.name]));
 const labels=new Map(goals.map(g=>[g.code,g]));
 const unit=i=>units.get(String(i))||(i==null||i===''?'Belirtilmedi':'Birim '+i);
 const risks=unique(rows.filter(r=>r?.data),r=>r.id).map((raw,i)=>{
  const d=raw.data;
  const targets=clean([d.goal||raw.code,...items(d.additionalGoals)]);
  const names=clean([raw.unit??d.unit,...items(d.sourceUnits)].map(k=>k==null?null:unit(k)));
  const processes=clean([d.processName,...items(d.sourceProcesses)]);
  return {raw,id:raw.id??i,ref:'R'+(i+1),name:d.risk||'Risk ifadesi girilmemiş',targets,names,processes,
   goal:targets.join(', ')||'Belirtilmedi',unit:unit(raw.unit??d.unit),natural:pair(d.prob,d.severity),residual:pair(d.residualProb,d.residualSeverity),
   category:fmt(d.category),response:fmt(d.response),activity:fmt(d.activityName),cause:fmt(d.cause),controls:fmt(d.controls),impact:fmt(d.impact)};
 });
 const natural=distribution(risks,'natural'),residual=distribution(risks,'residual');
 const critical=risks.filter(r=>r.residual?.n>=12).sort((a,b)=>b.residual.n-a.residual.n);
 const comparable=risks.filter(r=>r.natural&&r.residual);
 const reduced=comparable.filter(r=>r.natural.n>r.residual.n);
 const actions=new Map();
 for(const risk of risks)items(risk.raw.data.actions).forEach((a,i)=>{
  const id=String(a.id||a.actionId||risk.id+':'+i);
  if(!actions.has(id))actions.set(id,{...a,id,owner:unit(a.unit),partners:items(a.partners).map(unit),refs:[],log:[]});
  const target=actions.get(id);
  if(!target.refs.includes(risk.ref))target.refs.push(risk.ref);
 });
 // Do not silently turn a missing period or a missing score into a zero.
 const entries=unique(history.filter(h=>h?.actionId!=null&&actions.has(String(h.actionId))
  &&/^\d{4}-(0[1-9]|1[0-2])$/.test(h.period)&&h.period<=asOf.slice(0,7)
  &&(!h.action||['accept','publish'].includes(h.action))),h=>h.actionId+'|'+h.period)
 .map(h=>({...h,before:value(h.before),after:value(h.after),amount:value(h.amount)})).sort((a,b)=>a.period.localeCompare(b.period));
 const months=new Map();
 for(const h of entries){
  actions.get(String(h.actionId)).log.push(h);
  if(!months.has(h.period))months.set(h.period,[]);
  if(h.before!=null&&h.after!=null)months.get(h.period).push(h);
 }
 const trend=[...months].map(([period,list])=>[period,avg(list.map(h=>h.before)),avg(list.map(h=>h.after)),list.length]);
 const acts=[...actions.values()];
 for(const a of acts){
  const last=a.log.at(-1);
  a.progress=last?.amount??null;a.effectLabel=effects[last?.effect]||'Değerlendirilmedi';
  a.done=a.progress===100;
  a.late=!a.done&&/^\d{4}-\d{2}-\d{2}$/.test(a.due)&&a.due<asOf;
  a.review=a.done&&last.before!=null&&last.after!=null&&last.after>=last.before;
  a.state=a.done?'Tamamlandı':a.late?'Süresi geçti':a.progress==null?'İzleme bekliyor':a.progress?'Devam ediyor':'Başlanmadı';
 }
 const completed=acts.filter(a=>a.done),overdue=acts.filter(a=>a.late),review=acts.filter(a=>a.review);
 const dimensions=[
  ['Süreçlere göre riskler',group(risks,r=>r.processes)],
  ['Stratejik hedeflere göre riskler',group(risks,r=>r.targets).map(([code,n])=>[[code,labels.get(code)?.title].filter(Boolean).join(' · '),n])],
  ...(scope==='admin'?[['Müdürlüklere göre riskler',group(risks,r=>r.names)]]:[]),
  ['Risk kategorileri',group(risks,r=>r.category)],['Risk cevapları',group(risks,r=>r.response)],
  ['Kontrol etkinliği',group(risks,r=>r.raw.data.controlEffect||'Değerlendirilmedi')],['Eylemlerin etkinliği',group(acts,a=>a.effectLabel)],['Eylemlerin durumu',group(acts,a=>a.state)]];
 const affected=group(risks,r=>r.targets).map(([code,n])=>{
  const g=labels.get(code),year=opts.year||asOf.slice(0,4);
  return [code,g?.title||'—',n,g?.kpi||'—',g?.annual?.[year]??'—',g?.actual?.[year]??(typeof g?.actual==='number'?g.actual:'—')];
 });
 const lines=risks.length?[
  risks.length+' riskin '+residual.total+' tanesi için kalıntı puan mevcut. '+(residual.total?critical.length+' risk yüksek veya çok yüksek düzeyde.':''),
  comparable.length?'Mevcut kontroller dikkate alındığında karşılaştırılabilen '+comparable.length+' riskin '+reduced.length+' tanesinde puan düşüyor.':'',
  acts.length?acts.length+' eylemin '+completed.length+' tanesi tamamlandı. '+(overdue.length?overdue.length+' eylemde süre doldu.':''):'Bu risklere bağlı eylem bulunmuyor.',
  review.length?review.length+' tamamlanmış eylemde izleme puanı düşmedi. Kontrolün etkisini yeniden inceleyin.':'',
 ]:['Bu kapsamda risk kaydı bulunmuyor.'];
 return {title:opts.title||(scope==='admin'?'İdare':'Birim')+' risk kontrol eylem planı',
  year:opts.year||asOf.slice(0,4),asOf,scope,space:space==='training'?'Eğitim':space==='corporate'?'Kurumsal':'',
  summary:lines.filter(Boolean).join(' ').replace(/ +/g,' '), risks,natural,residual,critical,comparable,reduced,
  acts,completed,overdue,review,entries,dimensions,trend,affected};
}

export function riskBrief(m){
 const stats={kapsam:m.scope==='admin'?'İdare':'Birim',tarih:m.asOf,özet:m.summary,
  düzeyler:levels.map((key,i)=>[key,m.natural.counts[i],m.residual.counts[i]]),
  aylık:m.trend.slice(-4).map(([p,b,a,n])=>[p,num(b),num(a),n]),
  dağılım:m.dimensions.map(([title,pairs])=>[title,pairs.slice(0,3).map(([k,n])=>[k.slice(0,40),n])])};
 return ('Görünür risk planını özetle. Düzeylerde adetler doğal, kalıntı sırasındadır. Aylık veriler dönem, önceki ve güncel ortalama puan, gözlem sayısıdır. Hangi kontroller öncelikle incelenmeli? Eksik veride sonuç çıkarma. '+JSON.stringify(stats)).slice(0,2350);
}
