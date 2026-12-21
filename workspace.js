import {conditions} from './conditions.js';
import {components,assignmentText} from './workshop.js?v=team43';
import {menuGroups} from './navigation.js?v=team43';
import {baseItems,available,stateAt,canonicalCode,dueMonth} from './monthly-model.js?v=str41';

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
export function taskSummary(state,assignment,manager,goals){
 const mine=state.rows.filter(r=>r.author===state.me&&!r.sources?.length);
 const pending=mine.filter(r=>['draft','returned'].includes(r.status));
 const reviews=state.rows.filter(r=>r.status==='submitted'&&(manager||state.leaders[r.code.split(' ')[0]]===state.me)||manager&&r.status==='merged');
 const codes=Object.keys(conditions).filter(c=>manager||c.startsWith(assignment?.part+' '));
 const targets=goals.filter(g=>manager||state.assignments[g.code]?.includes(state.me));
 const sent=mine.filter(r=>!pending.includes(r));
 const count=(kind,keys)=>keys.filter(code=>sent.some(r=>r.kind===kind&&r.code===code)).length;
 return {pending,reviews,mine,targets,control:count('control',codes)+' / '+codes.length,risk:count('risk',targets.map(g=>g.code))+' / '+targets.length};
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
 const {mine,pending,reviews,targets,risk,control}=taskSummary(state,assignment,manager,goals);
 const grid=box(host,'taskGrid');
 function tile(label,big,note,fn){
  const b=button(grid,'',fn,'taskCard');el(b,'span',label);el(b,'b',big);el(b,'small',note);
 }
 function open(r){go(r.kind+'Entry',null,undefined,{track:r.code,filter:r.id})}
 const returned=pending.filter(r=>r.status==='returned');
 tile('Mevcut durum',control+' şart','Gönderilen / görev kapsamı →',()=>go('controlEntry'));
 tile('Risk tespiti',risk+' hedef','Risk gönderilen / görev kapsamı →',()=>go('riskEntry'));
 tile('Devam eden çalışmalar',pending.length+' kayıt',returned.length+' iade · '+(brief?'Görevlerim →':'Devam et →'),()=>brief?go('tasks'):pending.length?open(returned[0]||pending[0]):go('controlEntry'));
 if(manager||Object.values(state.leaders).includes(state.me))tile('İnceleme ve onay',reviews.length+' bekleyen','Grup ve yönetici işlemleri →',()=>brief?go('tasks'):go((reviews[0]?.kind||'control')+'Review'));
 if(brief)return;
 monthSummary(host,ctx);
 if(assignment)el(host,'p',assignmentText(assignment,ctx.allUnits));
 if(!manager&&!targets.length)el(host,'p','Risk çalışması için henüz hedef atanmamış. Grup yöneticinizden görevlendirme isteyin.','muted');
 if(targets.length){
  const list=el(host,'details');el(list,'summary','Risk hedefleri ('+targets.length+')');
  list.open=!!ctx.position.targets;
  list.ontoggle=()=>{if(list.isConnected)ctx.position.targets=list.open};
  for(const g of targets)button(box(list,'taskLine'),g.code+' · '+g.title,()=>go('riskEntry',null,undefined,{track:g.code}),'plain');
 }
 for(const [label,rows,review] of [['İnceleme ve onay',reviews,true],['İade edilenler',returned],['Taslaklar',pending.filter(r=>r.status==='draft')],['Gönderilenler',mine.filter(r=>!pending.includes(r))]]){
  if(!rows.length)continue;
  const list=box(host);el(list,'h2',label+' · '+rows.length);
  for(const r of rows){
   const line=box(list,'taskLine');el(line,'b',r.code+' · '+(r.data.risk||conditions[r.code]||'')+' · '+people[r.unit]?.name);
   el(line,'span',status[r.status],'flag '+r.status);
   if(r.note)el(line,'small',r.note);
   if(review)button(line,'İncele',()=>go(r.kind+'Review',null,undefined,{filter:r.id}));
   else if(pending.includes(r))button(line,'Devam et',()=>open(r));
   else button(line,'Kayıtları aç',()=>open(r),'plain');
  }
 }
 if(!mine.length&&!reviews.length)el(host,'p','Henüz kayıt yok. Yukarıdan mevcut durum veya risk tespitini seçin.','muted');
}
function settings(host,ctx){
 const {state,go,rpc,mark}=ctx;
 const top=box(host);el(top,'h2','Çalışma grupları');
 el(top,'p','İç kontrol üyeleri Kullanıcılar sayfasındaki bileşen atamalarından gelir. Risk çalışmalarında her hedefe birden fazla katılımcı seçebilirsiniz. Grup yöneticisi önerileri birleştirir. Son onayı yönetici verir.');
 button(top,'Kullanıcılar ve bileşen atamaları',()=>go('user-admin'),'plain');
 const list=select(top,'Bileşen veya hedef',[...Object.entries(components),...ctx.goals.map(g=>[g.code,g.code+' · '+g.title])]);
 if([...list.options].some(o=>o.value===ctx.position.group))list.value=ctx.position.group;
 const form=box(top,'');
 let prev=list.value;
 list.onchange=()=>{if(form.dataset.dirty&&!confirm('Kaydedilmemiş seçimler kapatılsın mı?')){list.value=prev;return}prev=list.value;mark(false);paint()};
 function paint(){
  form.replaceChildren();delete form.dataset.dirty;
  const part=list.value,control=!!components[part];
  ctx.position.group=part;
  const leader=select(form,'Grup yöneticisi',[['','Doğrudan yönetici incelemesi'],...state.users.map(u=>[u.id,u.username])]);
  leader.value=state.leaders[part]||'';
  const group=box(form,'assignGrid');
  for(const u of state.users.filter(u=>!control||u.part===part)){
   const l=el(group,'label'),cb=el(l,'input');cb.type='checkbox';cb.value=u.id;cb.checked=control||!!state.assignments[part]?.includes(u.id);cb.disabled=control;
   l.append(u.username+(u.unit!=null?' · '+ctx.people[u.unit]?.name:''));
  }
  if(!group.children.length)el(group,'small','Atanmış katılımcı yok.');
  form.onchange=()=>{form.dataset.dirty='1';mark(true)};
  const save=button(form,'Görevlendirmeyi kaydet',async()=>{
   const users=[...group.querySelectorAll('input:checked')].map(c=>c.value);
   top.inert=true;
   try{
    await rpc('assign',{part,leader:leader.value||null,users:control?[]:users});
    state.leaders[part]=leader.value||null;state.assignments[part]=users;
    delete form.dataset.dirty;mark(false);msg.textContent='Görevlendirme kaydedildi.';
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
  if(form.dataset.dirty){alert('Önce grup seçimini kaydedin.');return}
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
 const group=menuGroups(manager).find(([, ,links])=>links.some(([key])=>key===view));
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
  ctx.state=state;ctx.rpc=(op,p={})=>call(op,{session:state.session,...p});
  panel.replaceChildren();
  if(!brief)el(panel,'small',space==='training'?'Eğitim · Oturum '+state.session:'Kurumsal çalışma','muted');
  if(home){dashboard(panel,ctx,brief);return}
  if(view==='workSettings'&&manager){settings(panel,ctx);return}
  const tabs=box(panel,'tabs workTabs');
  for(const [key,title] of group[2]){
   const b=button(tabs,title,()=>go(key),'plain');
   if(view===key)b.setAttribute('aria-current','page');
  }
  const content=box(panel,'workForm');
  if(view==='controlEntry'){
   const {controlEntry}=await import('./control-entry.js?v=rap40');
   if(host.isConnected)controlEntry(content,{...ctx,mode:space});
  }else if(['riskEntry','riskMatrix','riskStrategy','riskReport'].includes(view)){
   const {renderRisk}=await import('./risk-entry.js?v=rap40');
   if(host.isConnected)renderRisk(content,{...ctx,mode:view.slice(4).toLowerCase()});
  }else{
   const {workReview}=await import('./work-review.js?v=team43');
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
