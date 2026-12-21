// Annual plan definitions are separate from the approved, dated measurements.
import {baseItems,canonicalCode} from './monthly-model.js?v=str41';

const years=[2025,2026,2027,2028,2029];
const activityFields=[
 ['summary','Genel bilgiler ve yürütülen faaliyetler'],
 ['assessment','Sonuçların değerlendirilmesi ve sapmaların nedenleri'],
 ['measures','Öneriler ve alınacak tedbirler'],
 ['debts','Borç durumu ve diğer mali bilgiler'],
 ['subsidiaries','Bağlı idareler, işletmeler ve ortaklıklar']
];
export const activityKey=(unit,year)=>'FR-'+year+'-'+(unit??'all');
const pg=g=>g.performanceCode??('PG'+g.code.slice(1)+'.1');
const goalCode=/^H([1-9]\d?)\.([1-9]\d?)$/;
const unitId=n=>Number.isInteger(n)&&n>=0&&n<16;
const plain=v=>typeof v==='string'&&v.trim()!=='';
const validNumber=n=>Number.isFinite(n)&&n>=0&&n<=1e14;
export function goalError(d){
 if(!goalCode.test(d.code)||!plain(d.title)||!plain(d.kpi)||!plain(d.unit))return 'Hedef, gösterge ve ölçü birimini belirtin.';
 if(!unitId(d.owner)||!Array.isArray(d.partners)||d.partners.some(n=>!unitId(n)||n===d.owner)||new Set(d.partners).size!==d.partners.length)return 'Sorumlu müdürlük iş birliği listesinde yer alamaz.';
 if(typeof d.lower!=='boolean'||typeof d.performanceCode!=='string')return 'Başarı yönü ve gösterge bağlantısını kontrol edin.';
 if(years.some(y=>!validNumber(d.annual?.[y])||(d.unit==='%'&&d.annual[y]>100)))return 'Beş yılın hedeflerini kontrol edin. Yüzdeler 0–100 arasında olmalıdır.';
 return '';
}
function latest(docs){
 const rows=new Map();
 for(const d of docs||[])if(d?.key&&d.data&&(!rows.has(d.key)||+rows.get(d.key).revision<+d.revision))rows.set(d.key,d);
 return rows;
}
export function mergeStrategy(goals,objectives,docs=[]){
 const rows=latest((docs||[]).filter(r=>r?.published===true));
 const names=[...objectives],byKey=new Map(goals.map(g=>[g.code,g]));
 const sorted=[...rows.values()].sort((a,b)=>a.key.localeCompare(b.key,'tr',{numeric:true}));
 for(const {kind,key,data} of sorted){
  if(kind==='objective'&&/^A[1-9]\d?$/.test(key)&&plain(data.title)&&+key.slice(1)<=names.length+1)names[+key.slice(1)-1]=data.title;
 }
 for(const {kind,key,data} of sorted){
  if(kind!=='goal'||key!==data.code||goalError(data)||!names[+key.slice(1).split('.')[0]-1])continue;
  const prior=byKey.get(key);
  const g={...prior,...data,annual:{...data.annual},partners:[...data.partners]};
  if(!prior||prior.unit!==data.unit||pg(prior)!==pg(data))g.value=null;
  byKey.set(key,g);
 }
 return {objectives:names,goals:[...byKey.values()].sort((a,b)=>a.code.localeCompare(b.code,'tr',{numeric:true}))};
}

