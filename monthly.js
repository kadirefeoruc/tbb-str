import {baseItems,trackingAreas as areas,budgetLocks,revisedDistribution,canonicalCode,canEnter,dueMonth,planningIndexes,inputItems,inputDuty,timeLeft,frequencies,reportPeriods,labels,modes,offices,available,value,deviation,assessment,validateEntry,aggregate,stateAt,totals,windowFor,planMonths,round} from './monthly-model.js?v=plan69';
import {conditions} from './conditions.js';
import {goals} from './plan-data.js?v=plan69';
import {exportTables} from './monthly-export.js?v=risk55';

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
 if(i.aliases?.length)el(p,'small','Ortak kayıt · '+i.aliases.join(' · '));
 if(i.area==='budget'){
  el(p,'p',[i.program,i.subprogram,i.activity,i.economic].join(' / '));
  el(p,'small','Bağlı gösterge '+i.performanceCode+' · Başlangıç ödeneği '+fmt(i.initialBudget)+' TL · Değişim '+fmt(i.change)+' TL');
 }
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
// An action shared across plans or reordered in a revision must retain a
// single monthly record. Older transfers used the source record and position.
export function monthlyActionRef(items,row,action,index){
 const legacy=(row.kind==='control'?'IK':'RK')+'-'+row.id.replaceAll('-','').slice(0,24).toUpperCase()+'-'+(index+1);
 const actionId=row.kind==='risk'&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(action.id)?action.id.toLowerCase():null;
 const key=actionId?'RK-'+actionId.replaceAll('-','').toUpperCase():legacy;
 const existing=items.find(i=>i.code===key||(actionId&&i.workspace?.actionId?.toLowerCase()===actionId)||
  (!i.workspace?.actionId&&(i.code===legacy||i.workspace?.id===row.id&&i.workspace.index===index)));
 return {key,actionId,existing};
}

