import {conditions} from './conditions.js';
import {exportTables} from './monthly-export.js?v=rap40';
const names={KOS:'Kontrol ortamı',RDS:'Risk değerlendirme',KFS:'Kontrol faaliyetleri',BİS:'Bilgi ve iletişim',İS:'İzleme'};
const statuses={draft:'Taslak',returned:'İade edildi',submitted:'Grup değerlendirmesinde',included:'Grup çalışmasına alındı',merged:'Yönetici onayında',approved:'Onaylandı'};
const headings=['Şartı incele','Mevcut durumu yaz','Puanla','Eylem öner','Onaya gönder'];
const codes=Object.keys(conditions),has=v=>typeof v==='string'&&!!v.trim();
const unitOK=v=>Number.isInteger(v)&&v>=0&&v<16;
function el(parent,tag,text='',cls=''){
 const n=document.createElement(tag);n.textContent=text;n.className=cls;parent.append(n);return n;
}
function button(parent,title,fn){
 const b=el(parent,'button',title);b.type='button';b.onclick=fn;return b;
}
function field(parent,title,data,k,changed,opts){
 const l=el(parent,'label',title);
 const f=el(l,Array.isArray(opts)?'select':opts?'input':'textarea');
 f.setAttribute('aria-label',title);
 if(Array.isArray(opts))for(const [v,t] of opts)f.add(new Option(t,v));
 else if(opts)f.type=opts;
 else f.rows=3;
 f.value=data[k]??'';
 f.oninput=()=>{data[k]=['score','unit'].includes(k)&&f.value!==''?Number(f.value):f.value;changed(data[k])};
 if(f.tagName==='SELECT')f.onchange=()=>{if(String(data[k]??'')!==f.value)f.oninput()};
 return f;
}
export function actionCheck(actions){
 if(!Array.isArray(actions)||!actions.length)return 'En az bir eylem ekleyin.';
 for(const [i,a] of actions.entries()){
  if(!a||![a.text,a.output,a.indicator].every(has)||!unitOK(a.unit)||!/^\d{4}-\d{2}-\d{2}$/.test(a.due)||!Number.isFinite(Date.parse(a.due))||new Date(a.due).toISOString().slice(0,10)!==a.due)return (i+1)+'. eylem için açıklama, sorumlu, çıktı, gösterge ve tamamlanma tarihini girin.';
  if(a.partners?.some(u=>u===a.unit||!unitOK(u)))return 'İş birliği yapılan müdürlükleri kontrol edin.';
 }
 return '';
}
export function controlCheck(d){
 if(!has(d?.text))return 'Mevcut durumu yazın.';
 if(!Number.isInteger(d.score)||d.score<0||d.score>4||!['A','B','C','D'].includes(d.proof))return '0–4 ölçüt ve A–D kanıt puanlarını seçin.';
 if(!d.actions?.length)return has(d.reason)?'':'Bir eylem ekleyin veya eylem gerekmemesinin gerekçesini yazın.';
 return actionCheck(d.actions);
}
export function renderActions(host,actions,{people,unit},changed){
 const options=people.map((p,i)=>[i,p.name]);
 function draw(){
  host.replaceChildren();
  actions.forEach((a,i)=>{
   const box=el(host,'section','','block performance-form');
   el(box,'h3',(i+1)+'. eylem');
   field(box,'Önerilen eylem',a,'text',changed);
   field(box,'Sorumlu müdürlük',a,'unit',()=>{a.partners=(a.partners||[]).filter(u=>u!==a.unit);changed();draw()},options);
   a.partners??=[];
   const choices=el(box,'details'),sum=el(choices,'summary');
   const refresh=()=>sum.textContent='İş birliği yapılan müdürlükler · '+(a.partners.map(u=>people[u]?.name).join(', ')||'Seçim yok');
   refresh();
   const grid=el(choices,'div');grid.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:6px';
   for(const [j,name] of options)if(j!==a.unit){
    const label=el(grid,'label');label.style.cssText='display:flex;gap:7px;align-items:center';
    const c=el(label,'input');c.style.cssText='width:auto;margin:0';c.type='checkbox';c.checked=a.partners.includes(j);label.append(name);
    c.onchange=()=>{if(c.checked)a.partners.push(j);else a.partners=a.partners.filter(x=>x!==j);changed();refresh()};
   }
   field(box,'Beklenen çıktı veya belge',a,'output',changed,'text');
   field(box,'Performans göstergesi ve ölçü birimi',a,'indicator',changed,'text');
   field(box,'Tamamlanma tarihi',a,'due',changed,'date');
   const bar=el(box,'div','','tabs');
   button(bar,'Kopyala',()=>{actions.splice(i+1,0,structuredClone(a));changed();draw()});
   button(bar,'Eylemi kaldır',()=>{if(!a.text||confirm('Bu eylemi taslaktan kaldırmak istiyor musunuz?')){actions.splice(i,1);changed();draw()}});
  });
  button(host,'+ Eylem ekle',()=>{actions.push({text:'',unit:unitOK(unit)?unit:0,partners:[],output:'',indicator:'',due:''});changed();draw()});
 }
 draw();
}
const blank=()=>({text:'',evidence:'',gap:'',score:null,proof:'',actions:[],reason:'',step:0});
function oldDraft(d){
 const values=blank();
 if(d){values.text=String(d.text||'');values.proof=d.proof||'';values.score=/^[0-4]$/.test(String(d.score))?+d.score:null}
 return values;
}
export function controlEntry(host,ctx){
 const {state,assignment,manager,people,rpc,go,mark,position={}}=ctx;
 const unitOptions=people.map((p,i)=>[i,p.name]);
 const requested=state.rows.find(r=>r.id===ctx.id&&r.author===state.me&&r.kind==='control');
 let unit=(manager?(unitOK(position.unit)?position.unit:requested?.unit):null)??assignment?.unit??0;
 const assigned=manager?codes:codes.filter(c=>c.split(' ')[0]===assignment?.part);
 if(!assigned.length||(!manager&&!unitOK(assignment?.unit))){
  el(host,'p','Değerlendirme için önce yöneticinizin size bir müdürlük ve iç kontrol bileşeni ataması gerekir.');return;
 }
 const find=c=>state.rows.find(r=>r.kind==='control'&&r.code===c&&r.author===state.me&&r.unit===unit&&!r.sources?.length);
 const pending=c=>['draft','returned'].includes(find(c)?.status);
 let code=[position.code,requested?.code,ctx.code,assigned.find(c=>find(c)?.status==='returned'),assigned.find(pending),assigned.find(c=>!find(c)),assigned[0]].find(c=>assigned.includes(c));
 const box=el(host,'div','','block'),status=el(box,'p');status.setAttribute('role','status');
 const form=el(box,'div');let row,data,step,locked,busy=false,timer,dirty=false,seq=0;
 function load(){
  row=find(code);
  data=row?structuredClone(row.data):oldDraft(ctx.mode==='training'?ctx.draft?.[code]:null);
  step=position.unit===unit&&position.code===code&&headings[position.step]?position.step:data.step||0;
  locked=!!row&&!pending(code);
  status.textContent=locked?statuses[row.status]:row?'Kayıtlı çalışma · Revizyon '+row.rev:has(data.text)?'Hızlı değerlendirme taslağınız aktarıldı. Kaydetmek için Taslak kaydet’i seçin.':'Yeni değerlendirme';
  draw();
 }
 function change(){
  if(locked)return;
  seq++;dirty=true;mark(true);clearTimeout(timer);
  status.textContent='Kaydedilmemiş değişiklikler';
  timer=setTimeout(autoSave,1200);
 }
 function autoSave(){
  if(host.isConnected&&!host.closest('#portal[inert]'))save('save');
 }
 async function persist(op,c,payload,original){
  const saved=await rpc(op,{kind:'control',code:c,unit,data:structuredClone(payload),...(original?{id:original.id,rev:original.rev}:{})});
  if(!saved?.id)throw Error('Kayıt doğrulanamadı.');
  if(original)Object.assign(original,saved);else state.rows.push(saved);
  return original||saved;
 }
 async function save(op){
  if(busy||locked)return false;
  if(op==='submit'){
   const error=controlCheck(data);
   if(error){status.textContent=error;return false}
  }
  clearTimeout(timer);
  const version=seq;busy=true;status.textContent='Kaydediliyor…';
  if(op==='submit')form.inert=true;
  try{
   row=await persist(op,code,{...data,step},row);
   if(!host.isConnected)return false;
   if(seq!==version){clearTimeout(timer);timer=setTimeout(autoSave,500);return false}
   dirty=false;mark(false);status.textContent='Taslak kaydedildi · Revizyon '+row.rev;
   if(op==='submit')load();
   return true;
  }catch{status.textContent='Kaydedilemedi. Bağlantınızı ve kaydın başka bir sekmede değişip değişmediğini kontrol edin. Yazdıklarınız bu ekranda duruyor.';return false}
  finally{form.inert=false;busy=false}
 }
 async function move(fn){
  if(busy||(dirty&&!await save('save'))){draw();return}
  fn();
 }
 function draw(){
  Object.assign(position,{code,unit,step});
  form.replaceChildren();
  const top=el(form,'div','','filters');
  const switchTo=c=>move(()=>{code=c;load()});
  if(manager)field(top,'Müdürlük',{unit},'unit',v=>move(()=>{unit=v;load()}),unitOptions);
  field(top,'Genel şart',{code},'code',switchTo,assigned.map(c=>[c,c+' · '+(statuses[find(c)?.status]||'Başlanmadı')]));
  const idx=assigned.indexOf(code);
  button(top,'← Önceki şart',()=>switchTo(assigned[idx-1])).disabled=!idx;
  button(top,'Sonraki şart →',()=>switchTo(assigned[idx+1])).disabled=idx===assigned.length-1;
  el(form,'small',people[unit].name+' · '+names[code.split(' ')[0]]+' · '+assigned.filter(c=>find(c)&&!pending(c)).length+' / '+assigned.length+' gönderildi');
  el(form,'h2',code+' · '+conditions[code]);
  if(row?.note)el(form,'p','Değerlendirme notu · '+row.note);
  const tabs=el(form,'div','','tabs');
  function next(i){step=i;if(dirty||row&&!locked)change();draw()}
  headings.forEach((title,i)=>button(tabs,(i+1)+'. '+title,()=>next(i)).setAttribute('aria-pressed',String(step===i)));
  const panel=el(form,'div','','performance-form');panel.style.cssText='display:grid;gap:10px;margin:18px 0';
  if(step===0){
   const d=people[unit];
   el(panel,'h3','Müdürlüğün görevi');el(panel,'p',d.mission||d.duty);
   if(ctx.mode==='training'&&d.evidence){el(panel,'h3','Atölye incelemesi');el(panel,'p',d.evidence)}
   button(panel,'Müdürlüğü incele',()=>move(()=>go('org',unit)));
   if(!locked)imports(panel);
  }else if(step===1){
   field(panel,'Mevcut durum',data,'text',change).placeholder='Uygulama nasıl işliyor? Hangi belge veya kayıt bunu doğruluyor?';
   field(panel,'Dayanak belge, tarih ve referans',data,'evidence',change,'text');
   field(panel,'Tespit edilen eksiklik',data,'gap',change);
   const previous=assigned.slice(0,idx).reverse().map(find).find(r=>r?.data?.text);
   if(previous&&!locked)button(panel,previous.code+' tespitini kopyala',()=>{
    if(!data.text||confirm('Mevcut durum metni değiştirilsin mi?')){data.text=previous.data.text;change();draw()}
   });
  }else if(step===2){
   el(panel,'p',data.text||'Mevcut durum henüz yazılmadı.');
   field(panel,'Ölçüt puanı',data,'score',change,[['','Seçin'],...[0,1,2,3,4].map(v=>[v,v])]);
   field(panel,'Kanıt puanı',data,'proof',change,[['','Seçin'],...Array.from('ABCD',v=>[v,v])]);
  }else if(step===3){
   if(ctx.ai&&!locked)button(panel,'TBBStr ile öneri al',()=>ctx.ai((code+' · '+people[unit].name+' · '+conditions[code]+' Mevcut durum ve eksiklik için ölçülebilir eylem, çıktı ve gösterge öner. '+data.gap+' '+data.text+' '+data.evidence).slice(0,2300)));
   const actions=el(panel,'div'),reason=field(panel,'Eylem gerekmiyorsa gerekçesi',data,'reason',change);
   const update=()=>{reason.parentElement.hidden=!!data.actions.length};
   renderActions(actions,data.actions,{people,unit},()=>{update();change()});update();
  }else{
   el(panel,'p',data.text);el(panel,'p',[data.evidence,data.gap].filter(Boolean).join(' · '));
   el(panel,'strong','Ölçüt '+(data.score??'—')+' / 4 · Kanıt '+(data.proof||'—'));
   data.actions.forEach((a,i)=>el(panel,'p',[i+1+'. '+a.text,people[a.unit]?.name,a.output,a.indicator,a.due].join(' · ')));
   if(!data.actions.length)el(panel,'p',data.reason);
   if(!locked)el(panel,'p',controlCheck(data)||'Gönderimden sonra ancak iade edilirse düzenleyebilirsiniz.');
  }
  if(locked)panel.querySelectorAll('textarea,input,select,button').forEach(n=>n.disabled=true);
  const bar=el(form,'div','','tabs');
  if(step)button(bar,'← Geri',()=>next(step-1));
  if(!locked)button(bar,'Taslak kaydet',()=>save('save'));
  if(step<4)button(bar,'Devam et →',()=>next(step+1));
  else if(!locked)button(bar,'Grup yöneticisine gönder',()=>save('submit')).disabled=!!controlCheck(data);
 }
 function imports(panel){
  const details=el(panel,'details');el(details,'summary','Excel ile toplu taslak girişi');
  el(details,'p','Şablonun ilk sayfasına her şart için bir satır yazın. Yalnız mevcut durumu girilmiş yeni kayıtlar taslak olur. Mevcut kayıtlar korunur.');
  button(details,'Excel şablonu indir',()=>exportTables('İç-kontrol-girişi',[['Şartlar',[['Kod','Genel şart','Mevcut durum','Dayanak','Eksiklik','Ölçüt','Kanıt'],...assigned.map(c=>[c,conditions[c],'','','','',''])]]]));
  const file=el(details,'input');file.type='file';file.accept='.xlsx';file.setAttribute('aria-label','Doldurulmuş Excel şablonu');
  file.onchange=async()=>{
   if(!file.files[0]||busy)return;
   if(dirty&&!await save('save'))return;
   busy=true;form.inert=true;let count=0;
   try{
    const rows=await readSheet(file.files[0]);
    const drafts=new Map();
    for(const [c,,text,evidence,gap,score,proof] of rows){
     if(!assigned.includes(c)||find(c)||!has(text))continue;
     if(drafts.has(c)||score&&!/^[0-4]$/.test(score)||proof&&!/^[A-D]$/.test(proof))throw Error();
     drafts.set(c,{...blank(),text,evidence,gap,score:score?Number(score):null,proof});
    }
    if(!drafts.size){status.textContent='Aktarılabilecek yeni kayıt bulunamadı.';return}
    if(!confirm(drafts.size+' taslak bu müdürlüğe kaydedilsin mi?'))return;
    for(const [c,payload] of drafts){if(!host.isConnected)return;await persist('save',c,payload);count++}
    load();status.textContent=count+' taslak kaydedildi.';
   }catch{if(count)load();status.textContent=count+' taslak kaydedildi. Şablonu, puanları ve bağlantınızı kontrol edin.'}
   finally{file.value='';busy=false;form.inert=false}
  };
 }
 load();
}