function el(host,tag,text='',css=''){
 const n=document.createElement(tag);n.textContent=text;n.className=css;host.append(n);return n;
}
function action(host,text,click,css='plain'){
 const b=el(host,'button',text,css);b.type='button';b.onclick=click;return b;
}
function field(host,title,name,value,options,max=300){
 const label=el(host,'label',title);
 const tag=options?'select':max>300?'textarea':'input';
 const n=el(label,tag);
 if(options)for(const [k,v] of options)n.add(new Option(v,String(k)));
 else n.maxLength=max;
 n.name=name;n.required=true;n.value=value??'';
 return n;
}
const op=(ctx,cmd,p={})=>ctx.request('/rest/v1/rpc/str_strategy',{method:'POST',token:ctx.token,body:{cmd,p}});
const stamp=r=>r?'Revizyon '+r.revision+' · '+(r.published?'Yayında':'Taslak')+' · '+new Date(r.at).toLocaleDateString('tr-TR',{timeZone:'Europe/Istanbul'}):'Henüz sürüm kaydedilmedi';
function explain(host,kind,d,people){
 if(kind==='objective'){el(host,'p',d.title);return}
 if(kind==='goal'){
  el(host,'strong',d.title);el(host,'p',d.kpi);
  el(host,'p',years.map(y=>y+' · '+(d.annual?.[y]??'—')+' '+d.unit).join('  /  '));
  const name=n=>people?.find(p=>p.id===n)?.name??'MD-'+(n+1);
  el(host,'small',[name(d.owner),d.lower?'Azalış':'Artış',d.performanceCode,...(d.partners||[]).map(name)].filter(Boolean).join(' · '));
  return;
 }
 for(const [key,title] of activityFields)if(d[key]){el(host,'strong',title);el(host,'p',d[key])}
}
function popup(host,ctx,title,rec,onSave,build){
 const d=el(host,'dialog','','strEdit');d.setAttribute('aria-label',title);
 let changed=false,saving=false;
 function leave(){
  if(saving||changed&&!confirm('Kaydedilmemiş değişiklikler silinsin mi?'))return;
  if(changed)ctx.mark?.(false);
  d.close();d.remove();
 }
 d.oncancel=e=>{e.preventDefault();leave()};
 const top=el(d,'div','','seLine');
 el(top,'h2',title);
 action(top,'Kapat',leave);
 el(d,'small',stamp(rec));
 const form=el(d,'form');
 const read=build(form);
 const note=el(form,'div','','seNote');note.setAttribute('role','status');
 const buttons=el(form,'div','','seLine');
 for(const [cmd,text] of [['save','Taslağı kaydet'],['publish','Onayla ve yayımla']]){
  const b=el(buttons,'button',text,cmd==='publish'?'primary':'plain');b.value=cmd;b.type='submit';
 }
 action(buttons,'Vazgeç',leave);
 const history=el(d,'details');el(history,'summary','Revizyon geçmişi');
 const body=el(history,'div');
 history.ontoggle=async()=>{
  if(!history.open||body.childElementCount)return;
  if(!rec){body.textContent='Henüz sürüm yok.';return}
  body.textContent='Yükleniyor…';
  try{
   const rows=await op(ctx,'history',{key:rec.key});
   body.replaceChildren();
   for(const row of rows.filter(r=>r.key===rec.key).sort((a,b)=>b.revision-a.revision)){
    const item=el(body,'details');el(item,'summary',stamp(row));explain(item,row.kind,row.data,ctx.people);
   }
   if(!body.childElementCount)body.textContent='Henüz sürüm yok.';
  }catch{body.textContent='Sürümler yüklenemedi. Kapatıp yeniden açın.'}
 };
 form.oninput=()=>{changed=true;ctx.mark?.(true)};
 form.onsubmit=async e=>{
  e.preventDefault();if(saving)return;
  const cmd=e.submitter?.value||'save',pub=cmd==='publish';
  const p=read(pub);
  if(typeof p==='string'){note.textContent=p;return}
  if(pub&&!confirm(p.key+' kaydını onaylayıp kamuya açmak istiyor musunuz? Kişisel veri ve kurum içi not bulunmadığını doğrulayın.'))return;
  saving=true;form.inert=true;note.textContent='Kaydediliyor…';
  let row;
  try{
   row=await op(ctx,cmd,{...p,version:rec?.revision??0});
   if(row?.key!==p.key||!row.revision)throw Error('version');
  }catch{
   note.textContent='Kayıt tamamlanamadı. Yazdıklarınızı saklayın, yetkinizi ve son revizyonu kontrol edin.';
   return;
  }finally{saving=false;form.inert=false}
  if(!d.isConnected)return;
  changed=false;ctx.mark?.(false);leave();onSave(row);
 };
 d.showModal();
}
function goalForm(form,ctx,current,code,items){
 const {people}=ctx;
 const g=current||{},src=items.find(i=>i.code===(g.code?pg(g):''));
 const title=field(form,'Stratejik hedef','title',g.title,null,260);
 const metric=field(form,'Performans göstergesi','kpi',g.kpi,null,520);
 const pair=el(form,'div','','sePair');
 const owner=field(pair,'Sorumlu müdürlük','owner',g.owner??src?.unit??'',[['','Müdürlük seçin'],...people.map(d=>[d.id,d.name])]);
 const binding=field(pair,'Gerçekleşme kaynağı','performanceCode','',[]);
 const unit=field(pair,'Ölçü birimi','unit',g.unit,null,35);
 const lower=field(pair,'Başarı yönü','lower',g.lower?'1':'0',[[0,'Artış'],[1,'Azalış']]);
 const info=el(form,'small');
 const partners=el(form,'details');el(partners,'summary','İş birliği yapılan müdürlükler');
 const boxes=el(partners,'div','','sePair');
 const checks=people.map(d=>{
  const label=el(boxes,'label','','seCheck');
  const check=el(label,'input');check.type='checkbox';check.value=String(d.id);check.checked=g.partners?.includes(d.id)||false;
  el(label,'span',d.name);return check;
 });
 function connect(){
  const item=items.find(i=>i.code===binding.value&&i.unit===+owner.value);
  if(item){unit.value=item.measure;lower.value=item.lower?'1':'0';if(!metric.value)metric.value=item.name}
  unit.readOnly=lower.disabled=!!item;
  info.textContent=item?'Kaynak · '+item.name+'. Ölçü birimi ve başarı yönü bu kayıttan alınır.':'Yayından sonra Performans programında bu hedef için bir gösterge tanımlayın ve burada seçin. Bağlantı kurulana kadar gerçekleşme gösterilmez.';
 }
 function choices(){
  const previous=binding.value;
  binding.replaceChildren(new Option('Henüz bağlı değil',''));
  for(const i of items)if(owner.value!==''&&i.unit===+owner.value&&i.area==='plan'&&canonicalCode(i.code)===i.code&&i.goals?.includes(code))
   binding.add(new Option(i.code+' · '+i.name,i.code));
  binding.value=previous||src?.code||'';if(binding.selectedIndex<0)binding.value='';
  for(const c of checks){c.disabled=c.value===owner.value;if(c.disabled)c.checked=false}
  connect();
 }
 binding.onchange=connect;owner.onchange=choices;choices();
 el(form,'strong','Yıllık hedef değerleri');
 const grid=el(form,'div','','seYears');
 const inputs=years.map(y=>{
  const n=field(grid,y,'annual'+y,g.annual?.[y]);n.type='number';n.min='0';n.step='0.0001';return n;
 });
 return ()=>{
  const data={code,title:title.value.trim(),kpi:metric.value.trim(),unit:unit.value.trim(),lower:lower.value==='1',owner:+owner.value,
   partners:checks.filter(n=>n.checked&&!n.disabled).map(n=>+n.value),performanceCode:binding.value,
   annual:Object.fromEntries(years.map((y,i)=>[y,+inputs[i].value]))};
  return goalError(data)||{key:code,kind:'goal',data};
 };
}
export function strategyEditor(root,ctx){
 if(!ctx.manager||!ctx.token)return;
 const {goals,objectives,people,view}=ctx;
 const state=ctx.refreshState?(ctx.refreshState.editor??={}):{};
 const host=el(root,'section','','block strEditor');
 const row=el(host,'div','','seLine');
 const year=field(row,'Yıl','planYear',state.year||+ctx.year||2026,years.map(n=>[n,n]));
 year.onchange=()=>{state.year=+year.value};
 const note=el(host,'div','','seNote');note.setAttribute('role','status');
 if(view!=='goals'){
  const unit=field(row,'Müdürlük','planUnit',state.unit??ctx.unit??0,people.map(d=>[d.id,d.name]));
  unit.onchange=()=>{state.unit=+unit.value};
  const budget=view==='program';
  action(row,budget?'Ödenekleri planla':'Gösterge ve hedefleri planla',()=>ctx.plan(budget?'budget':'plan',+unit.value,+year.value),'primary');
  if(ctx.report)action(row,'Rapor al',()=>ctx.report(+unit.value,+year.value));
  el(host,'small',budget?'Program, alt program, faaliyet, ekonomik kod ve göstergeyi eşleştirin. Başlangıç ödeneğini ve değişiklikleri girin.':'Gösterge tanımını seçin veya yeni bir tanım ekleyin. Yıllık hedefi ölçüm dönemlerine dağıtın.');
  return;
 }
 const title=el(row,'strong','Planı düzenle');row.prepend(title);
 const selected=field(row,'Amaç veya hedef','planKey','',[]);
 let docs=latest(ctx.docs),items=[],ready=false,loading=false;
 const objective=k=>'A'+(+k.slice(1).split('.')[0]);
 function list(choose){
  const options=new Map(objectives.map((t,i)=>['A'+(i+1),t]));
  for(const g of goals)options.set(g.code,g.title);
  for(const [key,r] of docs)if(['objective','goal'].includes(r.kind))options.set(key,r.data.title);
  selected.replaceChildren();
  const keys=[...options.keys()].sort((a,b)=>objective(a).localeCompare(objective(b),'tr',{numeric:true})||a.localeCompare(b,'tr',{numeric:true}));
  for(const k of keys)selected.add(new Option(k+' · '+(docs.get(k)?.published===false?'Taslak · ':'')+options.get(k),k));
  if(choose&&options.has(choose))selected.value=choose;
  sync();
 }
 const save=r=>{
  docs.set(r.key,r);state.key=r.key;
  list(r.key);
  note.textContent=r.published?'Yeni sürüm yayımlandı.':'Taslak kaydedildi. Önceki yayın korundu.';
  if(r.published)ctx.commit?.(r);
 };
 function edit(key){
  if(!ready)return;
  const rec=docs.get(key);
  if(key.startsWith('A')){
   const initial=rec?.data.title??objectives[+key.slice(1)-1];
   popup(host,ctx,key+' · Stratejik amaç',rec,save,form=>{
    const name=field(form,'Amaç','title',initial,null,420);
    return ()=>name.value.trim()?{key,kind:'objective',data:{title:name.value.trim()}}:'Amaç boş bırakılamaz.';
   });
  }else{
   const initial=rec?.data||goals.find(g=>g.code===key);
   popup(host,ctx,key+' · Hedef ve gösterge',rec,save,form=>goalForm(form,ctx,initial,key,items));
  }
 }
 const editBtn=action(row,'Düzenle',()=>edit(selected.value),'primary');
 const addObj=action(row,'Yeni amaç',()=>{
  const key='A'+(objectives.length+1);
  if(docs.has(key))note.textContent='Yeni bir amaç eklemeden önce '+key+' taslağını yayımlayın.';
  else edit(key);
 });
 const addGoal=action(row,'Yeni hedef',()=>{
  const prefix='H'+objective(selected.value).slice(1)+'.';
  const n=1+Math.max(0,...[...selected.options].filter(o=>o.value.startsWith(prefix)).map(o=>+o.value.slice(prefix.length)));
  if(n<=99)edit(prefix+n);
 });
 const distribute=action(row,'Dönemlere dağıt',()=>{
  const g=goals.find(g=>g.code===selected.value);
  const i=g&&items.find(i=>i.code===pg(g));
  if(g)ctx.plan('plan',i?.unit??g.owner??0,+year.value,i?.code);
 });
 if(ctx.report)action(row,'Rapor al',()=>ctx.report(null,+year.value));
 const hint=el(host,'small');
 function sync(){
  const k=selected.value,rec=docs.get(k),g=goals.find(g=>g.code===k);
  editBtn.disabled=!ready||!k;addObj.disabled=!ready||objectives.length>=99;
  addGoal.disabled=!ready||!k||!objectives[+objective(k).slice(1)-1];
  distribute.hidden=!g||rec?.published===false||!ready;
  hint.textContent=[rec?stamp(rec):'Eğitim modeli',g?((pg(g)||'Bağlantı bekleniyor')+' · '+g.annual[year.value]+' '+g.unit):'Yeni hedef seçili amaca bağlanır.'].join(' · ');
 }
 selected.onchange=year.onchange=()=>{state.year=+year.value;state.key=selected.value;if(ready)note.textContent='';sync()};
 list(state.key);
 async function load(){
  if(loading)return;loading=true;
  note.textContent='Plan sürümleri yükleniyor…';
  try{
   const [records,monthly]=await Promise.all([
    op(ctx,'read'),ctx.request('/rest/v1/rpc/str_monthly',{method:'POST',token:ctx.token,body:{cmd:'read',p:{year:year.value}}})
   ]);
   if(!host.isConnected)return;
   if(!Array.isArray(records)||!Array.isArray(monthly.custom))throw Error('data');
   docs=latest([...(ctx.docs||[]),...records]);
   items=[...baseItems,...monthly.custom];
   ready=true;note.textContent='';list(state.key||selected.value);
  }catch{
   note.textContent='Düzenleme bilgileri alınamadı. ';
   action(note,'Tekrar dene',load);
  }finally{loading=false}
 }
 return load();
}

