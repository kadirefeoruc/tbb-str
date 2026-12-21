import {renderActions,actionCheck} from './control-entry.js?v=rap40';
import {exportTables} from './monthly-export.js?v=rap40';
export const responses=['Kontrol etmek','Kabul etmek','Devretmek','Kaçınmak'];
const levels=['A · Çok yüksek','B · Yüksek','C · Orta','D · Düşük','E · Çok düşük'];
const tones=['#be0113','#fa2e00','#ffd625','#d0d920','#6dc723'];
const band=n=>n>=20?0:n>=12?1:n>=6?2:n>=3?3:4;
const odds=['Çok zayıf','Zayıf','Olası','Yüksek','Neredeyse kesin'];
const effects=['Çok düşük','Düşük','Orta','Yüksek','Çok yüksek'];
const states={draft:'Taslak',submitted:'Onay bekliyor',returned:'İade edildi',merged:'Birleştirildi',included:'Grup çalışmasına alındı',approved:'Onaylandı'};
const titles=['Hedef ve faaliyet','Riskin tanımı','Doğal risk','Mevcut kontroller','Kalıntı risk','Risk cevabı ve eylemler','Son kontrol'];
const scores=d=>[d.prob*d.severity,d.residualProb*d.residualSeverity];
const grade=n=>n?n+' · '+levels[band(n)]:'Puan bekliyor';
const date=v=>new Date(v).toLocaleDateString('tr-TR',{timeZone:'Europe/Istanbul'});
const number=n=>n.toLocaleString('tr-TR',{maximumFractionDigits:1});
const scale=n=>Number.isInteger(n)&&n>=1&&n<=5;
function stepError(d,i){
 if(!i&&(!d.goal||!d.process||!Number.isInteger(d.unit)||d.unit<0||!Number.isInteger(d.activity)))return 'Hedef, süreç, birim ve faaliyeti seçin.';
 if(i===1&&['risk','cause','impact'].some(k=>!d[k]?.trim()))return 'Risk olayını, nedenini ve sonucunu yazın.';
 if(i===2&&![d.prob,d.severity].every(scale))return 'Doğal risk için olasılık ve etkiyi seçin.';
 if(i===3&&!d.controls?.trim())return 'Mevcut kontrolleri yazın. Kontrol yoksa bunu belirtin.';
 if(i===4&&![d.residualProb,d.residualSeverity].every(scale))return 'Kalıntı risk için olasılık ve etkiyi seçin.';
 if(i===5){
  if(!responses.includes(d.response))return 'Riske verilecek cevabı seçin.';
  if(!d.actions?.length)return 'En az bir kontrol veya izleme eylemi ekleyin.';
  return actionCheck(d.actions);
 }
 return '';
}
export function riskError(data){return titles.map((_,i)=>stepError(data,i)).find(Boolean)||''}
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
 for(const [label,v] of [['Neden',d.cause],['Sonuç',d.impact],['Doğal risk',grade(before)],['Mevcut kontroller',d.controls],['Kalıntı risk',grade(after)],['Risk cevabı',d.response]]){
  const line=el(p,'p');el(line,'b',label+' · ');line.append(v||'—');
 }
}
export function renderRisk(host,ctx){
 const {state,manager,people,goals,records,mode,space,position={}}=ctx;
 const container=box(host,'monthly');
 const allowed=goals.filter(g=>manager||state.assignments?.[g.code]?.includes(state.me));
 const all=state.rows.filter(r=>r.kind==='risk');
 const title=code=>goals.find(g=>g.code===code)?.title||code;
 const unit=i=>people[i]?.name||'—';
 const heading=space==='training'?'Eğitim · Oturum '+state.session:'Kurumsal çalışma';
 const process=id=>records.find(r=>r.process_id===id)?.data;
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
     if(editable&&r.author===state.me&&allowed.some(g=>g.code===r.code)){
      if(['returned','draft'].includes(r.status))btn(bar,'Devam et',()=>edit(r));
      btn(bar,'Kopyala',()=>edit(r,true),'plain');
     }
     const section=el(td,'details');el(section,'summary','Ayrıntılar');details(section,d);
     if(r.note)el(section,'p',r.note,'m-note');
     btn(section,'Sürüm geçmişi',async e=>{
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
 function start(message=''){
  position.riskId=null;
  container.replaceChildren();const top=box(container);
  el(top,'h2','Risk kayıtları');
  el(top,'p','Atanmış hedefi seçin. Her risk için ayrı bir kayıt açın. İade edilen kayıtları düzelterek yeniden gönderebilirsiniz.');
  if(message)el(top,'p',message,'m-good');
  if(allowed.length)btn(top,'Yeni risk',()=>edit());
  else el(top,'p','Yeni kayıt için yöneticinizin size hedef ataması gerekir.','m-sample');
  list(all.filter(r=>r.author===state.me),top,true);
 }
 function edit(row,copy=false){
  const d=row?structuredClone(row.data):{goal:allowed.find(g=>g.code===ctx.code)?.code||(allowed.length===1?allowed[0].code:''),actions:[]};
  let saved=copy?null:row,step=copy?0:Math.min(6,Math.max(0,Number(d.step)||0)),timer,busy=false,dirty=copy,version=0,active=true;
  position.riskId=saved?.id??'';
  if(copy)ctx.mark(true);
  const valid=()=>allowed.some(g=>g.code===d.goal)&&process(d.process)?.targets.includes(d.goal)&&process(d.process)?.nodes.some(n=>n.k===1&&n.id===d.activity&&n.unit===people[d.unit]?.key);
  const problem=i=>stepError(d,i)||(i===0&&!valid()?'Hedef, süreç ve faaliyet eşleştirmesini yenileyin.':'');
  container.replaceChildren();
  const wizard=box(container),head=box(wizard,'between');
  el(head,'h2',copy?'Kopyadan yeni risk':row?'Risk değerlendirmesi':'Yeni risk');
  const leave=btn(head,'Kayıtlara dön',()=>{
   if(busy||dirty&&!confirm('Kaydedilmeyen değişiklikler kapatılsın mı?'))return;
   active=false;clearTimeout(timer);ctx.mark(false);start();
  },'plain');
  if(row?.note&&!copy)el(wizard,'p',row.note,'m-sample');
  const progress=el(wizard,'progress');progress.max=titles.length;progress.style.width='100%';
  const stage=box(wizard,''),note=el(wizard,'p','','m-note');note.setAttribute('role','alert');
  const bar=tools(wizard),status=el(wizard,'small');status.setAttribute('role','status');
  const firstInvalid=()=>titles.findIndex((_,i)=>problem(i));
  function changed(){
   version++;dirty=true;ctx.mark(true);note.textContent='';clearTimeout(timer);
   status.textContent=valid()?'Taslak otomatik kaydedilecek.':'Otomatik kayıt, faaliyet seçildiğinde başlar.';
   if(valid())timer=setTimeout(autoSave,1200);
  }
  function autoSave(){
   if(!wizard.closest('#portal[inert]'))save(false);
  }
  async function save(submit=false){
   if(!active||!wizard.isConnected||busy)return;
   clearTimeout(timer);
   if(!valid()){step=0;paint();note.textContent=problem(0);return}
   const bad=firstInvalid();
   if(submit&&bad>=0){step=bad;paint();note.textContent=problem(bad);return}
   const id=saved?.id,rev=saved?.rev,v=version;
   const data=structuredClone({...d,step});
   busy=leave.disabled=true;if(submit)wizard.inert=true;
   for(const b of bar.querySelectorAll('button'))b.disabled=true;
   status.textContent='Kaydediliyor…';
   let failed=false;
   try{
    const result=await ctx.rpc(submit?'submit':'save',{kind:'risk',code:d.goal,unit:d.unit,data,...(id?{id,rev}:{})});
    if(!active||!wizard.isConnected)return;
    saved=result;position.riskId=saved.id;
    const i=all.findIndex(r=>r.id===saved.id);
    if(i<0)all.unshift(saved);else all[i]=saved;
    if(v===version){dirty=false;ctx.mark(false)}
    status.textContent='Kaydedildi · Rev. '+saved.rev;note.textContent='';
    if(submit){active=false;start('Risk değerlendirmesi onaya gönderildi.');return}
   }catch(e){failed=true;note.textContent=e.message||'Kaydedilemedi. Yeniden deneyin.';status.textContent='Kayıt bekliyor.'}
   finally{
    busy=leave.disabled=wizard.inert=false;
    for(const b of bar.querySelectorAll('button'))b.disabled=false;
    if(!failed&&active&&version!==v&&valid()){clearTimeout(timer);timer=setTimeout(autoSave,900)}
   }
  }
  function paint(){
   stage.replaceChildren();bar.replaceChildren();note.textContent='';progress.value=step+1;
   el(stage,'h3',(step+1)+' / '+titles.length+' · '+titles[step]);
   if(step)el(stage,'p',[d.goal,d.processName,d.unitName,d.activityName].filter(Boolean).join(' → '),'m-info');
   const fields=box(stage,'m-fields');
   function text(key,title,hint){
    const t=el(el(fields,'label',title,'wide'),'textarea');t.setAttribute("aria-label",title);t.value=d[key]||'';t.placeholder=hint;t.maxLength=2000;
    t.oninput=()=>{d[key]=t.value;changed()};
   }
   if(step===0){
    select(fields,'Stratejik hedef',allowed.map(g=>[g.code,g.code+' · '+g.title]),d.goal,v=>{
     Object.assign(d,{goal:v,process:'',processName:'',unit:null,unitName:'',activity:null,activityName:''});changed();paint();
    }).disabled=!!saved;
    const processes=records.filter(r=>r.data.targets.includes(d.goal));
    select(fields,'Süreç',processes.map(r=>[r.process_id,r.data.ref+' · '+r.data.name]),d.process,v=>{
     Object.assign(d,{process:v,processName:process(v)?.name,unit:null,unitName:'',activity:null,activityName:''});changed();paint();
    });
    const p=process(d.process);
    select(fields,'Birim',people.filter(o=>p?.units.includes(o.key)).map(o=>[o.id,o.name]),d.unit,v=>{
     Object.assign(d,{unit:v===''?null:+v,unitName:v===''?'':unit(+v),activity:null,activityName:''});changed();paint();
    });
    const nodes=(p?.nodes||[]).filter(n=>n.k===1&&n.unit===people[d.unit]?.key);
    select(fields,'Faaliyet',nodes.map(n=>[n.id,n.label]),d.activity,v=>{
     d.activity=v===''?null:+v;d.activityName=nodes.find(n=>n.id===d.activity)?.label||'';changed();
    });
    if(d.goal)el(stage,'small',goals.find(g=>g.code===d.goal)?.kpi||'');
    if(d.goal&&!processes.length)el(stage,'p','Bu hedefe bağlı süreç bulunamadı.','m-note');
   }
   if(step===1){
    text('cause','Neden','Örneğin iş emri ve saha kaydının eşleştirilmemesi');
    text('risk','Risk olayı','Örneğin tamamlanmamış onarımın kapanmış görünmesi');
    text('impact','Hedefe olası etkisi','Örneğin tekrar iş maliyeti ve ulaşımda gecikme');
   }
   if(step===2||step===4){
    const after=step===4;
    el(fields,'small',after?'Yalnızca bugün işleyen kontrolleri dikkate alın.':'Kontrollerin bulunmadığını varsayın.','wide');
    const line=el(stage,'p','','m-info');
    const update=()=>{line.textContent='Olasılık × Etki · '+grade(scores(d)[after?1:0])};
    for(const [key,name,labels] of [[after?'residualProb':'prob','Olasılık',odds],[after?'residualSeverity':'severity','Etki',effects]]){
     select(fields,name,labels.map((t,i)=>[i+1,(i+1)+' · '+t]),d[key],v=>{d[key]=v?+v:null;changed();update()});
    }
    update();
   }
   if(step===3)text('controls','Mevcut kontroller ve kanıtları','Kim, hangi sıklıkta, hangi kayıt üzerinden kontrol ediyor? Kontrol yoksa belirtin.');
   if(step===5){
    select(fields,'Risk cevabı',responses.map(x=>[x,x]),d.response,v=>{d.response=v;changed()});
    el(stage,'p','Kabul edilen riskler için de en az bir izleme eylemi tanımlayın.');
    renderActions(box(stage,''),d.actions,{...ctx,unit:d.unit},()=>changed());
    if(ctx.ai)btn(stage,'TBBStr ile kontrol öner',()=>ctx.ai([d.goal,d.processName,d.unitName,d.activityName,d.risk,d.cause,d.impact,d.controls,'5018 kapsamında kontrol eylemi, çıktı ve gösterge öner.'].join(' · ').slice(0,2350)),'plain');
   }
   if(step===6)details(stage,d);
   if(step>0)btn(bar,'Önceki',()=>{step--;paint();changed()},'plain');
   btn(bar,'Taslağı kaydet',()=>save());
   if(step<6)btn(bar,'Sonraki',()=>{const error=problem(step);if(error){note.textContent=error;return}step++;paint();changed()});
   else btn(bar,'Onaya gönder',()=>save(true));
  }
  paint();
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
   const total=rows.reduce((s,r)=>s+r.data.actions.length,0);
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
    ['Eylemler',[['Hedef','Risk','Eylem','Sorumlu','İş birliği','Çıktı','Gösterge','Bitiş'],...filtered.flatMap(r=>r.data.actions.map(a=>[r.code,r.data.risk,a.text,unit(a.unit),(a.partners||[]).map(unit).join(', '),a.output,a.indicator,a.due]))]]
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
  if(target&&allowed.some(g=>g.code===target.code))edit(target);
  else if(position.riskId===''&&allowed.length||position.riskId===undefined&&allowed.some(g=>g.code===ctx.code))edit();
  else start();
 }else report();
}

