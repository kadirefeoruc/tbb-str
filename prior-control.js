import {conditions} from './conditions.js';
import summary from './prior-summary.js';
const names={KOS:'Kontrol ortamı',RDS:'Risk değerlendirme',KFS:'Kontrol faaliyetleri',BİS:'Bilgi ve iletişim',İS:'İzleme'};
const fmt=n=>n.toLocaleString('tr-TR',{minimumFractionDigits:1,maximumFractionDigits:1});
const level=n=>n>=80?'Yerleşik':n>=60?'İşleyen':n>=40?'Gelişmekte':'Başlangıç';
function add(p,tag,text='',css=''){
 const n=document.createElement(tag);n.textContent=text;n.className=css;p.append(n);return n;
}
function button(p,text,fn){
 const b=add(p,'button',text,'plain');b.type='button';b.onclick=fn;return b;
}
function table(p,titles){
 const frame=add(p,'div','','prevScroll'),t=add(frame,'table'),r=add(add(t,'thead'),'tr');
 for(const title of titles)add(r,'th',title).scope='col';
 return add(t,'tbody');
}
function dashboard(root){
 const s=summary.all;
 const head=add(root,'header','','prevHead');
 add(head,'small','TBB STR Belediyesi  ·  2025  /  Eğitim senaryosu');
 add(head,'h2','İç kontrol olgunluğu ve mevcut durum');
 const cards=add(head,'div','','prevStats');
 for(const [title,value] of [['Kanıtlı puan',fmt(s.net)],['Ham puan',fmt(s.raw)],['Değerlendirilen',s.count+' / 79'],['Kritik açık',s.critical],['Boş şart',0],['Olgunluk',level(s.net)]]){
  const card=add(cards,'div');add(card,'small',title);add(card,'strong',value);
 }
 const panel=add(root,'section','','block');
 add(panel,'h3','Bileşen bazında değerlendirme');
 const body=table(panel,['Bileşen','Şart','Ağırlık','Ham / 100','Kanıtlı / 100','Olgunluk']);
 for(const [k,name] of Object.entries(names)){
  const v=summary[k],r=add(body,'tr');
  for(const t of [name,v.count,'%'+fmt(v.count*100/s.count),fmt(v.raw)])add(r,'td',t);
  const cell=add(r,'td','','prevBar');add(cell,'strong',fmt(v.net));
  const track=add(cell,'div');add(track,'div').style.width=v.net+'%';
  add(r,'td',level(v.net));
 }
 add(panel,'small','Her şart eşit ağırlıktadır. Kanıt katsayıları A × 1, B × 0,75, C × 0,50 ve D × 0. Kritik açık, 0 veya 1 puan alan şarttır.');
 const sorted=Object.keys(names).sort((a,b)=>summary[b].net-summary[a].net);
 add(panel,'h3','Yönetici özeti');
 add(panel,'p','Kanıtlar dikkate alındığında genel puan '+fmt(s.raw-s.net)+' puan azalıyor. En yüksek kanıtlı puan '+names[sorted[0]]+' bileşeninde, en düşük puan ise '+names[sorted.at(-1)]+' bileşeninde. Öncelik, kritik açıkların giderilmesi ve düzeltmelerin kayıtlarla doğrulanmasıdır.');
}
export function checkedRows(reply){
 if(reply?.open!==true||reply.rows?.length!==79)return null;
 const data=new Map(reply.rows.map(r=>[r.code,r]));
 return Object.keys(conditions).every(k=>{
  const r=data.get(k);
  return r?.text&&Number.isInteger(r.score)&&r.score>=0&&r.score<=4&&['A','B','C','D'].includes(r.proof)&&Array.isArray(r.documents);
 })?data:null;
}
function history(host,ctx){
 const panel=add(host,'div','','prevPanel');
 dashboard(panel);
 const block=add(panel,'section','','block');
 add(block,'h3','Önceki yılın 79 genel şartı');
 add(block,'p','2025 değerlendirmesi bilgi notu ve 2025–2029 stratejik planından yararlanılarak hazırlanmıştır. Eksik geçmiş veriler ve belge adları eğitim için kurgulanmıştır. Belgeler indirilemez.');
 const tools=add(block,'div','','tabs'),msg=add(block,'p');
 msg.setAttribute('role','status');
 const show=button(tools,'Geçen yılın verilerini göster',()=>data?clear():load('read'));
 const toggle=ctx.manager?button(tools,'Yönetici onayı',()=>{
  if(!ctx.manager||!panel.isConnected||busy||opened===null)return;
  if(confirm(opened?'Ayrıntılar tüm katılımcılara kapatılsın mı?':'2025 değerlendirme ayrıntıları bu eğitim oturumundaki tüm katılımcılara açılsın mı?'))load(opened?'close':'open');
 }):null;
 const retry=button(tools,'Yeniden dene',()=>load('status'));
 const filters=add(block,'div','','tabs');
 const sel=add(filters,'select');sel.setAttribute('aria-label','Önceki yıl bileşeni');
 for(const [k,n] of Object.entries({'':'Tüm bileşenler',...names}))sel.add(new Option(n,k));
 const search=add(filters,'input');search.type='search';search.placeholder='Kod veya şart ara';search.setAttribute('aria-label',search.placeholder);
 const count=add(filters,'small');
 const body=table(block,['Şart','Genel şart metni','Mevcut durum','Puan / 4','Kanıt düzeyi','Kanıt belgeleri']);
 body.parentElement.className='prevRows';
 let data=null,opened=null,busy=false,seq=0,timer;
 function draw(){
  const term=search.value.trim().toLocaleLowerCase('tr-TR');
  body.replaceChildren();
  for(const [code,text] of Object.entries(conditions)){
   if(sel.value&&!code.startsWith(sel.value+' ')||!(code+' '+text).toLocaleLowerCase('tr-TR').includes(term))continue;
   const r=add(body,'tr'),v=data?.get(code);
   add(r,'th',code).scope='row';add(r,'td',text);add(r,'td',v?.text??'');
   add(r,'td',v?.score??'');add(r,'td',v?.proof??'');
   const cell=add(r,'td');
   if(v)for(const doc of v.documents.length?v.documents:['Doğrulanabilir belge yok'])add(cell,'div',doc);
  }
  count.textContent=body.children.length+' / 79 şart';
 }
 sel.onchange=search.oninput=draw;
 function update(){
  show.disabled=busy||!opened;show.textContent=data?'Ayrıntıları gizle':'Geçen yılın verilerini göster';
  if(toggle){
   toggle.disabled=busy||opened===null;
   toggle.textContent=opened?'Katılımcılara kapat':'Katılımcılara aç';
  }
  retry.hidden=busy||opened!==null;
  msg.textContent=opened===null?(busy?'Erişim kontrol ediliyor…':'Erişim doğrulanamadı. Ayrıntılar kapalı.'):!opened?'Ayrıntılar yönetici onayına kadar kapalı.':data?'Salt okunur · Bu kayıtlar 2026 çalışmanıza aktarılmaz.':'Yönetici onayı verildi. Ayrıntıları görüntüleyebilirsiniz.';
 }
 function clear(){
  data=null;draw();update();
 }
 function stop(){
  ++seq;clearTimeout(timer);busy=false;opened=null;clear();
 }
 async function load(operation){
  if(busy||!panel.isConnected||host.hidden)return;
  clearTimeout(timer);const id=++seq;busy=true;update();
  try{
   const res=await ctx.request('/rest/v1/rpc/str_previous_control',{method:'POST',token:ctx.token,body:{epoch:ctx.state.session,operation}});
   if(id!==seq||!panel.isConnected)return;
   if(typeof res?.open!=='boolean')throw Error();
   opened=res.open;
   if(!opened)data=null;
   if(operation==='read'&&opened){data=checkedRows(res);if(!data)throw Error()}
  }catch{if(id===seq){opened=null;data=null}}
  finally{
   if(id===seq&&panel.isConnected){
    busy=false;update();if(operation!=='status'||!data&&body.querySelector('td:nth-child(3):not(:empty)'))draw();
    timer=setTimeout(()=>load('status'),10000);
   }
  }
 }
 draw();load('status');return stop;
}
export function assessmentTabs(root,ctx,renderCurrent){
 if(ctx.space!=='training')return renderCurrent(root);
 const nav=add(root,'div','','tabs'),current=add(root,'div'),prior=add(root,'div');
 let stop;
 function select(past){
  if(past===!prior.hidden)return;
  prior.hidden=!past;current.hidden=past;
  now.setAttribute('aria-pressed',String(!past));old.setAttribute('aria-pressed',String(past));
  if(past)stop=history(prior,ctx);
  else{stop?.();prior.replaceChildren()}
 }
 const now=button(nav,'2026 · Mevcut durum analizi',()=>select(false));
 const old=button(nav,'2025 · Önceki yıl değerlendirmesi',()=>select(true));
 select(false);renderCurrent(current);
}
