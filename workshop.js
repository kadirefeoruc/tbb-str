import {directory} from './directorates.js?v=olcu33';
import {conditions} from './conditions.js';
import {unitLabel} from './civic.js?v=annual59';

export const components={KOS:'Kontrol ortamı',RDS:'Risk değerlendirme',KFS:'Kontrol faaliyetleri',BİS:'Bilgi ve iletişim',İS:'İzleme'};
const duties={risk:'Birim risk koordinatörü',control:'Birim iç kontrol sorumlusu',backup:'Birim iç kontrol yetkilisi (yedek)'};
const dutyOrder=Object.keys(duties);
const initial=[...directory,{id:16,kind:'office',name:'İç Denetim Birimi'}];
const counts=Object.fromEntries(Object.keys(components).map(k=>[k,Object.keys(conditions).filter(c=>c.startsWith(k+' ')).length]));
export const tasks=(request,token,body)=>request('/rest/v1/rpc/str_workshop_tasks',{method:'POST',token,body});
const unitName=(id,people)=>{
 const d=people.find(entry=>entry.id===id);
 return d?unitLabel(d):'MD-'+String(id+1).padStart(2,'0');
};
export function assignmentText(a,people=initial){
 const describe=t=>unitName(t.unit,people)+' / '+duties[t.duty];
 return [describe(a)+' / '+components[a.part]+' · '+counts[a.part]+' şart',...(a.extra||[]).map(t=>'Ek görev · '+describe(t))].join('  |  ');
}

