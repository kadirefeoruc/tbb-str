import {stepKey} from './flow-risk.js?v=route65';
// Risk list, links and prompts. Every calculation uses the records available in this session only.
export const categories=['Operasyonel','Stratejik','Mali','Suiistimal','Teknoloji','Mevzuat','Diğer'];
export const effectiveness=['Etkili','Kısmen etkili','Etkisiz','Kontrol yok','Değerlendirilmedi'];
export const labels={draft:'Taslak',returned:'İade edildi',submitted:'Grup incelemesinde',merged:'Yönetici onayında',approved:'Onaylandı',included:'Grup çalışmasına alındı',rejected:'Gruba iade edildi'};
export const gradeLabels=['A · Çok yüksek','B · Yüksek','C · Orta','D · Düşük','E · Çok düşük'];
export const band=n=>!Number.isInteger(n)||n<1||n>25?-1:n>=20?0:n>=12?1:n>=6?2:n>=3?3:4;
export const isStep=n=>n?.k===1||n?.k===2;
export const score=d=>[d.prob*d.severity,d.residualProb*d.residualSeverity];
export const riskGoals=d=>[...new Set([d.goal,...(Array.isArray(d.additionalGoals)?d.additionalGoals:[])].filter(Boolean))];
export const allowedGoals=({goals,manager,state})=>goals.filter(g=>manager||state.assignments?.[g.code]?.includes(state.me));
export const matchesScope=(r,f)=>(
 (!f.goal||r.code===f.goal||riskGoals(r.data).includes(f.goal))&&
 (!f.process||r.data.process===f.process)&&
 (f.unit==null||f.unit===''||r.unit===Number(f.unit))&&
 (f.activity==null||f.activity===''||r.data.activity===Number(f.activity))&&
 (!f.stepKey||String(r.data.stepKey||r.data.activity)===String(f.stepKey))
);
export function filterRows(rows,f={}){
 const normalize=v=>String(v).toLocaleLowerCase('tr-TR').replaceAll('ı','i');
 const term=normalize(f.term||'').trim();
 return rows.filter(r=>{
  if(r.kind!=='risk'||!matchesScope(r,f))return false;
  const d=r.data;
  if(f.status?r.status!==f.status:['included','rejected'].includes(r.status))return false;
  if(f.category&&d.category!==f.category)return false;
  if(f.level!=null&&f.level!==''&&band(score(d)[1])!==Number(f.level))return false;
  return !term||normalize([d.risk,d.processName,d.processRef,d.activityName,d.unitName,d.goal,d.cause,d.impact].join(' ')).includes(term);
 });
}
export function statistics(rows){
 return {total:rows.length,critical:rows.filter(r=>score(r.data)[1]>=12).length,
  pending:rows.filter(r=>['submitted','merged'].includes(r.status)).length,
  approved:rows.filter(r=>r.status==='approved').length};
}
export function initialDraft(focus,records,goals,people){
 const flow=records.find(r=>r.process_id===focus.process);
 const step=flow?.data.nodes.find(n=>isStep(n)&&n.id===focus.activity&&(!focus.stepKey||stepKey(n)===focus.stepKey));
 const linked=flow?goals.filter(g=>flow.data.targets.includes(g.code)):goals;
 const owner=people.find(u=>u.active!==false&&u.key===step?.unit);
 const goal=linked.find(g=>g.code===focus.goal)?.code||((flow||linked.length===1)?linked[0]?.code:'')||'';
 return {goal,process:flow?.process_id||'',unit:owner?.id??focus.unit??null,activity:step?.id??null,
  category:'Operasyonel',controlEffect:'Değerlendirilmedi',urgent:false,additionalGoals:[],actions:[]};
}
export function riskPrompt(d,flow,goal,task){
 const lines=[task,'Neden, olay, sonuç ve önlemi ayır. Bilinmeyenleri belirt. Puan ve onay kararı verme.'];
 const add=(k,v,length=240)=>{if(typeof v==='string'&&v.trim())lines.push(k+' · '+v.trim().slice(0,length))};
 add('Hedef',[goal?.code,goal?.title,goal?.kpi].filter(Boolean).join(' '));
 add('Süreç',[d.processName,d.unitName,d.activityName].filter(Boolean).join(' → '));
 add('Karar yolları',flow?.data.edges.filter(e=>e.a===d.activity).map(e=>[e.label,flow.data.nodes.find(n=>n.id===e.b)?.label].filter(Boolean).join(' → ')).join(' / '));
 add('Kategori',d.category);
 add('Neden',d.cause);add('Olay',d.risk);add('Sonuç',d.impact);add('Kontrol',d.controls);
 for(const [label,a,b] of [['Doğal',d.prob,d.severity],['Kalıntı',d.residualProb,d.residualSeverity]]){
  if(a&&b)lines.push(label+' puan · '+a+' × '+b+' = '+(a*b));
 }
 add('Etkinlik',d.controlEffect);
 return lines.join('\n').slice(0,2350);
}