// Read only the supplied template's sheet and shared literal text. Ignore other archive members.
async function readSheet(file){
 if(file.size>4*1024*1024)throw Error();
 const raw=await file.arrayBuffer(),view=new DataView(raw);
 const u16=i=>view.getUint16(i,true),u32=i=>view.getUint32(i,true);
 const decode=new TextDecoder(),files=new Map();
 let end=raw.byteLength-22;
 while(end>=0&&u32(end)!==0x06054b50)end--;
 if(end<0||u16(end+10)>200)throw Error();
 let pos=u32(end+16);
 for(let i=0;i<u16(end+10);i++){
  if(u32(pos)!==0x02014b50)throw Error();
  const n=u16(pos+28),name=decode.decode(raw.slice(pos+46,pos+46+n));
  if(/^xl\/(sharedStrings|worksheets\/(sheet1|s0))\.xml$/.test(name)){
   const local=u32(pos+42),start=local+30+u16(local+26)+u16(local+28),method=u16(pos+10);
   if(![0,8].includes(method)||u32(pos+24)>3000000)throw Error();
   let stream=file.slice(start,start+u32(pos+20)).stream();
   if(method===8)stream=stream.pipeThrough(new DecompressionStream('deflate-raw'));
   const reader=stream.getReader();let bytes=0;
   const chunks=[];
   for(;;){
    const {done,value}=await reader.read();if(done)break;
    bytes+=value.length;if(bytes>3000000){await reader.cancel();throw Error()}
    chunks.push(value);
   }
   const text=await new Blob(chunks).text();
   if(/<!DOCTYPE|<!ENTITY/i.test(text))throw Error();
   const xml=new DOMParser().parseFromString(text,'application/xml');
   if(xml.querySelector('parsererror,f'))throw Error();
   files.set(name,xml);
  }
  pos+=46+n+u16(pos+30)+u16(pos+32);
 }
 const strings=Array.from(files.get('xl/sharedStrings.xml')?.querySelectorAll('si')||[],v=>v.textContent);
 const rows=Array.from((files.get('xl/worksheets/sheet1.xml')||files.get('xl/worksheets/s0.xml')).querySelectorAll('row'),row=>{
  const out=Array(7).fill('');
  [...row.querySelectorAll('c')].forEach((c,i)=>{
   const col=c.getAttribute('r')?.replace(/\d+$/,'');
   if(col&&!/^[A-G]$/.test(col))return;
   const v=c.querySelector('v,is')?.textContent||'';
   out[col?col.charCodeAt(0)-65:i]=(c.getAttribute('t')==='s'?strings[Number(v)]:v).trim();
  });
  return out;
 });
 if(rows[0]?.[0]!=='Kod'||rows[0]?.[2]!=='Mevcut durum')throw Error();
 return rows.slice(1);
}
