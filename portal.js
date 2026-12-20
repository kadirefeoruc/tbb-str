import {directory,deputies,allocation} from './directorates.js';
import {goals,objectives} from './plan-data.js';
import {examples,latest,measure,categories} from './flow-model.js';
import {draw} from './flow-drawing.js';

function el(parent,tag,text='',cls=''){
 const item=document.createElement(tag);
 item.className=cls;item.textContent=text;parent.append(item);return item;
}
function button(parent,label,fn,cls='plain'){
 const item=el(parent,'button',label,cls);
 item.type='button';item.onclick=fn;return item;
}
const box=(parent,cls='block')=>el(parent,'div','',cls);
const fmt=v=>Number(v).toLocaleString('tr-TR',{maximumFractionDigits:4});
const money=v=>fmt(v/1000000)+' mn TL';
const date=v=>v?new Date(v).toLocaleDateString('tr-TR'):'30.11.2026';
function stats(parent,items){
 const group=box(parent,'stats');
 for(const [label,value,note] of items){
  const b=box(group,'block');el(b,'span',label,'muted');el(b,'strong',value);el(b,'small',note);
 }
}
function meter(parent,label,value,detail){
 const line=box(parent,'meter');
 el(line,'span',label);el(line,'strong',detail);
 const bar=el(line,'progress');bar.max=100;bar.value=Math.max(0,Math.min(100,value));bar.setAttribute('aria-label',label);
}
function table(parent,headers,rows){
 const scroll=box(parent,'scroll');scroll.tabIndex=0;
 const t=el(scroll,'table');
 const header=t.createTHead().insertRow();
 for(const label of headers)el(header,'th',label).scope='col';
 const body=t.createTBody();
 for(const values of rows){
  const row=body.insertRow();
  for(const value of values){
   const cell=row.insertCell();
   if(typeof value==='function')value(cell);else cell.textContent=value;
  }
 }
}
function picker(parent,label,choices,value,onchange){
 const l=el(parent,'label',label+' '),s=el(l,'select');
 for(const [v,t] of choices)s.add(new Option(t,v));
 s.value=value;s.onchange=()=>onchange(s.value);
 return s;
}
function disclosure(parent,label){
 const d=el(parent,'details');el(d,'summary',label);return d;
}
export function createPortal(request){
 const root=document.querySelector('#portal'),nav=document.querySelector('#navigation'),notice=document.querySelector('#notice');
 const special=['flows','strategic-plan','user-admin'];
 let session,view,records,history,people,results,bridge,manager,ready,failed,editing,dirty,unitId,tab,period,track;
 const unitName=key=>people?.find(d=>d.key===key)?.name||key;
 const sum=key=>people.reduce((total,d)=>total+d[key],0);
 function canLeave(){
  return !(dirty||bridge?.dirty)||confirm('Kaydedilmemiş değişikliklerden vazgeçilsin mi?');
 }
 window.addEventListener('beforeunload',e=>{if(dirty||bridge?.dirty){e.preventDefault();e.returnValue=''}});
 function go(next,id=null,section='Genel bakış'){
  if(!canLeave())return;
  if(bridge?.dirty)bridge.reset?.();
  if(next!=='catalog')track='';
  dirty=editing=false;view=next;unitId=id;tab=section;render();window.scrollTo(0,0);
 }
 function render(){
  const pages=[['home','Genel bakış'],['org','Organizasyon'],['goals','Stratejik plan'],['program','Performans ve bütçe'],['catalog','Süreçler']];
  if(session)pages.push(['flows','Akış panosu'],['strategic-plan','Atölye'],['monthly','Aylık izleme']);
  else pages.push(['publicActions','Eylem planları']);
  if(manager)pages.push(['user-admin','Kullanıcılar']);
  nav.replaceChildren();
  for(const [key,title] of pages){
   const b=button(nav,title,()=>go(key));
   if(key===view)b.setAttribute('aria-current','page');
  }
  for(const key of special)document.getElementById(key).hidden=key!==view;
  root.replaceChildren();notice.replaceChildren();
  if(failed){
   el(notice,'span','Güncel kayıtlar alınamadı. Eğitim modeli gösteriliyor. ');
   button(notice,'Yeniden dene',()=>{if(canLeave()){dirty=editing=false;load(bridge)}});
  }
  if(!ready&&!special.includes(view)){el(root,'p','Belediye verileri yükleniyor.');return}
  if(view==='home')home();
  if(view==='org')unitId===null?org():profile(people[unitId]);
  if(view==='goals')strategy();
  if(view==='program')program();
  if(view==='catalog')catalog();
  if(view==='monthly'||view==='publicActions'){
   const host=box(root,'monthly-host');
   host.textContent='İzleme ekranı yükleniyor.';
   import('./monthly.js').then(module=>{
    if(!host.isConnected)return;
    host.replaceChildren();
    if(view==='monthly'&&session)module.monthly(host,request,session,people,records,manager,{
     unit:unitId,category:tab,approved:directory.map(d=>history.findLast(v=>v.approved&&v.unit_no===d.id))
    });
    else module.publicMonthly(host,request,people);
   }).catch(()=>{
    host.textContent='İzleme ekranı açılamadı. ';
    button(host,'Tekrar dene',render);
   });
  }
 }
 function heading(kicker,title,subtitle){
  el(root,'div',kicker,'kicker');el(root,'h1',title);if(subtitle)el(root,'p',subtitle,'muted');
 }
 function home(){
  const hero=box(root,'hero');
  el(hero,'div','2025 – 2029    /    EĞİTİM SENARYOSU','kicker');
  el(hero,'h1',session?'Çalışma alanım':'Belediye hizmetleri ve hedefler');
  el(hero,'p','32 mahalle · 248.600 kişi · 30 Kasım 2026');
  button(hero,session?'Atölyeye git →':'Stratejik planı incele →',()=>go(session?'strategic-plan':'goals'),'light');
  stats(root,[
   ['Stratejik hedef',goals.length,objectives.length+' stratejik amaç'],
   ['Süreç',records.length,categories.length+' süreç kategorisi'],
   ['Müdürlük',people.length,deputies.length+' başkan yardımcısı'],
   ['Program faaliyeti',people.flatMap(d=>d.activities).length,people.flatMap(d=>d.thresholds).length+' birim hedefi']
  ]);
  const grid=box(root,'two'),left=box(grid),right=box(grid);
  el(left,'h2','Stratejik hedefler');
  el(left,'p','Kasım 2026 · Temsili değerlerle yıllık hedefe ulaşan göstergeler','muted');
  for(const [i,name] of objectives.entries()){
   const group=goals.filter(g=>g.code.startsWith('H'+(i+1)+'.'));
   const met=group.filter(g=>g.lower?g.value<=g.annual[2026]:g.value>=g.annual[2026]).length;
   meter(left,name,100*met/group.length,met+' / '+group.length);
  }
  button(left,'Tüm hedefler →',()=>go('goals'));
  el(right,'h2','Bütçe gerçekleşmesi');
  el(right,'p','2026 gider bütçesi · Temsili dağılım','muted');
  const ratio=sum('budget')?sum('spent')/sum('budget')*100:0;
  const ring=box(right,'ring');ring.style.setProperty('--fill',ratio+'%');
  el(ring,'b','%'+fmt(+ratio.toFixed(1)));
  for(const [k,v] of [['Ödenek',sum('budget')],['Harcama',sum('spent')],['Bakiye',sum('budget')-sum('spent')]]){
   const r=box(right,'between');el(r,'span',k);el(r,'b',money(v));
  }
  button(right,'Müdürlük bütçeleri →',()=>go('program'));
 }
 function org(){
  heading('KURUMSAL YAPI','Organizasyon şeması','Görevleri, hizmetleri ve göstergeleri incelemek için bir müdürlük seçin.');
  const head=box(root,'chief');el(head,'b','Belediye Başkanı');el(head,'span','Doğrudan bağlı · İç Denetim Birimi');
  const columns=box(root,'treegrid');
  deputies.forEach((name,branch)=>{
   const col=box(columns);
   el(col,'small','Başkan Yardımcısı '+(branch+1),'kicker');el(col,'h3',name);
   for(const d of people.filter(d=>d.branch===branch)){
    const b=button(col,d.name,()=>go('org',d.id),'unitLink');
    el(b,'small',d.ref+'  ↗');
   }
  });
 }
 function budget(parent,d){
  const held=d.id===0?9400000:0;
  const remaining=d.budget-d.spent;
  meter(parent,'2026 harcama oranı',d.budget?100*d.spent/d.budget:0,money(d.spent)+' / '+money(d.budget));
  el(parent,'p','Bakiye '+money(remaining)+(held?' · Sözleşmeye bağlı '+money(held)+' · Serbest '+money(remaining-held)+' (B-08)':''));
 }
 function profile(d){
  button(root,'← Tüm müdürlükler',()=>go('org'));
  heading(d.ref+'   /   '+deputies[d.branch],d.name+' Müdürlüğü','İlk yayın 30.11.2026 · '+(d.revision?'Sürüm '+d.revision+' · '+date(d.recorded_at)+(d.approved?' · Yayımlandı':' · Taslak'):'Eğitim modeli'));
  if(editing)return editor(d);
  const linked=records.filter(r=>r.data.units.includes(d.key));
  const goalList=goals.filter(g=>linked.some(r=>r.data.targets.includes(g.code)));
  const tabs=box(root,'tabs');
  for(const label of ['Genel bakış','Görevler','Yönetmelik','Hedefler','Süreçler','Bütçe',...(session?['Birim planları']:[]),...(manager?['Yönetim']:[])]){
   button(tabs,label,()=>go('org',d.id,label),label===tab?'chosen':'plain');
  }
  if(tab==='Genel bakış'){
   stats(root,[['Ödenek',money(d.budget),'2026'],['Süreç',linked.length,'Sahip ve paydaş'],['Stratejik hedef',goalList.length,'Bağlı hedef'],['Birim hedefi',d.thresholds.length,'Performans programı']]);
   const card=box(root);el(card,'h2','Görev alanı');el(card,'p',d.mission);
   budget(card,d);
   if(session){el(card,'h3','Atölye incelemesi');el(card,'p',d.evidence)}
   unitPerformance(card,d);
  }
  if(tab==='Görevler'){
   const card=box(root);el(card,'h2',d.name+' Müdürü');
   el(card,'p','İş programını onaylar, görev dağılımını yapar ve hedef sapmalarını başkan yardımcısına raporlar.');
   const teams=box(card,'two');
   for(const team of d.teams.split('/')){
    const item=box(teams);el(item,'h3',team.trim()+' Şefliği');
    el(item,'p','Şef iş emirlerini dağıtır, teslimleri kontrol eder ve istisnaları müdüre iletir.');
   }
   el(card,'h3',d.role);el(card,'p',d.duty);
   if(session){el(card,'h3','Hassas görev önlemi');el(card,'p',d.sensitive)}
   documentRef(card,d,'GT');
   table(card,['Süreç','Müdürlüğün faaliyetleri'],linked.map(({data:p})=>[p.name,p.nodes.filter(n=>n.k===1&&n.unit===d.key).map(n=>n.label).join(' → ')]));
  }
  if(tab==='Yönetmelik'){
   const card=box(root);el(card,'h2','Görev ve çalışma yönetmeliği taslağı');
   const articles=[['Amaç ve kapsam',d.mission],['Dayanak','5393 sayılı Belediye Kanunu ve 5018 sayılı Kamu Mali Yönetimi ve Kontrol Kanunu.'],['Teşkilat',d.teams.split('/').join(' ve ')+' servisleri müdüre bağlıdır.'],['Görevler',d.role+' · '+d.duty],['İşleyiş','İş emirleri sorumlu personele iletilir. Şef sonucu dayanak belgeleriyle inceler. Müdür aylık performans ve harcama sonuçlarını değerlendirir.'],['Yürürlük ve yürütme','Yetkili organ kararı ve ilan sonrasında yürürlüğe girer. Hükümleri Belediye Başkanı yürütür.']];
   for(const [i,[name,text]] of articles.entries()){el(card,'h3','Madde '+(i+1)+' · '+name);el(card,'p',text)}
   documentRef(card,d,'YÖN');
  }
  if(tab==='Hedefler'){
   const summary=box(root);unitPerformance(summary,d);
   if(session)button(summary,'Aylık göstergeleri aç',()=>go('monthly',d.id,'plan'));
   goalTable(box(root),goalList);
  }
  if(tab==='Süreçler')for(const r of linked)service(root,r,d.key);
  if(tab==='Bütçe'){const card=box(root);budget(card,d);programRows(card,[d]);goalBudget(box(root),[d])}
  if(tab==='Birim planları'){
   for(const [title,code,action] of [['Birim iç kontrol uyum planı','İK',d.control],['Birim risk kontrol planı','RK',d.risk]]){
    const card=box(root);
    el(card,'h2',title);el(card,'small','Eğitim için örnek birim kaydı · İdare planına aktarılmadı.');
    table(card,['Eylem','Sorumlu','İzleme','Çıktı'],[[action,d.role,'Her ayın 5. günü',code==='İK'?'Kontrol tutanağı':'Yeniden kontrol formu']]);
    documentRef(card,d,code);
    button(card,'Aylık ilerlemeyi aç',()=>go('monthly',d.id,code==='İK'?'control':'risk'));
   }
  }
  if(tab==='Yönetim'){
   const card=box(root);el(card,'h2','Sürüm yönetimi');
   button(card,'Müdürlüğü düzenle',()=>{editing=true;render()},'primary');
   for(const row of [...history].reverse().filter(r=>r.unit_no===d.id)){
    const details=disclosure(card,'Sürüm '+row.revision+' · '+date(row.recorded_at)+(row.approved?' · Yayında / yayın geçmişi':' · Taslak'));
    for(const [key,label] of fields)el(details,'p',label+' · '+(key==='branch'?deputies[row.data.branch]:row.data[key]));
   }
  }
 }
 function documentRef(card,d,type){
  el(card,'small',type+'-'+d.ref+' · 30.11.2026 · Rev. '+(d.revision||0)+' · Güncelleme '+date(d.recorded_at));
 }
 function unitPerformance(parent,d){
  el(parent,'h3','Birim hedefleri · 2026');
  el(parent,'p','Sonuç, birim süre ve iş miktarı · Temsili program değerleri','muted');
  table(parent,['Süreç ve gösterge','Hedef','Ölçüm','Durum'],d.kpis.map(k=>{
   const r=records.find(row=>row.data.ref===k.ref);
   const m=r?.data.metrics.find(m=>+m.year===2026&&m.type===k.type&&m.unit===k.unit&&m.baseUnit===k.baseUnit&&m.step===3);
   const v=m?measure(m):'—';
   const suffix=' '+k.unit+(k.baseUnit&&k.unit!=='%'?'/'+k.baseUnit:'');
   return [c=>{el(c,'b',r?.data.name||'—');el(c,'small',m?.name||'Eşleşen ölçüm yok')},
    (k.lower?'≤ ':'≥ ')+fmt(k.target)+suffix,v==='—'?v:fmt(v)+suffix,
    v==='—'?'Veri yok':(k.lower?v<=k.target:v>=k.target)?'Ulaşıldı':'İzlenmeli'];
  }));
 }
 const fields=[['name','Müdürlük adı'],['branch','Bağlı başkan yardımcısı'],['teams','Şeflikler (/ ile ayırın)'],['role','Pozisyon'],['mission','Görev alanı'],['duty','Görev tanımı'],['budget','Ödenek (TL)'],['spent','Harcama (TL)'],['sensitive','Hassas görev'],['control','Birim uyum eylemi'],['risk','Birim risk eylemi']];
 function editor(d){
  const form=el(root,'form','','block editor');
  el(form,'h2','Müdürlük bilgileri');
  for(const [key,label] of fields){
   const l=el(form,'label',label);
   const input=el(l,key==='branch'?'select':['role','name','budget','spent','teams'].includes(key)?'input':'textarea');
   if(key==='branch')deputies.forEach((t,i)=>input.add(new Option(t,i)));
   if(['budget','spent'].includes(key)){input.type='number';input.min='0';input.max='99999999999';input.step='0.01'}
   input.name=key;input.value=d[key];input.required=true;
   if(input.type==='text'||input.type==='textarea')input.maxLength=input.type==='text'?100:1500;
  }
  const msg=el(form,'p');msg.setAttribute('role','status');
  const buttons=box(form,'tabs');
  const draft=el(buttons,'button','Taslağı kaydet');draft.value='draft';
  const publish=el(buttons,'button','Onayla ve yayımla');publish.value='publish';
  button(buttons,'Vazgeç',()=>go('org',d.id,'Yönetim'));
  form.oninput=()=>dirty=true;
  form.onsubmit=async e=>{
   e.preventDefault();
   if(form.inert)return;
   const data=Object.fromEntries(new FormData(form));
   for(const k of Object.keys(data)){
    data[k]=data[k].trim();
    if(!data[k]){msg.textContent='Boş alan bırakmayın.';return}
   }
   if(data.teams.split('/').some(t=>!t.trim())){msg.textContent='Şeflik adlarını kontrol edin.';return}
   if(people.some(u=>u.id!==d.id&&u.name.toLocaleLowerCase('tr')===data.name.toLocaleLowerCase('tr'))){msg.textContent='Bu müdürlük adı kullanımda.';return}
   for(const key of ['budget','spent','branch'])data[key]=+data[key];
   if(data.spent+(d.id===0?9400000:0)>data.budget){msg.textContent='Harcama ve taahhüt toplamı ödeneği aşamaz.';return}
   const approved=e.submitter?.value==='publish';
   if(approved&&!confirm('Ad, bağlılık, şeflikler, görev tanımı, pozisyon ve bütçe kamuya açılsın mı?'))return;
   const body={unit_no:d.id,revision:(d.revision||0)+1,approved,data};
   const current=bridge;
   form.inert=true;
   try{
    await request('/rest/v1/unit_versions',{method:'POST',token:session,body,prefer:'return=minimal'});
    if(current!==bridge)return;
    history.push({...body,recorded_at:new Date().toISOString()});merge();
    dirty=editing=false;render();notice.textContent=approved?'Yayın güncellendi.':'Taslak kaydedildi.';
   }catch{msg.textContent='Kayıt alınamadı. Sürüm çakışmasını veya bağlantıyı kontrol edin.'}
   finally{form.inert=false}
  };
 }
 function goalTable(parent,list){
  const annual=view!=='goals'||period==='model';
  table(parent,['Hedef ve gösterge',annual?'2026 hedefi':'Dönem hedefi',annual?'Temsili değer':'Yayımlanan','Değerlendirme'],list.map(g=>{
   const r=results.find(x=>x.code==='PG'+g.code.slice(1)+'.1'&&x.report_year+'-'+x.quarter===period);
   const target=annual?g.annual[2026]:r?.period_target,value=annual?g.value:r?.realized;
   const valueText=v=>v==null?'—':fmt(v)+' '+g.unit;
   return [cell=>{button(cell,g.code+' · '+g.title,()=>{track=g.code;go('catalog')});el(cell,'small',g.kpi)},
    valueText(target),valueText(value),value==null?'Yayımlanmadı':(g.lower?value<=target:value>=target)?'Ulaşıldı':'İzlenmeli'];
  }));
 }
 function strategy(){
  heading('2025 – 2029','Stratejik plan','Hedefi seçerek ilgili süreçlere ve görev alan müdürlüklere ulaşabilirsiniz.');
  const controls=box(root,'tabs');
  const periods=[...new Set(results.map(r=>r.report_year+'-'+r.quarter))].sort().reverse();
  picker(controls,'Dönem',[['model','2026 · Temsili izleme'],...periods.map(k=>[k,k.replace('-',' · ')+'. çeyrek'])],period,x=>{period=x;render()});
  if(!periods.length)el(controls,'small','Henüz yayımlanmış çeyrek sonucu yok.');
  for(const [i,o] of objectives.entries()){
   const card=box(root);el(card,'h2','A'+(i+1)+' · '+o);
   const list=goals.filter(g=>g.code.startsWith('H'+(i+1)+'.'));
   goalTable(card,list);
   const details=disclosure(card,'Yıllık hedef değerleri');
   table(details,['Kod',2025,2026,2027,2028,2029],list.map(g=>[g.code,...Object.values(g.annual).map(v=>fmt(v)+' '+g.unit)]));
  }
 }
 function programRows(parent,dirs){
  table(parent,['Müdürlük','Program faaliyetleri','Ödenek','Harcama','Bakiye'],dirs.map(d=>[
   c=>button(c,d.name,()=>go('org',d.id)),d.activities.join(' · '),money(d.budget),money(d.spent),money(d.budget-d.spent)]));
 }
 function goalBudget(parent,dirs){
  el(parent,'h2','Stratejik hedeflere göre bütçe');
  el(parent,'p','2026 eğitim dağılımı · Her sürecin payı ilk hedefinde bir kez sayılır. Sonraki akış değişiklikleri başlangıç dağılımını etkilemez.','muted');
  table(parent,['Hedef','Ödenek','Harcama','Gerçekleşme'],allocation(dirs).map(r=>[
   cell=>button(cell,r.code+' · '+goals.find(g=>g.code===r.code).title,()=>{track=r.code;go('catalog')}),
   money(r.budget),money(r.spent),r.budget?'%'+fmt(+(r.spent/r.budget*100).toFixed(1)):'—'
  ]));
 }
 function program(){
  heading('PERFORMANS PROGRAMI','Faaliyetler ve bütçe','2026 · 40 faaliyet, 48 birim hedefi · Temsili müdürlük dağılımı');
  stats(root,[['Ödenek',money(sum('budget')),'2026'],['Harcama',money(sum('spent')),'30 Kasım'],['Bakiye',money(sum('budget')-sum('spent')),'Taahhütler dâhil'],['Kapasite geliştirme','100 mn TL','2027 · Dağıtılmadı']]);
  const card=box(root);el(card,'h2','2026 müdürlükleri');programRows(card,people);
  goalBudget(box(root),people);
  const next=box(root);el(next,'h2','2027 · Kurumsal Kapasite Geliştirme');
  el(next,'p','İç kontrol ve risk kontrol eylemleri için ayrılan 100.000.000 TL program düzeyindedir. Birimlere ve alt programlara pay verilmedi.');
 }
 function service(parent,r,key){
  const p=r.data,details=disclosure(parent,p.ref+' · '+p.name+'   /   '+p.category);
  details.ontoggle=()=>{
   if(!details.open||details.childElementCount>1)return;
   el(details,'p','Süreç sahibi · '+unitName(p.owner)+'   /   '+p.targets.join(', ')+'   /   Sürüm '+r.revision+' · '+date(r.recorded_at));
   el(details,'small','Eğitim modeli · Sahada uygulandığına ilişkin kanıt oluşturmaz.');
   const tags=box(details,'tabs');
   for(const u of p.units)button(tags,unitName(u),()=>go('org',people.find(x=>x.key===u).id,'Süreçler'));
   if(session&&bridge.show)button(tags,'Akış panosunda aç ↗',()=>{go('flows');bridge.show(r.process_id)},'primary');
   const canvas=el(box(details,'diagram'),'canvas');canvas.setAttribute('aria-label',p.name+' akış şeması');
   draw(canvas,p,null,unitName);
   const steps=disclosure(details,'Faaliyet ve sorumluluk listesi');
   table(steps,['Adım','Müdürlük','Görevli'],p.nodes.filter(n=>![0,4].includes(n.k)).map(n=>[n.label,unitName(n.unit),n.k===2?'Şef':people.find(d=>d.key===n.unit)?.role]));
   el(details,'h3','Süreç ölçümleri');
   if(key&&key!==p.owner)el(details,'small','Gösterilen değerler ortak sürecin tamamına aittir.');
   table(details,['Dönem','Tür','Gösterge','Pay / toplam','İş miktarı','Değer'],p.metrics.map(m=>{
    const value=measure(m);
    return [m.year+(m.sample?' · Temsili':''),m.type,m.name,m.total===''?'—':fmt(m.total),m.base===''?'—':fmt(m.base)+' '+m.baseUnit,value==='—'?value:fmt(value)+' '+m.unit+(m.baseUnit&&m.unit!=='%'?'/'+m.baseUnit:'')];
   }));
  };
 }
 function catalog(){
  heading('SÜREÇ HARİTASI','Hizmetler ve iş akışları','Hedef → Süreç → Birim → Faaliyet · Temsili eğitim modeli');
  const controls=box(root,'filters');
  let unit='',category='';
  picker(controls,'Hedef',[['','Tümü'],...goals.map(g=>[g.code,g.code+' · '+g.title])],track,x=>{track=x;list()});
  picker(controls,'Birim',[['','Tümü'],...people.map(d=>[d.key,d.name])],unit,x=>{unit=x;list()});
  picker(controls,'Kategori',[['','Tümü'],...categories.map(c=>[c,c])],category,x=>{category=x;list()});
  const search=el(controls,'input');search.placeholder='Süreç ara';search.type='search';search.setAttribute('aria-label','Süreç ara');search.oninput=list;
  const content=box(root);
  function list(){
   content.replaceChildren();
   const rows=records.filter(({data:p})=>(!track||p.targets.includes(track))&&(!unit||p.units.includes(unit))&&(!category||category===p.category)&&(p.ref+' '+p.name).toLocaleLowerCase('tr').includes(search.value.toLocaleLowerCase('tr').trim()));
   el(content,'h2',rows.length+' süreç');
   for(const r of rows)service(content,r,unit);
  }
  list();
 }
 function merge(){
  people=directory.map(d=>{
   const r=history.filter(h=>h.unit_no===d.id).at(-1);
   return r?{...d,...r.data,id:d.id,key:d.key,ref:d.ref,revision:r.revision,approved:r.approved??true,recorded_at:r.recorded_at}:d;
  });
 }
 async function load(current){
  ready=failed=false;render();
  try{
   const [rows,pub,published]=await Promise.all([
    session?request('/rest/v1/unit_versions?select=unit_no,revision,recorded_at,data,approved&order=revision.asc,unit_no.asc',{token:session}):request('/rest/v1/rpc/published_units'),
    request('/rest/v1/rpc/published_results'),
    session?[]:request('/rest/v1/rpc/published_flows')
   ]);
   if(current!==bridge)return;
   history=rows;results=pub;if(!session)records=latest(published);merge();
  }catch{if(current!==bridge)return;failed=true}
  ready=true;render();
 }
 document.addEventListener('result-published',e=>{
  if(manager){
   results=results.filter(r=>r.code!==e.detail.code||r.quarter!==e.detail.quarter||r.report_year!==e.detail.report_year);
   results.push(e.detail);
   period=e.detail.report_year+'-'+e.detail.quarter;
   if(view==='goals')render();
  }
 });
 function start(member,token){
  session=token;manager=member?.role==='manager';
  unitId=null;editing=dirty=false;view='home';track='';period='model';
  records=examples();history=[];people=directory;results=[];
  const current={context:()=>({people,records,view,unitId,track,flow:view==="flows"?current.flow:null}),name:unitName,refresh(rows){if(current===bridge){records=rows;if(ready&&!editing&&view!=='monthly'&&!special.includes(view))render()}}};
  bridge=current;load(current);return current;
 }
 document.querySelector('#home').onclick=()=>go('home');
 return {start,canLeave,home:()=>go('home')};
}
