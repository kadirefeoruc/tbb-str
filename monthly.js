import {baseItems,areas,labels,modes,offices,available,value,deviation,assessment,validateEntry,aggregate,stateAt,totals,windowFor,planMonths,round} from './monthly-model.js?v=olcu33';
import {conditions} from './conditions.js';
import {goals} from './plan-data.js';
import {exportTables} from './monthly-export.js?v=rap40';

const monthNames='Ocak Şubat Mart Nisan Mayıs Haziran Temmuz Ağustos Eylül Ekim Kasım Aralık'.split(' ');
const stamp=t=>new Date(t).toLocaleString('tr-TR',{timeZone:'Europe/Istanbul',dateStyle:'short',timeStyle:'short'});
const fmt=v=>v==null||v===''?'—':Number(v).toLocaleString('tr-TR',{maximumFractionDigits:4});
const pct=(n,d)=>d?'%'+fmt(Math.round(n/d*1000)/10):'—';
const pad=n=>String(n).padStart(2,'0');
const dateTR=t=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Istanbul'}).format(t);
const effect={'':'Değerlendirilmedi',effective:'Etkili',partial:'Kısmen etkili',ineffective:'Etkisiz'};
function el(parent,tag,text='',cls=''){
 const item=document.createElement(tag);item.className=cls;item.textContent=text;parent.append(item);return item;
}
const div=(p,c='block')=>el(p,'div','',c);
function btn(p,t,f,c='primary'){
 const b=el(p,'button',t,c);b.type='button';b.onclick=f;return b;
}
function select(p,title,options,val,fn){
 const l=el(p,'label',title);
 const s=el(l,'select');
 for(const [key,label] of Array.isArray(options)?options:Object.entries(options))s.add(new Option(label,key));
 if(val!=null)s.value=val;
 if(fn)s.onchange=()=>fn(s.value);
 return s;
}
function field(p,label,key,v='',type='text'){
 const l=el(p,'label',label);const n=el(l,type==='textarea'?'textarea':'input');
 if(type!=='textarea')n.type=type;
 if(type==='number'){n.step='any';n.min='0'}else n.maxLength=1500;
 n.name=key;n.value=v??'';return n;
}
function grid(p,cols,rows){
 const box=div(p,'scroll'),t=el(box,'table'),head=t.createTHead().insertRow();
 box.tabIndex=0;
 for(const col of cols)el(head,'th',col).scope='col';
 const tb=t.createTBody();
 for(const row of rows){
  const tr=tb.insertRow();
  for(const v of row){const td=tr.insertCell();if(typeof v==='function')v(td);else td.textContent=v??'—'}
 }
 if(!rows.length)el(box,'p','Bu görünümde kayıt bulunmuyor.','muted');
 return t;
}
function badge(p,s){return el(p,'span',labels[s]||s||'Girilmedi','m-state m-'+(s||'empty'))}
function cards(p,rows){
 const group=div(p,'stats');
 for(const [title,v,note] of rows){const c=div(group);el(c,'span',title);el(c,'strong',v);el(c,'small',note)}
}
function facts(p,i){
 el(p,'small',[i.code,i.type,i.condition,i.process,i.goals?.join(' · '),i.example?'Eğitim örneği':''].filter(Boolean).join('  /  '));
 el(p,'h3',i.name);
 if(i.proof)el(p,'p','Doğrulama kaydı · '+i.proof);
 if(i.condition)el(p,'p',conditions[i.condition]);
 if(i.risk)el(p,'p','Risk · '+i.risk);
 if(i.source)el(p,'small','Kaynak · '+i.source);
}
function notice(p){const n=el(p,'p','','m-note');n.setAttribute('role','status');return n}
const roleCards=[
 ['Üst yönetici','11','İç kontrol sisteminin kurulmasını sağlar, işleyişini izler ve gerekli tedbirleri alır.'],
 ['Harcama yetkilisi','12, 19, 20 ve 22','Birimde uyumu sağlar. Birim uyum ve risk kontrol eylemlerini uygulatır, izler ve sonuçlarını bildirir.'],
 ['Diğer yöneticiler ve personel','13','Kendi görev alanındaki kontrolleri uygular, eksiklikleri bildirir ve iyileştirmeye katılır.'],
 ['Malî hizmetler birim yöneticisi','14 ve 21','Uyum çalışmalarını yönlendirir, koordine eder ve izler. İdare planlarının hazırlanmasını ve raporlanmasını koordine eder.'],
 ['Muhasebe yetkilisi','15','Muhasebe kayıtlarının usulüne uygun, saydam ve erişilebilir tutulmasından sorumludur.'],
 ['İç denetçiler','16','İç kontrol sistemini bağımsız olarak denetler ve üst yöneticiye raporlar. İşlem onay zincirinde görev almaz.'],
 ['İç Kontrol İzleme ve Yönlendirme Kurulu','17 ve 21','Çalışmaları izler, yönlendirir ve idare planlarına yönelik önerileri değerlendirir.'],
 ['İç kontrol ve risk koordinatörü','19 ve 20','Harcama yetkilisinin görevlendirdiği kişi, alt birim yöneticileri ve personelin katılımıyla her iki birim planının hazırlığını koordine eder.']
];

