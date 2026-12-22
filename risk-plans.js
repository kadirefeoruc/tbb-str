import {renderActions,actionCheck} from './control-entry.js?v=risk55';
import {renderRisk,responses} from './risk-entry.js?v=risk55';
import {loadRisk,roleFor} from './risk-link.js?v=risk55';
import {renderInsights,exportRiskReport} from './risk-insights.js?v=risk55';

const statuses={draft:'Taslak',waiting:'Harcama yetkilisi onayında',board:'İç Kontrol İzleme ve Yönlendirme Kurulunda',mayor:'Belediye Başkanı onayında',returned:'Düzeltme bekliyor',approved:'Onaylandı'};
const verbs={save:'Kaydetme',submit:'Onaya sunma',approve:'Onay',return:'İade',revise:'Revizyon',consult:'Mali Hizmetlerin görüş talebi',reply:'Birim görüşü',recommend:'Kurul görüşü'};
const when=v=>v?new Date(v).toLocaleString('tr-TR',{timeZone:'Europe/Istanbul'}):'';
const el=(p,t,x='',cls='')=>{const n=document.createElement(t);if(cls)n.className=cls;n.textContent=x??'';p.append(n);return n};
const bar=p=>el(p,'div','','rpBar');
function button(p,t,fn,primary=false){
 const b=el(p,'button',t,primary?'primary':'plain');b.type='button';b.onclick=fn;return b;
}
function pick(p,label,values,value,fn){
 const sel=el(p,'select');sel.setAttribute('aria-label',label);
 for(const [id,name] of values){const o=el(sel,'option',name);o.value=id}
 sel.value=value??'';sel.onchange=()=>fn(sel.value);return sel;
}
const unique=xs=>[...new Set(xs)];
const scale=n=>[1,2,3,4,5].includes(n);
const label=n=>n>=20?'A · Çok yüksek':n>=12?'B · Yüksek':n>=6?'C · Orta':n>=3?'D · Düşük':'E · Çok düşük';
const grade=(p,n)=>n?el(p,'span',n+' · '+label(n),'rpGrade rp'+label(n)[0]):el(p,'span','Puan bekliyor');
export function pendingRows(entries,book,unit){
 if(unit===-1||book&&!['returned','draft'].includes(book.status))return structuredClone(book?.rows||[]);
 const saved=new Map((book?.rows||[]).map(r=>[r.id,r]));
 return entries.filter(r=>r.kind==='risk'&&r.status==='approved'&&r.unit===unit).map(r=>{
  const old=saved.get(r.id);
  return structuredClone(old&&old.rev===r.rev?old:r);
 });
}
export function combineSources(row,refs,used=new Set(),uuid=()=>crypto.randomUUID()){
 const d=row.data,sourceIds=new Set(row.sources||[]);
 const linked=refs.filter(r=>sourceIds.has(r.id)).flatMap(r=>r.data.actions||[]);
 const map=new Map(linked.map(a=>[a.id,a]));
 const excluded=new Set([...(d.linkedIds||[]),...map.keys()]);
 const own=(d.actions||[]).filter(a=>!excluded.has(a.id));
 for(const a of own){
  if(!a.id||used.has(a.id))a.id=uuid();
  used.add(a.id);
 }
 if(row.admin&&Array.isArray(row.sources))d.linkedIds=[...map.keys()];
 d.actions=[...structuredClone([...map.values()]),...own];
 return row;
}
export function planProblem(rows,admin,refs){
 if(!rows.length)return 'Önce bir risk ekleyin.';
 if(admin&&refs.some(s=>!rows.some(r=>r.sources?.includes(s.id))))return 'Birimlerden bildirilen her riski bir idare riskiyle ilişkilendirin.';
 for(const [i,r] of rows.entries()){
  const d=r.data,pre=(i+1)+'. risk · ';
  if(admin&&(!d.goal||!Number.isInteger(d.unit)||d.unit<0||['risk','cause','impact','controls'].some(k=>!d[k]?.trim())||
   ![d.severity,d.prob,d.residualSeverity,d.residualProb].every(scale)||!responses.includes(d.response)))return pre+'Hedef, birim, risk açıklamaları, puanlar ve risk cevabını tamamlayın.';
  if(admin&&r.sources?.some(id=>!refs.some(s=>s.id===id)))return pre+'Kaynak birim planı değişti. Bağlantıları gözden geçirin.';
  if(!admin&&d.refer&&!d.referralNote?.trim())return pre+'Stratejik hedefe etkisini açıklayın.';
  const problem=d.actions?.length?actionCheck(d.actions):!d.reason?.trim()?'Eylem ekleyin veya eylem öngörmeme gerekçesini belirtin.':'';
  if(problem)return pre+problem;
 }
 return '';
}
export function renderPlans(host,c){
 const report=c.view==='riskReport',names=c.allUnits||c.people,goals=c.goals;
 const name=i=>names[i]?.name||'Birim '+(i+1);
 const options=names.flatMap((u,i)=>u&&u.active!==false?[[i,u.name]]:[]);
 const role=(r,u=-1)=>roleFor(c,r,u);
 const approved=()=>c.state.rows.filter(r=>r.kind==='risk'&&r.status==='approved');
 const first=c.riskState.roles?.find(r=>r.user===c.state.me&&r.unit>=0)?.unit??approved()[0]?.unit??c.riskState.books.find(b=>b.unit>=0)?.unit??options[0]?.[0]??0;
 let selected=c.focus?.unit>=0?Number(c.focus.unit):first;
 let unit=c.focus?.scope==='admin'||c.focus?.unit===-1?-1:selected;
 let tab=report?c.focus?.report||'matrix':'plan',busy=false;
 const root=el(host,'section','','rpDesk monthly');
 function draw(message=''){
  root.replaceChildren();
  const admin=unit===-1,s=c.riskState,book=s.books.find(b=>b.unit===unit),status=book?.status||'draft';
  const title=admin?'İdare risk kontrol eylem planı':name(unit)+' · Birim risk eylem planı';
  const live=(book?.published||[]).map(r=>({...r,rev:book.published_rev||r.rev||book.rev,updated:book.status==='approved'?book.updated:r.updated}));
  const rows=report?live:pendingRows(approved(),book,unit);
  const refs=s.books.filter(b=>b.unit>=0).flatMap(b=>b.published||[]).filter(r=>r.data.refer);
  const access=admin?role('finance'):c.manager||role('lead',unit)||!!rows.length&&rows.every(r=>[c.state.leaders?.[r.code],c.state.deputies?.[r.code]].includes(c.state.me));
  const enabled=!report&&c.state.phases?.riskPlan!==false;
  const edit=enabled&&access&&['draft','returned'].includes(status);
  const decision=enabled&&((!admin&&status==='waiting'&&role('head',unit))||(admin&&((status==='board'&&role('board'))||(status==='mayor'&&role('mayor')))));
  const ai=c.ai&&s.allowAI?c.ai:null;
  const context={scope:admin?'admin':'unit',unit:admin?'İdare':name(unit),count:rows.length};
  c.setRiskContext?.(context);
  const opts={rows,scope:context.scope,people:names,goals,history:s.history||[],ai,openRow:r=>detail(rows.find(v=>v.id===r.id)||r),title:title+' · '+(report?'Onaylı':statuses[status]),space:c.space,year:c.year};
  const nav=bar(root);
  for(const [n,t] of [[selected,'Birim planı'],[-1,'İdare planı']]){
   const b=button(nav,t,()=>{if(!busy){unit=n;draw()}},n===unit);b.setAttribute('aria-pressed',n===unit);
  }
  if(!admin)pick(nav,'Birim',options,unit,v=>{if(!busy){unit=selected=Number(v);draw()}});
  const tabs=report?[['matrix','Risk matrisi ve dağılımı'],['report','Risk raporu'],['strategy','Risk strateji belgesi']]:[['plan','Eylem planı'],['matrix','Risk göstergeleri']];
  if(!tabs.some(([v])=>v===tab))tab=tabs[0][0];
  pick(nav,report?'Raporlar':'Görünüm',tabs,tab,v=>{if(!busy){tab=v;draw()}});
  el(root,'h2',title);
  const heading=bar(root);
  el(heading,'span',(report?'Son onaylı plan':statuses[status]+' · Rev. '+(book?.rev||0))+' · '+rows.length+' risk · '+rows.reduce((n,r)=>n+(r.data.actions?.length||0),0)+' eylem');
  if(!report&&book?.note)el(root,'p',book.note,'m-note');
  if(!report&&!enabled)el(root,'p','Risk planı işlemleri bu çalışma için kapalı.','m-note');
  if(!report&&status!=='approved'&&live.length)el(root,'small','İzlemede son onaylı plan geçerlidir.');
  const notice=el(root,'p',message,'rpNotice');notice.setAttribute('role','status');
  function feedback(e){
   const raw=[e?.message,e?.error,e?.details].join(' ');
   for(const [key,text] of [
    ['stale session','Oturum değişti. Sayfayı yenileyin.'],
    ['source changed','Kaynak birim planı değişti. Sayfayı yenileyip bağlantıları inceleyin.'],
    ['unlinked risk','Yeni birim bildirimi var. Bildirimleri inceleyin.'],
    ['new risk','Riskler değişti. Son değerlendirmeleri incelemek için sayfayı yenileyin.'],
    ['role or status','Bu işlem için yetkinizi ve planın durumunu kontrol edin.'],
    ['stale','Planın daha yeni bir sürümü var. Sayfayı yenileyin.'],
    ['action conflict','Eylem başka bir riskte kullanılıyor. Kaynak bağlantısını inceleyin.']
   ])if(raw.includes(key))return text;
   return 'İşlem tamamlanamadı. Yetkinizi, zorunlu alanları ve güncel plan sürümünü kontrol edin.';
  }
  function say(t){notice.textContent=t;notice.scrollIntoView?.({block:'nearest'})}
  async function run(op,p={},out=notice){
   if(busy)return;
   busy=true;root.setAttribute('aria-busy','true');let written=false;
   try{
    await c.riskRpc(op,{unit,rev:book?.rev||0,...p});written=true;c.mark(false);
    await loadRisk(c);if(root.isConnected)draw((verbs[op]||'İşlem')+' tamamlandı.');
   }catch(e){out.textContent=written?'İşlem kaydedildi. Güncel durumu görmek için sayfayı yenileyin.':feedback(e)}
   finally{busy=false;root.removeAttribute('aria-busy')}
  }
  function save(list,send=false,out=notice){
   const data=structuredClone(list);
   const used=new Set(admin?refs.flatMap(r=>(r.data.actions||[]).map(a=>a.id)):[]);
   for(const r of data)combineSources(r,admin?refs:[],used);
   if(send){const problem=planProblem(data,admin,refs);if(problem)return say(problem)}
   return run(send?'submit':'save',{rows:data},out);
  }
  function ask(op,label){
   const note=window.prompt(label)?.trim();if(note)return run(op,{note});
  }
  function action(p,a){el(p,'strong',a.text||'Eylem taslağı');el(p,'small',[name(a.unit),...(a.partners||[]).map(name),a.output,a.indicator,a.due].filter(Boolean).join(' · '))}
  function facts(p,r){
   const d=r.data;
   el(p,'b',d.risk);el(p,'small',[r.code,name(r.unit),d.processName,d.activityName,d.category].filter(Boolean).join(' · '));
   for(const [k,t] of [['cause','Neden'],['impact','Hedefe etkisi'],['controls','Mevcut kontroller'],['controlEffect','Kontrol etkinliği'],['response','Risk cevabı'],['referralNote','Bildirim gerekçesi']]){
    if(d[k]){el(p,'strong',t);el(p,'p',d[k])}
   }
   const b=bar(p);el(b,'span','Doğal');grade(b,d.prob*d.severity);el(b,'span','Kalıntı');grade(b,d.residualProb*d.residualSeverity);
  }
  function detail(r){
   const box=el(root,'details','','rpItem');box.open=true;el(box,'summary','Risk ayrıntıları');facts(box,r);
   for(const a of r.data.actions||[])action(box,a);
   if(r.data.reason)el(box,'p',r.data.reason);
   for(const ref of refs.filter(x=>r.sources?.includes(x.id)))el(box,'small',name(ref.unit)+' · '+ref.data.risk);
   button(box,'Kapat',()=>box.remove());box.scrollIntoView?.({block:'center'});
  }
  if(report&&tab!=='matrix'){
   renderRisk(root,{...c,mode:tab,position:{},state:{...c.state,rows:live}});return;
  }
  if(!rows.length)el(root,'p',report?'Bu kapsamda henüz onaylanmış plan yok.':admin?'Birim bildirimlerini inceleyin veya doğrudan stratejik hedefe bağlı bir risk oluşturun.':'Birim planı için önce bir süreç riski değerlendirmesi onaylanmalı.');
  if(rows.length&&tab==='matrix'){
   for(const [fmt,t] of [['pdf','PDF indir'],['xlsx','Excel indir']])button(heading,t,async()=>{try{await exportRiskReport(fmt,opts)}catch{say('Rapor oluşturulamadı.')}});
   renderInsights(root,opts);return
  }
  if(report||tab!=='plan')return;


  if(rows.length){
   const exp=el(heading,'details','','rpExport');el(exp,'summary','Dışa aktar');
   for(const [fmt,t] of [['pdf','PDF indir'],['xlsx','Excel indir']])button(exp,t,async()=>{try{await exportRiskReport(fmt,opts);exp.open=false}catch{say('Rapor oluşturulamadı.')}}); 
  }
  if(admin&&(role('finance')||role('board')||role('mayor')||c.manager)){
   const list=el(root,'details','','rpItem');
   const unlinked=refs.filter(s=>!rows.some(r=>r.sources?.includes(s.id)));
   list.open=edit&&!!unlinked.length;
   el(list,'summary','Mali Hizmetlere bildirilen riskler · '+refs.length+' bildirim · '+unlinked.length+' eşleştirme bekliyor');
   for(const ref of refs){
    const item=el(list,'div','','rpLine');el(item,'b',name(ref.unit)+' · '+ref.code+' · '+ref.data.risk);el(item,'small',ref.data.referralNote);
    const line=bar(item);
    if(unlinked.includes(ref)){if(edit)button(line,'İdare riskine dönüştür',()=>editor(null,ref))}
    else el(line,'span','İlişkilendirildi');
    button(line,'İncele',()=>detail(ref));
    if(enabled&&role('finance'))button(line,'Görüş iste',()=>{const note=prompt(name(ref.unit)+' biriminden hangi konuda görüş istiyorsunuz?')?.trim();if(note)run('consult',{unit:ref.unit,note:ref.code+' · '+note})});
   }
   if(!refs.length)el(list,'p','Henüz bildirim yok. Doğrudan stratejik bir risk de tanımlayabilirsiniz.');
   if(edit&&ai&&refs.length>1)button(list,'TBBSTR ile ortak riskleri incele',()=>ai('Birimlerden bildirilen risklerin ortak nedenlerini ve etkilenen stratejik hedefleri belirle. Kaynakları koruyarak hangi risklerin birlikte ele alınabileceğini gerekçelendir.\n'+refs.map(r=>[r.code,name(r.unit),r.data.risk,r.data.cause,r.data.referralNote].join(' · ')).join('\n')));
  }
  const tools=bar(root);
  if(edit&&admin)button(tools,'Yeni kurumsal risk',()=>editor());
  if(edit&&rows.length)button(tools,admin?'Kurula sun':'Birim onayına sun',()=>save(rows,true),true);
  if(status==='approved'&&enabled&&access)button(tools,'Revizyon başlat',()=>ask('revise','Revizyon gerekçesini yazın.'));
  if(decision){
   if(status==='board')button(tools,'Başkan onayına sun',()=>ask('recommend','Kurulun değerlendirmesini yazın.'),true);
   else button(tools,admin?'İdare planını onayla':'Onayla ve bildir',()=>run('approve'),true);
   button(tools,'Düzeltmeye gönder',()=>ask('return','Düzeltilmesi gereken hususları yazın.'));
  }
  if(!admin&&status==='approved'&&approved().some(v=>v.unit===unit&&!rows.some(r=>r.id===v.id&&r.rev===v.rev)))el(root,'p','Yeni veya değişen riskler var. Plana yansıtmak için revizyon başlatın.','m-note');
  for(const row of rows){
   const d=row.data,p=el(root,'article','','rpItem'),top=bar(p);
   el(top,'b',row.code+' · '+d.risk);
   grade(top,d.residualProb*d.residualSeverity);
   if(edit)button(top,'Düzenle',()=>editor(row)).dataset.editPlan=row.id;
   button(top,'Ayrıntılar',()=>detail(row));
   el(p,'small',[name(row.unit),d.processName,d.activityName,admin?(row.sources?.length?row.sources.length+' birim riskiyle bağlantılı':'Doğrudan stratejik risk'):d.refer?(status==='approved'?'Mali Hizmetlere bildirildi':'Mali Hizmetlere bildirilecek risk'):'Birimde izlenir'].filter(Boolean).join(' · '));
   if(s.changed?.includes(row.id))el(p,'p','Süreç adımı değişti. Analizi yeniden gözden geçirin.','m-note');
   for(const [i,a] of (d.actions||[]).entries()){
    const part=el(p,'div','','rpLine');action(part,a);
    if(status==='approved'&&c.monthly&&c.space==='corporate'&&c.manager&&c.state.phases?.monitor)button(part,'Aylık izlemeye aktar',()=>c.monthly(row,a,i));
   }
   if(!d.actions?.length)el(p,'p',d.reason||'Eylem veya gerekçe bekleniyor.');
  }
  const logs=(s.log||[]).filter(x=>x.unit===unit||admin&&['consult','reply'].includes(x.verb));
  if(logs.length||book){
   const log=el(root,'details','','rpItem');el(log,'summary','Görüşler ve işlem geçmişi');
   for(const l of logs)el(log,'p',[when(l.created),l.unit>=0?name(l.unit):'İdare',verbs[l.verb]||l.verb,l.note].filter(Boolean).join(' · '));
   if(!admin&&enabled&&(access||role('head',unit)))button(log,'Görüş bildir',()=>ask('reply','Mali Hizmetlere iletilecek görüşü yazın.'));
   if(book&&(access||decision||c.manager||!admin&&role('head',unit)))button(log,'Sürüm geçmişi',async ev=>{
    const b=ev.currentTarget;b.disabled=true;
    try{
     const versions=await c.riskRpc('history',{unit});
     for(const v of versions){
      if(!v.version)continue;
      const item=el(log,'details');el(item,'summary',when(v.created)+' · '+(verbs[v.verb]||v.verb)+' · Rev. '+v.version.rev);
      for(const r of v.version.rows||[]){facts(item,r);for(const a of r.data.actions||[])action(item,a)}
     }
     b.remove();
    }catch{b.disabled=false;say('Sürümler yüklenemedi.')}
   });
  }
  function editor(original,source){
   if(!edit||busy||root.querySelector('.rpDrawer'))return;
   const row=original?structuredClone(original):{id:crypto.randomUUID(),kind:'risk',admin:true,sources:source?[source.id]:[],status:'approved',data:{category:'Stratejik',actions:[],goal:source?.code||'',unit:source?.unit??null}};
   const d=row.data;
   if(source)for(const k of ['risk','cause','impact','prob','severity','controls','controlEffect','residualProb','residualSeverity','response'])d[k]=source.data[k];
   if(admin)row.sources=row.sources.filter(id=>refs.some(s=>s.id===id));
   const known=new Set([...(d.linkedIds||[]),...(admin?refs.flatMap(s=>(s.data.actions||[]).map(a=>a.id)):[])]);
   d.actions=(d.actions||[]).filter(a=>!known.has(a.id));
   const keep=document.activeElement;
   const cover=el(root,'div','','rpShade'),panel=el(cover,'section','','rpDrawer');
   panel.setAttribute('role','dialog');panel.setAttribute('aria-label','Risk ve eylem ayrıntıları');
   const siblings=[...root.children].filter(n=>n!==cover);siblings.forEach(n=>n.inert=true);
   let dirty=false;
   const change=()=>{dirty=true;c.mark(true)};
   function close(){
    if(busy||dirty&&!confirm('Kaydedilmemiş değişiklikler bırakılsın mı?'))return;
    cover.remove();siblings.forEach(n=>n.inert=false);c.mark(false);c.setRiskContext?.(context);keep?.focus();
   }
   panel.onkeydown=e=>{if(e.key==='Escape'){e.stopPropagation();close()}};
   const head=bar(panel);el(head,'h3',admin?'Stratejik risk ve eylemler':'Birim risk eylemleri');
   const cancel=button(head,'Kapat',close);
   const field=(key,text,place=panel)=>{
    const label=el(place,'label',text),input=el(label,'textarea');input.value=d[key]||'';input.rows=2;
    input.oninput=()=>{d[key]=input.value;change()};return input;
   };
   const selectField=(key,text,values,place=panel,int=false)=>{
    const label=el(place,'label',text);
    return pick(label,text,[['','Seçin'],...values],d[key],v=>{d[key]=int?(v===''?null:Number(v)):v;change()});
   };
   const check=(place,text,on,update)=>{
    const l=el(place,'label','','rpCheck'),input=el(l,'input');input.type='checkbox';input.checked=on;l.append(text);input.onchange=()=>{update(input.checked);change()};
   };
   c.setRiskContext?.({...context,goal:d.goal,activityName:d.activityName,processName:d.processName});
   let linked=()=>[];
   if(admin){
    selectField('goal','Stratejik hedef',goals.map(g=>[g.code,g.code+' · '+g.title]));
    selectField('unit','Sorumlu birim',options,panel,true);
    const src=el(panel,'details','','rpItem');el(src,'summary','Kaynak birim riskleri · '+refs.length);
    const inherited=el(panel,'div','','rpInherited');
    linked=()=>refs.filter(r=>row.sources.includes(r.id)).flatMap(r=>r.data.actions||[]);
    function paint(){
     inherited.replaceChildren();if(!linked().length)return;
     el(inherited,'b','Birim planlarından gelen eylemler');
     for(const a of linked())action(inherited,a);
    }
    for(const r of refs)check(src,name(r.unit)+' · '+r.code+' · '+r.data.risk,row.sources.includes(r.id),v=>{
     row.sources=v?unique([...row.sources,r.id]):row.sources.filter(id=>id!==r.id);paint();
    });
    paint();
    const risk=field('risk','Risk olayı');
    field('cause','Neden');field('impact','Stratejik hedefe etkisi');field('controls','Mevcut kontroller');
    const grid=el(panel,'div','','rpGrid');
    for(const [k,t] of [['prob','Doğal olasılık'],['severity','Doğal etki'],['residualProb','Kalıntı olasılık'],['residualSeverity','Kalıntı etki']])selectField(k,t,[1,2,3,4,5].map(i=>[i,i]),grid,true);
    selectField('response','Risk cevabı',responses.map(v=>[v,v]));
    if(ai)button(panel,'TBBSTR ile risk ifadesi öner',()=>{
     const before=risk.value;
     ai(['Tek cümlelik bir stratejik risk ifadesi öner.',d.goal,goals.find(g=>g.code===d.goal)?.title,d.cause,before,d.impact,...refs.filter(r=>row.sources.includes(r.id)).map(r=>r.data.risk)].filter(Boolean).join('\n'),answer=>{
      if(!risk.isConnected||risk.value!==before||!answer?.trim())return false;
      d.risk=risk.value=answer.trim();change();return true;
     });
    });
   }else{
    facts(panel,row);
    const explain=el(panel,'div');
    check(panel,'Stratejik hedefi etkiliyor, Mali Hizmetlere bildir',!!d.refer,on=>{d.refer=on;explain.hidden=!on});
    panel.append(explain);explain.hidden=!d.refer;field('referralNote','Etkilenen hedef ve bildirim gerekçesi',explain);
   }
   el(panel,'h3',admin?'İdare eylemleri':'Kontrol eylemleri');
   const actions=el(panel,'div');
   renderActions(actions,d.actions,{people:names,unit:d.unit??row.unit},change);
   field('reason','Eylem öngörülmüyorsa gerekçesi');
   const error=el(panel,'p','','rpNotice');error.setAttribute('role','alert');
   const finish=bar(panel);
   button(finish,'Kaydet',()=>{
    if(admin){
     row.code=d.goal;row.unit=d.unit;
     if(!d.goal||!Number.isInteger(d.unit)||['risk','cause','impact','controls'].some(k=>!d[k]?.trim())||![d.severity,d.prob,d.residualSeverity,d.residualProb].every(scale)||!responses.includes(d.response)){
      error.textContent='Hedef, birim, risk açıklamaları, puanlar ve risk cevabını tamamlayın.';return;
     }
     d.unitName=name(d.unit);
    }
    if(d.actions.length&&actionCheck(d.actions)){error.textContent=actionCheck(d.actions);return}
    if(!admin&&!d.refer)d.referralNote='';
    const next=original?rows.map(r=>r.id===row.id?row:r):[...rows,row];
    save(next,false,error);
   },true);
   if(admin&&original&&rows.length>1)button(finish,'Taslak plandan çıkar',()=>{if(confirm('Bu risk taslak idare planından çıkarılsın mı?'))save(rows.filter(r=>r.id!==row.id),false,error)});
   cancel.focus();
  }
 }
 draw();
}
