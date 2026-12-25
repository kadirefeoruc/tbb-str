import {trainingProgress} from './risk-tasks.js?v=workshop67';
import {controlProgress,progressRows} from './control-progress.js';
import {assessmentTabs} from './prior-control.js';
import {evidenceArchive} from './evidence.js?v=risk55';
import {conditions} from './conditions.js';
import {components,assignmentText} from './workshop.js?v=plan69';
import {menuGroups,reviewAccess} from './navigation.js?v=task76';
import {baseItems,available,stateAt,canonicalCode,dueMonth} from './monthly-model.js?v=plan69';

function el(parent,tag,text='',cls=''){
 const n=document.createElement(tag);n.className=cls;n.textContent=text;parent.append(n);return n;
}
const box=(parent,cls='block')=>el(parent,'div','',cls);
function button(parent,title,fn,cls='primary'){
 const b=el(parent,'button',title,cls);b.type='button';b.onclick=fn;return b;
}
function select(parent,title,items){
 const l=el(parent,'label',title),s=el(l,'select');
 for(const [v,text] of items)s.add(new Option(text,v));
 return s;
}
const status={draft:'Taslak',returned:'İade edildi',submitted:'Grup incelemesinde',merged:'Yönetici onayında',approved:'Onaylandı',included:'Birleştirildi',rejected:'Gruba iade edildi'};
export function trainingLead(state,space){
 return space==='training'&&!!state.me&&Object.keys(components).some(k=>state.leaders?.[k]===state.me);
}
export function taskSummary(state,assignment,manager,goals,space){
 const lead=trainingLead(state,space);
 const mine=state.rows.filter(r=>r.author===state.me&&!r.sources?.length&&!(lead&&r.kind==='control'));
 const pending=mine.filter(r=>['draft','returned'].includes(r.status));
 const canReview=r=>manager||!(space==='training'&&r.kind==='control'&&r.author===state.me)&&[state.leaders,state.deputies].some(m=>m?.[r.code.split(' ')[0]]===state.me);
 const reviews=state.rows.filter(r=>r.status==='submitted'&&canReview(r)||manager&&r.status==='merged');
 const codes=Object.keys(conditions).filter(c=>manager||(state.tasks?state.tasks[c]===state.me:c.startsWith(assignment?.part+' ')));
 const targets=goals.filter(g=>manager||state.assignments[g.code]?.includes(state.me));
 const sent=manager?state.rows.filter(r=>r.status==='approved'):mine.filter(r=>!pending.includes(r));
 const count=(kind,keys)=>keys.filter(code=>sent.some(r=>r.kind===kind&&r.code===code)).length;
 return {pending,reviews,mine,targets,control:count('control',codes)+' / '+codes.length,risk:count('risk',targets.map(g=>g.code))+' / '+targets.length};
}
function actionTasks({state,space,manager},tile){
 const {actionRound:round,me}=state;
 if(space!=='training'||!round||state.phases?.controlPlan!==true)return [];
 // The workspace lists the newest assessment first. Keep just that assessment per condition.
 const approved=new Map();
 for(const r of state.rows)if(r.kind==='control'&&r.status==='approved'&&!approved.has(r.code))approved.set(r.code,r);
 const entries=Object.keys(conditions).map(c=>approved.get(c)).filter(Boolean);
 const proposal=r=>r.data.planProposal;
 if(manager){
  const pending=entries.filter(r=>proposal(r)&&!proposal(r).note).length;
  const done=entries.filter(r=>r.data.actions?.length||r.data.reason?.trim()).length;
  tile(pending+' öneri onay bekliyor',done+' / '+entries.length+' şart için planlama tamamlandı →');
  return [];
 }
 const assigned=[],reviews=[];
 for(const r of entries){
  const rows=(round.rows||[]).filter(a=>a.entry_id===r.id&&a.code===r.code);
  const own=rows.find(a=>a.author===me),primary=round.tasks?.[r.code]===me;
  if(round.eligible?.includes(r.code)&&(primary||own)){
   const locked=round.locked?.includes(r.code)&&!['included','approved'].includes(own?.status);
   assigned.push({r,primary,stage:locked?'locked':own?.status});
  }
  const part=r.code.split(' ')[0];
  if([state.leaders?.[part],state.deputies?.[part]].includes(me)&&own?.status!=='submitted'){
   reviews.push(...rows.filter(a=>a.status==='submitted'));
  }
 }
 const tasks=assigned.filter(a=>a.primary),sent=tasks.filter(a=>['submitted','included','approved'].includes(a.stage));
 const returns=assigned.filter(a=>a.stage==='returned').length;
 const count=tasks.length?sent.length+' / '+tasks.length+' görev gönderildi':'Atanmış şart yok';
 if(reviewAccess(state).controlReview){
  tile(reviews.length+' öneri grupta',tasks.length?count+' →':'Grup değerlendirmesini aç →');
 }else tile(count,returns?returns+' iade · Düzelt ve gönder →':'2. tur · Eylem önerilerini aç →');
 return assigned;
}
async function monthSummary(host,{request,token,go}){
 const t=new Date(),ym=t.toLocaleDateString('sv-SE',{timeZone:'Europe/Istanbul'}).slice(0,7);
 const period=new Date(Date.UTC(+ym.slice(0,4),+ym.slice(5)-2,1)).toISOString().slice(0,7);
 try{
  const m=await request('/rest/v1/rpc/str_monthly',{method:'POST',token,body:{cmd:'read',p:{year:period.slice(0,4)}}});
  if(!host.isConnected||!m.units?.length)return;
  const latest=stateAt(m.events,period);
  const plans=new Map(m.events.filter(e=>e.action==='plan'&&e.period===period.slice(0,4)).map(e=>[e.unit+'/'+e.code,e.data]));
  const all=[...baseItems,...m.custom].filter(i=>available(i,period)&&m.units.includes(i.unit)&&canonicalCode(i.code)===i.code);
  const scheduled=i=>{const p=plans.get(i.unit+'/'+i.code);return p&&dueMonth(period,p.frequency||'month')};
  const is=(d,u)=>m.mine.some(x=>x.duty===d&&(x.unit===u||x.unit===-1));
  const done=i=>latest.get(i.unit+'/'+i.code)?.action;
  const entries=all.filter(i=>scheduled(i)&&is(i.area==='budget'?'finance':'entry',i.unit)),queue=all.filter(i=>(done(i)==='submit'&&is('director',i.unit))||(done(i)==='approve'&&is('strategy',i.unit))||(done(i)==='accept'&&m.admin));
  const line=box(host,'taskLine');el(line,'b',period+' · Aylık izleme');
  if(entries.length)button(line,entries.filter(i=>['submit','approve','accept','publish'].includes(done(i))).length+' / '+entries.length+' iletildi · Veri gir',()=>{const i=entries.find(i=>!done(i)||['return','draft'].includes(done(i)))||entries[0];go(i.area==='budget'?'budgetEntry':'monthly',i.unit,i.area)});
  const asks=[...latest.values()].filter(e=>e.action==='ask'&&is('president',e.unit));
  if(asks.length)button(line,asks.length+' ek süre talebi',()=>go('extraTime'));
  button(line,queue.length+' bekleyen · Onay kutusu',()=>go('monthly',null,'queue'),'plain');
 }catch{if(host.isConnected)button(host,'Aylık görevleri kontrol et',()=>go('monthly'),'plain')}
}
function dashboard(host,ctx,brief){
 const {state,go,assignment,manager,goals,people}=ctx;
 const {mine,pending,reviews,targets,risk,control}=taskSummary(state,assignment,manager,goals,ctx.space);
 const lead=trainingLead(state,ctx.space);
 const grid=box(host,'taskGrid');
 function tile(label,big,note,fn){
  const b=button(grid,'',fn,'taskCard');el(b,'span',label);el(b,'b',big);el(b,'small',note);
 }
 function open(r){go(r.kind+'Entry',null,undefined,{track:r.code,filter:r.id})}
 const returned=pending.filter(r=>r.status==='returned');
 if(lead){
  const rows=progressRows(state);
  tile('İç kontrol · Grup takibi',rows.filter(r=>r.stage==='submitted').length+' bekleyen',rows.length+' şart · Katılımcıları izle →',()=>go('controlEntry'));
 }else tile('Mevcut durum',control+' şart',manager?'Onaylanan / 79 genel şart →':'Gönderdiğim / bana atanan →',()=>go('controlEntry'));
 const actions=actionTasks(ctx,(count,note)=>tile('Uyum eylem planı',count,note,()=>go('controlPlan')));
 const progress=trainingProgress(ctx);
 if(progress){
  const own=progress.tasks.length>0,job=progress.tasks[0];
  if(job?.minimumRisks){
   const second=ctx.riskState.lab.strategic;
   tile('Risk atölyesi',second?'2. tur · '+job.goal:'1. tur · '+(job.flow?.ref||'Süreç'),brief?'Görevlerim →':'Atanan süreç ve hedef ↓',()=>brief?go('tasks'):host.querySelector('.myWorkshop')?.scrollIntoView({block:'start'}));
  }
  else tile('Risk analizi',progress.done+' / '+progress.total+' süreç',own?'Gönderdiğim / bana atanan →':'Tüm yanıtları gelen / atanan →',()=>go(own?'riskEntry':'riskReview'));
 }else tile('Risk analizi',risk+' hedef',manager?'Onaylı riski olan / toplam hedef →':'Risk gönderdiğim / atanan hedef →',()=>go('riskEntry'));
 tile('Devam eden çalışmalar',pending.length+' kayıt',returned.length+' iade · '+(brief?'Görevlerim →':'Devam et →'),()=>brief?go('tasks'):pending.length?open(returned[0]||pending[0]):go('controlEntry'));
 if(manager||[state.leaders,state.deputies].some(m=>Object.values(m||{}).includes(state.me)))tile('İnceleme ve onay',reviews.length+' bekleyen','Grup ve yönetici işlemleri →',()=>brief?go('tasks'):go((reviews[0]?.kind||(!manager&&[state.leaders,state.deputies].some(m=>Object.keys(components).some(k=>m?.[k]===state.me))===false?'risk':'control'))+'Review'));
 if(brief){
  if(ctx.space==='training'){
   const lab=ctx.riskState?.lab,coverage=lab?.coverage||[];
   const line=box(host,'block trainingProgress');
   el(line,'b','Oturum '+state.session+(lab?' · '+(lab.strategic?'2. tur · İdare risk kontrol eylem planı':'1. tur · Birim risk eylem planı'):''));
   if(coverage.length){
    const sum=k=>coverage.reduce((n,j)=>n+(j[k]||0),0);
    const total=sum('expected'),done=sum('sent');
    el(line,'p',done+' / '+total+' katılımcı tamamladı · '+sum('risks')+' operasyonel risk gönderildi');
    const bar=el(line,'progress');bar.max=total||1;bar.value=done;bar.style.width='100%';bar.setAttribute('aria-label','İlk turu tamamlayan katılımcılar');
   }else if(progress?.tasks[0]?.minimumRisks){
    const j=progress.tasks[0];el(line,'p',(j.flow?.name||j.goal)+' · '+j.count+' / '+j.minimumRisks+' risk gönderildi');
   }
   if(lab?.strategic)el(line,'p',(lab.ideas||[]).length+' stratejik risk önerisi');
  }
  return;
 }
 if(ctx.space==='training')trainingRating(host,ctx);
 const secondLab=ctx.riskState?.lab;
 if(secondLab&&(manager||secondLab.coverage?.length||secondLab.ideas?.some(i=>i.reviewer))){
  const area=box(host,'block');
  el(area,'h3','2. tur · Stratejik riskler');
  button(area,manager?'Yönetici onayı ve idare planı':'Stratejik riskleri değerlendir',()=>go('riskPlan',null,undefined,{riskFocus:{scope:'admin'}}),'plain');
 }
 if(progress?.tasks[0]?.minimumRisks){
  const job=progress.tasks[0],lab=ctx.riskState.lab,g=goals.find(g=>g.code===job.goal);
  const panel=box(host,'block myWorkshop');
  el(panel,'h2','1. tur · Birim risk eylem planı');
  el(panel,'b',[job.flow?.owner||ctx.allUnits[job.unit]?.name,job.flow?.ref,job.flow?.name||'Süreç yüklenemedi. Sayfayı yenileyin.'].filter(Boolean).join(' · '));
  el(panel,'p',job.count+' farklı risk gönderildi · En az '+job.minimumRisks+' risk. '+(job.sent?'Asgari sayı tamamlandı.':'Süreç adımlarında oluşabilecek riskleri tek tek gönderin.'));
  const actions=box(panel,'tabs');
  if(job.flow)ctx.taskFlow(actions,panel,job.flow);
  button(actions,'Risk analizine git',()=>go('riskEntry',null,undefined,{riskFocus:{process:job.pid,goal:job.goal}}),'plain');
  el(panel,'hr');
  el(panel,'h2','2. tur · İdare risk kontrol eylem planı');
  el(panel,'b',job.goal+' · '+(g?.title||'Stratejik hedef'));
  el(panel,'p',lab.strategic?'Hedefin gerçekleşmesini engelleyebilecek riskleri ayrı ayrı grup sorumlusuna gönderin.':'Yönetici ikinci turu açtığında stratejik risk önerebilirsiniz.');
  button(panel,'Stratejik risk öner',()=>go('riskPlan',null,undefined,{riskFocus:{scope:'admin'}}),'primary').disabled=!lab.strategic;
 }else if(progress?.tasks.length){
  const tasks=box(host);el(tasks,'h2',progress.tasks[0]?.minimumRisks?'Bana atanan süreç':'Bana atanan süreçler');
  for(const j of progress.tasks){
   const line=box(tasks,'taskLine');
   el(line,'b',[j.flow?.owner,j.flow?.ref,j.flow?.name||'Süreç bulunamadı',j.goal].filter(Boolean).join(' · '));
   const stage=j.pending?.status||j.rows[0]?.status;
   const summary=j.minimumRisks?j.count+' / '+j.minimumRisks+' farklı risk gönderildi'+(j.pending?' · '+status[j.pending.status]:j.sent?' · Hedef tamamlandı':''):status[stage]||'Başlanmadı';
   el(line,'span',summary,'flag '+(stage||''));
   const actions=box(line,'tabs');
   if(j.flow)ctx.taskFlow(actions,tasks,j.flow);
   if(j.flow)button(actions,'Risk analizine git',()=>go('riskEntry',null,undefined,{riskFocus:{
    process:j.pid,goal:j.goal,id:j.pending?.id,create:(j.minimumRisks?!j.sent&&!j.pending:!j.rows.length)&&state.phases?.riskEntry===true
   }}),'plain');
  }
 }
 monthSummary(host,ctx);
 if(assignment)el(host,'p',assignmentText(assignment,ctx.allUnits));
 if(manager&&ctx.space==='training'&&state.controlProgress?.length)controlProgress(host,ctx);
 if(!manager&&!lead&&state.tasks){
  const codes=Object.keys(conditions).filter(c=>state.tasks[c]===state.me);
  if(codes.length){
   const list=box(host);el(list,'h2','Bana atanan şartlar');
   for(const code of codes){
    const line=box(list,'taskLine'),row=mine.find(r=>r.kind==='control'&&r.code===code);
    el(line,'b',code+' · '+conditions[code]);
    el(line,'span',status[row?.status]||'Başlanmadı','flag '+(row?.status||''));
    button(line,'Şartı aç',()=>go('controlEntry',null,undefined,{track:code,filter:row?.id}),'plain');
   }
  }
 }
 if(actions.length){
  const list=box(host,'block actionTasks');el(list,'h2','2. tur · Eylem önerilerim');
  const labels={...status,included:'Yönetici onayında',locked:'Öneriye kapalı'};
  for(const {r,stage,primary} of actions){
   const line=box(list,'taskLine');
   el(line,'b',(primary?'':'Ek katkı · ')+r.code+' · '+conditions[r.code]);
   el(line,'span',labels[stage]||'Başlanmadı','flag '+(stage||''));
   button(line,'Şartı aç',()=>go('controlPlan',null,undefined,{track:r.code,filter:r.id}),'plain');
  }
 }
 if(!progress&&!manager&&!targets.length&&!reviewAccess(state).riskReview)el(host,'p','Risk çalışması için henüz hedef atanmamış. Grup yöneticinizden görevlendirme isteyin.','muted');
 if(!progress&&targets.length){
  const list=el(host,'details');el(list,'summary','Risk hedefleri ('+targets.length+')');
  list.open=!!ctx.position.targets;
  list.ontoggle=()=>{if(list.isConnected)ctx.position.targets=list.open};
  for(const g of targets)button(box(list,'taskLine'),g.code+' · '+g.title,()=>go('riskEntry',null,undefined,{track:g.code}),'plain');
 }
 for(const [label,rows,review] of [['İnceleme ve onay',reviews,true],['İade edilenler',returned],['Taslaklar',pending.filter(r=>r.status==='draft')],['Gönderilenler',mine.filter(r=>!pending.includes(r))]]){
  if(!rows.length)continue;
  const list=box(host);el(list,'h2',label+' · '+rows.length);
  for(const r of rows){
   const line=box(list,'taskLine');el(line,'b',r.code+' · '+(r.data.risk||conditions[r.code]||'')+(r.kind==='risk'?' · '+(people[r.unit]?.name||'Birim belirtilmedi'):''));
   el(line,'span',status[r.status],'flag '+r.status);
   if(r.note)el(line,'small',r.note);
   if(review)button(line,'İncele',()=>go(r.kind+'Review',null,undefined,{filter:r.id}));
   else if(pending.includes(r))button(line,'Devam et',()=>open(r));
   else button(line,'Kayıtları aç',()=>open(r),'plain');
  }
 }
 if(!lead&&!mine.length&&!reviews.length&&!actions.length)el(host,'p','Henüz kayıt yok. Yukarıdan mevcut durum veya risk tespitini seçin.','muted');
}
function settings(host,ctx){
 const {state,go,rpc,mark}=ctx;
 let phaseDirty=false,teamDirty=false;
 const markChange=()=>mark(phaseDirty||teamDirty);
 const stages=box(host,'block workSettings');el(stages,'h2','Atölye yönetimi');
 if(state.phases){
  el(stages,'p','İşaretli aşamalar açıktır. Aşamayı kapattığınızda kayıtlar korunur ve yalnızca okunabilir.');
  const grid=box(stages,'phaseGrid'),fields={},lab=ctx.space==='training'&&ctx.riskState?.lab;
  const extra=lab?[['strategic','Stratejik risk tespiti'],['review_open','Grup değerlendirmesi'],['approve_open','Yönetici onayı'],['plan_open','İdare risk kontrol eylem planı']]:[];
  if(lab)grid.style.gridTemplateColumns='repeat(auto-fit,minmax(min(100%,260px),1fr))';
  const current=k=>extra.some(([name])=>name===k)?lab[k]:state.phases[k];
  for(const [title,rows] of [
   ['İç kontrol',[['controlEntry','Mevcut durum analizi'],['controlReview','Grup değerlendirmesi'],['controlApprove','Yönetici onayı'],['controlPlan','Uyum eylem planı']]],
   [lab?'1. Tur · Birim Risk Eylem Planı':'Kurumsal risk',[['riskEntry','Risk tespiti'],['riskReview','Grup değerlendirmesi'],['riskApprove','Yönetici onayı'],['riskPlan',ctx.space==='training'?'Birim risk eylem planı':'Risk kontrol eylem planı']]],
   ...(lab?[['2. Tur · İdare Risk Kontrol Eylem Planı',extra]]:[]),['İzleme',[['monitor','Eylemlerin izlenmesi']]]]){
   const panel=box(grid,'phasePanel');el(panel,'b',title);
   for(const [name,label] of rows){
    const l=el(panel,'label'),cb=el(l,'input');fields[name]=cb;
    cb.type='checkbox';cb.name=name;cb.checked=!!current(name);l.append(label);
   }
  }
  const line=box(stages,'taskLine');
  const savePhases=button(line,'Aşamaları kaydet',async()=>{
   const phases={...state.phases,...Object.fromEntries(Object.entries(fields).map(([key,n])=>[key,n.checked]))};
   stages.inert=true;
   try{
    if(lab){
     const flags={};for(const [k] of extra){flags[k]=phases[k];delete phases[k]}
     await ctx.riskRpc('labSettings',{phases,...flags});Object.assign(lab,flags);
    }else await rpc('phases',{phases});
    state.phases=phases;phaseDirty=false;markChange();
    savePhases.disabled=true;note.textContent='Aşamalar kaydedildi.';
   }catch{note.textContent='Aşamalar kaydedilemedi. Oturumu kontrol edin.'}
   finally{stages.inert=false}
  });
  const note=el(line,'small');note.setAttribute('role','status');
  savePhases.disabled=true;
  grid.onchange=()=>{
   phaseDirty=Object.entries(fields).some(([key,n])=>n.checked!==!!current(key));
   savePhases.disabled=!phaseDirty;note.textContent=phaseDirty?'Kaydedilmemiş değişiklik var.':'';markChange();
  };
 }else el(stages,'p','Aşama yönetimi için sunucu güncellemesi gerekiyor.','warning');
 const top=box(host,'block workSettings');el(top,'h2','Çalışma grupları');
 const list=select(top,'Bileşen veya hedef',[...Object.entries(components),...ctx.goals.map(g=>[g.code,g.code+' · '+g.title])]);
 if([...list.options].some(o=>o.value===ctx.position.group))list.value=ctx.position.group;
 const form=box(top,'');
 let prev=list.value;
 list.onchange=()=>{if(teamDirty&&!confirm('Kaydedilmemiş grup seçimleri kapatılsın mı?')){list.value=prev;return}prev=list.value;teamDirty=false;markChange();paint()};
 function paint(){
  form.replaceChildren();
  const part=list.value,control=!!components[part];
  ctx.position.group=part;
  const inTeam=u=>control?u.part===part:state.assignments[part]?.includes(u.id);
  const lab=!control&&ctx.space==='training'&&ctx.riskState?.lab;
  const fixed=lab?.minimumRisks===3;
  const participants=new Set(fixed?lab.jobs.map(j=>j.person):[]);
  const candidates=[...state.users].filter(u=>!participants.has(u.id)).sort((a,b)=>Number(!!inTeam(b))-Number(!!inTeam(a))).map(u=>[u.id,u.username+(inTeam(u)?' · Grup üyesi':'')]);
  function choices(current){
   if(!fixed||!current||candidates.some(([id])=>id===current))return candidates;
   const label=state.users.find(u=>u.id===current)?.username||'Mevcut görevli';
   return [[current,label+' · Mevcut atama'],...candidates];
  }
  const leads=box(form,'workLeads');
  const leader=select(leads,'Grup yöneticisi',[['','Doğrudan yönetici incelemesi'],...choices(state.leaders[part])]);
  leader.value=state.leaders[part]||'';
  const deputy=state.deputies?select(leads,'Yedek grup yöneticisi',[['','Seçilmedi'],...choices(state.deputies[part])]):null;
  if(deputy){deputy.value=state.deputies[part]||'';deputy.disabled=!leader.value;
   leader.onchange=()=>{deputy.disabled=!leader.value;if(deputy.disabled)deputy.value=''};}
  if(control){
   const n=Object.keys(conditions).filter(k=>k.startsWith(part+' ')).length;
   el(form,'p',components[part]+' · '+n+' genel şart. '+(ctx.space==='training'?'Şartlar grup yöneticisi dışındaki üyelere dağıtılır. Grup yöneticisi ilerlemeyi izler, gelen yanıtları inceler ve ortak değerlendirmeyi yöneticiye gönderir.':state.tasks?'Şartlar bileşen üyeleri arasında otomatik paylaşılır. Her üye aynı bileşendeki diğer şartlara da katkı verebilir.':'Üyeleri Kullanıcılar ekranından belirleyin.'));
   button(form,'Kullanıcılar ve bileşen atamaları',()=>go('user-admin'),'plain');
  }else if(fixed)el(form,'p','Katılımcılar süreç görevlerine göre otomatik atanır. Her katılımcı tek bir süreçte en az 3 farklı risk belirler. Grup yöneticisi ve yedeğini süreç görevi olmayan kişilerden seçin.');
  else el(form,'p','Bu hedefin süreçlerindeki riskleri çalışacak kişileri seçin. Grup yöneticisi ve yedeği önerileri birleştirir. Son onayı yönetici verir.');
  const group=box(form,'assignGrid');
  for(const u of state.users.filter(u=>!control||inTeam(u))){
   const l=el(group,'label'),cb=el(l,'input');cb.type='checkbox';cb.value=u.id;cb.checked=!!inTeam(u);cb.disabled=control||fixed;
   const words=el(l,'span',u.username);
   if(control&&state.tasks)el(words,'small',trainingLead({...state,me:u.id},ctx.space)?'Grup yöneticisi · İzleme ve inceleme':Object.keys(conditions).filter(c=>state.tasks[c]===u.id&&c.startsWith(part+' ')).join(' · ')||'Ek katkı');
   else if(ctx.people[u.unit]?.name)el(words,'small',ctx.people[u.unit].name);
  }
  if(!group.children.length)el(group,'small','Atanmış katılımcı yok.');
  form.onchange=()=>{teamDirty=true;markChange();msg.textContent=''};
  button(form,'Görevlendirmeyi kaydet',async()=>{
   const users=fixed?[...(state.assignments[part]||[])]:[...group.querySelectorAll('input:checked')].map(c=>c.value);
   if(deputy?.value&&(!leader.value||deputy.value===leader.value)){msg.textContent='Grup yöneticisi ve yedeği için farklı iki kişi seçin.';return}
   top.inert=true;
   try{
    await rpc('assign',{part,leader:leader.value||null,users:control?[]:users,deputy:deputy?.value||null});
    state.leaders[part]=leader.value||null;
    if(deputy)state.deputies[part]=deputy.value||null;
    if(!control)state.assignments[part]=users;
    teamDirty=false;markChange();msg.textContent='Görevlendirme kaydedildi.';
    if(fixed){
     paint();form.querySelector('[role=status]').textContent='Görevlendirme kaydedildi.';
    }else if(control&&ctx.space==='training'){
     try{
      const updated=await rpc('list');
      if(!form.isConnected)return;
      Object.assign(state,{tasks:updated.tasks,leaders:updated.leaders,deputies:updated.deputies,controlProgress:updated.controlProgress});
      paint();form.querySelector('[role=status]').textContent='Görevlendirme kaydedildi. Şart dağılımı güncellendi.';
     }catch{msg.textContent='Görevlendirme kaydedildi. Yeni dağılımı görmek için sayfayı yenileyin.'}
    }
   }catch{msg.textContent='Kaydedilemedi. Oturumu ve yetkinizi kontrol edin.'}
   finally{top.inert=false}
  });
  const msg=el(form,'p');msg.setAttribute('role','status');
 }
 paint();
 if(ctx.space!=='training')return;
 const session=box(host);el(session,'h2','Eğitim oturumu '+state.session);
 el(session,'p','Yeni oturumda iç kontrol ve risk çalışmaları boş başlar. Görevlendirmeler korunur. Önceki oturumlar arşivlenir. Aylık izleme kayıtları değişmez.');
 if(state.session>1){
  const archive=select(session,'Arşiv',[['','Oturum seçin'],...Array.from({length:state.session-1},(_,i)=>[i+1,'Oturum '+(i+1)])]);
  const results=box(session,'');
  archive.onchange=async()=>{
   ctx.position.archive=archive.value;
   results.replaceChildren();if(!archive.value)return;
   const v=archive.value;
   try{
    const past=await rpc('list',{session:+v});if(v!==archive.value)return;
    evidenceArchive(results,ctx,+v);
    for(const r of past.rows){
     const d=el(results,'details');el(d,'summary',r.code+' · '+r.username+' · '+status[r.status]);el(d,'p',r.data.text||r.data.risk);
     for(const a of r.data.actions||[])el(d,'p',a.text+' · '+a.due);
    }
    if(!past.rows.length)el(results,'p','Bu oturumda kayıt yok.');
   }catch{el(results,'p','Arşiv alınamadı.')}
  };
  if(ctx.position.archive&&[...archive.options].some(o=>o.value===ctx.position.archive)){
   archive.value=ctx.position.archive;archive.onchange();
  }
 }
 const reset=button(session,'Yeni eğitim başlat',async()=>{
  if(teamDirty||phaseDirty){alert('Önce değişikliklerinizi kaydedin.');return}
  if(!confirm('Tüm kullanıcıların mevcut eğitim oturumu arşivlenecek. Yeni oturum başlatılsın mı?'))return;
  reset.disabled=true;try{await rpc('reset',{});ctx.clearDraft();go('workSettings')}catch{reset.disabled=false;alert('Oturum değiştirilemedi. Sayfayı yenileyin.')}
 },'return');
}


