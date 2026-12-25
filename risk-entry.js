import {myRiskTasks,riskEventKey} from './risk-tasks.js?v=workshop67';
import {categories,effectiveness,labels as states,gradeLabels as levels,band,isStep,score as scores,riskGoals,allowedGoals,filterRows,statistics,initialDraft,riskPrompt} from './risk-analysis.js?v=route66';
import {staleRisk,stepKey,stepSnapshot} from './flow-risk.js?v=route66';
import {evidenceEditor} from './evidence.js?v=risk55';
import {renderActions,actionCheck} from './control-entry.js?v=risk55';
import {exportTables} from './monthly-export.js?v=risk55';
export const responses=['Kontrol etmek','Kabul etmek','Devretmek','Kaçınmak'];
const tones=['#be0113','#fa2e00','#ffd625','#d0d920','#6dc723'];
const odds=['Çok zayıf','Zayıf','Olası','Yüksek','Neredeyse kesin'];
const effects=['Çok düşük','Düşük','Orta','Yüksek','Çok yüksek'];
const grade=n=>band(n)>=0?n+' · '+levels[band(n)]:'Puan bekliyor';
const date=v=>new Date(v).toLocaleDateString('tr-TR',{timeZone:'Europe/Istanbul'});
const number=n=>n.toLocaleString('tr-TR',{maximumFractionDigits:1});
const scale=n=>Number.isInteger(n)&&n>=1&&n<=5;
export function riskError(d,requireActions=false){
 if(!d.goal||!d.process||!Number.isInteger(d.unit)||d.unit<0||d.unit>511||!Number.isInteger(d.activity)||d.activity<0)return 'Hedef, süreç, birim ve faaliyeti seçin.';
 if(['risk','cause','impact'].some(k=>!d[k]?.trim()))return 'Risk olayını, nedenini ve hedefe olası etkisini yazın.';
 if(![d.prob,d.severity].every(scale))return 'Doğal risk için olasılık ve etkiyi seçin.';
 if(!d.controls?.trim())return 'Mevcut kontrolleri yazın. Kontrol yoksa bunu belirtin.';
 if(![d.residualProb,d.residualSeverity].every(scale))return 'Kalıntı risk için olasılık ve etkiyi seçin.';
 if(!responses.includes(d.response))return 'Riske verilecek cevabı seçin.';
 return requireActions?actionCheck(d.actions):'';
}
function el(p,tag,t='',cls=''){
 const n=document.createElement(tag);n.textContent=t;n.className=cls;p.append(n);return n;
}
const box=(p,c='block')=>el(p,'div','',c);
const tools=p=>box(p,'m-tools');
function btn(p,t,fn,c='primary'){
 const b=el(p,'button',t,c);b.type='button';b.onclick=fn;return b;
}
function select(p,label,opts,value,onchange,placeholder='Seçin'){
 const s=el(el(p,'label',label),'select');
 if(placeholder)s.add(new Option(placeholder,''));
 for(const [k,t] of opts)s.add(new Option(t,k));
 s.setAttribute("aria-label",label);s.value=value??'';s.onchange=()=>onchange(s.value);return s;
}
function table(p,headers,rows){
 const t=el(box(p,'scroll'),'table'),h=t.createTHead().insertRow(),body=t.createTBody();
 for(const label of headers)el(h,'th',label);
 for(const values of rows){
  const row=body.insertRow();
  for(const v of values){const td=row.insertCell();if(typeof v==='function')v(td);else td.textContent=v??'—'}
 }
 if(!rows.length)el(p,'p','Bu görünümde kayıt yok.','muted');
}
function facts(p,d){
 el(p,'h3',d.risk||'İsimsiz taslak');
 el(p,'small',[d.goal,d.processName,d.unitName,d.activityName].filter(Boolean).join(' → '));
 const [before,after]=scores(d);
 if(d.category)el(p,'small','Kategori · '+d.category);
 if(d.additionalGoals?.length)el(p,'small','Diğer hedefler · '+d.additionalGoals.join(', '));
 if(d.controlEffect)el(p,'small','Kontrol etkinliği · '+d.controlEffect);
 for(const [label,v] of [['Neden',d.cause],['Hedefe etkisi',d.impact],['Doğal risk',grade(before)],['Mevcut kontroller',d.controls],['Kalıntı risk',grade(after)],['Risk cevabı',d.response]]){
  const line=el(p,'p');el(line,'b',label+' · ');line.append(v||'—');
 }
 if(d.controlProposal?.trim()){
  const line=el(p,'p');el(line,'b','Kontrol eylemi önerisi · ');line.append(d.controlProposal);
 }
}
export function renderRisk(host,ctx){
 const {state,manager,goals,records,mode,space,position={}}=ctx;
 const people=state.phases&&ctx.allUnits||ctx.people;
 const activeUnits=people.filter(d=>d.active!==false),writable=state.phases?.riskEntry!==false;
 const container=box(host,'monthly');
 const allowed=allowedGoals(ctx);
 const all=state.rows.filter(r=>r.kind==='risk');
 const member=code=>allowed.some(g=>g.code===code);
 const reviewing=code=>manager||state.leaders?.[code]===state.me||state.deputies?.[code]===state.me;
 const title=code=>goals.find(g=>g.code===code)?.title||code;
 const unit=i=>people.find(u=>u.id===i)?.name||people[i]?.name||'—';
 const heading=space==='training'?'Eğitim · Oturum '+state.session:'Kurumsal çalışma';
 function details(node,d){
  facts(node,d);
  for(const a of d.actions||[]){
   const li=el(node,'p');el(li,'strong',a.text||'Eylem taslağı');
   el(li,'small',[unit(a.unit),...(a.partners||[]).map(unit),a.output,a.indicator,a.due].filter(Boolean).join(' · '));
  }
 }
 function list(rows,at){
  table(at,['Hedef ve faaliyet','Risk olayı','Doğal risk','Kalıntı risk','Durum','İşlemler'],rows.map(r=>{
   const d=r.data,[before,after]=scores(d);
   return [td=>{el(td,'b',r.code+' · '+title(r.code));el(td,'small',[d.processName,unit(r.unit),d.activityName].filter(Boolean).join(' · '))},
    d.risk||'Taslak',grade(before),grade(after),states[r.status]||r.status,td=>{
     const section=el(td,'details');el(section,'summary','Ayrıntılar');details(section,d);
     if(r.note)el(section,'p',r.note,'m-note');
     if(r.author===state.me||reviewing(r.code))btn(section,'Sürüm geçmişi',async e=>{
      const b=e.currentTarget;b.disabled=true;
      try{
       const items=await ctx.rpc('history',{id:r.id});
       for(const v of items){const f=el(section,'details');el(f,'summary','Rev. '+v.rev+' · '+date(v.updated)+' · '+(states[v.status]||v.status));details(f,v.data);if(v.note)el(f,'p',v.note)}
       b.remove();
      }catch{b.disabled=false;b.textContent='Geçmişi yeniden yükle'}
     },'plain');
    }];
  }));
 }
 function drawAnalysis(){
  container.classList.add('riskAnalysis');
  const lab=space==='training'&&ctx.riskState?.lab;
  const mineJobs=()=>myRiskTasks(state,lab,records,manager);
  const assignment=mineJobs().find(j=>j.minimumRisks);
  const inScope=r=>!assignment||(r.data.process===assignment.pid&&r.code===assignment.goal&&r.data.goal===assignment.goal);
  const f=ctx.focus||{}, filters=position.riskFilters??={process:f.process||'',goal:f.goal||'',unit:f.unit??'',activity:f.activity??'',stepKey:f.stepKey||''};
  const layer=box(container,'raBase'),toolbar=box(layer,'raTop');
  let reviewPane,groupToggle,listToggle;
  const reviewable=typeof ctx.review==='function';
  const roster=goals.filter(g=>member(g.code)||reviewing(g.code)||all.some(r=>riskGoals(r.data).includes(g.code)));
  const relevant=new Set([...roster.map(g=>g.code),...all.map(r=>r.code)]);
  const flows=records.filter(r=>r.data.targets.some(g=>relevant.has(g))||all.some(e=>e.data.process===r.process_id));
  const flowFor=d=>records.find(x=>x.process_id===d.process);
  const changed=r=>ctx.riskState?.changed?.includes(r.id)||!flowFor(r.data)||staleRisk(flowFor(r.data),r);
  const evidence=!!(ctx.request&&ctx.token&&ctx.riskState);
  const canReadEvidence=r=>manager||r.author===state.me||!['draft','returned'].includes(r.status)&&
   (reviewing(r.code)||ctx.riskState?.roles?.some(role=>role.user===state.me&&role.unit===r.unit));
  const aiAllowed=ctx.ai&&(ctx.riskState?.allowAI??space!=='training');
  const canEdit=r=>writable&&inScope(r)&&r.author===state.me&&member(r.code)&&!r.sources?.length&&['draft','returned'].includes(r.status);
  const atStep=()=>records.find(r=>r.process_id===filters.process)?.data.nodes.find(n=>n.id===filters.activity&&(!filters.stepKey||stepKey(n)===filters.stepKey));
  function filterChoices(){
   if(!filters.process&&!filters.goal&&filters.unit===''&&filters.activity==='')return {};
   return {process:filters.process,goal:filters.goal,unit:filters.unit===''?undefined:+filters.unit,activity:filters.activity===''?undefined:+filters.activity,stepKey:filters.stepKey};
  }
  function goReview(on){
   if(!reviewable)return;
   position.riskReview=on;
   main.hidden=on;reviewPane.hidden=!on;
   listToggle.setAttribute('aria-pressed',String(!on));groupToggle.setAttribute('aria-pressed',String(on));
   create.hidden=on||!writable||!allowed.length;
   if(on&&!reviewPane.childElementCount)ctx.review(reviewPane);
  }
  if(reviewable){
   const tabs=box(toolbar,'raTabs');
   listToggle=btn(tabs,'Risk kayıtları',()=>{if(position.riskReview)ctx.go('riskEntry')},'plain');
   groupToggle=btn(tabs,'Grup değerlendirmesi',()=>goReview(true),'plain');
  }else el(toolbar,'h2','Risk kayıtları');
  const create=btn(toolbar,'Yeni risk',()=>edit());
  create.hidden=!writable||!allowed.length;
  const main=box(layer,'raRecords'),cards=box(main,'raCards'),wrap=box(main,'block raWrap');
  const note=el(wrap,'p','','m-good');note.setAttribute('role','status');note.hidden=true;
  if(!writable)el(wrap,'p','Risk girişi kapalı. Mevcut kayıtları ve grup değerlendirmelerini inceleyebilirsiniz.','m-sample');
  else if(!allowed.length)el(wrap,'p','Yeni kayıt için yöneticinizin size bir hedef ataması gerekir.','m-sample');
  const scope=box(wrap,'raScope');
  const fields=box(wrap,'raFilters');
  const ownGoals=new Map(mineJobs().map(j=>[j.pid,j.goal]));
  if(assignment){
   create.style.display='none';
   const more=el(wrap,'details');el(more,'summary','Kayıtları filtrele');more.append(fields);
   more.open=!!filters.term||!!filters.status||!!filters.level;
  }
  let updateTasks=()=>{};
  if(lab){
   const tasks=el(wrap,'details','','block');
   tasks.open=!!assignment||!!mineJobs().length&&writable&&!filters.process;
   const caption=el(tasks,'summary'),lines=box(tasks,'');
   updateTasks=()=>{
    const assigned=mineJobs();
    tasks.hidden=!assigned.length;
    if(!assigned.length)return;
    const task=assigned[0];
    if(assignment)tasks.open=true;
    caption.textContent=assignment?'1. tur · Süreç görevim · '+task.count+' / '+task.minimumRisks+' farklı risk gönderildi'+(task.sent?' · Hedef tamamlandı':'')
     :'1. tur · Süreç görevlerim · '+assigned.filter(j=>j.sent).length+' / '+assigned.length+' gönderildi';
    lines.replaceChildren();
    el(lines,'p',assignment?'Size atanan süreçte en az 3 farklı risk belirleyin. Her risk için birim ve adımı seçin, puanlayın ve kontrol eylemi önerin. Her kaydı ayrı ayrı gönderin.'
     :'Her süreci iki kişi inceler. Süreç ve ana hedef atanmıştır. Riski gördüğünüz birimi ve adımı seçin.');
    for(const job of assigned){
     const line=tools(lines),p=job.flow;
     if(!p){el(line,'span',job.goal+' · Atanan süreç yüklenemedi. Sayfayı yenileyin.');continue}
     el(line,'span',[p.owner,p.ref,p.name,job.goal].join(' · '));
     ctx.taskFlow(line,lines,p);
     const existing=job.pending;
     if(!assignment)el(line,'small',job.rows.map(r=>states[r.status]).join(', ')||'Başlanmadı');
     else if(existing)el(line,'small',states[existing.status]+' · '+(existing.data.risk||'İsimsiz taslak'));
     if(writable&&member(job.goal)){
      const label=existing?'Devam et':job.sent?'Ek risk oluştur':job.count?(job.count+1)+'. riski oluştur':'Risk oluştur';
      btn(line,label,()=>edit(existing||null,false,job));
     }
    }
   };
   updateTasks();
   if(assignment)wrap.append(fields.parentElement);
   if(lab.strategic)btn(wrap,'2. tur · Stratejik risk önerileri',()=>ctx.go('riskPlan',null,undefined,{riskFocus:{scope:'admin'}}),'plain');
   if(lab.appetite)el(wrap,'small','Risk iştahı '+lab.appetite+' · Sınırı aşan kalıntı riskler için eylem gerekli.');
  }
  const search=el(fields,'input');search.type='search';search.placeholder='Risk veya faaliyet ara';search.setAttribute('aria-label','Risk veya faaliyet ara');
  search.value=filters.term||'';search.oninput=()=>{filters.term=search.value;paint()};
  const controls={};
  function filter(key,label,items){
   const s=select(fields,label,items,filters[key]??'',value=>{
    filters[key]=value;
    if(key==='process'||key==='unit')filters.activity=filters.stepKey='';
    paint();
   },label);
   controls[key]=s;s.parentNode.firstChild.textContent='';
   return s;
  }
  filter('unit','Tüm müdürlükler',people.filter(u=>u.active!==false||all.some(r=>r.unit===u.id)).map(u=>[u.id,u.name]));
  filter('process','Tüm süreçler',flows.map(r=>[r.process_id,r.data.ref+' · '+r.data.name]));
  filter('goal','Tüm hedefler',roster.map(g=>[g.code,g.code+' · '+g.title]));
  filter('level','Tüm düzeyler',levels.map((s,i)=>[i,s]));
  filter('status','Güncel kayıtlar',Object.entries(states));
  const result=box(wrap,'raResult');
  const clear=btn(result,'Filtreleri temizle',()=>{
   for(const key in filters)filters[key]='';
   for(const s of Object.values(controls))s.value='';
   search.value='';paint();
  },'plain');
  const count=el(result,'small');
  const listRoot=box(wrap,'raList');
  const noGoal=el(wrap,'p','','m-sample');noGoal.hidden=true;
  function showGrade(parent,label,n){
   const i=band(n),b=el(parent,'span','','raGrade');
   b.dataset.level=String(i);
   b.textContent=i<0?'—':n+' · '+levels[i].split(' · ')[1];
   b.title=label+' · '+grade(n);
  }
  const removable=r=>r?.status==='draft'&&canEdit(r)&&!ctx.riskState?.alerts?.some(a=>a.id===r.id);
  async function discard(r,b,finish,fail){
   if(!removable(r)||b.disabled||!confirm('“'+(r.data.risk||'İsimsiz taslak')+'” taslağı silinsin mi? Bu işlem ekrandan geri alınamaz.'))return;
   b.disabled=true;
   try{
    const ok=await ctx.request('/rest/v1/rpc/str_discard_risk',{method:'POST',token:ctx.token,body:{md:space,sn_:state.session,item:r.id,revision:r.rev}});
    if(ok!==true)throw Error();
   }catch{b.disabled=false;fail('Silme doğrulanamadı. Sayfayı yenileyip kaydı kontrol edin.');return}
   for(const rows of [all,state.rows]){
    const i=rows.findIndex(x=>x.id===r.id);if(i>=0)rows.splice(i,1);
   }
   finish();updateTasks();paint('Taslak silindi.');
  }
  function paint(message){
   const items=filterRows(all,filters),nums=statistics(items);
   if(message){note.textContent=message;note.hidden=false}
   cards.replaceChildren();
   for(const [key,label] of [['total','Toplam risk'],['critical','Kritik risk'],['pending','Değerlendirme bekleyen'],['approved','Onaylanan']]){
    const c=box(cards,'raCard');c.dataset.stat=key;
    el(c,'span',label);el(c,'strong',String(nums[key]));
    if(key==='critical')c.title='Kalıntı risk puanı 12 ve üzerinde olan kayıtlar';
   }
   const current=filterChoices();
   const flow=flowFor(current),step=atStep();
   const match=allowed.some(g=>(!current.goal||g.code===current.goal)&&(!current.process||flow?.data.targets.includes(g.code)));
   const offTask=assignment&&(current.process&&current.process!==assignment.pid||current.goal&&current.goal!==assignment.goal);
   const unavailable=assignment&&(!assignment.flow?.targets.includes(assignment.goal)||!member(assignment.goal));
   const mismatch=offTask||unavailable||current.process&&(!flow||!match||(current.activity!=null&&!step));
   create.disabled=!!mismatch;
   noGoal.hidden=!mismatch||create.hidden;
   noGoal.textContent=offTask?'Yalnızca size atanan süreç ve ana hedef için risk oluşturabilirsiniz. “Süreç görevim” bölümünden devam edin.'
    :unavailable?'Atanan süreç veya hedef yüklenemedi. Sayfayı yenileyin.'
    :!flow||current.activity!=null&&!step?'Süreç veya adım değişti. Güncel akışı seçin.':'Bu süreç için size atanmış hedef bulunmuyor. Hedef filtrenizi veya görevlerinizi kontrol edin.';
   scope.hidden=!step;
   scope.textContent=step?[flow?.data.ref,step.unit,step.k===2?'Karar':'Faaliyet',step.label].join(' · '):'';
   clear.hidden=!Object.values(filters).some(v=>v!==''&&v!=null);
   count.textContent=items.length+' kayıt'+(filters.status?'':' · Birleştirilen katkılar ve iade edilen grup kayıtları için durum filtresini kullanın.');
   listRoot.replaceChildren();
   if(!items.length){
    const empty=box(listRoot,'raEmpty');
    el(empty,'strong',clear.hidden?'Henüz risk kaydı yok.':'Bu seçime uygun kayıt yok.');
    if(!create.hidden&&!create.disabled)el(empty,'p',step?'Bu adım için “Yeni risk” düğmesini kullanın.':assignment?'Yukarıdaki süreç görevinden devam edin.':'“Yeni risk” ile bir süreç ve faaliyet seçin veya süreç haritasındaki bir adımdan başlayın.');
    return;
   }
   const t=el(listRoot,'table'),head=t.createTHead().insertRow(),body=t.createTBody();
   const cols=['Risk ve faaliyet','Müdürlük / Hedef','Doğal risk','Kalıntı risk','Durum'];
   for(const c of cols)el(head,'th',c).scope='col';
   for(const r of items){
    const tr=body.insertRow(),d=r.data,tds=cols.map(label=>{const td=tr.insertCell();td.dataset.label=label;return td});
    const open=()=>canEdit(r)?edit(r):inspect(r);
    const a=btn(tds[0],d.risk||'İsimsiz taslak',open,'raLink');
    a.setAttribute('aria-haspopup','dialog');
    tr.onclick=e=>{if(!e.target.closest('button')&&!window.getSelection()?.toString())a.click()};
    el(tds[0],'small',[d.category,d.processName,d.activityName].filter(Boolean).join(' · '));
    el(tds[1],'span',unit(r.unit));el(tds[1],'small',riskGoals(d).join(', ')||r.code);
    const [raw,residual]=scores(d);
    showGrade(tds[2],'Doğal risk',raw);showGrade(tds[3],'Kalıntı risk',residual);
    el(tds[4],'span',states[r.status]||r.status,'raState').dataset.state=r.status;
    if(removable(r)){
     const del=btn(tds[4],'Taslağı sil',()=>discard(r,del,()=>{},m=>paint(m)),'plain');
     del.style.color='#ac2138';
    }
    if(d.urgent)el(tds[4],'small','Acil','raFlag');
    if(changed(r))el(tds[4],'small','Süreç değişti','raFlag');
   }
  }
  function contextFor(d,id){
   // Only labels, codes and a local identity distinguish an open card.
   ctx.setRiskContext?.({scope:'unit',id,unit:d.unitName,processName:d.processName,activityName:d.activityName,goal:d.goal,activity:d.activity,category:d.category});
  }
  function drawer(title,eyebrow,mayClose=()=>true){
   const trigger=document.activeElement,overlay=box(container,'raShade'),panel=el(container,'dialog','','raDrawer');
   panel.setAttribute('aria-label',title);
   const heading=box(panel,'raBar'),caption=box(heading,'raCaption');
   el(caption,'small',eyebrow);el(caption,'h2',title);
   const exit=btn(heading,'×',()=>close(),'plain raClose');
   exit.setAttribute('aria-label','Paneli kapat');
   const body=box(panel,'raBody'),footer=box(panel,'raFooter');
   function close(force=false){
    if(!panel.isConnected||!force&&!mayClose())return;
    panel.close();overlay.remove();panel.remove();layer.inert=false;
    position.riskId=null;ctx.setRiskContext?.(null);ctx.mark(false);paint();
    (trigger?.isConnected?trigger:!create.hidden&&!create.disabled?create:search).focus({preventScroll:true});
   }
   overlay.onclick=()=>close();
   panel.oncancel=e=>{e.preventDefault();close()};
   panel.onkeydown=e=>{
    if(e.key==='Escape'&&!e.isComposing){e.stopPropagation();e.preventDefault();close()}
    if(e.key==='Tab'){
     const elements=[...panel.querySelectorAll('button,select,textarea,input,summary,a[href]')].filter(n=>!n.disabled&&n.getClientRects().length);
     if((e.shiftKey&&document.activeElement===elements[0])||(!e.shiftKey&&document.activeElement===elements.at(-1))){
      e.preventDefault();elements[e.shiftKey?elements.length-1:0]?.focus();
     }
    }
   };
   layer.inert=true;
   panel.show();exit.focus({preventScroll:true});
   return {panel,body,footer,close,exit};
  }
  function history(where,r){
   if(!r||r.author!==state.me&&!reviewing(r.code))return;
   const section=el(where,'details','','raVersions');
   el(section,'summary','Sürüm geçmişi');
   const content=box(section,'raHistory');
   let fetching=false,ready=false;
   section.ontoggle=async()=>{
    if(!section.open||fetching||ready)return;
    fetching=true;content.textContent='Yükleniyor…';
    try{
     const versions=await ctx.rpc('history',{id:r.id});
     if(!Array.isArray(versions))throw Error('history');
     content.textContent=versions.length?'':'Önceki sürüm bulunmuyor.';
     for(const v of versions){
      const sec=el(content,'details');
      el(sec,'summary','Rev. '+v.rev+' · '+date(v.updated)+' · '+(states[v.status]||v.status));
      details(sec,v.data);if(v.note)el(sec,'p',v.note);
     }
     ready=true;
    }catch{content.textContent='Sürümler alınamadı. Kapatıp tekrar açın.'}
    finally{fetching=false}
   };
  }
  function inspect(r){
   const d=r.data,stale=changed(r);
   position.riskId=r.id;contextFor(d,r.id);
   const {body,footer,close}=drawer('Risk ayrıntıları',[states[r.status],r.code,'Rev. '+r.rev].join(' · '));
   if(stale)el(body,'p','Bağlı süreç değişti. Güncel faaliyet üzerinden yeniden değerlendirin.','m-sample');
   if(d.urgent)el(body,'p','Acil eylem gerektiriyor.','m-note');
   if(r.note)el(body,'p',r.note,'m-sample');
   details(box(body,'raFacts'),d);
   if(evidence&&canReadEvidence(r))evidenceEditor(body,ctx,{getRow:()=>r,locked:true});
   history(body,r);
   if(aiAllowed)btn(footer,'TBBSTR ile incele',()=>ctx.ai(riskPrompt(d,flowFor(d),goals.find(g=>g.code===r.code),'Riski ve kontrolün etkinliğini değerlendir.')),'plain');
   if(writable&&inScope(r)&&member(r.code)&&(r.author===state.me||r.status==='approved'&&stale))
    btn(footer,stale?'Yeniden değerlendir':'Kopyala',()=>{close(true);edit(r,true)},stale?'primary':'plain');
   if(reviewable&&reviewing(r.code)&&['submitted','merged'].includes(r.status))
    btn(footer,'Grup değerlendirmesi',()=>{close(true);goReview(true)});
  }
  function edit(row,copy=false,job=null){
   if(!writable||!allowed.length)return;
   const focus=filterChoices();
   if(assignment){
    if(row&&!inScope(row)||!assignment.flow?.targets.includes(assignment.goal)||!member(assignment.goal))return;
    job=assignment;
   }
   if(!job)job=mineJobs().find(j=>j.pid===(row?row.data.process:focus.process)&&(!row||row.code===j.goal));
   const focusedStep=!row&&focus.process===job?.pid&&focus.activity!=null;
   const primary=job?.flow?.nodes.find(n=>n.id===3&&n.k===1&&n.unit===activeUnits.find(u=>u.id===job.unit)?.key);
   const start=job?(focusedStep?{...focus,goal:job.goal}:{goal:job.goal,process:job.pid,unit:job.unit,activity:primary?.id})
     :{...focus,goal:filters.goal||ctx.code};
   const d=row?structuredClone(row.data):initialDraft(start,records,allowed,activeUnits);
   d.controlEffect??='Değerlendirilmedi';d.category??='Operasyonel';d.additionalGoals??=[];d.actions??=[];
   if(copy){
    d.actions=[];d.reason='';d.urgent=false;delete d.planProposal;
    if(changed(row))d.reassesses=row.id;else delete d.reassesses;
   }
   let saved=copy?null:row,timer,busy=false,dirty=copy,version=0,active=true,docBusy=false,docDirty=false;
   const contextId=saved?.id||crypto.randomUUID();
   let stale=!!row&&changed(row);
   position.riskId=saved?.id??'';
   const mark=()=>ctx.mark(dirty||docDirty||busy||docBusy);
   const {panel,body,footer,close,exit}=drawer(copy?'Yeni değerlendirme':row?'Risk değerlendirmesi':'Yeni risk',heading,()=>{
    if(busy||docBusy)return false;
    if((dirty||docDirty)&&!confirm('Kaydedilmeyen değişiklikler kapatılsın mı?'))return false;
    active=false;clearTimeout(timer);return true;
   });
   mark();
   if(row?.note)el(body,'p',row.note,'m-sample');
   const staleNote=el(body,'p','','m-sample');
   staleNote.hidden=!stale;
   if(stale){
    staleNote.textContent='Süreç değişti. Önceki adım “'+(d.activityName||'—')+'”. Güncel adımı seçip risk ve kontrolü tekrar değerlendirin.';
    d.activity=null;
   }
   const refs=box(body,'raPair');
   if(job)el(body,'small','Bu görevde süreç ve ana hedef sabittir. Diğer hedefleri ayrıca ilişkilendirebilirsiniz.');
   const goalPicker=select(refs,'Stratejik hedef',allowed.map(g=>[g.code,g.code+' · '+g.title]),d.goal,v=>{
    if(job||v===d.goal)return;
    const same=flowFor(d)?.data.targets.includes(v);
    Object.assign(d,{goal:v,...(!same?{process:'',unit:null,activity:null,additionalGoals:[]}:{})});sync();changedField();
   });
   const procedure=select(refs,'Süreç',[],d.process,v=>{
    if(job||v===d.process)return;
    Object.assign(d,{process:v,unit:null,activity:null,additionalGoals:[]});sync();changedField();
   });
   const dep=select(refs,'Birim',[],d.unit,v=>{
    const next=v===''?null:+v;
    if(next===d.unit)return;
    Object.assign(d,{unit:next,activity:null});sync();changedField();
    if(legacyActions)renderActions(legacyActions,d.actions,{...ctx,unit:d.unit},changedField);
   });
   const activity=select(refs,'Faaliyet',[],d.activity,v=>{
    d.activity=v===''?null:+v;
    if(d.activity!=null){stale=false;staleNote.hidden=true}
    sync();changedField();
   });
   const kpi=box(body,'raKpi'),additional=el(body,'details','','raTargets');
   el(additional,'summary','Diğer stratejik hedeflerle ilişkilendir');
   const goalChecks=box(additional,'raLinks'),linkNote=el(body,'p','','m-note');
   function options(s,items,value){
    s.replaceChildren(new Option('Seçin',''));
    for(const [id,name] of items)s.add(new Option(name,id));
    s.value=value??'';
    if(s.selectedIndex<0)s.value='';
    s.disabled=!items.length;
   }
   function sync(){
    const goal=allowed.find(g=>g.code===d.goal);
    const processes=goal?records.filter(r=>(!assignment||assignment.pid===r.process_id)&&r.data.targets.includes(goal.code)&&(!ownGoals.has(r.process_id)||ownGoals.get(r.process_id)===goal.code)):[];
    const flow=processes.find(r=>r.process_id===d.process),p=flow?.data;
    const units=p?activeUnits.filter(u=>p.units.includes(u.key)&&p.nodes.some(n=>isStep(n)&&n.unit===u.key)):[];
    const selected=units.find(u=>u.id===d.unit);
    const nodes=selected?p.nodes.filter(n=>isStep(n)&&n.unit===selected.key):[];
    const n=nodes.find(x=>x.id===d.activity);
    options(procedure,processes.map(r=>[r.process_id,r.data.ref+' · '+r.data.name]),d.process);
    if(job)goalPicker.disabled=procedure.disabled=true;
    options(dep,units.map(u=>[u.id,u.name]),d.unit);
    options(activity,nodes.map(n=>[n.id,(n.k===2?'Karar · ':'')+n.label]),d.activity);
    Object.assign(d,{processName:p?.name||'',processRef:p?.ref||'',unitName:selected?.name||'',activityName:n?.label||''});
    contextFor(d,contextId);
    if(n)Object.assign(d,{flowRevision:flow.revision,stepKey:stepKey(n),stepSnapshot:stepSnapshot(flow,n)});
    const alt=goals.filter(g=>g.code!==d.goal&&p?.targets.includes(g.code));
    d.additionalGoals=alt.filter(g=>d.additionalGoals.includes(g.code)).map(g=>g.code);
    function indicators(){
     kpi.replaceChildren();
     for(const g of [goal,...alt.filter(g=>d.additionalGoals.includes(g.code))].filter(Boolean)){
      const line=box(kpi,'raTarget');
      el(line,'b',g.code+' · ');line.append(g.kpi||g.title);
      if(g.annual?.[ctx.year]!=null)el(line,'small',ctx.year+' hedefi · '+g.annual[ctx.year]);
     }
     for(const m of goal?.indicators?.slice(1)||[])el(kpi,'small',m.type+' · '+m.kpi+' · '+ctx.year+' hedefi '+m.annual[ctx.year]+' '+m.unit);
     if(n?.record)el(kpi,'small','Süreç kaydı · '+n.record);
     kpi.hidden=!kpi.childElementCount;
    }
    indicators();additional.hidden=!alt.length;goalChecks.replaceChildren();
    for(const g of alt){
     const l=el(goalChecks,'label','','raCheck'),v=el(l,'input');v.type='checkbox';v.checked=d.additionalGoals.includes(g.code);
     l.append(g.code+' · '+g.title);
     v.onchange=()=>{d.additionalGoals=v.checked?[...d.additionalGoals,g.code]:d.additionalGoals.filter(x=>x!==g.code);indicators();changedField()};
    }
    linkNote.textContent=goal&&!processes.length?'Bu hedefe bağlı süreç bulunamadı.':
     p&&!units.length?'Bu süreçte etkin birime atanmış faaliyet bulunamadı.':
     d.process&&!p||d.unit!=null&&!selected||d.activity!=null&&!n?'Süreç değişti. Birim ve faaliyet seçimini yenileyin.':'';
   }
   sync();
   const valid=()=>!stale&&(!assignment||d.process===assignment.pid&&d.goal===assignment.goal)&&member(d.goal)&&goalPicker.value!==''&&procedure.value!==''&&dep.value!==''&&activity.value!=='';
   const info=box(body,'raInline');
   select(info,'Risk kategorisi',categories.map(x=>[x,x]),d.category,v=>{d.category=v;contextFor(d,contextId);changedField()},null);
   const urgency=el(info,'label','','raCheck raUrgent'),urgent=el(urgency,'input');
   urgent.type='checkbox';urgent.checked=!!d.urgent;urgency.append('Acil bildirim');
   const alertBox=box(body,'raUrgentNote');
   el(alertBox,'span','Risk olayını yazın. Acil müdahale için plan onayını beklemeden bildirim gönderin.');
   const notify=ctx.notifyRisk&&btn(alertBox,'Hemen bildir',async()=>{
    if(!d.risk?.trim()){note.textContent='Acil bildirim için risk olayını yazın.';return}
    if(!valid()){note.textContent='Önce bir hedef, süreç, birim ve adım seçin.';return}
    if(!confirm('Risk olayını sorumlu yöneticilere hemen bildirmek istiyor musunuz?'))return;
    if(dirty||!saved){if(!await save()||dirty)return}
    if(!active||!panel.isConnected)return;
    lock(true);
    try{await ctx.notifyRisk(saved);notify.textContent='Bildirildi';notified=true;note.textContent='';status.textContent='Acil bildirim gönderildi.'}
    catch{note.textContent='Bildirim doğrulanamadı. Yeniden deneyin ve yöneticinizi doğrudan bilgilendirin.'}
    finally{lock(false)}
   },'raNotify');
   let notified=!!saved&&!!ctx.riskState?.alerts?.some(a=>a.id===saved.id);
   if(notify&&notified){notify.textContent='Bildirildi';notify.disabled=true}
   alertBox.hidden=!d.urgent||!notify;
   urgent.onchange=()=>{d.urgent=urgent.checked;alertBox.hidden=!d.urgent||!notify;changedField()};
   const fields=box(body,'raPair'),editors={};
   function text(key,title,hint,cls=''){
    const t=editors[key]=el(el(fields,'label',title,cls),'textarea');t.setAttribute('aria-label',title);
    t.value=d[key]||'';t.placeholder=hint;t.maxLength=2000;t.rows=2;
    t.oninput=()=>{d[key]=t.value;changedField()};
   }
   text('cause','Neden','Riski hangi koşul doğurabilir?');
   text('risk','Risk olayı','Bu adımda ne ters gidebilir?');
   text('impact','Hedefe olası etkisi','Hangi gösterge nasıl etkilenir?','raFull');
   text('controls','Mevcut kontroller ve kanıtları','Kim, ne sıklıkta, hangi kayıtla kontrol ediyor? Kontrol yoksa belirtin.','raFull');
   if(assignment){
    text('controlProposal','Kontrol eylemi önerisi','Riski azaltmak için kim, hangi önlemi almalı? Göndermek için zorunludur.','raFull');
    editors.controlProposal.required=true;
   }
   const rating=box(body,'raPair');
   
   for(const [i,label,hint] of [[0,'Doğal risk','Kontrol yokken'],[1,'Kalıntı risk','Mevcut kontrollerle']]){
    const part=box(rating,'raGradeCard'),title=box(part,'raHeading');
    el(title,'b',label);const result=el(title,'output');result.setAttribute('aria-live','polite');
    const update=()=>{const val=scores(d)[i];result.textContent=grade(val);result.dataset.level=String(band(val))};
    update();el(part,'small',hint);
    for(const [key,name,labels] of [[i?'residualProb':'prob','olasılığı',odds],[i?'residualSeverity':'severity','etkisi',effects]]){
     const s=select(part,label+' '+name,labels.map((t,j)=>[j+1,(j+1)+' · '+t]),d[key],v=>{d[key]=v?+v:null;changedField();update();hintEffect()});
     s.parentNode.firstChild.textContent=name==='etkisi'?'Etki':'Olasılık';
    }
   }
   const cause=box(body,'raPair');
   select(cause,'Kontrol etkinliği',effectiveness.map(x=>[x,x]),d.controlEffect,v=>{d.controlEffect=v;changedField();hintEffect()},null);
   select(cause,'Risk cevabı',responses.map(x=>[x,x]),d.response,v=>{d.response=v;changedField()});
   const warning=el(body,'p','','m-sample');
   function hintEffect(){
    const [before,after]=scores(d);
    warning.textContent=before&&after&&(after>before||after<before&&d.controlEffect==='Kontrol yok'||after>=before&&d.controlEffect==='Etkili')?'Puanları ve kontrol etkinliğini birlikte gözden geçirin. Kalıntı riskin gerekçesini mevcut kontroller alanında belirtin.':'';
    if(lab?.appetite&&after>lab.appetite)warning.textContent+=' Kalıntı risk iştahı aşılıyor. Planda eylem gerekli.';
    warning.hidden=!warning.textContent;
   }
   hintEffect();
   let clearProposal;
   if(aiAllowed){
    const ai=el(body,'details','','raAI');el(ai,'summary','TBBSTR ile incele');
    const tools=box(ai,'raPair');
    const tasks=[
     ['Riskleri belirle','Bu adımda hangi operasyonel, suiistimal ve teknoloji riskleri görülebilir?'],
     ['İfadeyi kontrol et','Neden, olay ve sonuç ilişkisini kontrol et. İyileştirilmiş bir risk ifadesi öner.'],
     ['Puanları değerlendir','Doğal ve kalıntı risk puanlarını kontrol kanıtlarıyla karşılaştır, çelişkileri belirt.'],
     ['Kontrol öner','Mevcut kontrolün yeterliliğini sorgula. Ek kontrol, sorumlu, çıktı ve gösterge öner.']
    ];
    const tasksPick=select(tools,'İnceleme konusu',tasks.map(([t],i)=>[i,t]),'0',()=>{},null);
    btn(tools,'TBBSTR’ye sor',()=>{
     if(!valid()){note.textContent='Önce bir hedef, süreç, birim ve adım seçin.';return}
     const requestedVersion=version;
     ctx.ai(riskPrompt(d,flowFor(d),allowed.find(g=>g.code===d.goal),tasks[+tasksPick.value][1]),answer=>{
      if(!panel.isConnected||!active||requestedVersion!==version||busy||docBusy||typeof answer!=='string'||!answer.trim())return false;
      feedback.hidden=false;ai.open=true;proposed.value=answer;proposed.focus();
      return true;
     });
    },'plain');
    const feedback=box(ai,'raFeedback');feedback.hidden=true;
    const proposed=el(el(feedback,'label','Öneriyi gözden geçirin'),'textarea');proposed.rows=4;
    clearProposal=()=>{feedback.hidden=true;proposed.value=''};
    const row=box(feedback,'raPair');
    const destinations=[['risk','Risk olayı'],['cause','Neden'],['impact','Hedefe etkisi'],['controls','Mevcut kontroller']];
    if(assignment)destinations.push(['controlProposal','Kontrol eylemi önerisi']);
    const to=select(row,'Eklenecek alan',destinations,'risk',()=>{},null);
    btn(row,'Alana ekle',()=>{
     if(feedback.hidden||!active||!panel.isConnected||busy||docBusy)return;
     const t=editors[to.value],value=[t.value.trim(),proposed.value.trim()].filter(Boolean).join('\n');
     if(value.length>t.maxLength){note.textContent='Öneriyi kısaltın. İlgili alan en fazla 2.000 karakter alabilir.';return}
     if(!proposed.value.trim())return;
     t.value=value;t.oninput();t.focus();
    },'plain');
    el(ai,'small','Kişisel veya gizli bilgi göndermeyin. Önerileri doğrulayın. Henüz uygulanmayan önlemleri mevcut kontrol olarak kaydetmeyin.');
   }
   let legacy,legacyActions;
   if(!state.phases){
    legacy=el(body,'details');el(legacy,'summary','Kontrol veya izleme eylemleri');
    legacyActions=box(legacy,'');renderActions(legacyActions,d.actions,{...ctx,unit:d.unit},changedField);
   }
   if(evidence)evidenceEditor(body,ctx,{getRow:()=>saved,locked:false,
    ensureRow:async()=>!dirty&&saved?saved:await save(false,false,true),
    mark:v=>{docDirty=v;mark()},busy:v=>{docBusy=v;lock(busy)}});
   history(body,row);
   const example=el(body,'details','','raExample');el(example,'summary','Örnek · Kaldırım onarımı');
   el(example,'p','SÜ-002 · Kaldırım onarımı → Fen İşleri → Alt temeli sıkıştır ve taşları döşe');
   el(example,'p','Kilit taşı stoku tükenirse ekip onarımı gecikmeli tamamlayabilir. İlk bildirimden sonraki 48 saatte tamamlanan onarımların oranı H1.1 hedefinin altında kalabilir.');
   el(example,'p','Doğal risk 4 × 4 = 16. Günlük stok kontrolü ve erken sipariş kaydı gecikme olasılığını azaltır. Kalıntı risk 2 × 4 = 8. Risk cevabı “Kontrol etmek”.');
   const note=el(footer,'div','','m-note');note.setAttribute('role','alert');
   const bar=box(footer,'raSave'),status=el(bar,'small');status.setAttribute('role','status');
   const remove=btn(bar,'Taslağı sil',()=>{
    if(busy||docBusy||!removable(saved))return;
    discard(saved,remove,()=>{active=false;clearTimeout(timer);close(true)},m=>{lock(false);body.inert=false;note.textContent=m});
    if(remove.disabled){clearTimeout(timer);lock(true);body.inert=true}
   },'plain');
   remove.hidden=!removable(saved);remove.style.color='#ac2138';
   const draft=btn(bar,'Taslak kaydet',()=>save(),'plain');
   const submit=btn(bar,'Grup yöneticisine gönder',()=>save(true));
   function lock(value){
    busy=value;remove.disabled=busy||docBusy;mark();submit.disabled=draft.disabled=exit.disabled=busy||docBusy;
    if(notify)notify.disabled=busy||docBusy||notified;
   }
   function changedField(){
    version++;clearProposal?.();dirty=true;mark();note.textContent='';clearTimeout(timer);
    status.textContent=valid()?'Taslak otomatik kaydedilecek.':'Önce faaliyet veya karar adımı seçin.';
    if(valid())timer=setTimeout(()=>save(false,true),1200);
   }
   async function save(send=false,automatic=false,forDoc=false){
    if(!active||!panel.isConnected||busy||docBusy&&!forDoc)return;
    clearTimeout(timer);
    if(!automatic)note.textContent='';
    if(!valid()){note.textContent='Hedef, süreç, birim ve faaliyet veya karar adımı seçin.';return}
    if(send&&docDirty){note.textContent='Açık kanıt belgesini kaydedin veya belge formunu kapatın.';return}
    const error=send&&riskError(d,!state.phases);
    if(error){
     if(legacy&&!riskError(d))legacy.open=true;
     note.textContent=error;return;
    }
    if(send&&assignment){
     if(!d.controlProposal?.trim()){
      note.textContent='Grup yöneticisine göndermek için kontrol eylemi önerinizi yazın.';editors.controlProposal.focus();return;
     }
     if(mineJobs()[0].sentEvents.has(riskEventKey(d.risk))){
      note.textContent='Bu risk olayını daha önce gönderdiniz. Farklı bir risk olayı yazın.';editors.risk.focus();return;
     }
    }
    const id=saved?.id,rev=saved?.rev,v=version;
    const data=structuredClone(d);
    lock(true);if(send)body.inert=true;
    status.textContent='Kaydediliyor…';
    try{
     const result=await ctx.rpc(send?'submit':'save',{kind:'risk',code:d.goal,unit:d.unit,data,...(id?{id,rev}:{})});
     if(!result?.id||!result.rev)throw Error('Kayıt doğrulanamadı.');
     saved=result;remove.hidden=!removable(saved);position.riskId=saved.id;
     for(const rows of [all,state.rows]){
      const i=rows.findIndex(r=>r.id===saved.id);
      if(i<0)rows.unshift(saved);else rows[i]=saved;
     }
     if(!panel.isConnected)return;
     updateTasks();
     if(v===version){dirty=false;status.textContent='Taslak kaydedildi · Revizyon '+saved.rev}
     if(send){
      active=false;close(true);reviewPane?.replaceChildren();
      const task=assignment&&mineJobs()[0];
      const next=task?(task.sent?' En az 3 farklı risk hedefine ulaştınız. İsterseniz ek risk oluşturabilirsiniz.':' '+(task.minimumRisks-task.count)+' farklı risk daha gönderin.'):'';
      paint('Risk değerlendirmesi grup yöneticisine gönderildi.'+next);
     }
     return saved;
    }catch{
     status.textContent='Kayıt bekliyor.';
     note.textContent='Kaydedilemedi. Bağlantınızı, kayıt yetkinizi ve risk girişinin açık olduğunu kontrol edin. Yazdıklarınız bu ekranda duruyor.';
    }finally{
     if(active&&panel.isConnected){
      lock(false);body.inert=false;
      if(dirty&&version!==v&&valid()){clearTimeout(timer);timer=setTimeout(()=>save(false,true),900)}
     }
    }
   }
  }
  if(reviewable){reviewPane=box(layer,'raReview');goReview(position.riskReview??!!f.review)}
  paint();
  if(position.riskReview&&reviewable)return;
  const id=position.riskId===undefined?f.id||ctx.id:position.riskId;
  const target=all.find(r=>r.id===id);
  if(target){if(canEdit(target))edit(target);else inspect(target)}
  else if(writable&&allowed.length&&!create.disabled&&(position.riskId===''||position.riskId===undefined&&(f.create||member(ctx.code)&&!f.process)))edit();
 }

 function report(){
  const matrix=mode==='matrix',strategy=mode==='strategy';
  const base=all.filter(r=>r.status==='approved');
  const wrap=box(container);
  let goal=goals.some(g=>g.code===position.goal)?position.goal:'';
  let unitFilter=people.some(p=>String(p.id)===position.unitFilter)?position.unitFilter:'';
  let cell=matrix?position.cell:null,submitted=matrix&&!!position.submitted,after=position.after!==false;
  const bar=tools(wrap);
  select(bar,'Hedef',goals.map(g=>[g.code,g.code+' · '+g.title]),goal,v=>{goal=v;cell=null;draw()},'Tümü');
  select(bar,'Birim',people.map(o=>[o.id,o.name]),unitFilter,v=>{unitFilter=v;cell=null;draw()},'Tümü');
  if(matrix){
   select(bar,'Veri',[[0,'Onaylı riskler'],[1,'Gönderilen öneriler']],+submitted,v=>{submitted=v==='1';cell=null;draw()},null);
   select(bar,'Puan türü',[[1,'Kalıntı'],[0,'Doğal']],+after,v=>{after=v==='1';cell=null;draw()},null);
  }
  const actions=tools(wrap),doc=box(wrap,'');
  function draw(){
   Object.assign(position,{goal,unitFilter,submitted,after,cell});
   actions.replaceChildren();doc.replaceChildren();
   const rows=(submitted?all.filter(r=>r.status==='submitted'):base).filter(r=>(!goal||goal===r.code||riskGoals(r.data).includes(goal))&&(unitFilter===''||r.unit===+unitFilter||r.data.sourceUnits?.includes(+unitFilter)));
   const n=rows.length;
   const name=strategy?'Kurumsal risk strateji belgesi':matrix?'Risk matrisi':'Risk kayıt raporu';
   el(doc,'h2',name);
   el(doc,'p',[heading,submitted?'Gönderilen öneriler':'Onaylı kayıtlar',goal||'Tüm hedefler',unitFilter?unit(+unitFilter):'Tüm birimler',date(Date.now())].join(' · '));
   const count=rows.filter(r=>scores(r.data)[1]>=12).length;
   const avg=i=>n?number(rows.reduce((s,r)=>s+scores(r.data)[i],0)/n):'—';
   const total=rows.reduce((s,r)=>s+(r.data.actions||[]).length,0);
   const lines=[
    ['Kapsam',n+' risk, '+new Set(rows.map(r=>r.code)).size+' hedef ve '+new Set(rows.map(r=>r.unit)).size+' birim. '+total+' kontrol veya izleme eylemi tanımlandı.'],
    ['Risk düzeyi',n?'Ortalama doğal risk '+avg(0)+', ortalama kalıntı risk '+avg(1)+'. '+count+' risk (%'+number(count*100/n)+') yüksek veya çok yüksek düzeydedir.':'Bu kapsamda risk kaydı bulunamadı.']
   ];
   if(strategy){
    lines.unshift(['Amaç ve dayanak','TBB STR Belediyesi, stratejik hedeflere ulaşmayı etkileyen olayları 5018 sayılı Kanun, Kamu İç Kontrol Yönetmeliği ve Kamu Kurumsal Risk Yönetimi Rehberi çerçevesinde izler.'],
     ['Sorumluluklar','Birim risk koordinatörleri faaliyetleri ve kontrolleri belgelendirir. Birim yöneticileri sonuçları değerlendirir. Strateji birimi riskleri birleştirir ve üst yönetime raporlar.'],
     ['Değerlendirme','Olasılık ve etki 1–5 arasında puanlanır. Çarpımları risk puanını verir. Önce kontrol öncesi doğal risk, ardından işleyen kontroller dikkate alınarak kalıntı risk belirlenir.'],
     ['Öncelik ve cevap','Önerilen eşikler 1–2 çok düşük, 3–5 düşük, 6–11 orta, 12–19 yüksek, 20–25 çok yüksek düzeydir. Yüksek ve çok yüksek riskler öncelikle gözden geçirilir. Risk iştahı üst yönetimce ayrıca belirlenir.'+(ctx.riskState?.lab?.appetite?' Bu oturumun sınırı '+ctx.riskState.lab.appetite+' puandır.':'')],
     ['İzleme ve gözden geçirme','Sorumlu birimler eylemlerini ve kalıntı risk değişimini aylık izler. Yeni riskler, kontrol aksaklıkları ve önemli değişiklikler birim yöneticisine iletilir.'])
   }
   for(const [h,t] of lines){el(doc,'h3',h);el(doc,'p',t)}
   if(n){
    const stats=levels.map((label,j)=>[label,...[0,1].map(i=>rows.filter(r=>band(scores(r.data)[i])===j).length)]);
    table(doc,['Düzey','Doğal risk sayısı','Kalıntı risk sayısı'],stats);
   }
   let filtered=rows;
   if(matrix){
    const grid=box(doc,'riskGrid'),xk=after?'residualSeverity':'severity',yk=after?'residualProb':'prob';
    el(grid,'h3',after?'Kalıntı risk':'Doğal risk');
    const xs=[1,2,3,4,5];
    table(grid,['Olasılık / Etki',...xs],xs.slice().reverse().map(y=>[y,...xs.map(x=>td=>{
     const items=rows.filter(r=>r.data[xk]===x&&r.data[yk]===y);
     if(cell?.x===x&&cell.y===y)filtered=items;
     const i=band(x*y),b=btn(td,items.length||'–',()=>{cell={x,y};draw()},'riskSquare level'+i);
     b.setAttribute('aria-pressed',String(cell?.x===x&&cell.y===y));
     b.style.setProperty('--tone',tones[i]);b.disabled=!items.length;
     b.title=y+' × '+x+' · '+levels[i]+' · '+items.length+' risk';b.setAttribute('aria-label',b.title);
    })]));
    if(cell)btn(actions,'Tüm hücreleri göster',()=>{cell=null;draw()},'plain');
   }
   if(!matrix&&n){
    for(const r of rows){
     const part=box(doc);
     el(part,'small',[r.code,title(r.code),r.rev?'Rev. '+r.rev:'',r.updated?date(r.updated):''].filter(Boolean).join(' · '));
     details(part,r.data);
    }
   }
   if(strategy){
    el(doc,'h3','Onay taslağı · Belediye Başkanı');
    el(doc,'p','Bu belge seçilen kayıtlardan oluşturulmuş bir taslaktır. Resmî onay ve imza gerektirir.');
   }
   btn(actions,'Excel indir',()=>exportTables('TBB-STR-Risk',[
    ['Özet',[['Başlık','Değerlendirme'],...lines]],
    ['Riskler',[['Hedef','Birim','Süreç','Faaliyet','Neden','Risk','Sonuç','Olasılık','Etki','Doğal puan','Kontroller','Kalıntı olasılık','Kalıntı etki','Kalıntı puan','Cevap','Revizyon','Tarih'],...filtered.map(r=>{
     const d=r.data;return [r.code,unit(r.unit),d.processName,d.activityName,d.cause,d.risk,d.impact,d.prob,d.severity,scores(d)[0],d.controls,d.residualProb,d.residualSeverity,scores(d)[1],d.response,r.rev??'',r.updated?date(r.updated):''];
    })]],
    ['Eylemler',[['Hedef','Risk','Eylem','Sorumlu','İş birliği','Çıktı','Gösterge','Bitiş'],...filtered.flatMap(r=>(r.data.actions||[]).map(a=>[r.code,r.data.risk,a.text,unit(a.unit),(a.partners||[]).map(unit).join(', '),a.output,a.indicator,a.due]))]]
   ]));
   const reportDoc=doc.cloneNode(true);
   if(matrix){
    list(filtered,doc);
    for(const r of filtered)details(reportDoc,r.data);
   }
   btn(actions,'Yazdır / PDF',()=>{
    const target=window.open('','_blank');
    if(!target){el(actions,'span','Yazdırmak için açılır pencereye izin verin.');return}
    target.opener=null;
    target.document.title=name;
    el(target.document.head,'style','body{font:10pt/1.45 Arial;color:#213354}table{border-collapse:collapse;width:100%}td,th{border:1px solid #bbb;padding:5px}small{display:block}h2,h3{break-after:avoid}p,tr,.block{break-inside:avoid;overflow-wrap:anywhere}.riskSquare{background:var(--tone);width:100%;color:black;border:0} @page{size:A4;margin:16mm}');
    target.document.body.append(reportDoc.cloneNode(true));target.print();
   });
  }
  draw();
 }
 if(mode==='entry')drawAnalysis();
 else report();
}
