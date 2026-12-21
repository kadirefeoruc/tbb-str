import {conditions} from './conditions.js';
import {components} from './workshop.js?v=team43';
import {exportTables} from './monthly-export.js?v=rap40';
import {renderActions,controlCheck} from './control-entry.js?v=rap40';
import {riskError,responses} from './risk-entry.js?v=rap40';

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
function el(parent,tag,text='',cls=''){
 const n=document.createElement(tag);n.textContent=text;n.className=cls;parent.append(n);return n;
}
function btn(parent,text,action,cls=''){
 const b=el(parent,'button',text,cls);b.type='button';b.onclick=action;return b;
}
function field(parent,title,value,options,change){
 const label=el(parent,'label',title);
 const node=el(label,options?'select':'textarea');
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
function mergeKey(r){
 return r.kind==='control'?r.code:JSON.stringify([r.code,r.data.process,r.data.activity,r.unit]);
}
export function workReview(host,ctx){
 const {state,kind,mode,manager,rpc,people,position={}}=ctx;
 const control=kind==='control',unit=i=>people[i]?.name??'—';
 const all=state.rows.filter(r=>r.kind===kind);
 const approved=approvedRows(all,kind);
 const canReview=r=>manager||state.leaders?.[part(r)]===state.me;
 const sources=all.filter(r=>r.status==='submitted'&&canReview(r));
 const waiting=all.filter(r=>r.status==='merged'&&canReview(r));
 const task=control?'controlReview':'riskReview';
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
  mark(false);area.replaceChildren();queue();
 }
 function describe(parent,r){
  const d=r.data;
  const fields=control?
   [['Şart',r.code+' · '+(conditions[r.code]||'')],['Mevcut durum',d.text],['Kanıt',d.evidence],['Eksiklik',d.gap],['Ölçüt / kanıt',d.score+' / '+d.proof]]:
   [['Hedef / süreç',[r.code,d.processName,d.activityName].filter(Boolean).join(' · ')],['Risk',d.risk],['Neden',d.cause],['Sonuç',d.impact],['Mevcut kontroller',d.controls],['Doğal → kalıntı risk',(d.prob*d.severity)+' → '+(d.residualProb*d.residualSeverity)],['Yanıt',d.response]];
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
  const card=block(parent);el(card,'h3',[r.code,unit(r.unit),r.username,date(r.updated),'Rev. '+r.rev].join(' · '));
  describe(card,r);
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
   el(done,'h3',({merge:'Birleştirilen kayıt yönetici onayına gönderildi.',return:'Kayıt gerekçesiyle geri gönderildi.',approve:'Kayıt onaylandı. Seçili eylemler idare planına alındı.'})[op]);
   const row=band(done);btn(row,'Onay listesine dön',()=>ctx.go(task));
   btn(row,'Eylem planını aç',()=>ctx.go(kind+'Plan'));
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
 function compare(rows,focus){
  if(dirty&&!confirm('Kaydedilmemiş değişikliklerden vazgeçilsin mi?'))return;
  mark(false);
  area.replaceChildren();notice.textContent='';
  const initial=rows.find(r=>r.id===focus)||rows[0];
  position.compare=initial.id;
  const head=block(area);btn(head,'← Liste',cancel,'plain');
  el(head,'h2',initial.code+' · '+(control?conditions[initial.code]:initial.data.processName));
  el(head,'p','Birleştirilecek yanıtları seçin. Seçili eylemleri düzenleyebilir veya çıkarabilirsiniz. Aynı içerikteki eylemler bir kez alınır.');
  const old=control&&approved.find(r=>r.code===initial.code);
  if(old)el(head,'p','Bu şart için onaylı bir kayıt var. Yeni onay önceki değerlendirmenin yerini alır. Korunacak bilgileri aşağıdan seçin.');
  const selected=[],picked=[];
  for(const r of [...rows,...(old?[old]:[])]){
   const card=block(area),isOld=r===old;
   const on=check(card,[isOld?'Önceki onay':r.username,unit(r.unit),date(r.updated),'Rev. '+r.rev].join(' · '),isOld||control||r===initial);
   const d=r.data;
   selected.push({r,on,isOld});
   if(r.note)el(card,'p','İade gerekçesi · '+r.note);
   describe(card,r);
   for(const a of d.actions||[]){
    const box=check(card,actionText(a),on.checked);box.disabled=!on.checked;picked.push({r,box,a});
   }
   on.onchange=()=>{for(const x of picked.filter(x=>x.r===r)){x.box.disabled=!on.checked;x.box.checked=on.checked}};
   if(!isOld)sendBack(card,r);
   history(card,r);
  }
  const next=block(area);
  btn(next,'Seçilen yanıtları birleştir',()=>{
   const active=selected.filter(x=>x.on.checked),rows=active.filter(x=>!x.isOld).map(x=>x.r);
   if(!rows.length){notice.textContent='En az bir yeni yanıt seçin.';return}
   const data=structuredClone(rows[0].data);
   for(const k of control?['text','gap','evidence','reason']:['risk','cause','impact','controls','reason']){
    data[k]=[...new Set(active.map(x=>x.r.data[k]?.trim()).filter(Boolean))].join('\n');
   }
   data.actions=combineActions(picked.filter(x=>!x.box.disabled&&x.box.checked).map(x=>x.a));
   edit(rows,data);
  });
 }
 function edit(rows,data){
  mark(true);area.replaceChildren();notice.textContent='';
  const first=rows[0],card=block(area);
  el(card,'h2',first.code+' · Birleştirilmiş değerlendirme');
  el(card,'p',rows.map(r=>r.username).join(', ')+' · Ölçütler ilk seçilen yanıttan alınır. Göndermeden önce kontrol edin.');
  if(control)el(card,'p',conditions[first.code]);
  else el(card,'p',[data.processName,data.activityName,unit(first.unit)].join(' · '));
  for(const [key,title] of control?[['text','Mevcut durum'],['evidence','Kanıt'],['gap','Eksiklik']]:[['risk','Risk'],['cause','Neden'],['impact','Sonuç'],['controls','Mevcut kontroller']]){
   field(card,title,data[key],null,v=>data[key]=v);
  }
  const tools=band(card);
  if(control){
   field(tools,'Ölçüt',data.score,scores,v=>data.score=Number(v));
   field(tools,'Kanıt derecesi',data.proof,proofs,v=>data.proof=v);
  }else{
   for(const [key,name] of [['prob','Olasılık'],['severity','Etki'],['residualProb','Kalıntı olasılık'],['residualSeverity','Kalıntı etki']]){
    field(tools,name,data[key],[1,2,3,4,5],v=>data[key]=Number(v));
   }
   field(tools,'Riske yanıt',data.response,responses,v=>data.response=v);
  }
  if(control)field(card,'Eylem önerilmiyorsa gerekçe',data.reason,null,v=>data.reason=v);
  const selection=block(area);
  el(selection,'h3','İdare planına önerilecek eylemler');
  renderActions(el(selection,'div'),data.actions,{...ctx,unit:first.unit},()=>mark(true));
  const footer=band(area);
  btn(footer,'Vazgeç',cancel,'plain');
  btn(footer,'Yönetici onayına gönder',()=>{
   const error=(control?controlCheck:riskError)(data);
   if(error){notice.textContent=error;return}
   save('merge',{kind,code:first.code,unit:first.unit,data,sources:rows.map(r=>r.id),revisions:Object.fromEntries(rows.map(r=>[r.id,r.rev]))});
  });
 }
 function queue(){
  delete position.compare;
  const header=block(area);el(header,'h2','Grup değerlendirmesi ve yönetici onayı');
  el(header,'p',env+' · '+sources.length+' yanıt incelemede · '+waiting.length+' kayıt yönetici onayında');
  if(sources.length){
   const grouped=new Map();
   for(const r of sources){const key=mergeKey(r);if(!grouped.has(key))grouped.set(key,[]);grouped.get(key).push(r)}
   el(header,'h3','Gelen yanıtlar');
   table(header,[control?'Genel şart':'Hedef ve faaliyet','Katılımcı','Ölçüt / kanıt veya risk puanı','İşlem'],[...grouped.values()].map(group=>{
    const first=group[0];return [first.code+' · '+(control?conditions[first.code]:first.data.activityName),group.map(r=>r.username).join('\n'),group.map(({data:d})=>control?d.score+' / '+d.proof:d.prob*d.severity+' → '+d.residualProb*d.residualSeverity).join('\n'),td=>btn(td,'Karşılaştır',()=>compare(group))];
   }));
  }
  if(waiting.length){
   const panel=block(area);el(panel,'h3','Yönetici onayı');
   for(const r of waiting){
    const d=el(panel,'details');el(d,'summary',[r.code,r.username,unit(r.unit),r.data.actions.length+' eylem'].join(' · '));
    d.open=position.open?position.open.includes(String(r.id)):ctx.id===r.id;
    d.dataset.reviewId=r.id;
    d.ontoggle=()=>{if(d.isConnected)position.open=[...panel.querySelectorAll('[data-review-id][open]')].map(n=>n.dataset.reviewId)};
    record(d,r);
    if(manager){
     if(control&&approved.some(a=>a.code===r.code))el(d,'p','Onay, bu şartın önceki değerlendirmesini ve eylemlerini güncel planda değiştirecek.');
     sendBack(d,r);
     btn(d,'Onayla',()=>{if(confirm('Değerlendirme ve seçili eylemler onaylansın mı?'))save('approve',{id:r.id,rev:r.rev})},'approve');
    }
   }
  }
  if(!sources.length&&!waiting.length)el(header,'p','Yetkiniz kapsamındaki tüm kayıtlar değerlendirildi veya henüz gönderim yapılmadı.');
  const controls=band(header);btn(controls,'Listeyi yenile',()=>ctx.go(task),'plain');btn(controls,'Eylem planını aç',()=>ctx.go(kind+'Plan'));
 }
 function report(host,name,tables){
  const tools=band(host);
  btn(tools,'Excel indir',()=>exportTables(name+'-'+ctx.space+'-'+state.session,tables));
  btn(tools,'Yazdır / PDF',()=>window.print(),'plain');
 }
 function results(){
  const card=block(area);area.classList.add('wr-print');
  el(card,'h2','İç kontrol değerlendirme sonuçları');
  el(card,'p',env+' · Her şartın son onaylı puanı kullanılır. 0–4 puanlarının ortalaması 25 ile çarpılır. Değerlendirilmeyen şartlar ortalamaya girmez. A–D sütunları kanıt derecelerinin sayısıdır.');
  const h=['Bileşen','Onaylanan','Şart','Puan / 100',...proofs];
  const rows=[...Object.entries(components),['','Genel']].map(([k,name])=>[name,...coverage(all,k)]);
  table(card,h,rows);
  const details=block(area),cols=['Genel şart','Mevcut durum','Eksiklik','Kanıt','Ölçüt','Derece','Gerekçe','Güncelleme'];
  const items=approved.map(r=>[r.code+' · '+conditions[r.code],r.data.text,r.data.gap,r.data.evidence,r.data.score,r.data.proof,r.data.reason,date(r.updated)]);
  el(details,'h3','Onaylı değerlendirmeler');
  if(items.length)table(details,cols,items);
  else el(details,'p','Henüz onaylanmış değerlendirme bulunmuyor.');
  report(card,'Degerlendirme',[['Bileşenler',[h,...rows]],['Şartlar',[cols,...items]]]);
 }
 function plan(){
  area.classList.add('wr-print');
  const header=block(area);el(header,'h2',title);
  el(header,'small',env+' · Son onaylı kayıtlar');
  const tools=band(header),content=el(area,'div','','wr-main');
  const actions=approved.flatMap(r=>r.data.actions.map((a,i)=>({r,a,i})));
  const units=[...new Set(actions.map(({a})=>a.unit))].map(i=>[i,unit(i)]);
  let filter=units.some(([i])=>String(i)===position.filter)?position.filter:'';
  field(tools,'Sorumlu müdürlük',filter,[['','Tümü'],...units],v=>{position.filter=filter=v;paint()});
  function paint(){
   content.replaceChildren();
   const rows=actions.filter(({a})=>!filter||String(a.unit)===filter);
   const cap=block(content);
   el(cap,'p',(filter?unit(filter):'Tüm müdürlükler')+' · '+rows.length+' eylem');
   if(!rows.length){el(cap,'p','Henüz onaylanmış eylem yok.');return}
   const headings=[control?'Şart':'Hedef',control?'Mevcut durum':'Risk','Eylem','Sorumlu birim','İş birliği','Çıktı','Gösterge','Bitiş'];
   const items=rows.map(({r,a})=>[r.code,control?r.data.text:r.data.risk,a.text,unit(a.unit),(a.partners||[]).map(unit).join(', '),a.output,a.indicator,date(a.due)]);
   const cols=control?['Şart','Genel şart','Mevcut durum','Kanıt','Eksiklik']:['Hedef','Süreç','Faaliyet','Risk','Neden','Etki','Doğal risk','Kontroller','Kalıntı risk','Yanıt'];
   const records=[...new Set(rows.map(x=>x.r))];
   const entries=records.map(({code,data:d})=>control?[code,conditions[code],d.text,d.evidence,d.gap]:[code,d.processName,d.activityName,d.risk,d.cause,d.impact,d.prob*d.severity,d.controls,d.residualProb*d.residualSeverity,d.response]);
   report(cap,control?'Uyum-Plani':'Risk-Plani',[['Eylemler',[headings,...items]],['Dayanak',[cols,...entries]]]);
   table(cap,headings,items);
   const details=block(content);el(details,'h3','Dayanak kayıtlar');
   for(const r of records){
    const card=record(details,{...r,data:{...r.data,actions:rows.filter(x=>x.r===r).map(x=>x.a)}});
    if(manager&&ctx.space==='corporate'&&ctx.monthly){
     const buttons=band(card);
     rows.filter(x=>x.r===r).forEach(({a,i})=>btn(buttons,(i+1)+'. eylemi aylık izlemeye aktar',()=>ctx.monthly(r,a,i)));
    }
   }
  }
  paint();
 }
 if(mode==='plan')plan();else if(mode==='results')results();else{
  const selected=sources.find(r=>r.id===position.compare);
  if(selected)compare(sources.filter(r=>mergeKey(r)===mergeKey(selected)),selected.id);
  else queue();
 }
}
