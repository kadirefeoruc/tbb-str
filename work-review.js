import {actionRound} from './action-round.js?v=metrics63';
import {evidenceArchive,evidenceList} from './evidence.js?v=risk55';
import {conditions} from './conditions.js';
import {components} from './workshop.js?v=plan69';
import {exportTables} from './monthly-export.js?v=risk55';
import {renderActions,controlCheck,actionCheck} from './control-entry.js?v=metrics63';
import {riskError,responses} from './risk-entry.js?v=task71';

const normal=s=>String(s??'').trim().replace(/\s+/g,' ').toLocaleLowerCase('tr');
const date=s=>s?new Date(s).toLocaleDateString('tr-TR',{timeZone:'Europe/Istanbul'}):'—';
const scores=[0,1,2,3,4],proofs=['A','B','C','D'];
const part=r=>r.kind==='control'?r.code.split(' ')[0]:r.code;
export function approvedRows(rows,kind){
 const list=rows.filter(r=>r.kind===kind&&r.status==='approved').sort((a,b)=>Date.parse(b.updated)-Date.parse(a.updated));
 if(kind==='risk')return list;
 const index=new Map();
 for(const r of list)if(!index.has(r.code))index.set(r.code,r);
 return Object.keys(conditions).flatMap(c=>index.has(c)?[index.get(c)]:[]);
}
export function combineActions(actions){
 const seen=new Set();
 return structuredClone(actions.filter(a=>{
  const key=JSON.stringify([normal(a.text),a.unit,[...(a.partners||[])].sort(),normal(a.output),normal(a.indicator),a.due]);
  if(seen.has(key))return false;
  seen.add(key);return true;
 }));
}
export function coverage(rows,key){
 const codes=Object.keys(conditions).filter(c=>!key||c.startsWith(key+' '));
 const selected=approvedRows(rows,'control').filter(r=>codes.includes(r.code));
 return [selected.length,codes.length,selected.length?Math.round(250*selected.reduce((sum,r)=>sum+Number(r.data.score),0)/selected.length)/10:null,...proofs.map(p=>selected.filter(r=>r.data.proof===p).length)];
}
// TBB eğitim çalışma kitabı. Eksik şartlar sıfır puan olarak işlenmez.
const factors={A:1,B:0.75,C:0.5,D:0};
const weighted=d=>Number(d.score)*factors[d.proof];
const format=n=>n.toLocaleString('tr-TR',{maximumFractionDigits:2});
export function assessment(rows,key){
 const selected=approvedRows(rows,'control').filter(r=>!key||part(r)===key);
 const [count,total,,...counts]=coverage(selected,key);
 const complete=total&&count===total&&selected.every(({data:d})=>/^[0-4]$/.test(d.score)&&proofs.includes(d.proof));
 const score=complete?Math.round(2500*selected.reduce((s,r)=>s+weighted(r.data),0)/total)/100:null;
 return [count,total,score,...counts];
}
function el(parent,tag,text='',cls=''){
 const n=document.createElement(tag);n.textContent=text;n.className=cls;parent.append(n);return n;
}
function btn(parent,text,action,cls=''){
 const b=el(parent,'button',text,cls);b.type='button';b.onclick=action;return b;
}
function field(parent,title,value,options,change){
 const label=el(parent,'label',title);
 const node=el(label,options?'select':'textarea');
 node.setAttribute('aria-label',title);
 if(options)for(const opt of options){
  const [key,name]=Array.isArray(opt)?opt:[opt,opt];node.add(new Option(name,key));
 }
 else node.rows=3;
 node.value=value??'';
 node[options?'onchange':'oninput']=()=>change(node.value);
 return node;
}
function table(parent,headers,rows){
 const table=el(el(parent,'div','','scroll'),'table'),head=table.createTHead().insertRow(),body=table.createTBody();
 headers.forEach(h=>el(head,'th',h));
 for(const entry of rows){
  const tr=body.insertRow();
  for(const value of entry){const td=tr.insertCell();if(typeof value==='function')value(td);else td.textContent=value??'—'}
 }
}
function band(host){return el(host,'div','','wr-tools')}
function block(host){return el(host,'section','','block')}
function check(parent,title,checked=true){
 const l=el(parent,'label','','wr-check'),n=el(l,'input');n.type='checkbox';n.checked=checked;l.append(title);return n;
}
export function mergeKey(r){
 return r.kind==='control'?r.code:JSON.stringify([r.code,r.data.process,r.data.activity,r.unit,normal(r.data.risk)]);
}
// Compare all submissions for one process without merging unrelated events.
export function reviewKey(r){
 return r.kind==='control'?r.code:JSON.stringify([r.code,r.data.process]);
}
export function workReview(host,ctx){
 const {state,kind,mode,manager,rpc,people,position={}}=ctx;
 const control=kind==='control',unit=i=>ctx.allUnits?.[i]?.name??people[i]?.name??'—';
 const all=state.rows.filter(r=>r.kind===kind);
 const approved=approvedRows(all,kind);
 const leads=k=>manager||!!state.me&&(state.leaders?.[k]===state.me||state.deputies?.[k]===state.me);
 const canReview=r=>leads(part(r));
 const round=control&&ctx.space==='training'&&state.actionRound;
 const lab=!control&&ctx.space==='training'&&ctx.riskState?.lab;
 const exercise=lab?.minimumRisks===3;
 const staged=!!state.phases;
 const openStage=name=>!staged||state.phases[kind+name]===true;
 const partLabel=control?'Bileşen':'Stratejik hedef';
 const groups=control?Object.entries(components):(ctx.goals||[]).map(g=>[g.code,g.code+' · '+g.title]);
 if(!control)for(const r of all)if(!groups.some(([code])=>code===r.code))groups.push([r.code,r.code]);
 const sources=all.filter(r=>r.status==='submitted'&&canReview(r)
  &&(ctx.space!=='training'||!control||manager||r.author!==state.me));
 const waiting=all.filter(r=>r.status==='merged'&&canReview(r));
 const task=kind+'Review';
 const title=control?'İç kontrol uyum eylem planı':'Risk kontrol eylem planı';
 const root=el(host,'div','','wr-main');
 el(root,'style',`
 .wr-main{display:grid;gap:14px;min-width:0}.wr-main .block{margin:0;min-width:0}
 .wr-tools{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin:10px 0}
 .wr-main .wr-tools label{min-width:min(100%,128px)}
 .wr-main label{display:grid;gap:4px;margin:6px 0}
 .wr-main .wr-check{display:flex;align-items:baseline;gap:8px;cursor:pointer}
 .wr-main input[type=checkbox]{width:auto;flex:none;margin:0}
 .wr-main td,.wr-main th{vertical-align:top;overflow-wrap:anywhere}
 .wr-main td{min-width:85px;white-space:pre-line}
 .wr-main :is(textarea,select){max-width:100%}
 .wr-main details{padding:10px 0;border-top:1px solid #e3e7f3}
 .wr-main .wr-note{white-space:pre-line;margin:.5em 0}
 .wr-main .wr-summary{display:grid;gap:6px;margin:10px 0}
 .wr-main .wr-summary>div{display:grid;grid-template-columns:minmax(110px,1fr) minmax(100px,2fr) auto;gap:12px;align-items:center}
 .wr-main progress{width:100%;accent-color:#6154cb}
 .wr-main .wr-score{color:#48409d;font-weight:650}
 .wr-main .wr-tools select{max-width:min(100%,560px)}
 .wr-main .wr-tools{min-width:0}
 .wr-main .wr-tools>*{min-width:0}
 .wr-main .wr-tools label{max-width:100%}
 .wr-main .wr-plan select{width:100%;text-overflow:ellipsis}
 .wr-main .wr-plan label{max-width:100%;min-width:0}
 @media(max-width:550px){.wr-main .wr-summary>div{grid-template-columns:1fr auto}.wr-main .wr-summary progress{display:none}}
 .wr-main summary{cursor:pointer;font-weight:600;color:#534abb}
 .wr-main .reject{background:#ab481a}.wr-main .approve{background:#087456}
 .wr-main [role=alert]{color:#a32139}
 @media print{
  body:has(.wr-print) :is(.top,button,footer,#notice,.pageStamp,.wr-tools,.wr-no-print){display:none!important}
  body:has(.wr-print) main.wrap{width:100%;padding:0}
  .wr-print .scroll{max-height:none;overflow:visible}
  #portal .wr-print table{table-layout:fixed;min-width:0;width:100%}
  #portal .wr-print :is(th,td){position:static;padding:3pt;font-size:8pt;min-width:0;white-space:normal}
  .wr-print tr,.wr-print article{break-inside:avoid}
 }`);
 const area=el(root,'div','','wr-main');
 const env=ctx.space==='training'?'Eğitim · Oturum '+state.session:'Kurumsal çalışma';
 let dirty=false;
 const mark=v=>{dirty=v;ctx.mark?.(v)};
 function cancel(){
  if(dirty&&!confirm('Kaydedilmemiş değişikliklerden vazgeçilsin mi?'))return;
  mark(false);notice.textContent='';area.replaceChildren();
  if(mode==='plan')plan();else queue();
 }
 function describe(parent,r){
  const d=r.data;
  const fields=control?
   [['Şart',r.code+' · '+(conditions[r.code]||'')],['Mevcut durum',d.text],['Eksiklik',d.gap],['Ölçüt puanı / Kanıt düzeyi',d.score+' / '+d.proof],['Dayanak belge ve diğer bilgiler',d.evidence]]:
   [['Hedef / süreç / birim / faaliyet',[r.code,d.processName,unit(r.unit),d.activityName].filter(Boolean).join(' → ')],['Risk',d.risk],['Neden',d.cause],['Hedefe etkisi',d.impact],['Mevcut kontroller',d.controls],['Doğal → kalıntı risk',(d.prob*d.severity)+' → '+(d.residualProb*d.residualSeverity)],['Yanıt',d.response]];
  if(!control&&d.controlProposal)fields.push(['Kontrol eylemi önerisi',d.controlProposal]);
  if(r.sources?.length&&d.groupComment)fields.push(['Grup sorumlusunun açıklaması',d.groupComment]);
  for(const [label,value] of [...fields,['Gerekçe',d.reason]])if(value){
   const line=el(parent,'div','','wr-note');el(line,'b',label+' · ');line.append(String(value));
  }
 }
 function actionText(a){return [a.text,unit(a.unit),(a.partners||[]).map(unit).join(', '),a.output,a.indicator,date(a.due)].filter(Boolean).join(' · ')}
 function history(parent,r){
  if(!canReview(r)&&r.author!==state.me)return;
  const details=el(parent,'details','','wr-no-print');el(details,'summary','Revizyon geçmişi');
  const list=el(details,'div');details.ontoggle=async()=>{
   if(!details.open||list.childNodes.length)return;
   list.textContent='Yükleniyor…';
   try{
    const log=await rpc('history',{id:r.id});
    list.replaceChildren();
    for(const v of log){
     const line=el(list,'details');el(line,'summary',[date(v.updated),'Rev. '+v.rev].join(' · '));
     if(v.note)el(line,'p',v.note);
     if(v.data){describe(line,{...r,...v});for(const a of v.data.actions||[])el(line,'p',actionText(a))}
    }
   }catch{list.textContent='Geçmiş alınamadı.'}
  };
 }
 function record(parent,r){
  const card=block(parent);el(card,'h3',[r.code,r.username,date(r.updated),'Rev. '+r.rev].join(' · '));
  describe(card,r);
  if(canReview(r))evidenceList(card,ctx,r);
  for(const [i,a] of (r.data.actions||[]).entries())el(card,'p',(i+1)+'. '+actionText(a));
  history(card,r);return card;
 }
 const notice=el(root,'p');notice.setAttribute('role','alert');
 let busy=false;
 async function save(op,p){
  if(busy)return;
  busy=true;area.inert=true;notice.textContent='';
  try{
   await rpc(op,p);mark(false);delete position.compare;
   area.replaceChildren();const done=block(area);
   el(done,'h3',({merge:'Ortak değerlendirme yönetici onayına gönderildi.',return:'Kayıt gerekçesiyle geri gönderildi.',approve:'İdare değerlendirmesi onaylandı.',plan:'Eylem planı kaydedildi.',proposePlan:'Eylem önerisi yöneticiye gönderildi.',returnPlan:'Eylem önerisi gruba iade edildi.',
    saveAction:'Eylem öneriniz taslak olarak kaydedildi.',submitAction:'Eylem öneriniz grup değerlendirmesine gönderildi.',
    returnAction:'Öneri gerekçesiyle katılımcıya iade edildi.'})[op]);
   const row=band(done);
   if(mode!=='plan')btn(row,'Onay listesine dön',()=>ctx.go(task));
   if(mode==='plan'||op==='approve')btn(row,'Eylem planını aç',()=>ctx.go(kind+'Plan',null,undefined,control?(op==='saveAction'?{filter:p.entry}:{}):{riskFocus:{unit:p.unit??all.find(r=>r.id===p.id)?.unit}}));
  }catch(e){
   notice.textContent=e.message&&e.message!=='Request failed'?e.message:'İşlem tamamlanamadı. Kayıt değişmiş olabilir. Yetkinizi ve güncel sürümü kontrol edin.';
   notice.scrollIntoView({block:'nearest'});
  }finally{busy=false;area.inert=false}
 }
 function sendBack(parent,r){
  const box=el(parent,'details');el(box,'summary',r.status==='merged'?'Gruba geri gönder':'Katılımcıya iade et');
  const note=field(box,'İade gerekçesi','',null,()=>mark([...area.querySelectorAll('textarea')].some(t=>t.value.trim())));note.required=true;
  btn(box,'İade et',()=>{
   if(!note.value.trim()){note.value='';note.reportValidity();return}
   save('return',{id:r.id,rev:r.rev,note:note.value.trim()});
  },'reject');
 }
 async function refreshComparison(code,pid){
  if(busy||dirty&&!confirm('Kaydedilmemiş iade gerekçelerinden vazgeçilsin mi?'))return;
  busy=true;area.inert=true;notice.textContent='Güncel yanıtlar alınıyor…';
  try{
   const latest=await rpc('list',{});
   if(!root.isConnected)return;
   if(latest?.session!==state.session||latest.me!==state.me||!Array.isArray(latest.rows)||
      latest.currentSession!=null&&latest.currentSession!==state.session)throw Error();
   const riskState=!control&&ctx.riskRpc?await ctx.riskRpc('state'):ctx.riskState;
   if(!root.isConnected)return;
   const updated=document.createElement('div');
   mark(false);delete position.compare;
   workReview(updated,{...ctx,state:latest,riskState,id:null,position,compareCode:code,comparePid:pid});
   root.replaceWith(...updated.childNodes);
  }catch{
   notice.textContent='Güncel yanıtlar alınamadı. Sayfayı yenileyip tekrar deneyin.';
   notice.scrollIntoView({block:'nearest'});
  }finally{busy=false;area.inert=false}
 }
 function compare(rows,focus){
  if(dirty&&!confirm('Kaydedilmemiş değişikliklerden vazgeçilsin mi?'))return;
  mark(false);
  area.replaceChildren();notice.textContent='';
  const initial=rows.find(r=>r.id===focus)||rows[0];
  position.compare=initial.id;
  const head=block(area);btn(head,'← Liste',cancel,'plain');
  el(head,'h2',initial.code+' · '+(control?conditions[initial.code]:initial.data.processName));
  if(control){
   el(head,'strong',rows.length+' katılımcı yanıtı'+(rows.length===1?' · Bu şart için şu anda tek yanıt incelemede.':''));
   btn(band(head),'Yanıtları yenile',()=>refreshComparison(initial.code),'plain');
  }
  if(!control){
   const stat=ctx.riskState?.lab?.coverage?.find(s=>s.pid===initial.data.process&&s.goal===initial.code);
   const progress=[rows.length+' risk kaydı incelemede'];
   if(stat)progress.push(stat.sent+' / '+stat.expected+' katılımcı '+(exercise?'en az 3 farklı risk gönderdi':'gönderdi'));
   if(exercise&&stat)progress.push('Toplam '+stat.risks+' risk');
   el(head,'strong',progress.join(' · '));
   btn(band(head),'Yanıtları yenile',()=>refreshComparison(initial.code,initial.data.process),'plain');
  }
  if(exercise){
   el(head,'p','Birim, faaliyet ve risk ifadesi aynı olan yanıtları birlikte seçebilirsiniz. Bunlardan biri farklıysa önceki seçim kaldırılır.');
   rows=[...rows].sort((a,b)=>mergeKey(a).localeCompare(mergeKey(b),'tr'));
  }else el(head,'p',control?'Aynı şart için gelen katkıları seçin. Sonraki adımda idare için tek bir metin ve ortak puan belirleyin.':'Aynı hedef, süreç, birim ve faaliyetteki aynı risk için gelen katkıları seçin. Farklı riskler ayrı değerlendirilir.');
  const old=control&&approved.find(r=>r.code===initial.code);
  if(old)el(head,'p','Bu şart için onaylı bir kayıt var. Yeni onay önceki değerlendirmenin yerini alır. Korunacak bilgileri aşağıdan seçin.');
  const selected=[],picked=[];
  const cards=el(area,'div');
  cards.style.cssText='display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr));align-items:start';
  for(const r of [...rows,...(old?[old]:[])]){
   const card=block(cards),isOld=r===old;
   card.style.cssText='min-width:0;overflow-wrap:anywhere';
   el(card,'strong',isOld?'Önceki onay':'Yanıt '+(selected.length+1)+' / '+rows.length);
   const on=check(card,[isOld?'Önceki onay':r.username,date(r.updated),'Rev. '+r.rev].join(' · '),isOld||control||r===initial);
   const d=r.data;
   selected.push({r,on,isOld});
   if(r.note)el(card,'p','İade gerekçesi · '+r.note);
   describe(card,r);
   if(control)evidenceList(card,ctx,r);
   if(!staged)for(const a of d.actions||[]){
    const box=check(card,actionText(a),on.checked);box.disabled=!on.checked;picked.push({on,box,a});
   }
   on.onchange=()=>{
    if(exercise&&on.checked)for(const x of selected){
     if(x.on.checked&&mergeKey(x.r)!==mergeKey(r))x.on.checked=false;
    }
    for(const x of picked)if(x.on===on||!x.on.checked){x.box.disabled=!x.on.checked;x.box.checked=x.on.checked}
    if(exercise)updateSelection();
   };
   if(!isOld)sendBack(card,r);
   history(card,r);
  }
  const next=block(area);
  const selection=exercise&&el(next,'p');
  if(selection)selection.setAttribute('role','status');
  const proceed=btn(next,'Seçilen yanıtları birleştir',()=>{
   const active=selected.filter(x=>x.on.checked),rows=active.filter(x=>!x.isOld).map(x=>x.r);
   if(!rows.length){notice.textContent='En az bir yeni yanıt seçin.';return}
   if(!control&&rows.some(r=>mergeKey(r)!==mergeKey(rows[0]))){
    notice.textContent='Farklı faaliyet veya riskleri ayrı ayrı değerlendirin. Birleştirme için aynı birim, faaliyet ve risk ifadesini seçin.';
    notice.scrollIntoView({block:'nearest'});return;
   }
   const data=structuredClone(rows[0].data);
   const keys=control?['text','gap','evidence','reason']:['cause','impact','controls','reason'];
   if(!control&&(exercise||rows.some(r=>r.data.controlProposal)))keys.push('controlProposal');
   for(const k of keys){
    data[k]=[...new Set(active.map(x=>x.r.data[k]?.trim()).filter(Boolean))].join('\n');
   }
   data.actions=combineActions(picked.filter(x=>!x.box.disabled&&x.box.checked).map(x=>x.a));
   if(!control){
    data.urgent=rows.some(r=>r.data.urgent===true);
    data.additionalGoals=[...new Set(rows.flatMap(r=>r.data.additionalGoals||[]))].filter(k=>k!==rows[0].code);
   }
   if(staged){data.reason='';delete data.planProposal}
   if(control){
    delete data.evidencePrior;
    if(old&&active.some(x=>x.isOld))data.evidencePrior=old.id;
   }
   edit(rows,data);
  });
  function updateSelection(){
   const active=selected.filter(x=>x.on.checked);
   selection.textContent=active.length?active.length+' yanıt seçildi · '+active[0].r.data.risk:'Bir risk seçin.';
   proceed.disabled=!active.length;
   proceed.textContent=active.length>1?'Seçilen yanıtları birleştir':'Seçilen riski değerlendir';
  }
  if(exercise)updateSelection();
 }
 function edit(rows,data,decision=false){
  mark(true);area.replaceChildren();notice.textContent='';
  const first=rows[0],card=block(area);
  el(card,'h2',first.code+' · '+(decision?'İdare değerlendirmesi':'Grup değerlendirmesi'));
  el(card,'p',decision?'Grubun metnini ve puanlarını kontrol edin. Değişiklikler onayla birlikte kaydedilir.':'Puanlar ilk seçilen yanıttan gelir. Grubun uzlaştığı puanları ve metni kontrol edip gönderin.');
  if(control)el(card,'p',conditions[first.code]);
  else el(card,'p',[data.processName,data.activityName,unit(first.unit)].join(' · '));
  for(const [key,title] of control?[['text','Mevcut durum'],['gap','Eksiklik']]:[['risk','Risk'],['cause','Neden'],['impact','Sonuç'],['controls','Mevcut kontroller']]){
   field(card,title,data[key],null,v=>data[key]=v);
  }
  if(!control&&(exercise||data.controlProposal)){
   const proposal=field(card,'Kontrol eylemi önerisi',data.controlProposal,null,v=>data.controlProposal=v);
   proposal.required=exercise;
   proposal.maxLength=5000;
   if(proposal.value.length>5000)el(card,'p','Birleşen önerileri en fazla 5.000 karakter olacak şekilde düzenleyin.','warning');
  }
  const tools=band(card);
  if(control){
   field(tools,'Ölçüt puanı',data.score,scores,v=>data.score=Number(v));
   field(tools,'Kanıt düzeyi',data.proof,proofs,v=>data.proof=v);
   field(card,'Dayanak belge ve diğer bilgiler',data.evidence,null,v=>data.evidence=v).placeholder='İlgili birim, tarih, referans numarası veya ek açıklama';
   const previous=decision?null:approved.find(r=>r.id===data.evidencePrior);
   for(const r of previous?[...rows,previous]:rows)evidenceList(card,ctx,r);
  }else{
   for(const [key,name] of [['prob','Olasılık'],['severity','Etki'],['residualProb','Kalıntı olasılık'],['residualSeverity','Kalıntı etki']]){
    field(tools,name,data[key],[1,2,3,4,5],v=>data[key]=Number(v));
   }
   field(tools,'Riske yanıt',data.response,responses,v=>data.response=v);
   for(const r of rows)evidenceList(card,ctx,r);
  }
  if(!staged){
   if(control)field(card,'Eylem önerilmiyorsa gerekçe',data.reason,null,v=>data.reason=v);
   const selection=block(area);
   el(selection,'h3','İdare planına önerilecek eylemler');
   renderActions(el(selection,'div'),data.actions,{...ctx,unit:first.unit},()=>mark(true));
  }
  if(!decision){
   delete data.groupComment;
   const note=field(card,'Değişiklik açıklaması (isteğe bağlı)','',null,v=>{
    if(v.trim())data.groupComment=v.trim();else delete data.groupComment;
   });
   note.maxLength=1500;
   note.placeholder='Metni veya puanı neden değiştirdiğinizi açıklayın. Açıklama ortak kayıtla birlikte yöneticiye iletilir.';
  }else if(data.groupComment)el(card,'p','Grup sorumlusunun açıklaması · '+data.groupComment,'wr-note');
  const footer=band(area);
  btn(footer,'Vazgeç',cancel,'plain');
  btn(footer,decision?'Onayla':'Yönetici onayına gönder',()=>{
   if(!staged&&control&&!data.actions.length&&!data.reason?.trim())data.reason='Eylem ihtiyacı plan aşamasında değerlendirilecek.';
   if(exercise&&!data.controlProposal?.trim()){notice.textContent='Kontrol eylemi önerisini yazın.';return}
   if(!control&&data.controlProposal?.length>5000){notice.textContent='Kontrol eylemi önerisini 5.000 karaktere kısaltın.';return}
   const error=(control?controlCheck(data):riskError(data,!staged))||(!staged&&data.actions?.length&&actionCheck(data.actions));
   if(error){notice.textContent=error;return}
   if(decision){
    if(confirm('Düzeltilen değerlendirme onaylansın mı?'))save('approve',{id:first.id,rev:first.rev,data});
    return;
   }
   save('merge',{kind,code:first.code,unit:first.unit,data,sources:rows.map(r=>r.id),revisions:Object.fromEntries(rows.map(r=>[r.id,r.rev]))});
  });
 }
 function queue(){
  delete position.compare;
  const header=block(area);
  const count=(rows,k)=>rows.filter(r=>part(r)===k).length;
  const choices=groups.filter(([k])=>leads(k));
  if(!choices.length){
   el(header,'p','İnceleme yetkisi grup sorumlusu, yedeği ve yöneticidedir. Kendi katkılarınızı değerlendirme ekranından izleyebilirsiniz.');
   btn(header,'Çalışmama dön',()=>ctx.go(kind+'Entry'),'plain');return;
  }
  const focus=waiting.find(r=>r.id===ctx.id);
  const filter=position.group===''||choices.some(([k])=>k===position.group)?position.group:focus?part(focus):'';
  const chosen=r=>!filter||part(r)===filter;
  const pending=waiting.filter(chosen),incoming=sources.filter(chosen);
  el(header,'h2',control?'İdare düzeyinde iç kontrol':'Hedef ve süreç bazında riskler');
  if(choices.length>1){
   const options=choices.map(([k,name])=>[k,name+' · '+count(sources,k)+' katkı · '+count(waiting,k)+' onay bekliyor · '+count(approved,k)+' onaylı']);
   const selector=field(band(header),partLabel,filter,[['','Tümü'],...options],v=>{
    if(dirty&&!confirm('Kaydedilmemiş iade gerekçelerinden vazgeçilsin mi?')){selector.value=filter;return}
    mark(false);position.group=v;notice.textContent='';area.replaceChildren();queue();
   });
  }else el(header,'b',choices[0][1]);
  el(header,'p',incoming.length+' katkı grupta · '+pending.length+' kayıt yönetici onayında · '+approved.filter(r=>canReview(r)&&chosen(r)).length+' onaylı '+(control?'şart':'risk'));
  if(lab?.coverage?.length){
   const jobs=lab.coverage.filter(j=>leads(j.goal)&&(!filter||j.goal===filter));
   const recs=new Map(ctx.records?.map(r=>[r.process_id,r.data]));
   const complete=jobs.filter(j=>j.sent===j.expected).length;
   const summary=el(header,'details');
   const sum=key=>jobs.reduce((n,j)=>n+j[key],0);
   const totals=exercise?' süreç tamamlandı · '+sum('sent')+' / '+sum('expected')+' katılımcı tamamladı · '+sum('risks')+' risk gönderildi':' süreçte tüm katılımcılar yanıt verdi';
   el(summary,'summary','Süreç takibi · '+complete+' / '+jobs.length+totals);
   el(summary,'p',exercise?'Her iki katılımcı da en az 3 farklı risk gönderdiğinde süreç tamamlanır. Grup çalışmasına alınan riskler sayılır. Taslaklar ve iade edilen kayıtlar sayılmaz.':'Aynı kişinin birden fazla riski tek katılım sayılır. Taslaklar ve iade edilen kayıtlar sayılmaz.');
   const label=j=>recs.get(j.pid)?.ref||'';
   const columns=exercise?['Süreç','Hedef','Tamamlayan / atanan','Gönderilen risk']:['Süreç','Hedef','Yanıt veren / atanan'];
   table(summary,columns,jobs.sort((a,b)=>a.sent-b.sent||label(a).localeCompare(label(b))).map(j=>
    [[label(j),recs.get(j.pid)?.name].filter(Boolean).join(' · ')||'Süreç bulunamadı',j.goal,j.sent+' / '+j.expected,...(exercise?[j.risks]:[])]));
  }
  if(control&&ctx.space==='training'&&!manager&&choices.some(([k])=>state.leaders?.[k]===state.me)){
   btn(header,'Grup takibine git',()=>ctx.go('controlEntry'),'plain');
  }
  if(!openStage('Review'))el(header,'p','Grup değerlendirmesi kapalı. Katkıları listeden görebilirsiniz.');
  if(manager&&!openStage('Approve'))el(header,'p','Yönetici onayı henüz açık değil.');
  if(pending.length){
   const panel=block(area);el(panel,'h3','Yönetici onayı');
   for(const r of pending){
    const d=el(panel,'details');
    el(d,'summary',[r.code,control?conditions[r.code]:r.data.processName+' · '+r.data.risk,control?r.data.score+' / '+r.data.proof:'Kalıntı risk '+r.data.residualProb*r.data.residualSeverity].join(' · '));
    d.open=position.open?position.open.includes(String(r.id)):ctx.id===r.id;
    d.dataset.reviewId=r.id;
    d.ontoggle=()=>{if(d.isConnected)position.open=[...panel.querySelectorAll('[data-review-id][open]')].map(n=>n.dataset.reviewId)};
    record(d,r);
    if(manager&&openStage('Approve')){
     if(control&&approved.some(a=>a.code===r.code))el(d,'p',staged?'Yeni onay, önceki değerlendirmenin yerini alır. Kayıtlı eylemler korunur.':'Yeni onay, önceki değerlendirme ve eylemlerin yerini alır.');
     const actions=band(d);
     btn(actions,'Onayla',()=>{if(confirm('Bu değerlendirme idare adına onaylansın mı?'))save('approve',{id:r.id,rev:r.rev})},'approve');
     if(staged)btn(actions,'Düzelt ve onayla',()=>{
      if(!dirty||confirm('Kaydedilmemiş iade gerekçelerinden vazgeçilsin mi?'))edit([r],structuredClone(r.data),true);
     },'plain');
     sendBack(d,r);
    }
   }
  }
  if(incoming.length){
   const panel=block(area),grouped=new Map();
   for(const r of incoming){const key=reviewKey(r);if(!grouped.has(key))grouped.set(key,[]);grouped.get(key).push(r)}
   el(panel,'h3','Gelen katkılar');
   table(panel,[control?'Genel şart':'Hedef, süreç, faaliyet ve risk','Katılımcı',control?'Ölçüt / kanıt':'Doğal → kalıntı risk','İşlem'],[...grouped.values()].map(group=>{
    const first=group[0],d=first.data;
    const desc=control?conditions[first.code]:d.processName+' · '+group.map(r=>[unit(r.unit),r.data.activityName,r.data.risk].join(' / ')).join('\n');
    return [first.code+' · '+desc,group.map(r=>r.username).join('\n'),group.map(({data:d})=>control?d.score+' / '+d.proof:d.prob*d.severity+' → '+d.residualProb*d.residualSeverity).join('\n'),td=>{
     if(locked(first))el(td,'small','Önce mevcut onay sürecini tamamlayın.');
     else if(openStage('Review')){
      el(td,'small',group.length+' yanıt · ');
      btn(td,'Karşılaştır',()=>control?refreshComparison(first.code):compare(group));
     }
     else el(td,'small','İnceleme kapalı');
    }];
   }));
  }
  if(!incoming.length&&!pending.length)el(header,'p','Bu seçim için bekleyen kayıt yok.');
  if(control&&manager)btn(header,'Değerlendirme sonuçları',()=>ctx.go('controlResults'),'plain');
 }
 function locked(r){return staged&&control&&waiting.some(other=>other.code===r.code)}
 function report(host,name,tables){
  const tools=band(host);
  btn(tools,'Excel indir',()=>exportTables(name+'-'+ctx.space+'-'+state.session,tables));
  btn(tools,'Yazdır / PDF',()=>window.print(),'plain');
 }
 function results(){
  const card=block(area);area.classList.add('wr-print');
  const h=['Bileşen','Onaylanan','Şart','Puan / 100',...proofs];
  const scope=groups.filter(([k])=>leads(k)||ctx.assignment?.part===k||approved.some(r=>part(r)===k));
  if(!scope.length){el(card,'p','Bu oturumda size atanmış iç kontrol bileşeni bulunmuyor.');return}
  if(manager)scope.push(['','İdare']);
  const rows=scope.map(([k,name])=>[name,...assessment(all,k)]);
  const n=approved.length,total=manager?rows.at(-1)[2]:rows.reduce((sum,r)=>sum+r[2],0);
  const score=manager||rows.length===1?rows.at(-1)[3]:null;
  el(card,'h2',manager?'İdare genelinde mevcut durum':'Yetkili olduğunuz bileşenlerin sonuçları');
  el(card,'p',env+' · Her genel şart için son onaylı değerlendirme kullanılır.');
  const summary=el(card,'div','','wr-summary'),line=el(summary,'div');
  el(line,'b',n+' / '+total+' şart onaylandı');
  const progress=el(line,'progress');progress.max=total;progress.value=n;
  progress.setAttribute('aria-label','Onaylanan şartlar');
  el(line,'b',score==null?(n===total?'Tamamlandı':'Değerlendirme sürüyor'):format(score)+' / 100','wr-score');
  table(card,h,rows.map(([name,n,t,p,...proof])=>[name,n,t,p==null?'—':format(p),...proof]));
  el(card,'p','Bir bileşenin puanı tüm şartları onaylandığında, idare puanı 79 şart tamamlandığında hesaplanır. A–D sütunları kanıt derecelerinin dağılımını gösterir.');
  const rule='Her şartın ölçüt puanı kanıt katsayısıyla çarpılır (A = 1, B = 0,75, C = 0,50, D = 0). Bu puanların ortalaması 25 ile çarpılarak 100 üzerinden gösterilir.';
  el(card,'small',rule);
  evidenceArchive(card,ctx);
  const details=block(area),cols=['Genel şart','Mevcut durum','Eksiklik','Kanıt','Ölçüt','Derece','Puan / 4','Gerekçe','Güncelleme'];
  const items=approved.map(r=>[r.code+' · '+conditions[r.code],r.data.text,r.data.gap,r.data.evidence,r.data.score,r.data.proof,weighted(r.data),r.data.reason,date(r.updated)]);
  el(details,'h3','Onaylı değerlendirmeler');
  if(items.length)table(details,cols,items.map(r=>[...r.slice(0,6),format(r[6]),...r.slice(7)]));
  else el(details,'p','Henüz onaylanmış değerlendirme bulunmuyor.');
  report(card,'Degerlendirme',[['Bileşenler',[h,...rows]],['Şartlar',[cols,...items]],['Hesaplama',[[env],[rule],['Puan, ilgili şartlar tamamlanınca hesaplanır.']]]]);
 }
 function editPlan(r,merge=null){
  if(!canReview(r)||!openStage('Plan')||!staged)return;
  area.replaceChildren();notice.textContent='';
  const proposal=r.data.planProposal;
  const plan=merge||proposal||r.data;
  if(merge)mark(true);
  const actions=structuredClone(plan.actions||[]);
  const card=block(area);
  el(card,'h2',r.code+' · '+(manager?'Eylem planı':'Grup önerisi'));
  describe(card,r);
  if(proposal?.note)el(card,'p','İade gerekçesi · '+proposal.note,'warning');
  if(proposal&&manager)el(card,'p','Grup önerisi yüklendi. Kaydettiğinizde bu kaydın mevcut eylemleri güncellenir.');
  if(proposal&&r.data.actions?.length){
   const prev=el(card,'details');el(prev,'summary','Önceki onaylı eylemler');
   for(const a of r.data.actions)el(prev,'p',actionText(a));
  }
  const container=el(card,'div');
  const reason=field(card,'Eylem gerekmiyorsa gerekçesi',plan.reason,null,()=>mark(true));
  const toggle=()=>reason.parentElement.hidden=actions.length>0;
  renderActions(container,actions,{people:ctx.allUnits??people,unit:r.unit,multiIndicators:control},()=>{mark(true);toggle()});
  toggle();
  const bar=band(card);
  btn(bar,'Vazgeç',cancel,'plain');
  btn(bar,manager?'Planı kaydet':'Öneriyi gönder',()=>{
   const error=actions.length?actionCheck(actions):!reason.value.trim()&&'En az bir eylem ekleyin veya eylem gerekmiyorsa gerekçe yazın.';
   if(error){notice.textContent=error;notice.scrollIntoView({block:'nearest'});return}
   const refs=merge?{sources:merge.rows.map(s=>s.id),revisions:Object.fromEntries(merge.rows.map(s=>[s.id,s.rev]))}:{};
   save(manager?'plan':'proposePlan',{id:r.id,rev:r.rev,actions,reason:actions.length?'':reason.value.trim(),...refs});
  });
  if(manager&&proposal&&!proposal.note){
   const box=el(card,'details');el(box,'summary','Öneriyi gruba iade et');
   const note=field(box,'İade gerekçesi','',null,()=>mark(true));note.required=true;
   btn(box,'İade et',()=>{
    if(!note.value.trim()){note.value='';note.reportValidity();return}
    save('returnPlan',{id:r.id,rev:r.rev,note:note.value.trim()});
   },'reject');
  }
 }
 function planPicker(header){
  const options=approved.filter(canReview);
  if(!staged||!options.length)return;
  if(!openStage('Plan')){el(header,'p','Eylem planı girişleri kapalı. Onaylı eylemleri inceleyebilirsiniz.');return}
  const stateOf=({data:d})=>d.planProposal?.note?1:d.planProposal?0:d.actions?.length?3:d.reason?4:2;
  const labels=['Öneri onayda','İade edildi','Plan bekliyor','Planda','Gerekçeli'];
  options.sort((a,b)=>stateOf(a)-stateOf(b));
  const picker=el(header,'div','','wr-plan wr-no-print');
  if(manager&&round){
   const missing=(round.progress||[]).filter(p=>p.status==='unassigned');
   const count=options.filter(r=>stateOf(r)===0).length;
   el(picker,'p',count+' grup önerisi onay bekliyor · '+options.filter(r=>stateOf(r)>=3).length+' şart için planlama tamamlandı.');
   if(missing.length)el(picker,'p','Uygun katılımcı bulunamadı. Görevlendirmeleri kontrol edin. '+missing.map(p=>p.code).join(', '),'warning');
  }
  let selected=options.find(r=>String(r.id)===String(position.planId||ctx.id))??options[0];
  const choices=options.map(r=>[r.id,labels[stateOf(r)]+' · '+r.code+' · '+(control?conditions[r.code]:r.data.processName+' · '+r.data.risk)]);
  field(picker,control?'Onaylı genel şart':'Onaylı risk',selected.id,choices,id=>{
   position.planId=id;selected=options.find(r=>String(r.id)===id);draw();
  });
  const detail=el(picker,'div');
  function draw(){
   detail.replaceChildren();
   el(detail,'p',control?selected.data.text:selected.data.risk);
   const proposal=selected.data.planProposal;
   if(proposal?.note)el(detail,'p','İade gerekçesi · '+proposal.note,'warning');
   if(selected.data.reason)el(detail,'p','Gerekçe · '+selected.data.reason);
   if(manager&&round){
    const progress=round.progress?.find(p=>p.code===selected.code);
    const contributions=round.rows.filter(a=>a.entry_id===selected.id&&['submitted','included'].includes(a.status));
    if(selected.data.gap)el(detail,'p','Eksiklik · '+selected.data.gap);
    if(progress?.username)el(detail,'p','Görevli · '+progress.username+' · '+contributions.length+' katılımcı önerisi');
    if(proposal?.note||stateOf(selected)===2&&progress?.status!=='unassigned'){
     el(detail,'p','Grup yöneticisinin ortak önerisi bekleniyor.');return;
    }
    if(progress?.status==='unassigned')el(detail,'p','Bu şart için uygun katılımcı yok. Gerekirse yönetici olarak planı tamamlayabilirsiniz.');
   }
   if(proposal&&!manager&&!proposal.note){
    el(detail,'p','Grubun önerisi yönetici onayında.');
    for(const a of proposal.actions||[])el(detail,'p',actionText(a));
    if(proposal.reason)el(detail,'p',proposal.reason);
   }else btn(detail,'Eylem planını düzenle',()=>editPlan(selected)).dataset.editPlan=selected.id;
  }
  draw();
 }
 function plan(){
  area.classList.add('wr-print');
  const header=block(area);el(header,'h2',title);
  el(header,'small',env+' · Son onaylı kayıtlar');
  if(!approved.length){el(header,'p',control?'Önce bir genel şart değerlendirmesi onaylanmalı.':'Önce bir risk değerlendirmesi onaylanmalı.');return}
  if(round&&!manager){
   if(!position.actionCode&&ctx.id)position.actionCode=approved.find(r=>r.id===ctx.id)?.code;
   actionRound(header,ctx,approved,{save,mark,combineActions,edit:(r,rows,actions,reason)=>editPlan(r,{rows,actions,reason})});
  }else planPicker(header);
  const tools=band(header),content=el(area,'div','','wr-main');
  const actions=approved.flatMap(r=>(r.data.actions||[]).map((a,i)=>({r,a,i})));
  const units=[...new Set(actions.map(({a})=>a.unit))].map(i=>[i,unit(i)]);
  let filter=units.some(([i])=>String(i)===position.filter)?position.filter:'';
  if(units.length)field(tools,'Sorumlu müdürlük',filter,[['','Tümü'],...units],v=>{position.filter=filter=v;paint()});
  if(actions.length&&state.phases?.monitor!==false)btn(tools,'Aylık izlemeyi aç',()=>ctx.go(kind+'Month'),'plain');
  function paint(){
   content.replaceChildren();
   const rows=actions.filter(({a})=>!filter||String(a.unit)===filter);
   const cap=block(content);
   el(cap,'p',(filter?unit(filter):'Tüm müdürlükler')+' · '+rows.length+' eylem');
   const exempt=filter?[]:approved.filter(r=>!r.data.actions?.length&&r.data.reason?.trim());
   if(!rows.length&&!exempt.length){el(cap,'p','Henüz onaylanmış eylem yok.');return}
   const headings=[control?'Şart':'Hedef',control?'Mevcut durum':'Risk','Eylem','Sorumlu birim','İş birliği','Çıktı',control?'Göstergeler ve hedef değerleri':'Gösterge','Bitiş'];
   const items=rows.map(({r,a})=>[r.code,control?r.data.text:r.data.risk,a.text,unit(a.unit),(a.partners||[]).map(unit).join(', '),a.output,a.indicator,date(a.due)]);
   const cols=control?['Şart','Genel şart','Mevcut durum','Kanıt','Eksiklik']:['Hedef','Süreç','Birim','Faaliyet','Risk','Neden','Etki','Doğal risk','Kontroller','Kalıntı risk','Yanıt'];
   const records=[...new Set(rows.map(x=>x.r))];
   const entries=records.map(({code,data:d,unit:u})=>control?[code,conditions[code],d.text,d.evidence,d.gap]:[code,d.processName,unit(u),d.activityName,d.risk,d.cause,d.impact,d.prob*d.severity,d.controls,d.residualProb*d.residualSeverity,d.response]);
   const sheets=[['Eylemler',[headings,...items]],['Dayanak',[cols,...entries]]];
   const reasons=[control?'Şart':'Hedef',control?'Mevcut durum':'Risk','Eylem öngörülmeme gerekçesi'];
   const notes=exempt.map(r=>[r.code,control?r.data.text:r.data.risk,r.data.reason]);
   if(exempt.length)sheets.push(['Gerekçeler',[reasons,...notes]]);
   report(cap,control?'Uyum-Plani':'Risk-Plani',sheets);
   if(items.length)table(cap,headings,items);
   if(exempt.length){el(cap,'h3','Eylem öngörülmeyen kayıtlar');table(cap,reasons,notes)}
   if(!records.length)return;
   const details=block(content);el(details,'h3','Dayanak kayıtlar');
   for(const r of records){
    const card=record(details,{...r,data:{...r.data,actions:rows.filter(x=>x.r===r).map(x=>x.a)}});
    if(manager&&state.phases?.monitor!==false&&ctx.space==='corporate'&&ctx.monthly){
     const buttons=band(card);
     rows.filter(x=>x.r===r).forEach(({a,i})=>btn(buttons,(i+1)+'. eylemi aylık izlemeye aktar',()=>ctx.monthly(r,a,i)));
    }
   }
  }
  paint();
 }
 if(mode==='plan')plan();else if(mode==='results')results();else{
  const selected=sources.find(r=>ctx.compareCode?r.code===ctx.compareCode&&(control||r.data.process===ctx.comparePid):r.id===(position.compare||ctx.id));
  if(selected&&!locked(selected)&&openStage('Review'))compare(sources.filter(r=>reviewKey(r)===reviewKey(selected)),selected.id);
  else queue();
 }
}