export async function workspace(host,ctx,brief=false){
 const {view,go,manager,space,request,token,assignment}=ctx;
 const call=(op,p={})=>{
  if(!host.isConnected)throw Error('Ekran kapatıldı.');
  return request('/rest/v1/rpc/str_workspace',{token,method:'POST',body:{op,p:{...p,mode:space}}});
 };
 const home=brief||view==='tasks';
 const group=menuGroups(manager,true,{entryStatus:true}).find(([, ,links])=>links.some(([key])=>key===view));
 if(!group)return;
 if(!brief)el(host,'h1',group[2].find(([key])=>key===view)[1]);
 const panel=box(host,'workContent');
 if(!ctx.enabled){
  if(!home)return;
  const line=box(panel,'block');
  if(assignment)el(line,'b',assignmentText(assignment,ctx.allUnits));
  const bar=box(line,'tabs');
  if(assignment)button(bar,'Müdürlüğüm',()=>go('org',assignment.unit));
  button(bar,'Şartları incele',()=>go('control'));
  button(bar,'Örnek risk analizi',()=>go('risk'),'plain');
  button(bar,'Performans gerçekleşmeleri',()=>go('monthly'),'plain');
  if(brief)button(bar,'Görevlerim →',()=>go('tasks'),'plain');
  else{
   monthSummary(line,ctx);
   el(line,'p','Ortak değerlendirme ve grup onayı şu anda kullanılamıyor. Şart kataloğundaki geçici notları oturumu kapatmadan indirin.','warning');
   button(line,'Bağlantıyı yeniden kontrol et',ctx.retry,'plain');
  }
  return;
 }
 panel.textContent='Çalışmalar yükleniyor…';
 try{
  const state=ctx.initial||await call('list');
  if(!host.isConnected)return;
  if(!state||!Array.isArray(state.rows)||!state.me||!state.session)throw Error('Eksik veri');
  // Store navigation coordinates only, never form contents or server rows.
  const cache=ctx.refreshState??{},key=[view,space,state.session,state.me].join('/');
  if(cache.work?.key!==key)cache.work={key};
  ctx.position=cache.work;
  ctx.onState?.(state);ctx.state=state;ctx.rpc=(op,p={})=>call(op,{session:state.session,...p});
  panel.replaceChildren();
  if(!brief)el(panel,'small',space==='training'?'Eğitim · Oturum '+state.session:'Kurumsal çalışma','muted');

  if(view==='entryStatus')return await entryStatus(panel,ctx);
  if(home||view==='workSettings'||view.startsWith('risk')){
   const {loadRisk,accessPanel,alertPanel}=await import('./risk-link.js?v=task77');
   if(!host.isConnected)return;
   try{await loadRisk(ctx)}catch{
    if(host.isConnected){
     if(home)dashboard(panel,ctx,brief);
     else if(view==='workSettings'&&manager)settings(panel,ctx);
     el(panel,'p','Risk görevleri yüklenemedi. Sayfayı yenileyin.','warning');
    }
    if(view!=='riskEntry'||space==='training')return;
   }
   if(!host.isConnected)return;
   if(home||view==='workSettings'){
    if(home){dashboard(panel,ctx,brief);alertPanel(panel,ctx)}
    else if(manager){settings(panel,ctx);accessPanel(panel,ctx)}
    return;
   }
   alertPanel(panel,ctx);
  }
  const content=box(panel,'workForm');
  if(view==='controlPlan'){
   const mode=manager?'manager':reviewAccess(state).controlReview?'review':'member';
   content.setAttribute('data-plan-mode',space==='training'&&state.actionRound?mode:'standard');
  }
  if(view==='controlEntry'){
   if(trainingLead(state,space)){
    assessmentTabs(content,ctx,node=>controlProgress(node,ctx));return;
   }
   const {controlEntry}=await import('./control-entry.js?v=risk55');
   if(host.isConnected)assessmentTabs(content,ctx,node=>controlEntry(node,{...ctx,mode:space}));
  }else if(view==='riskPlan'||view==='riskReport'){
   const {renderPlans}=await import('./risk-plans.js?v=task77');
   if(host.isConnected)renderPlans(content,ctx);
  }else if(view==='riskEntry'){
   if(manager||reviewAccess(state).riskReview){
    const {workReview}=await import('./work-review.js?v=task75');
    ctx.review=host=>workReview(host,{...ctx,kind:'risk',mode:'review'});
   }
   const {renderRisk}=await import('./risk-entry.js?v=task75');
   if(host.isConnected)renderRisk(content,{...ctx,mode:view.slice(4).toLowerCase()});
  }else{
   const {workReview}=await import('./work-review.js?v=task75');
   const kind=view.startsWith('control')?'control':'risk';
   if(host.isConnected)workReview(content,{...ctx,kind,mode:view.slice(kind.length).toLowerCase()});
  }
 }catch{
  if(!host.isConnected)return;
  panel.replaceChildren();
  el(panel,'p','Çalışma kayıtlarına erişilemedi. Bağlantınızı ve oturumunuzu kontrol edin.','warning');
  button(panel,'Tekrar dene',()=>go(view),'plain');
 }
}

