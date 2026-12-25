import {renderActions,actionCheck} from './control-entry.js?v=risk55';
import {renderRisk,responses} from './risk-entry.js?v=task75';
import {loadRisk,roleFor} from './risk-link.js?v=task77';
import {renderInsights,exportRiskReport} from './risk-insights.js?v=route66';

const statuses={draft:'Taslak',waiting:'Harcama yetkilisi onayında',board:'İç Kontrol İzleme ve Yönlendirme Kurulunda',mayor:'Belediye Başkanı onayında',returned:'Düzeltme bekliyor',approved:'Onaylandı'};
const verbs={labSettings:'Atölye ayarları',labIdea:'Stratejik risk önerisi',labSkip:'Birimde izleme kararı',save:'Kaydetme',submit:'Onaya sunma',approve:'Onay',return:'İade',revise:'Revizyon',consult:'Mali Hizmetlerin görüş talebi',reply:'Birim görüşü',recommend:'Kurul görüşü'};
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
 const ideaDrafts=new Map();
 const assigned=c.space==='training'&&!c.manager&&c.riskState.lab?.minimumRisks===3&&c.riskState.lab.jobs.find(j=>j.person===c.state.me);
 if(assigned&&!report&&c.focus?.unit==null&&c.focus?.scope!=='admin'){
  selected=assigned.unit;unit=c.riskState.lab.strategic?-1:selected;
 }
 let tab=report?c.focus?.report||'matrix':'plan',busy=false;
 const root=el(host,'section','','rpDesk monthly');
 function draw(message=''){
  root.replaceChildren();
  const admin=unit===-1,s=c.riskState,book=s.books.find(b=>b.unit===unit),status=book?.status||'draft';
  const title=admin?'İdare risk kontrol eylem planı':name(unit)+' · Birim risk eylem planı';
  const live=(book?.published||[]).map(r=>({...r,rev:book.published_rev||r.rev||book.rev,updated:book.status==='approved'?book.updated:r.updated}));
  const rows=report?live:pendingRows(approved(),book,unit);
  const lab=s.lab,skip=lab?.skip||{};
  const reported=s.books.filter(b=>b.unit>=0).flatMap(b=>(b.published||[]).map(r=>({...r,version:b.published_rev}))).filter(r=>r.data.refer);
  const refs=reported.filter(r=>!skip[r.id]);
  const access=admin?role('finance'):c.manager||role('lead',unit)||!!rows.length&&rows.every(r=>[c.state.leaders?.[r.code],c.state.deputies?.[r.code]].includes(c.state.me));
  const enabled=!report&&(admin&&lab?lab.plan_open:c.state.phases?.riskPlan!==false);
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
  if(!report&&!enabled)el(root,'p',lab&&admin?'İdare planını düzenleme aşaması kapalı.':'Risk planı işlemleri bu çalışma için kapalı.','m-note');
  if(!report&&status!=='approved'&&live.length)el(root,'small','İzlemede son onaylı plan geçerlidir.');
  const notice=el(root,'p',message,'rpNotice');notice.setAttribute('role','status');
  function feedback(e){
   const raw=[e?.message,e?.error,e?.details].join(' ');
   for(const [key,text] of [
    ['stale session','Oturum değişti. Sayfayı yenileyin.'],
    ['source changed','Kaynak birim planı değişti. Sayfayı yenileyip bağlantıları inceleyin.'],
    ['appetite','Risk iştahını aşan kayıtlar için kontrol eylemi ekleyin.'],['unlinked risk','Yeni birim bildirimi var. Bildirimleri inceleyin.'],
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
    await c.riskRpc(op,{unit,rev:book?.rev||0,...p});written=true;if(op==='labIdea')ideaDrafts.delete(p.goal);c.mark([...ideaDrafts.values()].some(Boolean));
    await loadRisk(c);if(root.isConnected)draw((verbs[op]||'İşlem')+' tamamlandı.');
   }catch(e){out.textContent=written?'İşlem kaydedildi. Güncel durumu görmek için sayfayı yenileyin.':feedback(e)}
   finally{busy=false;root.removeAttribute('aria-busy')}
  }
  function save(list,send=false,out=notice){
   const data=structuredClone(list);
   const used=new Set(admin?refs.flatMap(r=>(r.data.actions||[]).map(a=>a.id)):[]);
   for(const r of data)combineSources(r,admin?refs:[],used);
   if(send&&lab?.appetite&&data.some(r=>r.data.residualProb*r.data.residualSeverity>lab.appetite&&!r.data.actions?.length))return say('Risk iştahını aşan her risk için eylem ekleyin.');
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
   for(const [k,t] of [['cause','Neden'],['impact','Hedefe etkisi'],['controls','Mevcut kontroller'],['controlEffect','Kontrol etkinliği'],['response','Risk cevabı'],['controlProposal','Kontrol eylemi önerisi'],['referralNote','Bildirim gerekçesi']]){
    if(d[k]){
     el(p,'strong',t);
     const text=el(p,'p',d[k]);
     if(k==='controlProposal')text.style.whiteSpace='pre-line';
    }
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
  function review(host,i){
   const card=el(host,'section','','rpItem');
   const label={submitted:'Grupta',returned:'Katılımcıya iade',pending:'Yönetici onayında',revision:'Gruba iade',approved:'Onaylandı',included:'Birleştirildi'};
   el(card,'b',i.goal+' · '+(label[i.stage]||'Grupta'));
   el(card,'p',i.body);
   if(i.proposal)el(card,'p','Grup önerisi · '+i.proposal);
   if(i.feedback)el(card,'p','İade gerekçesi · '+i.feedback);
   const group=i.reviewer&&lab.review_open&&['submitted','revision'].includes(i.stage);
   const boss=c.manager&&lab.approve_open&&i.stage==='pending';
   const own=i.mine&&lab.strategic&&i.stage==='returned';
   if(!group&&!boss&&!own)return;
   const checks=[];
   if(group)for(const j of lab.ideas.filter(j=>j.goal===i.goal&&j.id!==i.id&&j.stage==='submitted')){
    const line=el(card,'label');line.style.display='block';const cb=el(line,'input');cb.type='checkbox';line.append(' Birleştir · '+j.body);checks.push([cb,j]);
   }
   function input(label,value){
    const area=el(el(card,'label',label),'textarea');area.style.width='100%';area.rows=3;area.maxLength=2500;area.value=value;return area;
   }
   const act=(action,field)=>{
    const note=field?.value.trim()||'';
    if(field&&!note)return field.focus();
    const others=action==='send'?checks.filter(([cb])=>cb.checked).map(([,j])=>({id:j.id,version:j.version})):[];
    run('ideaReview',{action,note,id:i.id,version:i.version,others});
   };
   if(group||own){
    const area=input(group?'Yöneticiye iletilecek ortak metin':'Düzeltilmiş öneri',i.proposal||i.body);
    for(const [cb,j] of checks)cb.onchange=()=>{area.value=cb.checked?area.value+'\n'+j.body:area.value.replace('\n'+j.body,'')};
    button(card,group?'Yönetici onayına gönder':'Gruba yeniden gönder',()=>act(group?'send':'resubmit',area),true);
   }
   if(boss)button(card,'Onayla',()=>act('approve'),true);
   if(boss||group&&i.stage==='submitted'){
    const d=el(card,'details');el(d,'summary',boss?'Gruba iade':'Katılımcıya iade');
    const why=input('İade gerekçesi','');button(d,'İade et',()=>act(boss?'return':'back',why));
   }
  }
  if(admin&&lab&&!report&&tab==='plan'&&(c.manager||lab.ideas.some(i=>i.reviewer))){
   const panel=el(root,'section','','block');
   el(panel,'h3',c.manager?'2. tur · Yönetici onayı':'2. tur · Grup değerlendirmesi');
   const queue=lab.ideas.filter(i=>c.manager?i.stage==='pending':i.reviewer&&['submitted','revision'].includes(i.stage)).sort((a,b)=>a.goal.localeCompare(b.goal));
   if(!(c.manager?lab.approve_open:lab.review_open))el(panel,'p','Bu aşama kapalı.');
   if(!queue.length)el(panel,'p','Bekleyen öneri yok.');
   queue.forEach(i=>review(panel,i));
  }
  if(assigned&&admin&&lab&&!report&&tab==='plan'&&!access&&!decision){
   const g=goals.find(g=>g.code===assigned.goal&&lab.goals.includes(g.code));
   if(!g)return say('Atanan hedef yüklenemedi. Sayfayı yenileyin.');
   heading.hidden=true;
   const pane=el(root,'section','','block');
   el(pane,'h3','2. tur · '+g.code+' · '+g.title);
   const metrics=el(pane,'details');el(metrics,'summary','2026 hedefleri ve kasım ayı temsili sonuçları');
   for(const m of g.indicators||[g])el(metrics,'p',m.kpi+' · Hedef '+m.annual[2026]+' / Kasım '+m.value+' '+m.unit);
   const sent=lab.ideas.filter(i=>i.goal===g.code&&i.mine!==false);
   if(sent.length){
    const history=el(pane,'details');el(history,'summary','Gönderilen stratejik riskler ('+sent.length+')');
    history.open=sent.some(i=>i.stage==='returned');sent.forEach(i=>review(history,i));
   }
   if(lab.strategic){
    const form=el(pane,'section');
    const open=button(pane,'Başka bir risk öner',()=>{open.hidden=true;form.hidden=false;idea.focus()},true);
    form.hidden=!!sent.length&&!ideaDrafts.has(g.code);open.hidden=!form.hidden;
    const idea=el(el(form,'label','Hangi nedenle ne olabilir? Bu durum hedefi nasıl etkiler?'),'textarea');
    idea.rows=4;idea.maxLength=2500;idea.style.width='100%';idea.value=ideaDrafts.get(g.code)||'';
    idea.oninput=()=>{ideaDrafts.set(g.code,idea.value);c.mark(!!idea.value)};
    const buttons=bar(form);
    if(ai)button(buttons,'TBBSTR ile incele',()=>ai('Stratejik riski değerlendir. '+g.title+' '+idea.value));
    const norm=t=>t.trim().replace(/\s+/gu,' ').toLocaleLowerCase('tr-TR');
    button(buttons,'Gruba gönder',async()=>{
     const note=idea.value.trim();
     if(!note||sent.some(i=>norm(i.body)===norm(note))){say(note?'Bu risk daha önce gönderildi. Farklı bir risk yazın.':'Risk açıklamasını yazın.');idea.focus();return}
     form.inert=true;await run('labIdea',{goal:g.code,note});form.inert=false;
    },true);
   }
   button(pane,'Görevlerime dön',()=>c.go('tasks'));
   return;
  }
  if(lab&&tab==='plan'&&!report){
   if(lab.appetite)el(root,'p','Risk iştahı '+lab.appetite+' · Sınırı aşan risklerde kontrol eylemi zorunludur.');
   if(admin){
    const box=el(root,'details','','rpItem');box.open=true;
    el(box,'summary','2. tur · Stratejik hedefler ve risk önerileri');
    el(box,'p','2026 yıllık hedefi ve kasım ayı temsili sonuçları. Sapma, gerçekleşen değerden hedef çıkarılarak hesaplanır. H1.2 ve H4.3 için düşük değer daha iyidir.');
    for(const g of goals.filter(g=>lab.goals.includes(g.code))){
     const item=el(box,'details','','rpItem');
     const target=g.annual?.[2026],v=g.value,diff=Number.isFinite(v)?Number((v-target).toFixed(2)):NaN,fmt=n=>Number(n).toLocaleString('tr-TR');
     el(item,'summary',g.code+' · '+g.title+' · '+(Number.isFinite(diff)?'Hedef '+fmt(target)+' / Gerçekleşen '+fmt(v)+' '+g.unit+' / Sapma '+(diff>0?'+':'')+fmt(diff)+(g.unit==='%'?' yüzde puan':' '+g.unit):'Veri yok'));
     el(item,'p','Sonuç · '+g.kpi);
     for(const m of g.indicators?.slice(1)||[])el(item,'p',m.type+' · '+m.kpi+' · Hedef '+fmt(m.annual[2026])+' / Kasım '+fmt(m.value)+' '+m.unit);
     if(lab.strategic){
      const idea=el(el(item,'label','Neden, risk olayı ve hedefe etkisi'),'textarea');
      idea.value=ideaDrafts.get(g.code)||'';
      idea.oninput=()=>{ideaDrafts.set(g.code,idea.value);c.mark([...ideaDrafts.values()].some(Boolean))};
      idea.maxLength=2500;idea.rows=3;idea.style.width='100%';
      if(ai)button(item,'TBBSTR ile incele',()=>ai('Bu hedef için stratejik risk nedenini, olayını ve etkisini değerlendir. '+g.title+' '+g.kpi+' Hedef '+target+' Kasım '+v+' '+idea.value));
      button(item,'Gruba gönder',()=>{const note=idea.value.trim();if(!note)return idea.focus();run('labIdea',{goal:g.code,note})});
     }
    }
    for(const original of lab.ideas.filter(i=>i.stage==='approved')){const idea={...original,body:original.proposal};
     const line=el(box,'div','','rpLine');el(line,'p',idea.goal+' · '+idea.body);
     if(edit&&!rows.some(r=>r.data.ideaId===idea.id))button(line,'Öneriden risk oluştur',()=>editor(null,null,idea));
    }
   }
  }
  if(!rows.length&&!(lab&&admin&&!access))el(root,'p',report?'Bu kapsamda henüz onaylanmış plan yok.':admin?'Birim bildirimlerini inceleyin veya doğrudan stratejik hedefe bağlı bir risk oluşturun.':'Birim planı için önce bir süreç riski değerlendirmesi onaylanmalı.');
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
   el(list,'summary','Mali Hizmetlere bildirilen riskler · '+reported.length+' bildirim · '+unlinked.length+' eşleştirme bekliyor');
   for(const ref of reported.filter(r=>skip[r.id])){
    const line=el(list,'div','','rpLine');el(line,'p',ref.data.risk+' · Birimde izlenecek · '+skip[ref.id]);
    if(edit)button(line,'Yeniden değerlendir',()=>run('labSkip',{id:ref.id,version:ref.version,restore:true}));
   }
   if(reported.length>refs.length)list.open=true;
   for(const ref of refs){
    const item=el(list,'div','','rpLine');el(item,'b',name(ref.unit)+' · '+ref.code+' · '+ref.data.risk);el(item,'small',ref.data.referralNote);
    const line=bar(item);
    if(unlinked.includes(ref)){if(edit)button(line,'İdare riskine dönüştür',()=>editor(null,ref))}
    else el(line,'span','İlişkilendirildi');
    if(lab&&edit&&unlinked.includes(ref))button(line,'Birimde bırak',()=>{
     const note=prompt('İdare planına almama gerekçesi')?.trim();
     if(note)run('labSkip',{note,id:ref.id,version:ref.version});
    });
    button(line,'İncele',()=>detail(ref));
    if(enabled&&role('finance'))button(line,'Görüş iste',()=>{const note=prompt(name(ref.unit)+' biriminden hangi konuda görüş istiyorsunuz?')?.trim();if(note)run('consult',{unit:ref.unit,note:ref.code+' · '+note})});
   }
   if(!reported.length)el(list,'p','Henüz bildirim yok. Doğrudan stratejik bir risk de tanımlayabilirsiniz.');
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
   if(lab?.appetite&&d.residualProb*d.residualSeverity>lab.appetite)el(top,'b','İştah aşıldı');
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
  function editor(original,source,idea){
   if(!edit||busy||root.querySelector('.rpDrawer'))return;
   const row=original?structuredClone(original):{id:crypto.randomUUID(),kind:'risk',admin:true,sources:source?[source.id]:[],status:'approved',data:{category:'Stratejik',actions:[],goal:source?.code||'',unit:source?.unit??null}};
   const d=row.data;
   if(idea)Object.assign(d,{goal:idea.goal,risk:idea.body,ideaId:idea.id});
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
   const proposal=!admin&&d.controlProposal?.trim();
   const actionOptions={people:names,unit:d.unit??row.unit};
   if(proposal)button(panel,'Öneriyi eyleme aktar',()=>{
    let index=d.actions.findIndex(a=>a.text?.trim()===proposal);
    if(index<0){
     index=d.actions.findIndex(a=>!a.text?.trim());
     if(index<0){
      const owner=options.find(([id])=>id===actionOptions.unit)?.[0]??options[0]?.[0]??null;
      index=d.actions.push({unit:owner,partners:[],output:'',indicator:'',due:''})-1;
     }
     d.actions[index].text=proposal;
     change();
     renderActions(actions,d.actions,actionOptions,change);
    }
    actions.querySelectorAll('textarea')[index]?.focus();
   });
   const actions=el(panel,'div');
   renderActions(actions,d.actions,actionOptions,change);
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
