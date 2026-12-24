import {units} from './flow-model.js?v=route65';
// Process versions stay free of risk content. Only an opaque, stable key is
// persisted in a newly created step. Existing integer IDs remain valid keys.
export const stepKey=node=>String(node.stepKey||node.id);
export const eligibleStep=n=>n.k===1||n.k===2;
export function stepSnapshot(record,node){
 const p=record.data,byId=new Map(p.nodes.map(n=>[n.id,stepKey(n)]));
 const links=(p.edges||[]).filter(e=>e.a===node.id||e.b===node.id)
   .map(e=>[byId.get(e.a),byId.get(e.b),e.label||'']).sort();
 return JSON.stringify([stepKey(node),node.k,node.label,node.unit,node.position||'',node.record||'',links]);
}
function resolveStep(record,d){
 return record.data.nodes.find(n=>d.stepKey?stepKey(n)===String(d.stepKey):n.id===Number(d.activity)&&stepKey(n)===String(n.id));
}
export function staleRisk(record,row){
 const d=row.data;
 if(!record||record.process_id!==d.process)return true;
 const n=resolveStep(record,d);
 if(!n||!eligibleStep(n)||!record.data.targets.includes(d.goal||row.code))return true;
 if(d.stepSnapshot)return d.stepSnapshot!==stepSnapshot(record,n);
 // Old records have no immutable snapshot. Use the recorded name and the
 // permanent directory key rather than the display name of an edited unit.
 if(d.activityName&&n.label!==d.activityName)return true;
 const unit=row.unit??d.unit;
 const key=Number.isInteger(unit)?units[unit]||'MD-'+String(unit+1).padStart(2,'0'):d.unitName;
 return !!key&&n.unit!==key;
}
// AI-generated revisions may recycle numeric IDs. Preserve only genuinely
// matching steps, never reassign a previous step's risk to a new activity.
export function retainStepKeys(next,previous){
 for(const n of next.nodes){
  const original=previous?.nodes.find(old=>old.id===n.id&&old.k===n.k&&old.unit===n.unit&&old.label===n.label);
  n.stepKey=original?stepKey(original):crypto.randomUUID();
 }
 return next;
}
export const grades=[
 {min:20,code:'A',name:'Çok yüksek',color:'#BB0616',ink:'#FFFFFF'},
 {min:12,code:'B',name:'Yüksek',color:'#F3380A',ink:'#190E01'},
 {min:6,code:'C',name:'Orta',color:'#FBD62C',ink:'#382704'},
 {min:3,code:'D',name:'Düşük',color:'#CEDB28',ink:'#263009'},
 {min:1,code:'E',name:'Çok düşük',color:'#80C82C',ink:'#162D08'},
 {min:0,code:'–',name:'Puan yok',color:'#F0F2F8',ink:'#526079'}
];
export const riskGrade=score=>grades.find(g=>score>=g.min)||grades.at(-1);
const valid=x=>Number.isInteger(+x)&&x>=1&&x<=5;
const score=(x,y)=>valid(x)&&valid(y)?x*y:0;
export function indexFlowRisks(rows){
 const index=new Map(),seen=new Set();
 for(const row of rows){
  const d=row.data,pid=d?.process;
  if(!pid||row.kind&&row.kind!=='risk'||['included','rejected'].includes(row.status)||row.id&&seen.has(row.id))continue;
  if(row.id)seen.add(row.id);
  if(!index.has(pid))index.set(pid,[]);
  index.get(pid).push(row);
 }
 return index;
}
export function riskSummary(record,index,approvedOnly=false){
 const steps=new Map(),items=[],nodes=record.data.nodes;
 const matches=index?.get(record.process_id)||[];
 for(const row of matches){
  if(approvedOnly&&row.status!=='approved')continue;
  const d=row.data,node=resolveStep(record,d),stale=staleRisk(record,row);
  const residual=score(d.residualProb,d.residualSeverity),natural=score(d.prob,d.severity);
  const item={row,node,stale,residual,natural};
  items.push(item);
  if(!node||!eligibleStep(node))continue;
  if(!steps.has(node.id))steps.set(node.id,[]);
  steps.get(node.id).push(item);
 }
 const stats=list=>({
  count:list.length,critical:list.filter(i=>i.residual>=12).length,
  admin:list.some(i=>i.row.admin),stale:list.filter(i=>i.stale).length,
  grade:riskGrade(list.reduce((a,i)=>Math.max(a,i.residual),0))
 });
 return {...stats(items),items,steps:new Map(nodes.filter(eligibleStep).map(n=>[n.id,stats(steps.get(n.id)||[])]))};
}
// Share one read across all 80 catalogue rows, never persist it across renders.
const batches=new WeakMap();
export function loadRiskIndex(bridge){
 if(!batches.has(bridge)){
  const pending=Promise.resolve().then(()=>bridge.rows()).then(rows=>{
   if(!Array.isArray(rows))throw Error('Risk kayıtları yüklenemedi.');
   return indexFlowRisks(rows);
  });
  batches.set(bridge,pending);
  queueMicrotask(()=>batches.delete(bridge));
 }
 return batches.get(bridge);
}
const summaryLabel=s=>s.count+' risk · '+s.critical+' kritik'+(s.stale?' · '+s.stale+' incelemede':'');
function appearance(button,s){
 button.style.setProperty('--fr-color',s.grade.color);
 button.style.setProperty('--fr-ink',s.grade.ink);
 button.classList.toggle('frAdmin',s.admin);
 button.classList.toggle('frStale',!!s.stale);
}
export function catalogRisk(summary,record,bridge){
 if(!bridge?.rows||!bridge.open)return;
 const button=document.createElement('button');
 button.type='button';button.className='frTotal';button.disabled=true;
 function label(text,hint){
  // The existing navigation restores disclosures by their summary text.
  // Render counts via a data attribute so dynamic updates never break Geri.
  button.dataset.label=text;
  button.title=hint;
  button.setAttribute('aria-label',record.data.name+' · '+text+' · '+hint);
 }
 label('…','Riskler yükleniyor');
 summary.append(button);
 loadRiskIndex(bridge).then(index=>{
  if(!button.isConnected)return;
  const s=riskSummary(record,index);
  appearance(button,s);
  label(summaryLabel(s),'Riskleri aç. Kritik eşik 12. '+(s.admin?'İdare planında bağlantı var. ':'')+(s.stale?'Değişen adımları inceleyin.':''));
  button.disabled=false;
  button.onclick=e=>{e.preventDefault();e.stopPropagation();bridge.open(record,null)};
 }).catch(()=>label('Risk bilgisi alınamadı','Sayfayı yenileyin.'));
}
export function riskOverlay(board,record,bridge,isDirty){
 const strip=document.createElement('div'),toggle=document.createElement('button'),status=document.createElement('span');
 strip.className='frStrip';toggle.type='button';toggle.className='frSwitch';
 toggle.textContent='Riskleri göster';toggle.setAttribute('aria-pressed','false');
 status.setAttribute('role','status');strip.append(toggle,status);board.before(strip);
 const layer=document.createElement('div');layer.className='frLayer';board.append(layer);
 let ready=false,version=0;
 const controls=new Map();
 function open(node){
  if(isDirty()){status.textContent='Risk kaydına geçmek için önce süreç değişikliklerini kaydedin.';return}
  bridge.open(record,node);
 }
 function paint(){
  if(!ready)return;
  if(isDirty()){
   layer.hidden=true;status.textContent='Riskleri güncel akışta incelemek için önce değişiklikleri kaydedin.';return;
  }
  layer.hidden=false;
 }
 async function sync(){
  const id=++version;
  ready=false;layer.replaceChildren();controls.clear();status.textContent='';
  if(toggle.getAttribute('aria-pressed')!=='true')return;
  status.textContent='Riskler yükleniyor…';
  try{
   const index=await loadRiskIndex(bridge);
   if(!strip.isConnected||version!==id)return;
   const s=riskSummary(record,index);
   const total=document.createElement('button');total.type='button';total.className='frTotal';
   total.dataset.label=summaryLabel(s);total.setAttribute('aria-label','Tüm süreç riskleri · '+total.dataset.label);
   appearance(total,s);total.onclick=()=>open(null);
   status.replaceChildren(total,' Simgelerden riskleri inceleyin veya ekleyin.'+(s.admin?' Mavi nokta idare planını gösterir.':''));
   for(const node of record.data.nodes.filter(eligibleStep)){
    const stat=s.steps.get(node.id);
    const b=document.createElement('button');b.type='button';b.className='frDot';appearance(b,stat);
    b.title=node.label+' · '+(stat.count?stat.count+' risk · '+stat.grade.name:'Henüz risk girilmedi')+(stat.admin?' · İdare planında':'')+(stat.stale?' · Yeniden inceleyin':'');
    b.setAttribute('aria-label',b.title+' · Riskleri aç');
    b.textContent=stat.count?String(stat.count):'+';
    b.dataset.step=String(node.id);
    b.style.left=node.x+(node.k===2?49:65)+'px';
    b.style.top=Math.max(16,node.y-(node.k===2?37:32))+'px';
    b.onclick=()=>open(node);layer.append(b);controls.set(node.id,b);
   }
   ready=true;paint();
  }catch{if(version===id)status.textContent='Risklere erişilemedi. Sayfayı yenileyin.'}
 }
 toggle.onclick=()=>{toggle.setAttribute('aria-pressed',String(toggle.getAttribute('aria-pressed')!=='true'));sync()};
 function hit(node){
  if(!ready||!controls.has(node.id))return false;
  open(node);return true;
 }
 return {sync,paint,hit,enabled:()=>toggle.getAttribute('aria-pressed')==='true',restore:()=>toggle.click()};
}
export function includeRisk(label){
 const box=document.createElement('input');box.type='checkbox';
 box.name='includeRisks';box.oninput=e=>e.stopPropagation();
 label.classList.add('frExport');
 label.append(box,'Onaylı risk ve kontrolleri ekle');
 return box;
}
export async function withFlowRisks(model,bridge){
 const index=await loadRiskIndex(bridge);
 const byProcess=new Map();
 for(const row of model.rows){
  const source=row.sourceFlow||row;
  byProcess.set(row.process_id,riskSummary(source,index,true));
 }
 return {...model,flowRisks:byProcess};
}
