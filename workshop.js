import {directory} from './directorates.js?v=olcu33';
import {conditions} from './conditions.js';

export const components={KOS:'Kontrol ortamı',RDS:'Risk değerlendirme',KFS:'Kontrol faaliyetleri',BİS:'Bilgi ve iletişim',İS:'İzleme'};
const duties={risk:'Birim risk koordinatörü',control:'Birim iç kontrol sorumlusu'};
const units=directory.map(d=>[String(d.id),d.name+' Müdürlüğü']);
const counts=Object.fromEntries(Object.keys(components).map(k=>[k,Object.keys(conditions).filter(c=>c.startsWith(k+' ')).length]));
export const tasks=(request,token,body)=>request('/rest/v1/rpc/str_workshop_tasks',{method:'POST',token,body});
export const assignmentText=a=>[units[a.unit][1],duties[a.duty],components[a.part]+' · '+counts[a.part]+' şart'].join(' / ');
export function workshopPanel(host,request,token){
 host.innerHTML=`<details><summary style="font-weight:700;color:#443dac;cursor:pointer;padding:14px 0">Atölye görevlendirmeleri</summary>
 <p>Atölye pozisyonu, kullanıcı rolünü ve aylık izleme yetkilerini değiştirmez. Sayılar aktif hesapları gösterir.</p>
 <div data-totals style="display:flex;gap:8px;flex-wrap:wrap"></div>
 <div data-tools style="display:flex;gap:8px;align-items:end;flex-wrap:wrap;margin:16px 0"></div>
 <p data-info role="status"></p>
 <div class="plan-table"><table><thead><tr><th>Kullanıcı adı</th><th>Müdürlük</th><th>Pozisyon</th><th>İç kontrol bileşeni</th><th>İşlem</th></tr></thead><tbody></tbody></table></div>
 <dialog aria-labelledby="team-title"><form style="display:grid;gap:14px"><h3 id="team-title"></h3><div data-fields style="display:grid;gap:14px"></div>
 <small>Değişiklik katılımcının bir sonraki girişinde görünür.</small>
 <p data-msg role="alert"></p><div><button type="submit">Görevi kaydet</button><button type="button" data-close>Vazgeç</button><button type="button" data-clear>Görevi kaldır</button></div></form></dialog></details>`;
 const find=s=>host.querySelector(s);
 const tools=find('[data-tools]'),info=find('[data-info]'),dialog=find('dialog'),form=find('form'),fields=find('[data-fields]'),msg=find('[data-msg]'),body=find('tbody'),totals=find('[data-totals]');
 const create=(p,tag,text)=>{const e=document.createElement(tag);e.textContent=text;p.append(e);return e};
 const select=(parent,label,choices)=>{
  const l=create(parent,'label',label);l.style.cssText='display:grid;min-width:0';
  const sel=create(l,'select','');sel.style.maxWidth='100%';sel.add(new Option(parent===tools?'Tümü':'Seçin',''));
  for(const [key,name] of choices)sel.add(new Option(name,key));
  sel.required=parent===fields;return sel;
 };
 const filterUnit=select(tools,'Müdürlük',units),filterPart=select(tools,'Bileşen',Object.entries(components)),filterDuty=select(tools,'Pozisyon',Object.entries(duties));
 const search=create(tools,'input','');search.type='search';search.placeholder='Kullanıcı adı ara';search.setAttribute('aria-label','Atölye katılımcısı ara');search.style.width='180px';
 const unit=select(fields,'Müdürlük',units),duty=select(fields,'Pozisyon',Object.entries(duties)),part=select(fields,'Bileşen',Object.entries(components));
 const remove=find('[data-clear]');
 let users=[],map={},selected,busy=false,notice='';
 function edit(u){
  selected=u;const a=map[u.id];find('h3').textContent=u.username+' · Atölye görevi';
  unit.value=a?.unit??'';duty.value=a?.duty??'';part.value=a?.part??'';
  remove.hidden=!a;msg.textContent='';dialog.showModal();
 }
 function paint(){
  body.replaceChildren();totals.replaceChildren();
  if(!map){info.textContent='Atamalar alınamadı. Listeyi yenile düğmesini kullanın.';return}
  const assigned=users.map(u=>map[u.id]).filter(Boolean);
  for(const [key,name] of Object.entries(components)){
   const n=assigned.filter(a=>a.part===key).length;
   const el=create(totals,'button',name+' · '+n+' kişi / '+counts[key]+' şart');
   el.type='button';el.onclick=()=>{filterPart.value=key;filterUnit.value=filterDuty.value=search.value='';paint()};
  }
  for(const u of users){
   const a=map[u.id];
   if(!u.username.toLowerCase().includes(search.value.trim().toLowerCase())||
    (filterUnit.value&&filterUnit.value!==String(a?.unit))||
    (filterPart.value&&filterPart.value!==a?.part)||(filterDuty.value&&filterDuty.value!==a?.duty))continue;
   const row=body.insertRow();
   for(const val of [u.username,a?units[a.unit][1]:'—',a?duties[a.duty]:'—',a?components[a.part]:'—'])row.insertCell().textContent=val;
   const b=create(row.insertCell(),'button',a?'Düzenle':'Görev ata');b.type='button';b.onclick=()=>edit(u);
  }
  info.textContent=notice+assigned.length+' görevli · '+new Set(assigned.map(a=>a.unit)).size+' müdürlük · '+assigned.filter(a=>a.duty==='risk').length+' risk koordinatörü · '+assigned.filter(a=>a.duty==='control').length+' iç kontrol sorumlusu · '+body.rows.length+' hesap gösteriliyor';
 }
 async function save(clear){
  if(busy||!selected)return;
  const id=selected.id,a={unit:Number(unit.value),duty:duty.value,part:part.value};
  if(clear&&!confirm(selected.username+' için atölye görevi kaldırılsın mı?'))return;
  busy=true;msg.textContent='Kaydediliyor…';const controls=Array.from(form.elements);controls.forEach(n=>n.disabled=true);
  try{
   const result=await tasks(request,token,clear?{op:'clear',target:id}:{op:'save',target:id,unit_no:a.unit,duty:a.duty,part:a.part});
   if(!result?.ok)throw Error();
   if(!host.isConnected)return;
   if(clear)delete map[id];else map[id]=a;
   notice=selected.username+(clear?' için görev kaldırıldı. ':' için görev kaydedildi. ');
   dialog.close();paint();
  }catch{msg.textContent='Görev kaydedilemedi. Yetkiyi ve bağlantıyı kontrol edin.'}
  finally{busy=false;controls.forEach(n=>n.disabled=false)}
 }
 form.onsubmit=e=>{e.preventDefault();save(false)};
 dialog.oncancel=e=>{if(busy)e.preventDefault()};
 find('[data-close]').onclick=()=>dialog.close();remove.onclick=()=>save(true);
 tools.onchange=paint;search.oninput=paint;
 let stamp=0;
 return async (roster,refresh=false)=>{
  const seq=++stamp;
  const result=await tasks(request,token,{op:'list'}).catch(()=>null);
  if(!host.isConnected||seq!==stamp)return;
  if(refresh&&!result)throw Error('Atamalar alınamadı.');
  map=result;users=roster.filter(u=>u.active).sort((a,b)=>(map?.[a.id]?.unit??99)-(map?.[b.id]?.unit??99)||a.username.localeCompare(b.username,'tr'));
  notice='';paint();
 };
}