async function entryStatus(panel,ctx){
 if(!ctx.manager&&!reviewAccess(ctx.state).entryStatus)return;
 if(ctx.space!=='training'||ctx.state.session!==1){
  el(panel,'p','Risk atölyesi için Eğitim · Oturum 1 seçin.');return;
 }
 const loading=el(panel,'p','Güncel durum alınıyor…');
 const {people,teams,at,ideas=[],steps=[],round2,book}=await ctx.request('/rest/v1/rpc/str_entry_status',{method:'POST',token:ctx.token,body:{sn_:ctx.state.session}});
 if(!panel.isConnected)return;
 loading.remove();
 const name=id=>ctx.state.users?.find(u=>u.id===id)?.username||people.find(p=>p.person===id)?.username||teams.find(t=>t.leader===id)?.username||'Atama bulunamadı';
 if(!ctx.manager)el(panel,'p','Yalnızca sorumlu olduğunuz grubun verileri gösteriliyor.','muted');
 const time=d=>d?new Date(d).toLocaleString('tr-TR',{timeZone:'Europe/Istanbul',dateStyle:'short',timeStyle:'short'}):'Giriş kaydı yok';
 const sum=(rows,key)=>rows.reduce((s,p)=>s+p[key],0);
 const done=p=>p.sent>=3;
 const flows=new Map(ctx.records.map(r=>[r.process_id,r.data]));
 const batches=new Map();
 for(const p of people){if(!batches.has(p.pid))batches.set(p.pid,[]);batches.get(p.pid).push(p)}
 el(panel,'p','Son güncelleme · '+time(at)+' (Türkiye saati) · Güncel veriler için sol üstteki yenile düğmesini kullanın.','muted');
 const tabs=box(panel,'tabs'),target=panel;
 const one=button(tabs,'1. Tur · Birim risk eylem planı',()=>show(false));
 const two=button(tabs,'2. Tur · İdare risk kontrol eylem planı',()=>show(true));
 const first=box(target,'statusFirst'),second=box(target,'statusSecond');
 panel=first;
 function show(active){
  ctx.position.statusRound=active?2:1;
  first.hidden=active;second.hidden=!active;
  one.className=active?'plain':'primary';two.className=active?'primary':'plain';
  if(active&&!second.childElementCount)strategicStatus();
 }
 function strategicStatus(){
  panel=second;
  const labels={submitted:'Grupta bekliyor',included:'Birleştirildi',returned:'Katılımcıya iade',pending:'Yönetici onayında',revision:'Gruba iade',approved:'Onaylandı'};
  const operations={send:'Yöneticiye gönderdi',back:'Katılımcıya iade etti',resubmit:'Yeniden gönderdi',approve:'Onayladı',return:'Gruba iade etti'};
  const plan={draft:'Taslak',returned:'Düzeltme bekliyor',board:'Kurulda',mayor:'Başkan onayında',approved:'Onaylandı'};
  const linked=id=>book?.linked?.includes(id);
  const count=(a,...keys)=>a.filter(i=>keys.includes(i.stage)).length;
  const stage=i=>linked(i.id)?'Plana eklendi':labels[i.stage]||i.stage;
  const own=p=>ideas.filter(i=>i.person===p.person&&i.goal===p.goal);
  const summary=box(panel,'block');
  el(summary,'h2','İdare risk kontrol eylem planı');
  const open=Object.entries({entry:'Stratejik risk tespiti',review:'Grup değerlendirmesi',approval:'Yönetici onayı',plan:'İdare planı'}).filter(([k])=>round2?.[k]).map(([,v])=>v);
  el(summary,'p',open.length?'Açık aşamalar · '+open.join(' · '):'Tüm aşamalar kapalı');
  el(summary,'p',people.filter(p=>own(p).length).length+' / '+people.length+' katılımcı öneri gönderdi · '+people.filter(p=>!own(p).length).length+' kişi henüz göndermedi · '+ideas.length+' öneri · '+count(ideas,'pending')+' yönetici onayında · '+count(ideas,'approved')+' onaylandı');
  el(summary,'small','Gönderilmemiş metinler izlenemez. Birleştirilen öneriler tek risk olarak onaya gider.','muted');
  const states=a=>Object.keys(labels).filter(k=>count(a,k)).map(k=>labels[k]+' ('+count(a,k)+')').join(' · ');
  const stamp=i=>steps.find(s=>s.idea===i.id)?.at||i.created;
  for(const [label,test] of [['Düzeltme beklenen katılımcılar',a=>count(a,'returned')],['Öneri gönderenler',a=>a.length&&!count(a,'returned')],['Henüz öneri göndermeyenler',a=>!a.length]]){
   section(label,['Katılımcı','Durum','Hedef','Grup sorumlusu','Öneri','Son işlem'],sorted.filter(p=>test(own(p))).map(p=>{
    const a=own(p);return [name(p.person),states(a)||'Gönderim yok',p.goal,name(p.leader),a.length,a.length?time(a.map(stamp).sort().pop()):'—'];
   }));
  }
  section('Grup sorumluları',['Sorumlu','Hedefler','Grupta bekleyen','Birleştirilen','Katılımcıya iade','Gruba iade','Onay bekleyen','Onaylanan'],teams.map(t=>{
   const a=ideas.filter(i=>t.goals.includes(i.goal));return [name(t.leader),t.goals.join(', '),...['submitted','included','returned','revision','pending','approved'].map(k=>count(a,k))];
  }));
  const end=box(panel,'block');
  el(end,'h3','Yönetici onayı ve plan');
  el(end,'p',count(ideas,'pending')+' onay bekleyen · '+count(ideas,'revision')+' gruba iade · '+count(ideas,'approved')+' onaylanan');
  if(ctx.manager)el(end,'p',book?(plan[book.status]||book.status)+' · '+book.risks+' risk · '+book.actions+' eylem · '+time(book.updated):'Henüz kayıtlı idare planı yok.');
  const details=box(panel,'block');el(details,'h3','Öneriler ve işlem geçmişi ('+ideas.length+')');
  for(const i of ideas){
   const d=el(details,'details');d.style.cssText='padding:12px 0;border-bottom:1px solid #ddd;overflow-wrap:anywhere';
   el(d,'summary',i.goal+' · '+i.author+' · '+stage(i)+' · '+i.body);
   const parent=ideas.find(j=>j.id===i.parent);
   if(parent)el(d,'p','Birleştirildiği kayıt · '+stage(parent)+' · '+(parent.proposal||parent.body));
   if(i.proposal)el(d,'p','Grup metni · '+i.proposal);
   if(i.feedback)el(d,'p','İade gerekçesi · '+i.feedback);
   for(const h of steps.filter(h=>h.idea===i.id))el(d,'p',time(h.at)+' · '+h.who+' · '+operations[h.action]);
   el(d,'p',time(i.created)+' · '+i.author+' · Öneri gönderdi');
  }
 }
 const info=box(panel,'block');
 el(info,'h2','Katılımcılar · '+people.length);
 el(info,'p',people.filter(p=>p.sent).length+' kişi risk gönderdi · '+sum(people,'sent')+' operasyonel risk · '+sum(people,'draft')+' taslak · '+people.filter(p=>p.ideas).length+' kişiden '+sum(people,'ideas')+' stratejik öneri');
 el(info,'p',[...batches.values()].filter(a=>a.every(done)).length+' / '+batches.size+' süreç tamamlandı. Bir süreçte her katılımcının en az üç farklı risk göndermesi gerekir.');
 el(info,'small','Gruplar ilk turdaki risk girişine göre sıralanır. Son giriş, sistemdeki son oturum açma zamanıdır.','muted');
 function section(label,headers,rows){
  const card=box(panel,'block');el(card,'h3',label+' ('+rows.length+')');
  if(!rows.length)return;
  const scroller=box(card,'statusScroll');scroller.style.overflowX='auto';
  const table=el(scroller,'table');table.style.cssText='width:100%;border-collapse:collapse;font-size:15px';
  const header=table.createTHead().insertRow(),body=table.createTBody();
  for(const h of headers)el(header,'th',h).scope='col';
  for(const values of rows){const tr=body.insertRow();for(const v of values)el(tr,'td',String(v))}
  for(const cell of table.querySelectorAll('th,td'))cell.style.cssText='padding:10px;text-align:left;border-bottom:1px solid #e3e6ef;'+(cell.tagName==='TH'?'background:#eef0fa;color:#403e83;':'')+(cell.cellIndex===1?'min-width:220px;':'white-space:nowrap;');
 }
 const sorted=people.sort((a,b)=>name(a.person).localeCompare(name(b.person),'tr'));
 const group=p=>done(p)?0:p.sent||p.back?1:p.draft?2:3;
 ['Tamamlayanlar','Devam edenler','Yalnızca taslakta kalanlar','Hiç risk girişi yapmayanlar'].forEach((title,i)=>{
  section(title,['Kullanıcı','Müdürlük ve süreç','Hedef','Grup sorumlusu','Gönderilen','Taslak','İade','Stratejik öneri','Son giriş'],sorted.filter(p=>group(p)===i).map(p=>{
   const f=flows.get(p.pid);
   return [name(p.person),[ctx.allUnits[p.dept]?.name,f?.ref,f?.name].filter(Boolean).join(' · '),p.goal,name(p.leader),p.sent,p.draft,p.back,p.ideas,time(p.login)];
  }));
 });
 section('Grup sorumluları',['Sorumlu','Hedefler','Tamamlayan / atanan','Grupta bekleyen','Yöneticiye iletilen','Onay bekleyen','Onaylanan','Stratejik öneri'],teams.sort((a,b)=>name(a.leader).localeCompare(name(b.leader),'tr')).map(t=>{
  const members=people.filter(p=>p.leader===t.leader);
  return [name(t.leader),t.goals.join(', '),members.filter(done).length+' / '+members.length,t.waiting,t.pending+t.approved,t.pending,t.approved,sum(members,'ideas')];
 }));
 const end=box(panel,'block');el(end,'h3','Yönetici onayı');
 el(end,'p',sum(teams,'approved')+' onaylanan · '+sum(teams,'pending')+' onay bekleyen · '+sum(teams,'waiting')+' grup incelemesinde');
 el(end,'small','Yöneticiye iletilen toplamına onaylananlar dahildir. Birden fazla katkı tek riskte birleştirilebilir.','muted');
 show(ctx.position.statusRound===2);
}

