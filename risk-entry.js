import {renderActions,actionCheck} from './control-entry.js?v=evidence48';
import {exportTables} from './monthly-export.js?v=rap40';
export const responses=['Kontrol etmek','Kabul etmek','Devretmek','Kaçınmak'];
const levels=['A · Çok yüksek','B · Yüksek','C · Orta','D · Düşük','E · Çok düşük'];
const tones=['#be0113','#fa2e00','#ffd625','#d0d920','#6dc723'];
const band=n=>n>=20?0:n>=12?1:n>=6?2:n>=3?3:4;
const odds=['Çok zayıf','Zayıf','Olası','Yüksek','Neredeyse kesin'];
const effects=['Çok düşük','Düşük','Orta','Yüksek','Çok yüksek'];
const states={draft:'Taslak',submitted:'Grup incelemesinde',returned:'İade edildi',merged:'Yönetici onayında',included:'Grup çalışmasına alındı',approved:'Onaylandı',rejected:'Gruba iade edildi'};
const scores=d=>[d.prob*d.severity,d.residualProb*d.residualSeverity];
const grade=n=>n?n+' · '+levels[band(n)]:'Puan bekliyor';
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
 for(const [label,v] of [['Neden',d.cause],['Hedefe etkisi',d.impact],['Doğal risk',grade(before)],['Mevcut kontroller',d.controls],['Kalıntı risk',grade(after)],['Risk cevabı',d.response]]){
  const line=el(p,'p');el(line,'b',label+' · ');line.append(v||'—');
 }
}
export function renderRisk(host,ctx){
 const {state,manager,goals,records,mode,space,position={}}=ctx;
 const people=state.phases&&ctx.allUnits||ctx.people;
 const activeUnits=people.filter(d=>d.active!==false),writable=state.phases?.riskEntry!==false;
 const container=box(host,'monthly');
 const allowed=goals.filter(g=>manager||state.assignments?.[g.code]?.includes(state.me));
 const all=state.rows.filter(r=>r.kind==='risk');
 const member=code=>allowed.some(g=>g.code===code);
 const reviewing=code=>manager||state.leaders?.[code]===state.me||state.deputies?.[code]===state.me;
 const title=code=>goals.find(g=>g.code===code)?.title||code;
 const unit=i=>people[i]?.name||'—';
 const heading=space==='training'?'Eğitim · Oturum '+state.session:'Kurumsal çalışma';
 function details(node,d){
  facts(node,d);
  for(const a of d.actions||[]){
   const li=el(node,'p');el(li,'strong',a.text||'Eylem taslağı');
   el(li,'small',[unit(a.unit),...(a.partners||[]).map(unit),a.output,a.indicator,a.due].filter(Boolean).join(' · '));
  }
 }
 function list(rows,at,editable=false){
  table(at,['Hedef ve faaliyet','Risk olayı','Doğal risk','Kalıntı risk','Durum','İşlemler'],rows.map(r=>{
   const d=r.data,[before,after]=scores(d);
   return [td=>{el(td,'b',r.code+' · '+title(r.code));el(td,'small',[d.processName,unit(r.unit),d.activityName].filter(Boolean).join(' · '))},
    d.risk||'Taslak',grade(before),grade(after),states[r.status]||r.status,td=>{
     const bar=tools(td);
     if(editable&&writable&&r.author===state.me&&member(r.code)){
      if(['returned','draft'].includes(r.status))btn(bar,'Devam et',()=>edit(r));
      if(!['draft','returned'].includes(r.status))btn(bar,'Kopyala',()=>edit(r,true),'plain');
     }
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
 function intro(parent){
  el(parent,'p','Hedefe bağlı bir süreç seçin. Faaliyette neyin ters gidebileceğini ve bunun hedefe ulaşmayı nasıl etkileyeceğini yazın.');
  const example=el(parent,'details');
  el(example,'summary','Örnek · Kaldırım onarımı');
  const sample=box(example,'m-info');
  el(sample,'b','H1.1 · Kaldırımları zamanında onarmak → SÜ-002 · Kaldırım onarımı → Fen İşleri → Alt temeli sıkıştır ve taşları döşe');
  el(sample,'p','Kilit taşı stoku tükenirse ekip onarımı gecikmeli tamamlayabilir. Bu durumda ilk bildirimden sonraki 48 saatte tamamlanan onarımların oranı %85 hedefinin altında kalabilir.');
  el(sample,'p','Doğal risk 4 × 4 = 16. Depo sorumlusunun günlük stok kontrolü ve erken sipariş kaydı gecikme olasılığını azaltır. Kalıntı risk 2 × 4 = 8. Risk cevabı “Kontrol etmek”.');
 }
 function start(message=''){
  position.riskId=null;
  container.replaceChildren();
  const top=box(container),head=box(top,'m-header');
  el(head,'h2','Risk kayıtlarım');
  if(writable&&allowed.length)btn(head,'Yeni risk',()=>edit());
  if(message)el(top,'p',message,'m-good');
  intro(top);
  if(!writable)el(top,'p','Risk girişi kapalı. Mevcut kayıtları ve grup değerlendirmelerini inceleyebilirsiniz.','m-sample');
  else if(!allowed.length)el(top,'p','Yeni kayıt için yöneticinizin size bir hedef ataması gerekir.','m-sample');
  else el(top,'p','Her risk için ayrı kayıt açın. Aynı faaliyete birden fazla risk ekleyebilirsiniz.','muted');
  const mine=all.filter(r=>r.author===state.me&&!r.sources?.length);
  if(mine.length)list(mine,top,true);
  const shared=all.filter(r=>['merged','approved'].includes(r.status)&&(member(r.code)||reviewing(r.code)));
  if(shared.length){
   const group=box(container);
   el(group,'h2','Grup değerlendirmeleri');
   list(shared,group);
  }
 }
 function edit(row,copy=false){
  if(!writable||!allowed.length)return start();
  const d=row?structuredClone(row.data):{goal:allowed.find(g=>g.code===ctx.code)?.code||(allowed.length===1?allowed[0].code:''),actions:[]};
  d.actions??=[];
  if(copy&&state.phases){d.actions=[];d.reason=''}
  let saved=copy?null:row,timer,busy=false,dirty=copy,version=0,active=true;
  position.riskId=saved?.id??'';
  if(copy)ctx.mark(true);
  container.replaceChildren();
  const form=box(container),head=box(form,'m-header');
  el(head,'h2',copy?'Kopyadan yeni risk':row?'Risk değerlendirmesi':'Yeni risk');
  const leave=btn(head,'Kayıtlara dön',()=>{
   if(busy||dirty&&!confirm('Kaydedilmeyen değişiklikler kapatılsın mı?'))return;
   active=false;clearTimeout(timer);ctx.mark(false);start();
  },'plain');
  intro(form);
  if(row?.note&&!copy)el(form,'p',row.note,'m-sample');
  let legacy,legacyActions;
  const fields=box(form,'m-fields');
  select(fields,'Stratejik hedef',allowed.map(g=>[g.code,g.code+' · '+g.title]),d.goal,v=>{
   Object.assign(d,{goal:v,process:'',unit:null,activity:null});sync();changed();
  });
  const procedure=select(fields,'Süreç',[],d.process,v=>{
   Object.assign(d,{process:v,unit:null,activity:null});sync();changed();
  });
  const dep=select(fields,'Birim',[],d.unit,v=>{
   Object.assign(d,{unit:v===''?null:+v,activity:null});sync();changed();
   if(legacyActions)renderActions(legacyActions,d.actions,{...ctx,unit:d.unit},()=>changed());
  });
  const activity=select(fields,'Faaliyet',[],d.activity,v=>{
   d.activity=v===''?null:+v;sync();changed();
  });
  const kpi=el(fields,'small','','wide'),linkNote=el(fields,'div','','m-note wide');
  function options(s,items,value){
   s.replaceChildren(new Option('Seçin',''));
   for(const [id,name] of items)s.add(new Option(name,id));
   s.value=value??'';
   if(s.selectedIndex<0)s.value='';
   s.disabled=!items.length;
  }
  function sync(){
   const goal=allowed.find(g=>g.code===d.goal);
   kpi.textContent=goal?.kpi?'Hedef göstergesi · '+goal.kpi:'';
   kpi.hidden=!kpi.textContent;
   const processes=goal?records.filter(r=>r.data.targets.includes(goal.code)):[];
   const p=processes.find(r=>r.process_id===d.process)?.data;
   const units=p?activeUnits.filter(u=>p.units.includes(u.key)&&p.nodes.some(n=>n.k===1&&n.unit===u.key)):[];
   const selected=units.find(u=>u.id===d.unit);
   const nodes=selected?p.nodes.filter(n=>n.k===1&&n.unit===selected.key):[];
   options(procedure,processes.map(r=>[r.process_id,r.data.ref+' · '+r.data.name]),d.process);
   options(dep,units.map(u=>[u.id,u.name]),d.unit);
   options(activity,nodes.map(n=>[n.id,n.label]),d.activity);
   d.processName=p?.name||'';
   d.unitName=selected?.name||'';
   d.activityName=nodes.find(n=>n.id===d.activity)?.label||'';
   linkNote.textContent=goal&&!processes.length?'Bu hedefe bağlı süreç bulunamadı.':
    p&&!units.length?'Bu süreçte etkin bir birime atanmış faaliyet bulunamadı.':
    (d.process&&!p||d.unit!=null&&!selected||d.activity!=null&&!activity.value)?'Süreç değişmiş. Birim ve faaliyet seçimini yenileyin.':'';
  }
  sync();
  const valid=()=>member(d.goal)&&procedure.value!==''&&dep.value!==''&&activity.value!=='';
  function text(key,title,hint){
   const t=el(el(fields,'label',title),'textarea');t.setAttribute('aria-label',title);
   t.value=d[key]||'';t.placeholder=hint;t.maxLength=2000;t.rows=2;
   t.oninput=()=>{d[key]=t.value;changed()};
  }
  text('cause','Neden','Riski hangi koşul doğurabilir?');
  text('risk','Risk olayı','Bu faaliyette ne ters gidebilir?');
  text('impact','Hedefe olası etkisi','Hangi gösterge nasıl etkilenir?');
  text('controls','Mevcut kontroller ve kanıtları','Kim, ne sıklıkta, hangi kayıtla kontrol ediyor? Kontrol yoksa belirtin.');
  const rating=box(form,'m-fields');
  for(const [i,label,hint] of [[0,'Doğal risk','Kontrollerin bulunmadığını varsayın.'],[1,'Kalıntı risk','Bugün işleyen kontrolleri dikkate alın.']]){
   const part=box(rating,'');
   const score=el(part,'b');score.setAttribute('aria-live','polite');
   const update=()=>{score.textContent=label+' · '+grade(scores(d)[i])};
   update();el(part,'div',hint,'muted');
   const pair=box(part,'m-fields');
   for(const [key,name,labels] of [[i?'residualProb':'prob','olasılığı',odds],[i?'residualSeverity':'severity','etkisi',effects]]){
    select(pair,label+' '+name,labels.map((t,j)=>[j+1,(j+1)+' · '+t]),d[key],v=>{d[key]=v?+v:null;changed();update()});
   }
  }
  const answers=tools(form);
  select(answers,'Risk cevabı',responses.map(x=>[x,x]),d.response,v=>{d.response=v;changed()});
  if(ctx.ai)btn(answers,'TBBStr ile kontrol öner',()=>ctx.ai([d.goal,title(d.goal),d.processName,d.unitName,d.activityName,d.risk,d.cause,d.impact,d.controls,'5018 kapsamında kontrol eylemi, çıktı ve gösterge öner.'].filter(Boolean).join(' · ').slice(0,2350)),'plain');
  if(!state.phases){
   legacy=el(form,'details');el(legacy,'summary','Kontrol veya izleme eylemleri');
   el(legacy,'p','Göndermeden önce en az bir eylem ekleyin.');
   legacyActions=box(legacy,'');
   renderActions(legacyActions,d.actions,{...ctx,unit:d.unit},()=>changed());
  }
  const note=el(form,'p','','m-note');note.setAttribute('role','alert');
  const bar=tools(form),status=el(form,'small');status.setAttribute('role','status');
  btn(bar,'Taslak kaydet',()=>save(),'plain');
  btn(bar,'Grup yöneticisine gönder',()=>save(true));
  function changed(){
   version++;dirty=true;ctx.mark(true);note.textContent='';clearTimeout(timer);
   status.textContent=valid()?'Taslak otomatik kaydedilecek.':'Otomatik kayıt, faaliyet seçildiğinde başlar.';
   if(valid())timer=setTimeout(autoSave,1200);
  }
  function autoSave(){
   if(dirty&&!form.closest('#portal[inert]'))save(false,true);
  }
  async function save(submit=false,automatic=false){
   if(!active||!form.isConnected||busy)return;
   clearTimeout(timer);
   if(!automatic)note.textContent='';
   if(!valid()){note.textContent='Hedef, süreç, birim ve faaliyeti seçin.';return}
   const error=submit&&riskError(d,!state.phases);
   if(error){
    if(legacy&&!riskError(d))legacy.open=true;
    note.textContent=error;
    if(dirty)timer=setTimeout(autoSave,1200);
    return;
   }
   const id=saved?.id,rev=saved?.rev,v=version;
   const data=structuredClone(d);
   busy=leave.disabled=true;if(submit)form.inert=true;
   for(const b of bar.querySelectorAll('button'))b.disabled=true;
   status.textContent='Kaydediliyor…';
   let failed=false;
   try{
    const result=await ctx.rpc(submit?'submit':'save',{kind:'risk',code:d.goal,unit:d.unit,data,...(id?{id,rev}:{})});
    if(!active||!form.isConnected)return;
    if(!result?.id||!result.rev)throw Error('Kayıt doğrulanamadı.');
    saved=result;position.riskId=saved.id;
    for(const rows of [all,state.rows]){
     const i=rows.findIndex(r=>r.id===saved.id);
     if(i<0)rows.unshift(saved);else rows[i]=saved;
    }
    if(v===version){dirty=false;ctx.mark(false);status.textContent='Taslak kaydedildi · Revizyon '+saved.rev}
    if(submit){active=false;start('Risk değerlendirmesi grup yöneticisine gönderildi.');return}
   }catch{
    failed=true;status.textContent='Kayıt bekliyor.';
    note.textContent='Kaydedilemedi. Bağlantınızı ve risk girişinin açık olduğunu kontrol edin. Yazdıklarınız bu ekranda duruyor.';
   }
   finally{
    busy=leave.disabled=form.inert=false;
    for(const b of bar.querySelectorAll('button'))b.disabled=false;
    if(!failed&&active&&version!==v&&valid()){clearTimeout(timer);timer=setTimeout(autoSave,900)}
   }
  }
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
   const rows=(submitted?all.filter(r=>r.status==='submitted'):base).filter(r=>(!goal||goal===r.code)&&(unitFilter===''||r.unit===+unitFilter));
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
     ['Öncelik ve cevap','Önerilen eşikler 1–2 çok düşük, 3–5 düşük, 6–11 orta, 12–19 yüksek, 20–25 çok yüksek düzeydir. Yüksek ve çok yüksek riskler öncelikle gözden geçirilir. Risk iştahı üst yönetimce ayrıca belirlenir.'],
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
     el(part,'small',r.code+' · '+title(r.code)+' · Rev. '+r.rev+' · '+date(r.updated));
     details(part,r.data);
    }
   }
   if(strategy){
    el(doc,'h3','Onay taslağı · TBB Başkanı');
    el(doc,'p','Bu belge seçilen kayıtlardan oluşturulmuş bir taslaktır. Resmî onay ve imza gerektirir.');
   }
   btn(actions,'Excel indir',()=>exportTables('TBB-STR-Risk',[
    ['Özet',[['Başlık','Değerlendirme'],...lines]],
    ['Riskler',[['Hedef','Birim','Süreç','Faaliyet','Neden','Risk','Sonuç','Olasılık','Etki','Doğal puan','Kontroller','Kalıntı olasılık','Kalıntı etki','Kalıntı puan','Cevap','Revizyon','Tarih'],...filtered.map(r=>{
     const d=r.data;return [r.code,unit(r.unit),d.processName,d.activityName,d.cause,d.risk,d.impact,d.prob,d.severity,scores(d)[0],d.controls,d.residualProb,d.residualSeverity,scores(d)[1],d.response,r.rev,date(r.updated)];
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
 if(mode==='entry'){
  const id=position.riskId===undefined?ctx.id:position.riskId;
  const target=all.find(r=>r.id===id&&r.author===state.me&&['draft','returned'].includes(r.status));
  if(writable&&target&&member(target.code))edit(target);
  else if(writable&&(position.riskId===''&&allowed.length||position.riskId===undefined&&member(ctx.code)))edit();
  else start();
 }else report();
}