export function monthlyRiskSource(row,processes){
 if(row?.kind!=='risk')return null;
 const direct=row.admin===true&&!row.data.process;
 const p=direct?null:processes.find(r=>r.process_id===row.data.process)?.data;
 const targets=[...new Set([row.code,...(row.data.additionalGoals||[])].filter(Boolean))];
 return {direct,targets,ref:direct?'İdare risk kontrol eylem planı':p?.ref,process:p};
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
 if(page==='plan')page='planning';
 if(/^202[5-9]$/.test(initial.year))period=initial.year+period.slice(4);
 if(/^202[5-9]-(0[1-9]|1[0-2])$/.test(initial.period))period=initial.period;
 let selectedCode=!saved&&initial.code?canonicalCode(initial.code):'';
 if(saved)({page,unit,category,period,demo,role,day,local,filter,reportSpan,search}=saved);
 let transfer=!saved&&isManager&&page==='planning'?initial.transfer:null;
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
 let plans=new Map(),timer,pollAt=0,pollBusy=false;
 const plan=i=>plans.get(i.code)?.data;
 const scheduled=(i,p=period)=>available(i,p)&&dueMonth(p,plan(i)?.frequency);
 const ready=()=>demo||state.version>=23;
 const editable=i=>ready()&&canEnter(i,get(i),plan(i),period,mine(inputDuty(i),i.unit),time(i.unit).open);
 const unitsKey=()=>state.units.map(u=>[u,time(u).state,extra(u)?.id].join('/')).join(',');
 const target=i=>plan(i)?.values[Number(period.slice(5))-1];
 const unitItems=u=>items.filter(i=>i.unit===u&&(page==='planning'?(!i.start||i.start.slice(0,4)<=year())&&(!i.end||i.end.slice(0,4)>=year()):scheduled(i)));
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
  dialog.onclose=()=>{mark(false);dialog.remove();if(dialog.repaint&&root.isConnected&&!loading)paint()};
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
  const assigned=['entry','director','finance'].includes(role);
  const funds={code:'BUT-01',unit:0,name:'Yol onarımları için asfalt alımı',area:'budget',start:'2026-01',end:'2026-12',
   program:'Ulaşım',subprogram:'Yol hizmetleri',activity:'Yol bakımı',economic:'03 · Mal ve hizmet alımı',
   initialBudget:1200000,change:0,annual:{2026:1200000},mode:'sum',measure:'TL',goals:['H1.3'],performanceCode:'SÜ-001-2'};
  const prefilled=inputItems(baseItems.concat(funds)).map(i=>{
   const annual=i.annual?.[2026]??i.reference??100;
   return {unit:i.unit,code:i.code,action:'plan',period:'2026',data:{annual,frequency:'month',values:planMonths(i,annual,'even')}};
  });
  return {admin:false,units:assigned?[unit??0]:ids,events:prefilled.concat(local),jobs:[],mine:[{unit:assigned?unit??0:-1,duty:role}],custom:[funds]};
 }
 // Server time and the server-side write check remain authoritative. An open
 // modal is updated in place at the cutoff, preserving unsaved text.
 function watch(){
  clearTimeout(timer);
  if(demo||!root.isConnected||!['entries','time','queue'].includes(page)||unit==null)return;
  const id=version;
  let signature=unitsKey();
  function tick(){
   if(!root.isConnected||id!==version||demo)return;
   const current=unitsKey(),dialog=root.querySelector('dialog[open]');
   if(current!==signature&&!loading){
    signature=current;
    if(!dialog){paint();return}
    dialog.repaint=true;
    dialog.updateWindow?.();
   }
   for(const slot of root.querySelectorAll('[data-countdown]')){
    const now=serverNow(),t=time(+slot.dataset.countdown);
    slot.textContent=t.open?'Kalan süre · '+timeLeft(t.state==='Ek süre'?t.until:t.end,now):t.state;
   }
   if(!loading&&!pollBusy&&Date.now()>=pollAt&&document.visibilityState!=='hidden'){
    pollAt=Date.now()+30000;
    pollBusy=true;
    rpc('read',{year:year()}).then(data=>{
     if(id!==version||!root.isConnected||loading||!Number.isFinite(Date.parse(data.now))||!data.deadlines?.[period])return;
     clock=Date.parse(data.now)-Date.now();
     state.deadlines=data.deadlines;
     const latest=stateAt(data.events,period);
     for(const u of state.units){
      const k=u+'/@time';
      if(latest.has(k))snapshot.set(k,latest.get(k));
     }
     state.events=state.events.filter(e=>e.code!=='@time').concat(data.events.filter(e=>e.code==='@time'));
     if(JSON.stringify(state.mine)!==JSON.stringify(data.mine)||JSON.stringify(state.units)!==JSON.stringify(data.units)){
      if(!root.querySelector('dialog[open]')){refresh();return}
      state.mine=data.mine;signature='';
     }
    }).catch(()=>{}).finally(()=>{pollBusy=false});
   }
   timer=setTimeout(tick,1000);
  }
  tick();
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
   if(!demo){
    if(!Number.isFinite(Date.parse(data.now)))throw Error('Sunucu saati alınamadı');
    clock=Date.parse(data.now)-Date.now();pollAt=Date.now()+30000;
   }
   plans=new Map(data.events.filter(e=>e.action==='plan'&&e.period===year()).map(e=>[e.code,e]));
   if(!state.units.includes(unit)){
    if(unit!==null&&state.units.length)success='Seçilen müdürlük için erişiminiz yok. Yetkili olduğunuz müdürlük gösteriliyor.';
    unit=state.units[0]??null;
   }
   snapshot=stateAt(state.events,period);
   items=inputItems(baseItems.map(i=>{
    if(demo||!i.example)return i;
    const current=initial.approved?.[i.unit];
    if(!current)return i;
    return {...i,name:current.data[i.area]||i.name,source:'Onaylı birim planı · Rev. '+current.revision};
   }).concat(state.custom),state.events,year());
   if(!demo)items=items.map(i=>{
    if(i.area==='budget')return {...i,change:plan(i)?.change??i.change};
    const g=initial.goals?.find(g=>(g.performanceCode??'PG'+g.code.slice(1)+'.1')===i.code&&g.unit===i.measure&&(g.owner==null||g.owner===i.unit));
    return g?{...i,annual:g.annual||i.annual,strategyTarget:g.annual?.[year()],name:g.kpi||i.name,goals:[...new Set([...(i.goals||[]),g.code])]}:i;
   });
   const selected=selectedCode&&items.find(i=>i.unit===unit&&canonicalCode(i.code)===selectedCode);
   selectedCode='';
   if(selected)category=selected.area;
   paint(success);
   if(selected&&unitItems(unit).includes(selected)){
    if(page==='planning'&&state.admin)distribute(selected);
    else if(page==='entries')detail(selected);
   }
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
  if(!ready()){note.textContent='Sunucudaki izleme güncellemesi tamamlanana kadar kayıt kapalı.';return}
  if(loading)return;loading=true;
  const wrap=note.closest('dialog')||root;wrap.inert=true;
  try{
   if(demo){
    if(!['submit','draft','return','approve','accept','ask','deny','grant'].includes(cmd))throw Error();
    const old=snapshot.get(p.unit+'/'+p.code);
    const data=p.data||{...old?.data,...(cmd==='return'?{review:p.note}:{note:p.note})};
    local.push({id:local.length+1,period,unit:p.unit,code:p.code||'@time',action:cmd,data,actor:offices[role],at:new Date(sampleTime).toISOString()});
   }else{
    await rpc(cmd,p);
    if(cmd==='publish'&&root.isConnected)await initial.afterPublish?.().catch(()=>{});
   }
   if(!root.isConnected)return;
   initial.mark?.(false);
   if(cmd==='new'){
    period=p.item.start;
    await refresh('Tanım kaydedildi. Hedefleri belirlemek için Aylık dağılım düğmesini seçin.');
   }else await refresh(({draft:'Taslak kaydedildi.',submit:'Müdür onayına gönderildi.',approve:'Strateji incelemesine gönderildi.',accept:'Kayıt kesinleşti.',grant:'24 saatlik ek süre başladı.',publish:'Sonuç yayımlandı.',plan:'Dönem hedefleri kaydedildi.'})[cmd]||'İşlem kaydedildi.');
  }catch{
   note.textContent=cmd==='new'?'Tanım kaydedilemedi. Kodu, tarihleri ve yetkinizi kontrol edin. Daha önce aktarılan eylem için listeyi yenileyin.':'İşlem kaydedilemedi. Süreyi, yetkinizi ve kayıt sürümünü kontrol edin. Aynı göreve çakışan yetki verilemez.';
  }finally{loading=false;wrap.inert=false}
 }
 function paint(success){
  saveView();clearTimeout(timer);
  root.replaceChildren();
  const top=div(root,'m-header');
  const title=div(top,'m-title');
  el(title,'div','TBB STR  /  '+(demo?'EĞİTİM GÖSTERİMİ':'BİRİM İZLEME'),'kicker');
  el(title,'h1',({planning:'Hedef ve eylem tanımları',time:'Ek süre',queue:'Onay kutusu',report:'Yönetim raporları',roles:'Aylık izleme yetkileri'})[page]||(demo?'Aylık izleme':areas[category]+' · Aylık izleme'));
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
   select(row,'Rolü canlandır',offices,role,v=>{role=v;if(v==='finance')category='budget';filter='';search='';page='entries';refresh()});
   select(row,'Takvim',[['2','2 Aralık · Açık'],['7','7 Aralık · İlk iş günü'],['8','8 Aralık · Süre sonrası'],['9','9 Aralık · Bir gün sonra']],day,v=>{day=v;refresh()});
  }
  if(!ready())el(root,'p','İzleme güncellemesi bekleniyor. Kayıtlar salt okunur durumda.','m-sample');
  if(success)el(root,'p',success,'m-good').setAttribute('role','status');
  if(!state.units.length){el(root,'p','Bu hesap için etkin aylık izleme görevi yok. Atölye ve diğer çalışmalarınıza ana menüden ulaşabilirsiniz.','block');return}
  const pages={entries:'Aylık kayıtlar',queue:'Onay kutusu',time:'Ek süre',report:'Yönetim raporları'};
  if(state.admin)Object.assign(pages,{planning:'Hedef ve eylem tanımları',roles:'Kurumsal görevler'});
  if(!Object.hasOwn(pages,page)){page='entries';filter=search='';saveView()}
  root.dataset.monthPage=page;root.dataset.monthArea=category;
  const tabs=div(root,'tabs m-nav');
  for(const [key,title] of Object.entries(pages))btn(tabs,title,()=>{if(page!==key)remember();page=key;filter='';search='';paint()},key===page?'chosen':'plain');
  queueMicrotask(()=>{if(tabs.isConnected)watch()});
  if(page==='roles')return rolesPage();
  if(page==='report')return reports();
  if(page==='time')return extensions();
  if(page==='queue')return queue();
  const t=time(unit),list=unitItems(unit);
  if(page==='entries'){
  const strip=div(root,'m-info');
  el(strip,'strong',name(unit)+' · '+period+' · '+t.state);
  el(strip,'small','Birim girişi ve müdür onayı · '+stamp(t.start)+' – '+stamp(t.end-60000)+' (Türkiye saati)'+(t.extended?' · Tatil nedeniyle ilk iş günü sonuna uzatıldı.':'')+(t.until?' · Ek süre bitişi '+stamp(t.until):''));
  if(!demo&&t.open)el(strip,'span','','m-countdown').dataset.countdown=unit;
  if(extra(unit)?.action==='ask')el(strip,'small','Üst yönetici kararı bekleniyor. Onaylanırsa giriş otomatik açılır.');
  if(t.state==='Kilitli'&&mine('director')&&!extra(unit))btn(strip,'Ek süre talebine git',()=>{remember();page='time';paint()},'plain');
  }
  const cat=div(root,'m-areas');
  for(const [key,label] of Object.entries(areas)){
   const matches=list.filter(i=>i.area===key);
   const planned=matches.filter(i=>!!plan(i));
   const stats=totals(matches.filter(i=>plan(i)||get(i)),snapshot);
   const b=btn(cat,label,()=>{if(category!==key)remember();category=key;filter='';search='';paint()},category===key?'selected':'');
   if(page==='planning'){
    el(b,'strong',planned.length+' / '+matches.length);el(b,'small','Hedefi tanımlanan');
   }else{
    el(b,'strong',stats.filled+' / '+stats.count);el(b,'small',stats.final+' kesinleşen · '+stats.returned+' iade');
   }
  }
  const rows=list.filter(i=>i.area===category);
  if(!demo&&page==='entries'&&state.admin&&!rows.some(i=>plan(i))){
   const hint=div(root,'planHint');
   el(hint,'strong',name(unit)+' · '+period+' için bu bölümde planlanmış ölçüm yok.');
   el(hint,'p','Veri girişi için dönem dağılımını ve müdürlüğün izleme görevlerini kontrol edin.');
   for(const [key,title] of [['planning',category==='budget'?'Ödenekleri planla':'Hedefleri planla'],['roles','Görevleri tanımla']])
    btn(hint,title,()=>{remember();page=key;filter=search='';paint()},'plain');
  }
  if(page==='entries'&&category==='plan'){
   el(root,'p','Ortak göstergeleri bir kez girin. Aynı kayıt stratejik planı ve ilgili süreç ölçümünü de besler.','muted');
  }
  if(page==='planning')return planning(rows);
  const card=div(root),head=div(card,'m-tools');
  const input=field(head,'Ara','search',search,'search');input.placeholder='Kod, hedef veya faaliyet';
  const output=div(card,'m-list');
  select(head,'Durum',{ '':'Tümü',empty:'Girilmedi',draft:'Taslak',submit:labels.submit,approve:labels.approve,return:'İade',accept:'Kesinleşti',publish:'Yayımlandı'},filter,v=>{filter=v;show()});
  input.oninput=()=>{search=input.value;show()};
  if(!mine(category==='budget'?'finance':'entry')&&!mine('director'))el(head,'small','İnceleme görünümü');
  function show(){
   saveView();
   output.replaceChildren();
   const subset=rows.filter(i=>(!filter||(get(i)?.action||'empty')===filter)&&[i.code,i.name,i.process,i.condition,...(i.goals||[]),...(i.aliases||[])].join(' ').toLocaleLowerCase('tr').includes(search.trim().toLocaleLowerCase('tr')));
   grid(output,['Gösterge veya eylem','Hedef','Gerçekleşme','Sapma','Durum','İşlem'],subset.map(i=>{
    const e=get(i),v=e?.data;
    return [c=>{el(c,'small',i.code+' · '+i.measure);el(c,'b',v?.itemName||i.name);if(i.example)el(c,'small','Eğitim örneği');if(i.primary)el(c,'small','Birim performans göstergesi');if(i.aliases?.length)el(c,'small','Ortak · '+i.aliases.join(', '))},fmt(v?.target??target(i)),fmt(value(i.mode,v)),fmt(deviation(i,v)),c=>!e&&!plan(i)?el(c,'small','Hedef bekleniyor'):badge(c,e?.action),c=>btn(c,editable(i)?'Veri gir':'İncele',()=>detail(i),'plain')];
   }));
  }
  show();
 }
 function detail(i){
  const e=get(i),v=e?.data||{};
  const eligible=()=>ready()&&canEnter(i,get(i),plan(i),period,mine(inputDuty(i),i.unit),true);
  const planned=plan(i);
  if(v.itemName)i={...i,name:v.itemName,source:v.itemSource};
  const d=pop(root,name(i.unit)+' · '+period);
  facts(d,i);
  const annual=planned?.annual??i.annual?.[year()];
  el(d,'p',[modes[i.mode],i.measure==='%'?'':i.measure,i.lower?'Düşük değer daha iyi':'',annual!=null?'Yıllık hedef '+fmt(annual):'',i.reference!=null?'2026 örnek ölçümü '+fmt(i.reference):''].filter(Boolean).join(' · '),'muted');
  if(v.review)el(d,'p','İade gerekçesi · '+v.review,'m-sample');
  const form=el(d,'form','','m-fields');
  const fields={};
  const add=(k,label,type='textarea',defaultValue)=>fields[k]=field(form,label,k,v[k]??defaultValue??'',type);
  const targetField=add('target','Dönem hedefi ('+i.measure+')','number',target(i));
  targetField.readOnly=true;
  if(!e||['draft','return'].includes(e.action))targetField.value=target(i)??'';
  if(!planned)el(d,'p','Dönem hedefi tanımlanmamış. Giriş için planlama yetkilisinin hedefi kaydetmesi gerekir.','m-sample');
  add('amount',i.mode==='percent'?'Uygun iş sayısı / pay':i.mode==='rate'?'Toplam süre veya tutar':i.mode==='progress'?'Ay sonu ilerlemesi (%)':i.area==='budget'?'Bu ayki harcama (TL)':'Gerçekleşen değer','number');
  if(['percent','rate'].includes(i.mode))add('base','Payda · '+(i.base||'Toplam iş miktarı'),'number');
  const score=el(form,'output','','m-info wide');
  add('work',i.area==='budget'?'Harcama açıklaması':'Yapılan çalışma ve çıktı');
  if(i.mode==='progress'){
   fields.effect=select(form,'Eylemin etkinliği',effect,v.effect||'');
  }
  if(i.area==='risk'){add('before','Önceki artık risk puanı','number');add('after','Güncel artık risk puanı','number')}
  add('proof','Kanıt belgesi · Referans ve tarih','text');
  add('reason','Sapma gerekçesi');
  add('correction','Düzeltici faaliyet');
  add('notes','Ek açıklama');
  if(i.area==='budget')fields.amount.step='0.01';
  const read=()=>Object.fromEntries(Object.entries(fields).map(([k,n])=>[k,n.type==='number'&&n.value!==''?+n.value:n.value.trim()]));
  const update=()=>{
   const data=read();
   score.textContent='Gerçekleşme '+fmt(value(i.mode,data))+' · Sapma '+fmt(deviation(i,data))+' · '+assessment(i,data);
   if(i.area==='risk'&&data.amount===100&&data.after!==''&&data.before!==''&&data.after>=data.before)score.textContent+=' · Kontrolün etkisini yeniden inceleyin.';
  };
  form.onsubmit=ev=>ev.preventDefault();form.oninput=update;update();
  const tools=div(d,'tabs'),msg=notice(d);
  const windowLabel=el(d,'small','','m-window');
  const act=(cmd,extra={})=>{
   if((cmd==='approve'||cmd==='return'&&e?.action==='submit'||cmd==='draft'||cmd==='submit')&&!time(i.unit).open){
    d.updateWindow();msg.textContent='Süre kapandı. Kayıt gönderilmedi.';return;
   }
   if(extra.data){
    if(!eligible()){msg.textContent='Dönem hedefini ve yetkinizi kontrol edin.';return}
    extra.data.target=target(i);
   }
   send(cmd,{unit:i.unit,period,code:i.code,version:e?.id||0,...extra},msg);
  };
  if(eligible())for(const [cmd,label] of [['draft','Taslağı kaydet'],['submit','Müdür onayına gönder']])btn(tools,label,()=>{
   if(!form.reportValidity())return;
   const data=read();
   if(i.example){data.itemName=i.name;data.itemSource=i.source||'Eğitim örneği'}
   msg.textContent=validateEntry(i,data,cmd==='submit');
   if(!msg.textContent)act(cmd,{data});
  },cmd==='submit'?'primary':'plain');
  const director=ready()&&e?.action==='submit'&&mine('director',i.unit);
  const strategy=ready()&&e?.action==='approve'&&mine('strategy',i.unit);
  if(director||strategy){
   const reason=field(d,'İade gerekçesi','returnNote','','textarea');
   btn(tools,director?'Onayla ve stratejiye ilet':'Kesinleştir',()=>act(director?'approve':'accept'));
   btn(tools,'İade et',()=>reason.value.trim()?act('return',{note:reason.value.trim()}):msg.textContent='İade gerekçesini yazın.','plain');
  }
  if(ready()&&e?.action==='accept'&&state.admin)btn(tools,'Kamuya yayımla',()=>{if(confirm(i.mode==='progress'?'Aylık eylem sayısı ve ilerleme ortalamasına bu kayıt eklensin mi?':i.area==='budget'?'Bu bütçe gerçekleşmesi kamuya yayımlansın mı?':'Bu gösterge kamuya açık hedefe ulaşma istatistiğine eklensin mi?'))act('publish')});
  d.updateWindow=()=>{
   const timeNow=time(i.unit),canWrite=eligible()&&timeNow.open;
   for(const n of Object.values(fields))n.disabled=!canWrite;
   if(director||eligible()){
    const allowed=timeNow.open&&(director?mine('director',i.unit):canWrite);
    for(const n of d.querySelectorAll('.tabs button,[name=returnNote]'))n.disabled=!allowed;
    windowLabel.replaceChildren();
    if(!timeNow.open)windowLabel.textContent='Birim işlem süresi kapalı. Ek süre onaylanırsa giriş otomatik açılır.';
    else if(!demo)el(windowLabel,'span','','m-countdown').dataset.countdown=i.unit;
   }
  };
  d.updateWindow();
  history(d,state.events.filter(x=>x.period===period&&x.unit===i.unit&&x.code===i.code));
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
  if(mine('president')&&!state.admin){
   const pending=state.units.filter(u=>extra(u)?.action==='ask');
   if(pending.length)grid(card,['Müdürlük','Ek süre talebi','İşlem'],pending.map(u=>[name(u),extra(u).data.note,c=>btn(c,'İncele',()=>extensionDialog(u),'plain')]));
  }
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
  d.updateWindow=()=>{
   const latest=extra(u);
   if(latest?.id!==e?.id){
    for(const control of d.querySelectorAll('.tabs button'))control.disabled=true;
    el(d,'p',labels[latest?.action]||'Karar güncellendi.','m-info');
   }
  };
  const all=state.events.filter(x=>x.period===period&&x.unit===u&&x.code==='@time');
  const s=totals(unitItems(u),snapshot);
  el(d,'p',s.count+' kayıt · '+s.filled+' giriş · '+s.review+' stratejide · '+s.final+' kesinleşti');
  if(all.length)el(d,'p','Talep · '+all[0].data.note);
  if(t.until)el(d,'p','Ek süre bitişi · '+stamp(t.until));
  const requestable=mine('director',u)&&t.state==='Kilitli'&&!e;
  if(ready()&&(requestable||(mine('president')&&!state.admin&&e?.action==='ask'))){
   const note=field(d,'Gerekçe','note','','textarea'),tools=div(d,'tabs'),msg=notice(d);
   const act=cmd=>{
    if(!note.value.trim()&&cmd!=='grant'){msg.textContent='Gerekçe yazın.';return}
    if(cmd==='grant'&&!confirm(name(u)+' · '+period+' dönemi için şimdi 24 saat ek süre verilsin mi?'))return;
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
  if(ready())btn(head,'Yeni tanım',()=>newItem());
  el(c,'p','Aylık dağılımı kaydederek hedefi kesinleştirin. Veri girişi başladıktan sonra dağılım kilitlenir.','muted');
  grid(c,['Kod','Tanım','Hesaplama','Yıllık hedef','Bu dönem','Sıklık','İşlem'],rows.map(i=>{
   const saved=plan(i),locked=lockedPlan(i);
   return [i.code,i.name,modes[i.mode],fmt(saved?.annual??i.annual?.[year()])+' '+i.measure,
    scheduled(i)?fmt(target(i)):'—',saved?frequencies[saved.frequency||'month']:'Bekliyor',
    td=>btn(td,locked?'İncele':saved?'Düzenle':'Aylık dağılım',()=>distribute(i),'plain')];
  }));
  if(transfer){
   const {row,action,index}=transfer;transfer=null;
   if(!ready()||demo||!state.admin||row?.status!=='approved'||!['risk','control'].includes(category)||row.kind!==category||action?.unit!==unit||!Number.isInteger(index)||index<0){
    notice(c).textContent='Yalnızca yetkili müdürlüğe ait onaylanmış eylem aktarılabilir.';
    return;
   }
   const {key,existing,actionId}=monthlyActionRef(items,row,action,index);
   if(existing){
    notice(c).textContent='Eylem daha önce aktarıldı. '+existing.code+' · '+existing.start+' – '+existing.end;
    return;
   }
   newItem({row,action,index,key,actionId});
  }
 }
 function hasEntries(i){
  return state.events.some(e=>e.unit===i.unit&&i.code===e.code&&e.period.startsWith(year()+'-')&&e.action!=='new');
 }
 function lockedMonths(i){
  return budgetLocks(i,year(),plan(i),state.events,state.deadlines,serverNow());
 }
 function lockedPlan(i){
  if(!plan(i))return false;
  if(i.area!=='budget')return hasEntries(i);
  const fixed=lockedMonths(i);
  return planningIndexes(i,year(),plan(i).frequency).every(n=>fixed.includes(n));
 }
 function distribute(i){
  const d=pop(root,'Aylık dağılım · '+year());facts(d,i);
  const existing=plan(i),locked=lockedPlan(i),fixed=lockedMonths(i);
  const historyRows=state.events.filter(e=>e.unit===i.unit&&e.code===i.code&&e.period===year()&&e.action==='plan');
  const budget=i.area==='budget',top=div(d,'m-tools');
  let change;
  if(budget){
   change=field(top,'Yıllık net ödenek değişikliği (± TL)','change',i.change,'number');
   change.removeAttribute('min');change.step='0.01';change.disabled=locked||!ready();
   if(fixed.length&&!locked)el(d,'p','Girişi yapılan veya süresi dolan aylar korunur. Yeni tutarı kalan aylara dağıtın.','m-info');
  }
  const reference=i.strategyTarget;
  const annual=field(top,budget?'Güncel ödenek · TL':'Yıl hedefi · '+i.measure,'annual',budget?round(i.initialBudget+i.change):
    (locked?existing?.annual:reference)??existing?.annual??i.annual?.[year()]??'','number');
  annual.readOnly=budget||reference!=null;
  if(change)change.oninput=()=>annual.value=change.value===''?'':round(i.initialBudget+change.valueAsNumber);
  if(reference!=null)el(d,'p','Stratejik plan hedefi · '+fmt(reference)+' '+i.measure+(locked&&reference!==existing.annual?' · Mevcut kayıt kilitlidir. Revizyonu inceleyin.':''),'muted');
  const frequency=select(top,'Ölçüm sıklığı',frequencies,existing?.frequency||'month');
  frequency.name='frequency';frequency.disabled=fixed.length>0;
  const group=div(d,'m-months'),months=monthNames.map((m,n)=>field(group,m,'month'+n,existing?.values[n]??'','number'));
  const legacy=existing?[]:state.events.filter(e=>e.unit===i.unit&&i.code===e.code&&e.period.startsWith(year()+'-')&&e.data?.target!=null&&['submit','approve','accept','publish'].includes(e.action));
  const msg=notice(d);
  let indexes=[];
  function update(){
   indexes=planningIndexes(i,year(),frequency.value);
   months.forEach((n,k)=>{
    n.disabled=!!locked||fixed.includes(k)||!indexes.includes(k);
    n.parentNode.classList.toggle('m-inactive',!indexes.includes(k));
    if(i.mode==='sum'&&!indexes.includes(k))n.value=0;
    if(budget)n.step='0.01';
   });
   for(const e of legacy){
    const n=months[+e.period.slice(5)-1];n.readOnly=true;n.value=e.data.target;
   }
   msg.textContent=indexes.length?'':'Seçtiğiniz sıklıkta geçerli bir ölçüm ayı yok.';
  }
  frequency.onchange=update;update();
  if(historyRows.length){
   const history=el(d,'details');el(history,'summary','Revizyon geçmişi ('+historyRows.length+')');
   grid(history,['Revizyon','Tarih','Kullanıcı','Sıklık',...(budget?['Net değişim (TL)']:[]),'Yıl hedefi',...monthNames],historyRows.map((e,k)=>[
    k+1,stamp(e.at),e.actor,frequencies[e.data.frequency||'month'],...(budget?[fmt(e.data.change??round(e.data.annual-i.initialBudget))]:[]),fmt(e.data.annual),...e.data.values.map(fmt)
   ]).reverse());
  }
  if(locked||!ready()){
   el(d,'p',locked?'Bu yıl için değiştirilebilecek ölçüm ayı kalmadı.':'Sunucu güncellemesi bekleniyor.','m-sample');
   for(const m of months)m.disabled=true;
   annual.disabled=frequency.disabled=true;
   return;
  }
  if(legacy.length)el(d,'p','Önceden gönderilen aylardaki hedefler korunur. Bu ayları kapsayan bir sıklık seçin.','m-sample');
  function fill(kind){
   if(!indexes.length)return;
   if(!annual.value||!annual.checkValidity()){msg.textContent='Yıl hedefini girin.';return}
   const values=revisedDistribution(i,+annual.value,kind,indexes,fixed,existing?.values);
   if(!values){msg.textContent='Güncel ödenek kilitli ayların toplamının altında kalamaz.';return}
   months.forEach((n,k)=>{if(!n.readOnly&&!n.disabled)n.value=values[k]});
   update();d.oninput();
  }
  btn(top,i.mode==='progress'?'Kademeli dağıt':i.mode==='sum'?'Eşit dağıt':'Her aya uygula',()=>fill('even'),'plain');
  if(i.mode==='sum')btn(top,'Yaz ağırlıklı dağıt',()=>fill('season'),'plain');
  el(d,'p','Yalnızca ölçüm aylarında veri girişi yapılır. Üç aylık ölçümlerde mart, haziran, eylül ve aralık sonu değerleri kullanılır.','muted');
  if(i.mode==='progress')el(d,'p','Ay sonundaki toplam ilerlemeyi girin. İlerleme hedefleri azalamaz.','muted');
  btn(d,'Dağılımı kaydet',()=>{
   if(!indexes.length)return;
   if(budget&&(!change.value||!change.checkValidity()||+annual.value!==round(i.initialBudget+change.valueAsNumber))){msg.textContent='Geçerli bir net değişiklik girin. En fazla iki ondalık basamak kullanılabilir.';return}
   if(legacy.some(e=>!indexes.includes(+e.period.slice(5)-1))){msg.textContent='Önceki giriş ayları bu sıklıkta yer almıyor.';return}
   if([annual,...months.filter(n=>!n.disabled)].some(n=>!n.value||!n.checkValidity()||!Number.isFinite(n.valueAsNumber)||n.valueAsNumber<0)){msg.textContent='Geçerli dönemlere sıfır veya pozitif değer girin.';return}
   const values=months.map(n=>+n.value),a=+annual.value;
   for(let k=0;k<12;k++)if(!indexes.includes(k))values[k]=i.mode==='progress'&&k>0?values[k-1]:0;
   if(['progress','percent'].includes(i.mode)&&Math.max(a,...values)>100){msg.textContent='Oran en fazla 100 olabilir.';return}
   if(i.mode==='sum'&&round(values.reduce((s,n)=>s+n,0))!==a){msg.textContent='Ayların toplamı yıl hedefine eşit olmalı.';return}
   if(i.mode==='progress'&&(values.some((n,k)=>n<values[k-1])||values[indexes.at(-1)]!==a)){msg.textContent='Hedefler azalamaz ve son dönem yıl hedefiyle eşleşmelidir.';return}
   send('plan',{unit,year:year(),code:i.code,annual:a,...(budget?{change:change.valueAsNumber}:{}),values,frequency:frequency.value,version:plans.get(i.code)?.id||0},msg);
  });
 }
 function newItem(imported){
  const budget=category==='budget';
  const d=pop(root,areas[category]+' · Yeni tanım'),progress=['control','risk'].includes(category);
  el(d,'p',name(unit)+' · '+period);
  const f=el(d,'form','','m-fields');
  const code=field(f,'Benzersiz kod','code');code.pattern='(?:[A-Z0-9]|-){3,36}';code.placeholder=budget?'Örnek BUT-2027-001':'Örnek IK-2027-01';
  const source=field(f,'Plan referansı ve tarihi','source');
  const title=field(f,budget?'Ödenek kaleminin adı':progress?'Eylem ve beklenen çıktı':'Gösterge adı','title','','textarea');
  const start=field(f,'Başlangıç ayı','start',budget?year()+'-01':period,'month'),end=field(f,'Bitiş ayı','end',year()+'-12','month');
  for(const n of [start,end]){n.min='2025-01';n.max='2029-12'}
  let condition,risk,flow,goal,mode,measure,lower;
  const budgetFields={};
  if(category==='control'){
   condition=select(f,'Genel şart',[['','Şart seçin'],...Object.entries(conditions).map(([k,v])=>[k,k+' · '+v])]);
  }
  const riskSource=monthlyRiskSource(imported?.row,processes);
  // A collaborating department can own an approved action without owning
  // any step in the source flow. Only that action may use this extra link.
  const linked=riskSource?[riskSource.process].filter(Boolean):processes.map(r=>r.data).filter(p=>p.units.includes(people[unit].key));
  if(riskSource?.direct){
   el(f,'small','İdare risk kontrol eylem planı · Stratejik hedefler · '+riskSource.targets.join(', '),'wide');
  }else if(category==='risk'||category==='process'){
   flow=select(f,'İlgili süreç',[['','Süreç seçin'],...linked.map(p=>[p.ref,p.ref+' · '+p.name])]);
   const info=el(f,'small','Sürecin bağlı olduğu hedefler otomatik alınır.');
   flow.onchange=()=>info.textContent='Hedefler · '+(riskSource?.targets.join(', ')||linked.find(p=>p.ref===flow.value)?.targets.join(', ')||'—');
  }
  if(category==='risk')risk=field(f,'Risk tanımı','risk','','textarea');
  if(category==='plan'||budget)goal=select(f,'Stratejik hedef',[['','Hedef seçin'],...(initial.goals||goals).map(g=>[g.code,g.code+' · '+g.title])]);
  if(budget){
   for(const [k,label] of [['program','Program'],['subprogram','Alt program'],['activity','Faaliyet'],['economic','Ekonomik sınıflandırma']]){
    budgetFields[k]=field(f,label,k);
   }
   const indicator=budgetFields.performanceCode=select(f,'Performans göstergesi',[]);
   indicator.name='performanceCode';
   goal.onchange=()=>{
    const matching=items.filter(i=>i.unit===unit&&['plan','process'].includes(i.area)&&i.goals?.includes(goal.value)&&(!i.start||i.start.slice(0,4)<=year())&&(!i.end||i.end.slice(0,4)>=year()));
    indicator.replaceChildren(new Option(!goal.value?'Önce hedef seçin':matching.length?'Gösterge seçin':'Önce bu hedef için gösterge tanımlayın',''),...matching.map(i=>new Option(i.code+' · '+i.name,i.code)));
   };
   goal.onchange();
   const original=budgetFields.initialBudget=field(f,'Başlangıç ödeneği (TL)','initialBudget','','number');
   const change=budgetFields.change=field(f,'Net ödenek değişikliği (± TL)','change',0,'number');
   original.step=change.step='0.01';change.removeAttribute('min');
   const result=el(f,'output','','m-info wide');
   original.oninput=change.oninput=()=>{result.textContent='Güncel ödenek · '+fmt(round(+original.value+ +change.value))+' TL'};
  }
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
    if(flow){
     flow.value=riskSource.ref||'';
     flow.onchange();
     flow.disabled=true;
    }
   }
   el(d,'p','Onaylı eylemin metnini, çıktısını ve uygulanacağı ayları kontrol edin. Tanımı kaydet düğmesine basana kadar kayıt oluşturulmaz.','m-info');
  }
  if(!progress&&!budget){
   mode=select(f,'Hesaplama',Object.entries(modes).filter(([k])=>k!=='progress'));
   measure=field(f,'Ölçü birimi','measure');
   lower=select(f,'Başarı yönü',{'0':'Artış','1':'Azalış'});
  }
  for(const n of f.querySelectorAll('input,select,textarea'))n.required=true;
  f.onsubmit=e=>e.preventDefault();
  const msg=notice(d);
  if(imported&&(riskSource?!riskSource.ref||!riskSource.targets.length:!condition?.value)){
   msg.textContent='Eylemin genel şartı veya ilgili süreci bu müdürlükte bulunamadı. Plan ile müdürlük eşleştirmesini kontrol edin.';
   return;
  }
  btn(d,'Tanımı kaydet',()=>{
   if(!f.reportValidity())return;
   const p=linked.find(r=>r.ref===flow?.value);
   if(start.value>end.value||!title.value.trim()||!source.value.trim()||items.some(i=>i.code===code.value)){msg.textContent='Kodu, tarih aralığını ve açıklamaları kontrol edin.';return}
   const item={code:code.value,unit,area:category,name:title.value.trim(),source:source.value.trim(),start:start.value,end:end.value,
    mode:budget?'sum':progress?'progress':mode.value,measure:budget?'TL':progress||mode.value==='percent'?'%':measure.value.trim(),lower:lower?.value==='1',
    condition:condition?.value,risk:risk?.value.trim(),process:riskSource?.ref||flow?.value,goals:riskSource?.targets||(goal?[goal.value]:p?.targets||[])};
   if(budget){
    if(!start.value.startsWith(year()+'-')||!end.value.startsWith(year()+'-')){msg.textContent='Ödenek kalemi seçilen bütçe yılı içinde olmalıdır.';return}
    for(const [key,input] of Object.entries(budgetFields)){
     if(!input.value.trim()){msg.textContent='Ödenek bilgilerini tamamlayın.';return}
     item[key]=input.type==='number'?input.valueAsNumber:input.value.trim();
    }
    const indicator=items.find(i=>i.code===item.performanceCode&&i.unit===unit);
    if(!indicator||!available(indicator,item.start)||!available(indicator,item.end)){msg.textContent='Gösterge tüm ödenek dönemini kapsamalıdır.';return}
    const annual=round(item.initialBudget+item.change);
    if(annual<0){msg.textContent='Güncel ödenek negatif olamaz.';return}
    item.annual={[year()]:annual};
   }
   if(imported){
    const {row,action,index}=imported;
    item.workspace={id:row.id,index,rev:row.rev,...(imported.actionId?{actionId:imported.actionId}:{}),indicator:action.indicator,partners:action.partners,due:action.due};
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
  el(b,'p','Birim sorumlusu, bütçe sorumlusu ve müdür seçilen müdürlükte, strateji ve başkanlık tüm idarede görev yapar. Bütçe girişini yalnızca ilgili müdürlüğe atanmış Mali Hizmetler bütçe sorumlusu yapar. Her görevde bir asil veya vekil tanımlanır. Başkan onayı sistem içinde kayıt altına alınır.');
  const actions=div(b,'m-tools'),msg=notice(b);
  const list=div(b,'m-list');
  function display(){
   list.replaceChildren();
   grid(list,['Yetki','Kapsam','Hesap','Başlangıç','Bitiş','Olur','İşlem'],state.jobs.map(j=>[
    offices[j.duty]+(j.alternate?' (vekil)':''),name(j.unit),users.find(u=>u.id===j.person)?.username||'—',j.valid_from,j.valid_to,j.mandate,
    td=>ready()&&btn(td,'Kaldır',()=>{if(confirm('Görevlendirme kaldırılsın mı?'))send('remove',{duty:j.duty,unit:j.unit},msg)},'plain')]));
  }
  display();history(b,state.events.filter(e=>['assign','remove'].includes(e.action)));
  request('/functions/v1/manage-users',{method:'POST',token,body:{action:'list'}}).then(result=>{
   if(!b.isConnected)return;
   users=result.users;display();if(!ready())return;btn(actions,'Görevlendir',()=>{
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
  const months=reportPeriods(period,reportSpan);
  const span=months.length===1?period:months[0]+' – '+period;
  const headline=(demo?'Gösterim · ':'')+'İzleme raporu · '+span;
  select(tools,'Seçilen ay sonuna kadar',{'1':'Aylık','3':'Son üç ay','6':'Son altı ay','9':'Son dokuz ay','12':'Yıl başından',q:'Çeyrek başından',h:'Yarıyıl başından'},reportSpan,v=>{reportSpan=v;paint()});
  select(tools,'İzleme alanı',{'':'Tüm alanlar',...areas},filter,v=>{filter=v;paint()});
  el(box,'h2',headline);
  el(box,'p','İdare uyum planının haziran ve aralık izlemeleri için ilgili ayı ve yarıyıl seçeneğini kullanın. Risk planında kurumun izleme dönemi esas alınır.','muted');
  const entered=new Set(state.events.map(e=>e.code+'/'+e.period));
  const expected=(i,p)=>scheduled(i,p)&&(!!plan(i)||entered.has(i.code+'/'+p));
  const data=items.filter(i=>state.units.includes(i.unit)&&(!filter||i.area===filter)&&months.some(p=>expected(i,p)));
  const snaps=months.map(p=>stateAt(state.events,p));
  const summary=(rows)=>{
   let total={count:0,filled:0,submitted:0,review:0,final:0,hit:0,issues:0,returned:0};
   months.forEach((p,n)=>{
    const v=totals(rows.filter(i=>expected(i,p)),snaps[n]);
    for(const k in total)total[k]+=v[k];
   });
   return total;
  };
  const stats=summary(data),nonFinancial=summary(data.filter(i=>i.area!=='budget'));
  if(!filter){
   const bars=div(box,'m-bars');
   for(const [area,label] of Object.entries(areas)){
    const v=summary(data.filter(i=>i.area===area));
    const row=div(bars,'meter');
    el(row,'span',label);el(row,'strong',v.final+' / '+v.count+' kesinleşti');
    const bar=el(row,'progress');bar.max=Math.max(1,v.count);bar.value=v.final;bar.setAttribute('aria-label',label);
   }
  }
  cards(box,[['Kayıt doluluğu',pct(stats.filled,stats.count),stats.filled+' / '+stats.count+' aylık satır'],['Müdür onayında',stats.submitted,stats.returned+' iade'],['Kesinleşen',stats.final,stats.review+' stratejide'],['Hedefe ulaşan',pct(stats.hit,nonFinancial.final),stats.hit+' / '+nonFinancial.final+' · Bütçe hariç']]);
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
    if(!expected(i,p))continue;
    const e=snaps[n].get(i.unit+'/'+i.code),v=e?.data;
    if(e)entries.push(e);
    monthlyRows.push([name(i.unit),p,areas[i.area],i.code,v?.itemName||i.name,labels[e?.action]||'Kayıt görünmüyor',v?.target??plan(i)?.values[+p.slice(5)-1],value(i.mode,v),deviation(i,v),i.measure,i.goals?.join(', '),i.process,i.condition,i.risk,v?.before,v?.after,v?.work,v?.proof,effect[v?.effect],v?.reason,v?.correction,v?.notes,v?.review,e?stamp(e.at):'']);
   }
   const accepted=entries.filter(e=>['accept','publish'].includes(e.action)),last=accepted.at(-1);
   const result=assessment(i,last?.data);
   summaryRows.push([name(i.unit),areas[i.area],i.code,last?.data.itemName||i.name,i.measure,accepted.length,months.filter(p=>expected(i,p)).length,aggregate(i,accepted),last?.period,last?.data.target,result]);
   if(i.unit===unit)selectedRows.push(summaryRows.at(-1).slice(1));
   if(last&&result!=='Hedefe ulaşıldı'&&result!=='Harcamalar plana uygun')exceptions.push([name(i.unit),i.code,last.period,result,last.data.reason,last.data.correction]);
  }
  grid(cut,detailHead.slice(1),selectedRows);
  const warn=div(root);
  el(warn,'h2','İnceleme gerektiren sonuçlar');
  el(warn,'p','Son kesin ayda hedefin gerisinde kalan, bütçe planından sapan, etkisiz bulunan veya tamamlandığı hâlde risk puanı düşmeyen kayıtlar.');
  const exHead=['Müdürlük','Kod','Ay','Değerlendirme','Gerekçe','Düzeltici faaliyet'];
  grid(warn,exHead,exceptions);
  const extHead=['Müdürlük','Ay','İşlem','Tarih','Ek süre bitişi','Gerekçe','İşlem sahibi'];
  const extRows=state.events.filter(e=>e.code==='@time'&&months.includes(e.period)).map(e=>[name(e.unit),e.period,labels[e.action],stamp(e.at),e.action==='grant'?stamp(Date.parse(e.at)+86400000):'—',e.data.note,e.actor]);
  if(extRows.length){el(warn,'h2','Ek süre geçmişi');grid(warn,extHead,extRows)}
  btn(tools,'Excel indir',()=>exportTables((demo?'Ornek-':'')+'Izleme-'+period+'-'+reportSpan,[
   ['Birimler',[[headline,areas[filter]||'Tüm alanlar'],unitHead,...unitRows]],['Dönem sonuçları',[detailHead,...summaryRows]],['Aylık kayıtlar',[logHead,...monthlyRows]],['İnceleme',[exHead,...exceptions]],['Ek süreler',[extHead,...extRows]]
  ]));
  btn(tools,'Yazdır / PDF',()=>window.print(),'plain');
 }
 return refresh();
}