function trainingRating(host,ctx){
 const card=box(host,'block trainingRating');
 el(card,'h3','Eğitim değerlendirmesi');
 const body=el(card,'div'),feedback=el(card,'small','Yükleniyor…');
 feedback.setAttribute('role','status');
 let busy=false;
 async function load(score=null,details=false){
  if(busy)return;
  busy=true;body.inert=true;
  try{
   const data=await ctx.request('/rest/v1/rpc/str_training_rating',{method:'POST',token:ctx.token,body:{session_no:ctx.state.session,score,details}});
   if(!card.isConnected)return;
   body.replaceChildren();
   const row=box(body,'taskLine');
   if(!data.owner){
    el(body,'p','Puanınızı adınızla yalnızca eğitmen görebilir. Katılımcılar genel ortalamayı görür.','muted');
    const stars=el(row,'div');stars.style.display='flex';
    for(let n=1;n<=5;n++){
     const selected=n<=data.mine;
     const star=button(stars,selected?'★':'☆',()=>load(n),'plain');
     star.setAttribute('aria-label',n+' yıldız');star.title=n+' yıldız';star.setAttribute('aria-pressed',String(n===data.mine));
     star.style.cssText='font-size:34px;line-height:1;width:44px;height:46px;padding:0;color:'+(selected?'#af6700':'#6456b7');
    }
   }
   el(row,'b',data.count?'Ortalama '+data.average.toLocaleString('tr-TR',{minimumFractionDigits:2})+' / 5 · '+data.count+' oy':'Henüz oy yok');
   button(row,'Yenile',()=>load(null,details),'plain');
   if(data.owner){
    const toggle=button(body,details?'Puan listesini kapat ▴':'Katılımcı puanlarını göster ▾',()=>load(null,!details),'plain');
    toggle.setAttribute('aria-expanded',String(details));
    if(details){
     const table=el(body,'table');table.style.cssText='max-width:620px;width:100%;text-align:left';
     const head=table.createTHead().insertRow(),rows=table.createTBody();
     for(const label of ['Katılımcı','Puan'])el(head,'th',label);
     for(const item of data.list){
      const tr=rows.insertRow();el(tr,'td',item.name);el(tr,'td','★'.repeat(item.score)+' · '+item.score+'/5');
     }
    }
   }
   feedback.textContent=data.owner?'':data.mine?'Puanınız '+data.mine+'/5 · Başka bir yıldız seçerek değiştirebilirsiniz.':'Puan vermek için bir yıldız seçin.';
  }catch(e){
   if(e?.code==='42501'){card.remove();return}
   feedback.textContent='Değerlendirme doğrulanamadı. ';
   button(feedback,'Tekrar yükle',()=>load(),'plain');
  }finally{busy=false;body.inert=false}
 }
 load();
}