export async function activityEditor(root,ctx){
 const year=+ctx.year,unit=ctx.unit??null,key=activityKey(unit,year);
 const host=el(root,'section','','block strEditor');
 const head=el(host,'div','','seLine');
 el(head,'h3',year+' · '+(unit==null?'İdare':'Birim')+' değerlendirmesi');
 const body=el(host,'div');
 let row;
 function paint(r,saved=false){
  row=r;
  body.replaceChildren();
  if(!r)el(body,'p','Bu dönem için henüz değerlendirme metni yok.');
  else{
   el(body,'small',stamp(r));
   explain(body,'activity',r.data);
   ctx.commit?.(r,saved);
  }
 }
 function open(){
  popup(host,ctx,key+' · Faaliyet raporu',row,r=>paint(r,true),form=>{
   el(form,'small','Rakamlar kesinleşmiş kayıtlardan alınır. Yalnızca yayımlanabilir değerlendirmeleri yazın.');
   const fields=activityFields.map(([k,label],index)=>{
    const area=field(form,label,k,row?.data[k],null,3000);
    area.required=index===0;area.rows=3;return area;
   });
   return pub=>{
    const data={year,unit};
    for(const area of fields)data[area.name]=area.value.trim();
    if(!data.summary)return 'Genel bilgileri yazın.';
    if(pub&&(!data.assessment||!data.measures))return 'Yayımlamak için sonuçları ve tedbirleri açıklayın.';
    if(pub&&unit===null&&(!data.debts||!data.subsidiaries))return 'Borç durumu ve bağlı kuruluş bilgilerini tamamlayın. Bilgi yoksa belirtin.';
    return {key,kind:'activity',data};
   };
  });
 }
 async function load(){
  body.textContent='Değerlendirme yükleniyor…';
  try{
   const docs=ctx.docs??await op(ctx,'read');
   if(!host.isConnected)return null;
   if(!Array.isArray(docs))throw Error('records');
   const r=latest(docs.filter(d=>d?.kind==='activity'&&(ctx.manager||d.published))).get(key);
   paint(r);
   if(ctx.manager&&ctx.token)action(head,'Değerlendirmeyi düzenle',open,'primary');
   return r??null;
  }catch{
   body.textContent='Değerlendirme metni yüklenemedi. ';
   action(body,'Tekrar dene',load);
   return null;
  }
 }
 return load();
}