export async function publicMonthly(parent,request,people,initialArea,sample=[],refreshState={}){
 const root=div(parent,'monthly');
 el(root,'h1','Eylem planları');
 el(root,'p','Yayımlanan eylemlerin ay sonu ilerlemesi gösterilir. Yayın bulunmayan planlar için eğitim örneği ayrıca belirtilir.','muted');
 try{
  const rows=await request('/rest/v1/rpc/str_monthly_public');
  let area=(refreshState.publicArea??initialArea)==='risk'?'risk':'control',period=refreshState.publicPeriod||'';
  function paint(){
   body.replaceChildren();const tabs=div(body,'tabs');
   for(const k of ['control','risk'])btn(tabs,areas[k],()=>{area=k;period='';paint()},area===k?'chosen':'plain');
   const latest=rows.filter(r=>r.area===area);
   const periods=[...new Set(latest.map(r=>r.period))].sort().reverse();
   if(!periods.includes(period))period=periods[0]||'';
   Object.assign(refreshState,{publicArea:area,publicPeriod:period});
   const percent=n=>'%'+fmt(+n.toFixed(1));
   if(!latest.length){
    el(body,'p','Bu plan için yayımlanmış aylık sonuç bulunmuyor.');
    const demo=sample.filter(r=>r.area===area);
    if(demo.length){
     el(body,'h3','2026 · Temsili ortalama ilerleme '+percent(demo.reduce((s,r)=>s+r.score,0)/demo.length));
     grid(body,['Müdürlük','Örnek eylem','İlerleme'],demo.map(r=>[people[r.id].name,people[r.id][area],percent(r.score)]));
    }
    return;
   }
   select(tabs,'Dönem',periods.map(x=>[x,x]),period,x=>{period=x;paint()});
   const current=latest.filter(r=>r.period===period),total=current.reduce((s,r)=>s+Number(r.published),0);
   if(total)el(body,'h3','Ortalama ilerleme '+percent(current.reduce((s,r)=>s+r.average_progress*r.published,0)/total));
   grid(body,['Müdürlük','Yayımlanan eylem','Ortalama ilerleme'],current.map(r=>[people[r.unit].name,r.published,percent(+r.average_progress)]));
  }
  const body=div(root);paint();
 }catch{el(root,'p','Yayın bilgilerine erişilemedi.');btn(root,'Tekrar dene',()=>{root.remove();publicMonthly(parent,request,people,initialArea,sample,refreshState)});return false}
}
export function monthly(parent,request,token,people,processes,isManager,initial={}){
 const root=div(parent,'monthly');
 // Reuse only the current screen's choices. Real records and permissions are fetched again.
 const cache=initial.refreshState||{},saved=cache.monthly,steps=saved?.steps||[];
 function remember(){steps.push({page,category,filter,search,y:window.scrollY});if(steps.length>40)steps.shift()}
 initial.onBack?.(()=>{
  if(!steps.length||!state)return false;
  const prev=steps.pop();({page,category,filter,search}=prev);paint();window.scrollTo(0,prev.y);return true;
 });
 let page=initial.page||'entries',unit=initial.unit??null,category=Object.hasOwn(areas,initial.category)?initial.category:'plan',state,items,snapshot,users=[],version=0,loading=false;
 const nowM=new Date(dateTR(new Date())+'T00:00:00Z');nowM.setUTCDate(1);nowM.setUTCMonth(nowM.getUTCMonth()-1);
 let period=nowM.toISOString().slice(0,7),demo=false,role='entry',day='2',local=[],sampleTime,clock=0,filter='',reportSpan=1,search='';
 if(saved)({page,unit,category,period,demo,role,day,local,filter,reportSpan,search}=saved);
 let transfer=!saved&&isManager&&initial.page==='planning'?initial.transfer:null;
 function saveView(){
  cache.monthly={page,unit,category,period,demo,role,day,local,filter,reportSpan,search,steps};
 }
 if(transfer){
  const due=transfer.action?.due?.slice(0,7);
  if(/^202[5-9]-(0[1-9]|1[0-2])$/.test(due))period=due;
 }
 const serverNow=()=>demo?sampleTime:Date.now()+clock;
 const year=()=>period.slice(0,4);
 const rpc=(cmd,p)=>request('/rest/v1/rpc/str_monthly',{method:'POST',token,body:{cmd,p}});
 const mine=(d,u=unit)=>state.mine.some(j=>j.duty===d&&(j.unit===u||j.unit===-1));
 const get=(i)=>snapshot.get(i.unit+'/'+i.code);
 const extra=u=>snapshot.get(u+'/@time');
 const time=u=>windowFor(period,serverNow(),extra(u),state.deadlines?.[period]);
 const plan=i=>state.events.findLast(e=>e.period===year()&&e.action==='plan'&&e.code===i.code)?.data;
 const target=i=>plan(i)?.values[Number(period.slice(5))-1];
 const unitItems=u=>items.filter(i=>i.unit===u&&available(i,period));
 const name=u=>people[u]?.name||'İdare';
 function pop(parent,title){
  const dialog=el(parent,'dialog','','m-pop'),head=div(dialog,'between');
  el(head,'h2',title);
  let dirty=false;
  function mark(value){
   if(dirty===value)return;
   dirty=value;
   if(root.isConnected)initial.mark?.(dirty);
  }
  function leave(){
   if(loading||dirty&&!confirm('Kaydedilmemiş değişikliklerden vazgeçilsin mi?'))return false;
   mark(false);return true;
  }
  btn(head,'Kapat',()=>{if(leave())dialog.close()},'plain');
  dialog.oncancel=e=>{if(!leave())e.preventDefault()};
  dialog.onclose=()=>{mark(false);dialog.remove()};
  dialog.showModal();
  // Capture prefilled values once every field has been created. Search and report filters stay clean.
  const values=()=>JSON.stringify([...dialog.querySelectorAll('input,textarea,select')].map(n=>[n.value,n.validity.badInput]));
  let baseline;
  queueMicrotask(()=>{if(dialog.open&&!dirty)baseline=values()});
  dialog.oninput=dialog.onchange=()=>mark(values()!==baseline);
  return dialog;
 }
 function demoState(){
  const ids=people.map(p=>p.id);
  const start=windowFor(period,0).start;
  sampleTime=start+(Number(day)-1)*86400000+10*3600000;
  return {admin:false,units:['entry','director'].includes(role)?[unit??0]:ids,events:local,jobs:[],mine:[{unit:['entry','director'].includes(role)?unit??0:-1,duty:role}],custom:[]};
 }
 async function refresh(success=''){
  if(!root.isConnected)return;
  saveView();
  const id=++version;
  root.replaceChildren();el(root,'p','Aylık izleme yükleniyor.');
  try{
   const data=demo?demoState():await rpc('read',{year:year()});
   if(id!==version||!root.isConnected)return;
   if(!demo&&!Number.isFinite(Date.parse(data.deadlines?.[period])))throw Error('Takvim bilgisi eksik');
   state=data;
   if(!demo)clock=Date.parse(data.now)-Date.now();
   if(!state.units.includes(unit)){
    if(unit!==null&&state.units.length)success='Seçilen müdürlük için erişiminiz yok. Yetkili olduğunuz müdürlük gösteriliyor.';
    unit=state.units[0]??null;
   }
   snapshot=stateAt(state.events,period);
   items=baseItems.map(i=>{
    if(demo||!i.example)return i;
    const current=initial.approved?.[i.unit];
    if(!current)return i;
    return {...i,name:current.data[i.area]||i.name,source:'Onaylı birim planı · Rev. '+current.revision};
   }).concat(state.custom);
   paint(success);
  }catch(error){
   root.replaceChildren();el(root,'p','Aylık kayıtlar yüklenemedi. Bağlantınızı ve oturumunuzu kontrol edin.');
   btn(root,'Yeniden dene',()=>refresh());
   if(isManager&&!demo)btn(root,'Gösterim modunu aç',()=>toggleDemo());
   console.error('Aylık izleme',error.message);return false;
  }
 }
 function toggleDemo(){
  steps.length=0;demo=!demo;local=[];unit=0;page='entries';category='plan';role='entry';day='2';period=demo?'2026-11':nowM.toISOString().slice(0,7);filter='';search='';refresh();
 }
 async function send(cmd,p,note){
  if(loading)return;loading=true;
  const wrap=note.closest('dialog')||root;wrap.inert=true;
  try{
   if(demo){
    if(!['submit','draft','return','approve','accept','ask','deny','grant'].includes(cmd))throw Error();
    const old=snapshot.get(p.unit+'/'+p.code);
    const data=p.data||{...old?.data,...(cmd==='return'?{review:p.note}:{note:p.note})};
    local.push({id:local.length+1,period,unit:p.unit,code:p.code||'@time',action:cmd,data,actor:offices[role],at:new Date(sampleTime).toISOString()});
   }else await rpc(cmd,p);
   if(!root.isConnected)return;
   initial.mark?.(false);
   if(cmd==='new'&&p.item.workspace){
    period=p.item.start;
    await refresh('Eylem tanımı kaydedildi. Hedefleri belirlemek için Aylık dağılım düğmesini seçin.');
   }else await refresh(({draft:'Taslak kaydedildi.',submit:'Müdür onayına gönderildi.',approve:'Strateji incelemesine gönderildi.',accept:'Kayıt kesinleşti.',grant:'24 saatlik ek süre başladı.',publish:'Eylem özeti yayımlandı.'})[cmd]||'İşlem kaydedildi.');
  }catch{
   note.textContent=cmd==='new'?'Tanım kaydedilemedi. Kodu, tarihleri ve yetkinizi kontrol edin. Daha önce aktarılan eylem için listeyi yenileyin.':'İşlem kaydedilemedi. Süreyi, yetkinizi ve kayıt sürümünü kontrol edin. Aynı göreve çakışan yetki verilemez.';
  }finally{loading=false;wrap.inert=false}
 }
 function paint(success){
  saveView();
  root.replaceChildren();
  const top=div(root,'m-header');
  const title=div(top,'m-title');
  el(title,'div','TBB STR  /  '+(demo?'EĞİTİM GÖSTERİMİ':'BİRİM İZLEME'),'kicker');
  el(title,'h1','Aylık izleme');
  const tools=div(top,'m-tools');
  if(!demo){
   const y=select(tools,'Yıl',[2025,2026,2027,2028,2029].map(y=>[y,y]),year(),v=>{period=v+period.slice(4);refresh()});
   y.name='monthYear';
   select(tools,'Rapor ayı',monthNames.map((m,i)=>[pad(i+1),m]),period.slice(5),m=>{period=year()+'-'+m;refresh()}).name='reportMonth';
  }
  if(state.units.length)select(tools,'Müdürlük',(demo?people.map(d=>d.id):state.units).map(id=>[id,name(id)]),unit,x=>{unit=+x;filter='';search='';if(demo)refresh();else paint()});
  btn(tools,'Yenile',()=>refresh(),'plain');
  if(isManager)btn(tools,demo?'Gösterimi kapat':'Gösterim modu',toggleDemo,'plain');
  if(demo){
   const b=div(root,'m-sample m-demo');el(b,'b','Kasım 2026 · Deneme kayıtları bu ekrandan çıkınca silinir.');
   const row=div(b,'m-tools');
   select(row,'Rolü canlandır',offices,role,v=>{role=v;filter='';search='';page='entries';refresh()});
   select(row,'Takvim',[['2','2 Aralık · Açık'],['7','7 Aralık · İlk iş günü'],['8','8 Aralık · Süre sonrası'],['9','9 Aralık · Bir gün sonra']],day,v=>{day=v;refresh()});
  }
  if(success)el(root,'p',success,'m-good').setAttribute('role','status');
  if(!state.units.length){el(root,'p','Bu hesap için etkin aylık izleme görevi yok. Atölye ve diğer çalışmalarınıza ana menüden ulaşabilirsiniz.','block');return}
  const pages={entries:'Aylık kayıtlar',queue:'Onay kutusu',time:'Ek süre',report:'Yönetim raporları'};
  if(state.admin)Object.assign(pages,{planning:'Hedef ve eylem tanımları',roles:'Kurumsal görevler'});
  if(!Object.hasOwn(pages,page)){page='entries';filter=search='';saveView()}
  root.dataset.monthPage=page;
  const tabs=div(root,'tabs m-nav');
  for(const [key,title] of Object.entries(pages))btn(tabs,title,()=>{if(page!==key)remember();page=key;filter='';search='';paint()},key===page?'chosen':'plain');
  if(page==='roles')return rolesPage();
  if(page==='report')return reports();
  if(page==='time')return extensions();
  if(page==='queue')return queue();
  const t=time(unit),list=unitItems(unit);
  const strip=div(root,'m-info');
  el(strip,'strong',name(unit)+' · '+period+' · '+t.state);
  el(strip,'small','Birim girişi ve müdür onayı · '+stamp(t.start)+' – '+stamp(t.end-60000)+' (Türkiye saati)'+(t.extended?' · Tatil nedeniyle ilk iş günü sonuna uzatıldı.':'')+(t.until?' · Ek süre bitişi '+stamp(t.until):''));
  if(t.state==='Kilitli'&&mine('director')&&!extra(unit))btn(strip,'Ek süre talebine git',()=>{remember();page='time';paint()},'plain');
  const cat=div(root,'m-areas');
  for(const [key,label] of Object.entries(areas)){
   const stats=totals(list.filter(i=>i.area===key),snapshot);
   const b=btn(cat,label,()=>{if(category!==key)remember();category=key;filter='';search='';paint()},category===key?'selected':'');
   el(b,'strong',stats.filled+' / '+stats.count);el(b,'small',stats.final+' kesinleşen · '+stats.returned+' iade');
  }
  const rows=list.filter(i=>i.area===category);
  if(category==='plan'&&year()==='2026'){
   const main=list.filter(i=>i.primary);
   if(main.length){
    const block=div(root);
    el(block,'h3','Birim performans hedefleri · 2026');
    el(block,'p','SÜ kodlu hedefler süreç kaydını kullanır. Aynı ölçüm için ikinci bir giriş gerekmez. Tüm program kayıtları aşağıda listelenir.','muted');
    grid(block,['Gösterge','Yıllık hedef','Dönem değeri','İşlem'],main.sort((a,b)=>a.process.localeCompare(b.process)).map(i=>[
     i.code+' · '+i.name,fmt(plan(i)?.annual??i.annual[2026])+' '+i.measure,fmt(value(i.mode,get(i)?.data)),
     c=>btn(c,page==='planning'?'Hedefi planla':'Ölçüm kaydını aç',()=>page==='planning'?distribute(i):detail(i),'plain')]));
   }
  }
  if(page==='planning')return planning(rows);
  const card=div(root),head=div(card,'m-tools');
  const input=field(head,'Ara','search',search,'search');input.placeholder='Kod, hedef veya faaliyet';
  const output=div(card,'m-list');
  select(head,'Durum',{ '':'Tümü',empty:'Girilmedi',draft:'Taslak',submit:labels.submit,approve:labels.approve,return:'İade',accept:'Kesinleşti',publish:'Yayımlandı'},filter,v=>{filter=v;show()});
  input.oninput=()=>{search=input.value;show()};
  if(!mine('entry')&&!mine('director'))el(head,'small','İnceleme görünümü');
  function show(){
   saveView();
   output.replaceChildren();
   const subset=rows.filter(i=>(!filter||(get(i)?.action||'empty')===filter)&&[i.code,i.name,i.process,i.condition,...(i.goals||[])].join(' ').toLocaleLowerCase('tr').includes(search.trim().toLocaleLowerCase('tr')));
   grid(output,['Gösterge veya eylem','Hedef','Gerçekleşme','Sapma','Durum','İşlem'],subset.map(i=>{
    const e=get(i),v=e?.data;
    return [c=>{el(c,'small',i.code+' · '+i.measure);el(c,'b',v?.itemName||i.name);if(i.example)el(c,'small','Eğitim örneği')},fmt(v?.target??target(i)),fmt(value(i.mode,v)),fmt(deviation(i,v)),c=>badge(c,e?.action),c=>btn(c,t.open&&mine('entry')&&(!e||['draft','return'].includes(e.action))?'Veri gir':'İncele',()=>detail(i),'plain')];
   }));
  }
  show();
 }
 function detail(i){
  const e=get(i),v=e?.data||{},t=time(i.unit);
  const write=mine('entry',i.unit)&&t.open&&(!e||['draft','return'].includes(e.action));
  if(v.itemName)i={...i,name:v.itemName,source:v.itemSource};
  const d=pop(root,name(i.unit)+' · '+period);
  facts(d,i);
  el(d,'p',[modes[i.mode],i.measure==='%'?'':i.measure,i.lower?'Düşük değer daha iyi':'',i.annual?.[year()]!=null?'Yıllık hedef '+fmt(i.annual[year()]):'',i.reference!=null?'2026 örnek ölçümü '+fmt(i.reference):''].filter(Boolean).join(' · '),'muted');
  if(v.review)el(d,'p','İade gerekçesi · '+v.review,'m-sample');
  const form=el(d,'form','','m-fields');
  const fields={};
  const add=(k,label,type='textarea',defaultValue)=>fields[k]=field(form,label,k,v[k]??defaultValue??'',type);
  const targetField=add('target','Dönem hedefi ('+i.measure+')','number',target(i));targetField.readOnly=target(i)!=null;
  add('amount',i.mode==='percent'?'Uygun iş sayısı / pay':i.mode==='rate'?'Toplam süre veya tutar':i.mode==='progress'?'Ay sonu ilerlemesi (%)':'Gerçekleşen değer','number');
  if(['percent','rate'].includes(i.mode))add('base','Payda · '+(i.base||'Toplam iş miktarı'),'number');
  const score=el(form,'output','','m-info wide');
  if(i.mode==='progress'){
   add('work','Yapılan çalışma ve çıktı');
   fields.effect=select(form,'Eylemin etkinliği',effect,v.effect||'');
  }
  if(i.area==='risk'){add('before','Önceki artık risk puanı','number');add('after','Güncel artık risk puanı','number')}
  add('proof','Kanıt belgesi · Referans ve tarih','text');
  add('reason','Sapma gerekçesi');
  add('correction','Düzeltici faaliyet');
  add('notes','Ek açıklama');
  for(const n of Object.values(fields))n.disabled=!write;
  const read=()=>Object.fromEntries(Object.entries(fields).map(([k,n])=>[k,n.type==='number'&&n.value!==''?+n.value:n.value.trim()]));
  const update=()=>{
   const data=read();
   score.textContent='Gerçekleşme '+fmt(value(i.mode,data))+' · Sapma '+fmt(deviation(i,data))+' · '+assessment(i,data);
   if(i.area==='risk'&&data.amount===100&&data.after!==''&&data.before!==''&&data.after>=data.before)score.textContent+=' · Kontrolün etkisini yeniden inceleyin.';
  };
  form.onsubmit=ev=>ev.preventDefault();form.oninput=update;update();
  const tools=div(d,'tabs'),msg=notice(d);
  const act=(cmd,extra={})=>send(cmd,{unit:i.unit,period,code:i.code,version:e?.id||0,...extra},msg);
  if(write)for(const [cmd,label] of [['draft','Taslağı kaydet'],['submit','Müdür onayına gönder']])btn(tools,label,()=>{
   if(!form.reportValidity())return;
   const data=read();
   if(i.example){data.itemName=i.name;data.itemSource=i.source||'Eğitim örneği'}
   msg.textContent=validateEntry(i,data,cmd==='submit');
   if(!msg.textContent)act(cmd,{data});
  },cmd==='submit'?'primary':'plain');
  const director=e?.action==='submit'&&mine('director',i.unit)&&t.open;
  const strategy=e?.action==='approve'&&mine('strategy',i.unit);
  if(director||strategy){
   const reason=field(d,'İade gerekçesi','returnNote','','textarea');
   btn(tools,director?'Onayla ve stratejiye ilet':'Kesinleştir',()=>act(director?'approve':'accept'));
   btn(tools,'İade et',()=>reason.value.trim()?act('return',{note:reason.value.trim()}):msg.textContent='İade gerekçesini yazın.','plain');
  }
  if(e?.action==='accept'&&state.admin)btn(tools,'Kamuya yayımla',()=>{if(confirm(i.mode==='progress'?'Aylık eylem sayısı ve ilerleme ortalamasına bu kayıt eklensin mi?':'Bu gösterge kamuya açık hedefe ulaşma istatistiğine eklensin mi?'))act('publish')});
  if(!write&&!t.open)el(d,'small','Birim işlem süresi kapalı. Strateji, kendisine iletilen kayıtları inceleyebilir.');
  history(d,state.events.filter(x=>x.period===period&&x.code===i.code));
 }
 function history(parent,events){
  if(!events.length)return;
  const section=el(parent,'details');el(section,'summary','İşlem geçmişi ('+events.length+')');
  grid(section,['Tarih','Kullanıcı','İşlem','Birim','Açıklama'],events.slice().reverse().map(e=>[stamp(e.at),e.actor,labels[e.action]||e.action,name(e.unit),[offices[e.code],e.data.review||e.data.note||e.data.mandate||e.data.reason].filter(Boolean).join(' · ')||'—']));
 }
 function queue(){
  const card=div(root);
  el(card,'h2','Karar bekleyen kayıtlar · '+period);
  el(card,'p','Müdür onayından sonra kayıt strateji incelemesine geçer.','muted');
  const list=items.filter(i=>{
   const action=get(i)?.action;
   return (action==='submit'&&(state.admin||mine('director',i.unit)))||(action==='approve'&&(state.admin||mine('strategy')))||(action==='accept'&&state.admin);
  });
  grid(card,['Müdürlük','Kayıt','Gerçekleşme','Durum',''],list.map(i=>[name(i.unit),i.code+' · '+i.name,fmt(value(i.mode,get(i).data))+' '+i.measure,c=>badge(c,get(i).action),c=>btn(c,'İncele',()=>detail(i),'plain')]));
 }
 function extensions(){
  const card=div(root);
  el(card,'h2','Başkanlık ek süre işlemleri · '+period);
  el(card,'p','Ayın 5’i tatile rastlarsa süre izleyen ilk tam iş günü sonunda kapanır. Müdür, süresi geçen dönem için gerekçeli talepte bulunabilir. Başkanın sistem içi onayıyla yalnızca o müdürlüğün o ayı 24 saat açılır. Aynı dönem için ikinci talep alınmaz.');
  grid(card,['Müdürlük','Takvim','Talep veya karar','Bitiş','İşlem'],state.units.map(u=>{
   const t=time(u),e=extra(u);
   return [name(u),t.state,labels[e?.action]||'Talep yok',t.until?stamp(t.until):'—',c=>btn(c,'İncele',()=>extensionDialog(u),'plain')];
  }));
  history(card,state.events.filter(e=>e.code==='@time'&&e.period===period));
 }
 function extensionDialog(u){
  const t=time(u),e=extra(u),d=pop(root,name(u)+' · '+period);
  const all=state.events.filter(x=>x.period===period&&x.unit===u&&x.code==='@time');
  const s=totals(unitItems(u),snapshot);
  el(d,'p',s.count+' kayıt · '+s.filled+' giriş · '+s.review+' stratejide · '+s.final+' kesinleşti');
  if(all.length)el(d,'p','Talep · '+all[0].data.note);
  if(t.until)el(d,'p','Ek süre bitişi · '+stamp(t.until));
  const requestable=mine('director',u)&&t.state==='Kilitli'&&!e;
  if(requestable||(mine('president')&&!state.admin&&e?.action==='ask')){
   const note=field(d,'Gerekçe','note','','textarea'),tools=div(d,'tabs'),msg=notice(d);
   const act=cmd=>{
    if(!note.value.trim()&&cmd!=='grant'){msg.textContent='Gerekçe yazın.';return}
    if(cmd==='grant'&&!confirm('Bu birime şimdi 24 saat ek süre verilsin mi?'))return;
    send(cmd,{period,unit:u,note:note.value.trim()},msg);
   };
   if(requestable)btn(tools,'Başkana gönder',()=>act('ask'));
   else{btn(tools,'24 saat ek süre ver',()=>act('grant'));btn(tools,'Reddet',()=>act('deny'),'plain')}
  }else el(d,'p','Bu kayıt için yapabileceğiniz yeni işlem bulunmuyor.');
  history(d,all);
 }
 function planning(rows){
  const c=div(root),head=div(c,'between');
  el(head,'h2',areas[category]+' · '+year());
  btn(head,'Yeni tanım',()=>newItem());
  el(c,'p','Aylık hedefler ilk veri girişiyle kilitlenir. Dağılım yoksa birim dönem hedefini giriş sırasında belirtir.','muted');
  grid(c,['Kod','Tanım','Hesaplama','Yıllık hedef','Bu ay',''],rows.map(i=>[i.code,i.name,modes[i.mode],fmt(plan(i)?.annual??i.annual?.[year()]),fmt(target(i)),td=>btn(td,'Aylık dağılım',()=>distribute(i),'plain')]));
  if(transfer){
   const {row,action,index}=transfer;transfer=null;
   if(demo||!state.admin||row?.status!=='approved'||!['risk','control'].includes(category)||row.kind!==category||action?.unit!==unit||!Number.isInteger(index)||index<0){
    notice(c).textContent='Yalnızca yetkili müdürlüğe ait onaylanmış eylem aktarılabilir.';
    return;
   }
   // The permanent code uses the monthly primary key to guard concurrent transfers.
   const key=(category==='control'?'IK':'RK')+'-'+row.id.replaceAll('-','').slice(0,24).toUpperCase()+'-'+(index+1);
   const existing=items.find(i=>i.code===key||i.workspace?.id===row.id&&i.workspace.index===index);
   if(existing){
    notice(c).textContent='Eylem daha önce aktarıldı. '+existing.code+' · '+existing.start+' – '+existing.end;
    return;
   }
   newItem({row,action,index,key});
  }
 }
 function distribute(i){
  const d=pop(root,'Aylık dağılım · '+year());facts(d,i);
  const existing=plan(i),locked=state.events.some(e=>e.code===i.code&&e.period.startsWith(year()+'-'));
  const top=div(d,'m-tools'),annual=field(top,'Yıl hedefi · '+i.measure,'annual',existing?.annual??i.annual?.[year()]??'','number');
  const group=div(d,'m-months'),months=monthNames.map((m,n)=>field(group,m,'month'+n,existing?.values[n]??'','number'));
  const indexes=months.map((_,n)=>n).filter(n=>available(i,year()+'-'+pad(n+1)));
  const msg=notice(d);
  if(locked){
   el(d,'p','Veri girişi başladığı için bu yılın dağılımı kapalı.','m-sample');
   for(const n of [annual,...months])n.disabled=true;
   return;
  }
  function fill(kind){
   if(!annual.value||!annual.checkValidity()){msg.textContent='Yıl hedefini girin.';return}
   const values=planMonths(i,+annual.value,kind,indexes);
   months.forEach((n,k)=>{n.value=values[k]});
   d.oninput();
   msg.textContent='';
  }
  btn(top,i.mode==='progress'?'Kademeli dağıt':i.mode==='sum'?'Eşit dağıt':'Her aya uygula',()=>fill('even'),'plain');
  if(i.mode==='sum')btn(top,'Yaz ağırlıklı dağıt',()=>fill('season'),'plain');
  el(d,'p',i.mode==='progress'?'Her ayın sonundaki toplam ilerlemeyi girin. İlerleme hedefleri azalamaz.':'Aylık değerler kaydedilmeden önce değiştirilebilir.','muted');
  btn(d,'Dağılımı kaydet',()=>{
   if([annual,...months].some(n=>!n.value||!n.checkValidity())){msg.textContent='Tüm hedeflere sıfır veya pozitif değer girin.';return}
   const values=months.map(n=>+n.value),a=+annual.value;
   if(['progress','percent'].includes(i.mode)&&Math.max(a,...values)>100){msg.textContent='Oran en fazla 100 olabilir.';return}
   if(i.mode==='sum'&&values.some((v,n)=>!indexes.includes(n)&&v!==0)){msg.textContent='Geçerli dönem dışındaki ayların hedefi sıfır olmalı.';return}
   if(i.mode==='sum'&&round(values.reduce((s,n)=>s+n,0))!==a){msg.textContent='Ayların toplamı yıl hedefine eşit olmalı.';return}
   if(i.mode==='progress'&&(values.some((n,k)=>n<values[k-1])||values[indexes.at(-1)]!==a)){msg.textContent='Hedefler azalamaz ve son dönem yıl hedefiyle eşleşmelidir.';return}
   send('plan',{unit,year:year(),code:i.code,annual:a,values},msg);
  });
 }
 function newItem(imported){
  const d=pop(root,areas[category]+' · Yeni tanım'),progress=['control','risk'].includes(category);
  el(d,'p',name(unit)+' · '+period);
  const f=el(d,'form','','m-fields');
  const code=field(f,'Benzersiz kod','code');code.pattern='(?:[A-Z0-9]|-){3,36}';code.placeholder='Örnek IK-2027-01';
  const source=field(f,'Plan referansı ve tarihi','source');
  const title=field(f,progress?'Eylem ve beklenen çıktı':'Gösterge adı','title','','textarea');
  const start=field(f,'Başlangıç ayı','start',period,'month'),end=field(f,'Bitiş ayı','end',year()+'-12','month');
  for(const n of [start,end]){n.min='2025-01';n.max='2029-12'}
  let condition,risk,flow,goal,mode,measure,lower;
  if(category==='control'){
   condition=select(f,'Genel şart',[['','Şart seçin'],...Object.entries(conditions).map(([k,v])=>[k,k+' · '+v])]);
  }
  const linked=processes.map(r=>r.data).filter(p=>p.units.includes(people[unit].key));
  if(category==='risk'||category==='process'){
   flow=select(f,'İlgili süreç',[['','Süreç seçin'],...linked.map(p=>[p.ref,p.ref+' · '+p.name])]);
   const info=el(f,'small','Sürecin bağlı olduğu hedefler otomatik alınır.');
   flow.onchange=()=>info.textContent='Hedefler · '+(linked.find(p=>p.ref===flow.value)?.targets.join(', ')||'—');
  }
  if(category==='risk')risk=field(f,'Risk tanımı','risk','','textarea');
  if(category==='plan')goal=select(f,'Stratejik hedef',[['','Hedef seçin'],...goals.map(g=>[g.code,g.code+' · '+g.title])]);
  if(imported){
   const {row,action,index,key}=imported;
   const approved=Date.parse(row.updated);
   code.value=key;code.readOnly=true;
   source.value=[row.code,'Eylem '+(index+1),Number.isFinite(approved)?stamp(approved):''].filter(Boolean).join(' · ');
   title.value=[action.text,action.output&&'Beklenen çıktı · '+action.output,action.indicator&&'Gösterge · '+action.indicator].filter(Boolean).join('\n');
   end.value=action.due?.slice(0,7)||'';
   start.value=Number.isFinite(approved)?dateTR(new Date(approved)).slice(0,7):period;
   if(start.value>end.value||start.value<start.min)start.value=period;
   if(condition){condition.value=row.code;condition.disabled=true}
   if(risk){
    risk.value=row.data.risk||'';
    const process=processes.find(r=>r.process_id===row.data.process)?.data;
    flow.value=process?.ref||'';
    flow.onchange();
    flow.disabled=true;
   }
   el(d,'p','Onaylı eylemin metnini, çıktısını ve uygulanacağı ayları kontrol edin. Tanımı kaydet düğmesine basana kadar kayıt oluşturulmaz.','m-info');
  }
  if(!progress){
   mode=select(f,'Hesaplama',Object.entries(modes).filter(([k])=>k!=='progress'));
   measure=field(f,'Ölçü birimi','measure');
   lower=select(f,'Başarı yönü',{'0':'Artış','1':'Azalış'});
  }
  for(const n of f.querySelectorAll('input,select,textarea'))n.required=true;
  f.onsubmit=e=>e.preventDefault();
  const msg=notice(d);
  if(imported&&!(condition||flow)?.value){
   msg.textContent='Eylemin genel şartı veya ilgili süreci bu müdürlükte bulunamadı. Plan ile müdürlük eşleştirmesini kontrol edin.';
   return;
  }
  btn(d,'Tanımı kaydet',()=>{
   if(!f.reportValidity())return;
   const p=linked.find(r=>r.ref===flow?.value);
   if(start.value>end.value||!title.value.trim()||!source.value.trim()||items.some(i=>i.code===code.value)){msg.textContent='Kodu, tarih aralığını ve açıklamaları kontrol edin.';return}
   const item={code:code.value,unit,area:category,name:title.value.trim(),source:source.value.trim(),start:start.value,end:end.value,
    mode:progress?'progress':mode.value,measure:progress||mode.value==='percent'?'%':measure.value.trim(),lower:lower?.value==='1',
    condition:condition?.value,risk:risk?.value.trim(),process:flow?.value,goals:goal?[goal.value]:p?.targets||[]};
   if(imported){
    const {row,action,index}=imported;
    item.workspace={id:row.id,index,rev:row.rev,indicator:action.indicator,partners:action.partners,due:action.due};
   }
   send('new',{unit,item},msg);
  });
 }
 function rolesPage(){
  const c=div(root);el(c,'h2','İç kontrol görevleri · Eğitim anlatımı');
  el(c,'p','Bu görev kartları atölye gruplarını veya uygulama yetkilerini değiştirmez.');
  const link=el(c,'a','Kamu İç Kontrol Yönetmeliği · 5 Mart 2025');
  link.href='https://www.resmigazete.gov.tr/eskiler/2025/03/20250305-12.htm';link.target='_blank';link.rel='noopener';
  grid(c,['Görev','Madde','Sorumluluk'],roleCards);
  const b=div(root);el(b,'h2','Aylık izleme yetkileri');
  const extraCards=el(c,'details');el(extraCards,'summary','Risk yönetiminde görev paylaşımı · Eğitim örneği');
  grid(extraCards,['Görev','Örnek çalışma'],[
   ['İdare risk koordinatörü','Birimlerden gelen riskleri stratejik hedefler düzeyinde birleştirir ve yönetime sunar.'],
   ['Birim risk koordinatörü','Müdürlükte risk tespiti, puanlama ve eylem takibini koordine eder.'],
   ['Alt birim risk koordinatörü','Faaliyetlerden gelen risk ve kontrol bilgilerini gözden geçirir.'],
   ['Risk temsilcisi','Süreçteki değişiklikleri ve kanıt belgelerini derleyerek koordinatöre iletir.']
  ]);
  el(b,'p','Birim sorumlusu ve müdür seçilen müdürlükte, strateji ve başkanlık tüm idarede görev yapar. Her görevde bir asil veya vekil tanımlanır. Başkan onayı sistem içinde kayıt altına alınır.');
  const actions=div(b,'m-tools'),msg=notice(b);
  const list=div(b,'m-list');
  function display(){
   list.replaceChildren();
   grid(list,['Yetki','Kapsam','Hesap','Başlangıç','Bitiş','Olur','İşlem'],state.jobs.map(j=>[
    offices[j.duty]+(j.alternate?' (vekil)':''),name(j.unit),users.find(u=>u.id===j.person)?.username||'—',j.valid_from,j.valid_to,j.mandate,
    td=>btn(td,'Kaldır',()=>{if(confirm('Görevlendirme kaldırılsın mı?'))send('remove',{duty:j.duty,unit:j.unit},msg)},'plain')]));
  }
  display();history(b,state.events.filter(e=>['assign','remove'].includes(e.action)));
  request('/functions/v1/manage-users',{method:'POST',token,body:{action:'list'}}).then(result=>{
   if(!b.isConnected)return;
   users=result.users;display();btn(actions,'Görevlendir',()=>{
    const d=pop(root,'Aylık izleme görevlendirmesi');
    const f=el(d,'form','','m-fields');
    const duty=select(f,'Yetki',offices,'entry',change);
    const scope=select(f,'Müdürlük',people.map(p=>[p.id,p.name]),unit);
    const person=select(f,'Etkin hesap',[]);
    const from=field(f,'Başlangıç','from',dateTR(serverNow()),'date');
    const to=field(f,'Bitiş','to','2029-12-31','date');
    const mandate=field(f,'Olur tarih ve sayısı','mandate');
    const alternate=select(f,'Görevlendirme',{'0':'Asil','1':'Vekil'});
    function change(){
     scope.disabled=['strategy','president'].includes(duty.value);
     scope.parentNode.hidden=scope.disabled;
     person.replaceChildren(new Option('Hesap seçin',''));
     for(const u of users)if(u.active&&(duty.value!=='president'||u.role!=='manager'))person.add(new Option(u.username,u.id));
    }
    change();
    f.onsubmit=e=>e.preventDefault();
    const alert=notice(d);
    btn(d,'Görevi kaydet',()=>{
     const u=scope.disabled?-1:+scope.value;
     if(!person.value||!from.value||!to.value||!mandate.value.trim()||from.value>to.value){alert.textContent='Hesap, tarih aralığı ve olur bilgisini kontrol edin.';return}
     const prev=state.jobs.find(j=>j.unit===u&&j.duty===duty.value);
     if(prev&&!confirm('Mevcut atama hemen kaldırılarak bu görevlendirme kaydedilsin mi?'))return;
     send('assign',{unit:u,person:person.value,duty:duty.value,from:from.value,to:to.value,mandate:mandate.value.trim(),alternate:alternate.value==='1'},alert);
    });
   });
  }).catch(()=>{msg.textContent='Hesaplar alınamadı. Listeyi yenileyin.'});
 }
 function reports(){
  const box=div(root),tools=div(box,'m-tools');
  const m=+period.slice(5),first=1+Math.floor((m-1)/reportSpan)*reportSpan;
  const months=Array.from({length:m-first+1},(_,j)=>year()+'-'+pad(first+j));
  const span=months.length===1?period:months[0]+' – '+period;
  const headline=(demo?'Gösterim · ':'')+'İzleme raporu · '+span;
  select(tools,'Seçilen ay sonuna kadar',{'1':'Aylık','3':'Çeyrek başından','6':'Yarıyıl başından','12':'Yıl başından'},reportSpan,v=>{reportSpan=+v;paint()});
  select(tools,'İzleme alanı',{'':'Dört alan',...areas},filter,v=>{filter=v;paint()});
  el(box,'h2',headline);
  el(box,'p','İdare uyum planının haziran ve aralık izlemeleri için ilgili ayı ve yarıyıl seçeneğini kullanın. Risk planında kurumun izleme dönemi esas alınır.','muted');
  const data=items.filter(i=>state.units.includes(i.unit)&&(!filter||i.area===filter)&&months.some(p=>available(i,p)));
  const snaps=months.map(p=>stateAt(state.events,p));
  const summary=(rows)=>{
   let total={count:0,filled:0,submitted:0,review:0,final:0,hit:0,issues:0,returned:0};
   months.forEach((p,n)=>{
    const v=totals(rows.filter(i=>available(i,p)),snaps[n]);
    for(const k in total)total[k]+=v[k];
   });
   return total;
  };
  const stats=summary(data);
  if(!filter){
   const bars=div(box,'m-bars');
   for(const [area,label] of Object.entries(areas)){
    const v=summary(data.filter(i=>i.area===area));
    const row=div(bars,'meter');
    el(row,'span',label);el(row,'strong',v.final+' / '+v.count+' kesinleşti');
    const bar=el(row,'progress');bar.max=Math.max(1,v.count);bar.value=v.final;bar.setAttribute('aria-label',label);
   }
  }
  cards(box,[['Kayıt doluluğu',pct(stats.filled,stats.count),stats.filled+' / '+stats.count+' aylık satır'],['Müdür onayında',stats.submitted,stats.returned+' iade'],['Kesinleşen',stats.final,stats.review+' stratejide'],['Hedefe ulaşan',pct(stats.hit,stats.final),stats.hit+' / '+stats.final+' kesinleşen']]);
  if(!state.admin)el(box,'small','Rapor yetkiniz kapsamındaki kayıtlara dayanır. Strateji ve başkanlık birim taslaklarını göremez.');
  const unitHead=['Müdürlük','Beklenen','Görünen','İade','Müdürde','Stratejide','Kesinleşen','Hedefe ulaşan','İncelenecek','Ek süre'];
  const unitRows=state.units.map(u=>{
   const v=summary(data.filter(i=>i.unit===u));
   return [name(u),v.count,v.filled,v.returned,v.submitted,v.review,v.final,v.hit,v.issues,snaps.filter(s=>s.get(u+'/@time')?.action==='grant').length];
  });
  grid(box,unitHead,unitRows);
  const cut=div(root);
  el(cut,'h2',name(unit)+' · '+span);
  el(cut,'p','Kesinleşen değerler kullanılır. Oranlar toplam pay ve payda ile hesaplanır. Eylemlerde son kesinleşen ilerleme gösterilir. Eksik aylar sıfır kabul edilmez.','muted');
  const detailHead=['Müdürlük','Alan','Kod','Tanım','Ölçü','Kesin ay','Beklenen','Dönem sonucu','Son kesin ay','Son hedef','Son değerlendirme'];
  const logHead=['Müdürlük','Ay','Alan','Kod','Tanım','Durum','Hedef','Gerçekleşme','Sapma','Ölçü','Hedef bağlantısı','Süreç','Şart','Risk','Önceki risk','Güncel risk','Çalışma','Kanıt','Etkinlik','Gerekçe','Düzeltici faaliyet','Ek açıklama','İade gerekçesi','Son işlem'];
  const monthlyRows=[],summaryRows=[],selectedRows=[],exceptions=[];
  for(const i of data){
   const entries=[];
   for(const [n,p] of months.entries()){
    if(!available(i,p))continue;
    const e=snaps[n].get(i.unit+'/'+i.code),v=e?.data;
    if(e)entries.push(e);
    monthlyRows.push([name(i.unit),p,areas[i.area],i.code,v?.itemName||i.name,labels[e?.action]||'Kayıt görünmüyor',v?.target??plan(i)?.values[+p.slice(5)-1],value(i.mode,v),deviation(i,v),i.measure,i.goals?.join(', '),i.process,i.condition,i.risk,v?.before,v?.after,v?.work,v?.proof,effect[v?.effect],v?.reason,v?.correction,v?.notes,v?.review,e?stamp(e.at):'']);
   }
   const accepted=entries.filter(e=>['accept','publish'].includes(e.action)),last=accepted.at(-1);
   const result=assessment(i,last?.data);
   summaryRows.push([name(i.unit),areas[i.area],i.code,last?.data.itemName||i.name,i.measure,accepted.length,months.filter(p=>available(i,p)).length,aggregate(i,accepted),last?.period,last?.data.target,result]);
   if(i.unit===unit)selectedRows.push(summaryRows.at(-1).slice(1));
   if(last&&result!=='Hedefe ulaşıldı')exceptions.push([name(i.unit),i.code,last.period,result,last.data.reason,last.data.correction]);
  }
  grid(cut,detailHead.slice(1),selectedRows);
  const warn=div(root);
  el(warn,'h2','İnceleme gerektiren sonuçlar');
  el(warn,'p','Son kesin ayda hedefin gerisinde kalan, etkisiz bulunan veya tamamlandığı hâlde risk puanı düşmeyen kayıtlar.');
  const exHead=['Müdürlük','Kod','Ay','Değerlendirme','Gerekçe','Düzeltici faaliyet'];
  grid(warn,exHead,exceptions);
  const extHead=['Müdürlük','Ay','İşlem','Tarih','Gerekçe','İşlem sahibi'];
  const extRows=state.events.filter(e=>e.code==='@time'&&months.includes(e.period)).map(e=>[name(e.unit),e.period,labels[e.action],stamp(e.at),e.data.note,e.actor]);
  if(extRows.length){el(warn,'h2','Ek süre geçmişi');grid(warn,extHead,extRows)}
  btn(tools,'Excel indir',()=>exportTables((demo?'Ornek-':'')+'Izleme-'+period+'-'+reportSpan,[
   ['Birimler',[[headline,areas[filter]||'Dört alan'],unitHead,...unitRows]],['Dönem sonuçları',[detailHead,...summaryRows]],['Aylık kayıtlar',[logHead,...monthlyRows]],['İnceleme',[exHead,...exceptions]],['Ek süreler',[extHead,...extRows]]
  ]));
  btn(tools,'Yazdır / PDF',()=>window.print(),'plain');
 }
 return refresh();
}