export function workshopPanel(host,request,token,activeUnits=()=>initial){
 host.innerHTML=`<details><summary style="font-weight:700;color:#443dac;cursor:pointer;padding:14px 0">Atölye görevlendirmeleri</summary>
 <p>Her birimde üç farklı kişi görev alır. Ek görevler başka birim adına veri girişi veya onay yetkisi vermez. Bileşenlerde her kişi bir kez sayılır.</p>
 <div data-totals style="display:flex;gap:8px;flex-wrap:wrap"></div>
 <div data-tools style="display:flex;gap:8px;align-items:end;flex-wrap:wrap;margin:16px 0"></div>
 <button type="button" data-fill>Eksik görevleri tamamla</button>
 <p data-info role="status"></p>
 <div class="plan-table"><table><thead><tr><th>Kullanıcı adı</th><th>Birim</th><th>Pozisyon</th><th>İç kontrol bileşeni</th><th>İşlem</th></tr></thead><tbody></tbody></table></div>
 <dialog aria-labelledby="team-title"><form style="display:grid;gap:14px"><h3 id="team-title"></h3><div data-fields style="display:grid;gap:14px"></div>
 <small>Asıl görevi değiştirince boş kalan pozisyonlar otomatik tamamlanır. Güncel görevler bir sonraki girişte görünür.</small>
 <p data-msg role="alert"></p><div><button type="submit">Görevi kaydet</button><button type="button" data-close>Vazgeç</button><button type="button" data-clear>Görevi kaldır</button></div></form></dialog>
 <dialog data-extra-editor aria-labelledby="extra-title"><form style="display:grid;gap:14px">
 <h3 id="extra-title">Ek görevi devret</h3><div data-current></div><div data-choice></div>
 <small>Bu birimde görevi olmayan atölye katılımcıları listelenir. Görevi devralan kişinin asıl görevi korunur.</small>
 <p data-msg role="alert"></p><div><button type="submit">Değişikliği kaydet</button><button type="button" data-close>Vazgeç</button></div></form></dialog></details>`;
 const find=s=>host.querySelector(s);
 const tools=find('[data-tools]'),info=find('[data-info]'),dialog=find('dialog'),fields=find('[data-fields]'),body=find('tbody'),totals=find('[data-totals]');
 const setup=document.createElement('p');setup.setAttribute('role','status');setup.hidden=true;find('[data-totals]').before(setup);
 const extraEditor=find('[data-extra-editor]'),fill=find('[data-fill]'),remove=find('[data-clear]');
 const create=(p,tag,text)=>{const e=document.createElement(tag);e.textContent=text;p.append(e);return e};
 function choices(sel,options){
  const value=sel.value;
  sel.replaceChildren(new Option(sel.required?'Seçin':'Tümü',''));
  for(const [key,name] of options)sel.add(new Option(name,key));
  if(value&&options.some(([key])=>String(key)===value))sel.value=value;
 }
 function select(parent,label,options=[]){
  const l=create(parent,'label',label);l.style.cssText='display:grid;min-width:0;max-width:100%';
  const sel=create(l,'select','');sel.style.cssText='max-width:100%;min-width:0;margin-inline:0';
  sel.required=parent!==tools;choices(sel,options);return sel;
 }
 const filterUnit=select(tools,'Birim'),filterPart=select(tools,'Bileşen',Object.entries(components)),filterDuty=select(tools,'Pozisyon',Object.entries(duties));
 const search=create(tools,'input','');search.type='search';search.placeholder='Kullanıcı adı ara';search.setAttribute('aria-label','Atölye katılımcısı ara');search.style.width='180px';
 const unit=select(fields,'Müdürlük'),duty=select(fields,'Pozisyon',Object.entries(duties)),part=select(fields,'Bileşen',Object.entries(components));
 const replacement=select(find('[data-choice]'),'Yeni görevli');
 let users=[],units=[],map={},selected,delegation,busy=false,notice='',stamp=0;
 function edit(u){
  if(busy)return;
  selected=u;const a=map[u.id];find('#team-title').textContent=u.username+' · Atölye görevi';
  unit.value=a?.unit??'';duty.value=a?.duty??'';part.value=a?.part??'';
  remove.hidden=!a;dialog.querySelector('[data-msg]').textContent='';dialog.showModal();
 }
 function transfer(u,t){
  if(busy)return;
  delegation={op:'extra',unit_no:t.unit,duty:t.duty,part:u.id};
  find('[data-current]').textContent=unitName(t.unit,units)+' · '+duties[t.duty]+' · '+u.username;
  const candidates=users.filter(user=>{
   const a=map[user.id];
   return a&&units.some(d=>d.id===a.unit)&&a.unit!==t.unit&&!a.extra?.some(other=>other.unit===t.unit);
  }).sort((a,b)=>(map[a.id].extra?.length||0)-(map[b.id].extra?.length||0));
  replacement.value='';
  choices(replacement,candidates.map(user=>[user.id,user.username+' · '+unitName(map[user.id].unit,units)]));
  extraEditor.querySelector('[data-msg]').textContent=candidates.length?'':'Uygun katılımcı bulunamadı.';
  extraEditor.querySelector('[type=submit]').disabled=!candidates.length;
  extraEditor.showModal();
 }
 function paint(){
  body.replaceChildren();totals.replaceChildren();fill.disabled=!map||busy;
  if(!map){info.textContent=notice+'Atamalar alınamadı. Listeyi yenile düğmesini kullanın.';return}
  const assigned=users.map(u=>map[u.id]).filter(Boolean);
  for(const [key,name] of Object.entries(components)){
   const n=assigned.filter(a=>a.part===key).length;
   const el=create(totals,'button',name+' · '+n+' kişi / '+counts[key]+' şart');
   el.type='button';el.onclick=()=>{filterPart.value=key;filterUnit.value=filterDuty.value=search.value='';paint()};
  }
  const rows=[];
  for(const u of users){
   const a=map[u.id];
   rows.push({u,t:a});
   for(const t of a?.extra||[])rows.push({u,t,extra:true});
  }
  rows.sort((a,b)=>(a.t?.unit??Infinity)-(b.t?.unit??Infinity)||
   dutyOrder.indexOf(a.t?.duty)-dutyOrder.indexOf(b.t?.duty)||a.u.username.localeCompare(b.u.username,'tr'));
  const query=search.value.trim().toLowerCase(),shown=new Set();
  for(const {u,t,extra} of rows){
   const code=map[u.id]?.part;
   if(!u.username.toLowerCase().includes(query)||(filterUnit.value&&filterUnit.value!==String(t?.unit))||
    (filterPart.value&&filterPart.value!==code)||(filterDuty.value&&filterDuty.value!==t?.duty))continue;
   shown.add(u.id);
   const row=body.insertRow();
   for(const val of [u.username,t?unitName(t.unit,units):'—',t?duties[t.duty]:'—',components[code]||'—'])row.insertCell().textContent=val;
   if(extra){
    row.dataset.extra='';
    const mark=create(row.cells[0],'small','Ek görev');
    mark.style.cssText='display:block;color:#5047af;font-weight:600';
   }
   const b=create(row.insertCell(),'button',extra?'Görevliyi değiştir':t?'Düzenle':'Görev ata');
   b.type='button';b.onclick=()=>extra?transfer(u,t):edit(u);
  }
  const active=new Set(units.map(d=>d.id)),positions=rows.filter(r=>active.has(r.t?.unit));
  const complete=units.filter(d=>{
   const team=positions.filter(r=>r.t.unit===d.id);
   return team.length===3&&new Set(team.map(r=>r.u.id)).size===3&&dutyOrder.every(k=>team.some(r=>r.t.duty===k));
  }).length;
  const count=k=>positions.filter(r=>r.t.duty===k).length;
  info.textContent=notice+assigned.length+' kişi · '+positions.length+' görev · '+complete+'/'+units.length+' birim tam · '+
   count('risk')+' risk koordinatörü · '+count('control')+' iç kontrol sorumlusu · '+count('backup')+' yedek · '+shown.size+' hesap gösteriliyor';
 }
 async function load(roster,refresh=false,message=''){
  const seq=++stamp;
  const result=await tasks(request,token,{op:'list'}).catch(()=>null);
  if(!host.isConnected||seq!==stamp)return;
  if(refresh&&!result)throw Error('Atamalar alınamadı.');
  units=activeUnits()??initial;
  const previous=result&&Object.values(result).some(a=>!Array.isArray(a.extra));
  setup.hidden=!previous;
  setup.textContent=previous?'Yedek görevlendirmeleri için veritabanı güncellemesi bekleniyor. Mevcut atamalar gösteriliyor.':'';
  fill.hidden=!!previous;
  for(const s of [filterDuty,duty])choices(s,Object.entries(duties).filter(([code])=>!previous||code!=='backup'));
  const options=units.map(d=>[d.id,unitLabel(d)]);
  choices(filterUnit,options);choices(unit,options.filter(([id])=>id<directory.length));
  map=result;users=roster.filter(u=>u.active).sort((a,b)=>a.username.localeCompare(b.username,'tr'));
  notice=message;paint();
 }
 async function submit(payload,editor,success){
  if(busy)return;
  const msg=editor?.querySelector('[data-msg]')||info;
  busy=true;fill.disabled=true;msg.textContent='Kaydediliyor…';
  const controls=editor?[...editor.querySelectorAll('button,select')]:[];
  controls.forEach(n=>n.disabled=true);
  try{
   const result=await tasks(request,token,payload);
   if(result?.reserved){msg.textContent='Bu pozisyon pasif bir hesap için ayrıldı. Ek görevi değiştirmek için Görevliyi değiştir düğmesini kullanın.';return}
   if(!result?.ok)throw Error();
   if(!host.isConnected)return;
   editor?.close();
   await load(users,false,success+' ');
  }catch{
   msg.textContent='İşlem tamamlanamadı. Listeyi yenileyip görevleri ve bağlantıyı kontrol edin.';
  }finally{busy=false;fill.disabled=!map;controls.forEach(n=>n.disabled=false)}
 }
 function save(clear){
  if(busy||!selected)return;
  const user=selected.id;
  if(clear){
   if(confirm(selected.username+' için asıl ve ek atölye görevleri kaldırılsın mı?'))submit({op:'clear',target:user},dialog,'Görev kaldırıldı.');
   return;
  }
  const id=Number(unit.value);
  if(users.some(u=>u.id!==user&&map[u.id]?.unit===id&&map[u.id].duty===duty.value)){
   dialog.querySelector('[data-msg]').textContent='Bu pozisyonda asıl görevli var. Boş veya ek görevle yürütülen bir pozisyon seçin.';
   return;
  }
  submit({op:'save',target:user,unit_no:id,duty:duty.value,part:part.value},dialog,'Görev kaydedildi.');
 }
 dialog.querySelector('form').onsubmit=e=>{e.preventDefault();save(false)};
 extraEditor.querySelector('form').onsubmit=e=>{
  e.preventDefault();submit({...delegation,target:replacement.value},extraEditor,'Ek görev devredildi.');
 };
 for(const editor of [dialog,extraEditor]){
  editor.oncancel=e=>{if(busy)e.preventDefault()};
  editor.querySelector('[data-close]').onclick=()=>editor.close();
 }
 remove.onclick=()=>save(true);
 fill.onclick=()=>submit({op:'fill'},null,'Görev dağılımı kontrol edildi.');
 tools.onchange=paint;search.oninput=paint;
 return load;
}
