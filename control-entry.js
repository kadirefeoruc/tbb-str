import {evidenceEditor,evidenceList} from './evidence.js?v=risk55';
import {conditions} from './conditions.js';
import {exportTables} from './monthly-export.js?v=risk55';
const names={KOS:'Kontrol ortamı',RDS:'Risk değerlendirme',KFS:'Kontrol faaliyetleri',BİS:'Bilgi ve iletişim',İS:'İzleme'};
const statuses={draft:'Taslak',returned:'İade edildi',submitted:'Grup değerlendirmesinde',included:'Grup çalışmasına alındı',merged:'Yönetici onayında',approved:'Onaylandı'};
const codes=Object.keys(conditions),has=v=>typeof v==='string'&&!!v.trim();
const unitOK=v=>Number.isInteger(v)&&v>=0&&v<=511;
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
function indicatorSummary(rows){
 return rows.map(({name,value})=>[name.trim(),value.trim()&&'Hedef: '+value.trim()].filter(Boolean).join(' — ')).join(' • ');
}
function indicatorFields(box,a,changed){
 const legacy=!Array.isArray(a.indicators)||!a.indicators.length||a.indicators.some(r=>!r||typeof r.name!=='string'||typeof r.value!=='string')||indicatorSummary(a.indicators)!==a.indicator;
 const rows=legacy?[{name:a.indicator||'',value:''}]:a.indicators;
 const list=el(box,'div');
 function sync(){a.indicators=rows;a.indicator=indicatorSummary(rows);changed()}
 function draw(){
  list.replaceChildren();
  rows.forEach((r,i)=>{
   const row=el(list,'div');
   row.style.cssText='display:flex;flex-wrap:wrap;align-items:end;gap:10px;padding:8px 0';
   const name=field(row,'Performans göstergesi ve ölçü birimi',r,'name',sync,'text');
   name.placeholder='Gösterge adı ve ölçü birimi';
   name.parentElement.style.flex='3 1 250px';
   const value=field(row,'Hedef değeri',r,'value',sync,'text');
   value.placeholder='Hedef değeri';
   value.parentElement.style.flex='1 1 130px';
   for(const f of [name,value])f.style.cssText='width:100%;min-width:0;box-sizing:border-box';
   if(rows.length>1)button(row,'Kaldır',()=>{
    if((r.name||r.value)&&!confirm('Bu göstergeyi ve hedef değerini kaldırmak istiyor musunuz?'))return;
    rows.splice(i,1);sync();draw();
   }).className='plain';
  });
 }
 draw();
 button(box,'+ Gösterge ekle',()=>{
  rows.push({name:'',value:''});sync();draw();list.lastElementChild.querySelector('input').focus();
 }).className='plain';
}
export function actionCheck(actions){
 if(!Array.isArray(actions)||!actions.length)return 'En az bir eylem ekleyin.';
 for(const [i,a] of actions.entries()){
  if(Array.isArray(a?.indicators)&&(!a.indicators.length||a.indicators.some(r=>!has(r?.name)||!has(r?.value))))return (i+1)+'. eylemde her gösterge için ad, ölçü birimi ve hedef değeri girin.';
  if(!a||![a.text,a.output,a.indicator].every(has)||!unitOK(a.unit)||!/^\d{4}-\d{2}-\d{2}$/.test(a.due)||!Number.isFinite(Date.parse(a.due))||new Date(a.due).toISOString().slice(0,10)!==a.due)return (i+1)+'. eylem için açıklama, sorumlu, çıktı, gösterge ve tamamlanma tarihini girin.';
  if(a.partners?.some(u=>u===a.unit||!unitOK(u)))return 'İş birliği yapılan müdürlükleri kontrol edin.';
 }
 return '';
}
export function controlCheck(d){
 if(!has(d?.text))return 'Mevcut durumu yazın.';
 if(!Number.isInteger(d.score)||d.score<0||d.score>4||!['A','B','C','D'].includes(d.proof))return '0–4 ölçüt ve A–D kanıt puanlarını seçin.';
 return '';
}
export function renderActions(host,actions,{people,unit,multiIndicators=false},changed){
 const options=people.flatMap((p,i)=>p&&p.active!==false&&unitOK(i)?[[i,p.name]]:[]);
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
   if(multiIndicators)indicatorFields(box,a,changed);
   else field(box,'Performans göstergesi ve ölçü birimi',a,'indicator',changed,'text');
   field(box,'Tamamlanma tarihi',a,'due',changed,'date');
   const bar=el(box,'div','','tabs');
   button(bar,'Kopyala',()=>{actions.splice(i+1,0,structuredClone(a));changed();draw()});
   button(bar,'Eylemi kaldır',()=>{if(!a.text||confirm('Bu eylemi taslaktan kaldırmak istiyor musunuz?')){actions.splice(i,1);changed();draw()}});
  });
  button(host,'+ Eylem ekle',()=>{actions.push({text:'',unit:options.find(([i])=>i===unit)?.[0]??options[0]?.[0]??null,partners:[],output:'',indicator:'',due:''});changed();draw()});
 }
 draw();
}
const blank=()=>({text:'',evidence:'',gap:'',score:null,proof:'',actions:[],reason:''});
function oldDraft(d){
 const values=blank();
 if(d){values.text=String(d.text||'');values.proof=d.proof||'';values.score=/^[0-4]$/.test(String(d.score))?+d.score:null}
 return values;
}
export function controlEntry(host,ctx){
 const {state,assignment,manager,rpc,mark,position={}}=ctx;
 const allowed=manager?codes:codes.filter(c=>c.startsWith(assignment?.part+' '));
 const phased=!!state.phases,closed=state.phases?.controlEntry===false;
 const origin=assignment?.unit??(manager?0:null);
 if(!allowed.length||!Number.isInteger(origin)||origin<0||origin>(phased?511:15)){
  el(host,'p','Bileşen atamanızı kontrol etmesi için yöneticinizle iletişime geçin.','warning');return;
 }
 // The contributor's unit is attribution only. Each condition is assessed once
 // for the municipality, including records from before the change of scope.
 const own=state.rows.filter(r=>r.kind==='control'&&r.author===state.me&&!r.sources?.length);
 const requested=own.find(r=>r.id===ctx.id);
 const tasks=allowed.filter(c=>state.tasks?.[c]===state.me);
 const priority=tasks.length&&!manager?tasks:allowed;
 const find=c=>requested?.code===c?requested:own.find(r=>r.code===c);
 const pending=c=>['draft','returned'].includes(find(c)?.status);
 const shared=(c,stage)=>state.rows.find(r=>r.kind==='control'&&r.code===c&&r.status===stage);
 const submitted=c=>!!find(c)&&!pending(c);
 const done=c=>manager?!!shared(c,'approved'):submitted(c);
 const groupName=c=>names[c.split(' ')[0]];
 let code=[position.code,requested?.code,ctx.code,allowed.find(c=>find(c)?.status==='returned'),
  priority.find(pending),priority.find(c=>!find(c)),priority[0]].find(c=>allowed.includes(c));
 const box=el(host,'section','','block controlCard');
 const form=el(box,'div','','ctlForm');
 const status=el(box,'div','','ctlStatus');status.setAttribute('role','status');
 let row,data,locked,timer,dirty=false,seq=0,writing=null,importing=false;
 let documentDirty=false,documentBusy=false;
 const markChanges=()=>mark(dirty||documentDirty||documentBusy);
 function finishDocumentFirst(){
  if(!documentDirty&&!documentBusy)return false;
  status.textContent=documentBusy?'Belge işleminin tamamlanmasını bekleyin.':'Önce belgeyi kaydedin veya belge eklemekten vazgeçin.';
  return true;
 }
 function load(){
  row=find(code);
  data=row?{...blank(),...structuredClone(row.data)}:oldDraft(ctx.mode==='training'?ctx.draft?.[code]:null);
  locked=closed||submitted(code);
  status.textContent=closed?'Veri girişi kapalı. Kaydedilmiş değerlendirmeleri inceleyebilirsiniz.':
   row?statuses[row.status]+' · Revizyon '+row.rev:has(data.text)?'Şart kataloğundaki notunuz aktarıldı. Saklamak için taslağı kaydedin.':'';
  draw();
 }
 function change(){
  if(locked)return;
  seq++;dirty=true;markChanges();clearTimeout(timer);
  status.textContent='Kaydedilmemiş değişiklikler';
  timer=setTimeout(autoSave,1200);
 }
 function autoSave(){
  if(dirty&&!writing&&host.isConnected&&!host.closest('#portal[inert]'))save('save');
 }
 async function persist(op,c,payload,original){
  const value=structuredClone(payload);
  if(!phased&&!value.actions.length&&!has(value.reason))value.reason='Eylem ihtiyacı plan aşamasında değerlendirilecek.';
  const saved=await rpc(op,{kind:'control',code:c,unit:original?.unit??origin,data:value,...(original?{id:original.id,rev:original.rev}:{})});
  if(!saved?.id)throw Error('Kayıt doğrulanamadı.');
  if(original)Object.assign(original,saved);
  else{state.rows.push(saved);own.push(saved)}
  return original||saved;
 }
 async function save(op){
  if(locked||importing||op==='submit'&&finishDocumentFirst())return false;
  while(writing){
   const saved=await writing;
   if(!saved||locked||!host.isConnected)return false;
   if(!dirty&&op==='save')return true;
  }
  if(op==='submit'){
   const error=controlCheck(data);
   if(error){status.textContent=error;return false}
  }
  clearTimeout(timer);
  const version=seq;status.textContent='Kaydediliyor…';
  if(op==='submit')form.inert=true;
  writing=persist(op,code,data,row).then(saved=>{
   row=saved;
   if(!host.isConnected)return false;
   // This revision exists on the server. A queued submit must now use its ID
   // and revision, even if the contributor typed more while waiting.
   if(seq!==version){clearTimeout(timer);timer=setTimeout(autoSave,500);return true}
   dirty=false;markChanges();
   if(op==='submit')load();
   else{
    status.textContent='Taslak kaydedildi · Revizyon '+row.rev;
    form.querySelector('[aria-label="Genel şart"]').selectedOptions[0].textContent=optionName(code);
   }
   return true;
  }).catch(()=>{
   status.textContent='Kaydedilemedi. Bağlantıyı, aşamanın açık olduğunu ve kayıt sürümünü kontrol edin. Yazdıklarınız bu ekranda duruyor.';
   return false;
  }).finally(()=>{form.inert=false;writing=null});
  return await writing&&!dirty;
 }
 function optionName(c){
  const r=find(c),group=shared(c,'merged')||shared(c,'approved');
  return c+' · '+(r&&pending(c)?statuses[r.status]:statuses[group?.status]||statuses[r?.status]||'Başlanmadı');
 }
 function chooser(panel){
  const label=el(panel,'label','Genel şart'),select=el(label,'select');
  select.setAttribute('aria-label','Genel şart');
  const group=(title,list)=>{
   if(!list.length)return;
   const options=el(select,'optgroup');options.label=title;
   for(const c of list)options.append(new Option(optionName(c),c));
  };
  if(manager){
   for(const [key,title] of Object.entries(names))group(title,allowed.filter(c=>c.startsWith(key+' ')));
  }else{
   group('Görevlerim',tasks);
   group('Katkı verebileceğim şartlar',allowed.filter(c=>!tasks.includes(c)));
  }
  select.value=code;
  select.onchange=async()=>{
   const next=select.value;
   select.value=code;if(finishDocumentFirst())return;select.disabled=true;
   if((dirty||writing)&&!await save('save')){select.disabled=false;return}
   if(host.isConnected&&allowed.includes(next)){code=next;load()}
  };
 }
 function groupResult(panel,record){
  if(!record)return;
  const d=record.data;
  const card=el(panel,'details','','ctlShared');
  el(card,'summary','Ortak değerlendirme · '+statuses[record.status]);
  el(card,'p',d.text);
  if(d.gap)el(card,'p','Eksiklik · '+d.gap);
  el(card,'b','Ölçüt puanı '+d.score+' / 4 · Kanıt düzeyi '+d.proof);
  if(d.evidence)el(card,'p','Dayanak belge ve diğer bilgiler · '+d.evidence);
  const part=record.code.split(' ')[0];
  if(manager||state.leaders?.[part]===state.me||state.deputies?.[part]===state.me)evidenceList(card,ctx,record);
 }
 function draw(){
  position.code=code;
  form.replaceChildren();
  const top=el(form,'div','','ctlTop'),headline=el(top,'div');
  el(headline,'b','TBB STR Belediyesi · '+groupName(code));
  const scope=manager?allowed:priority;
  const count=scope.filter(done).length;
  const line=el(headline,'div','','ctlProgress');
  const progress=el(line,'progress');progress.max=scope.length;progress.value=count;
  const text=manager?'İdare genelinde '+count+' / '+scope.length+' şart onaylandı':
   (tasks.length?'Görevlerim':'Bileşenim')+' · '+count+' / '+scope.length+' şart gönderildi';
  progress.setAttribute('aria-label',text);
  el(line,'small',text);
  chooser(top);
  const heading=el(form,'div','','ctlStatement');
  if(!manager&&tasks.length)el(heading,'small',tasks.includes(code)?'Size atanan şart':'Grup çalışmasına ek katkı');
  el(heading,'h2',code+' · '+conditions[code]);
  el(heading,'p','Belediye genelindeki uygulamayı açıklayın. Müdürlüklerden alınan belge ve kayıtları kanıt olarak kullanın.');
  const example=el(heading,'details');
  el(example,'summary','Örnek · KOS 1.1');
  el(example,'p','Başkanlık, iç kontrol görevlerini bir genelgeyle tüm müdürlüklere duyurdu. İki müdürlükte personelin bilgilendirildiğini gösteren toplantı kaydı bulunamadı.');
  el(example,'p','Örnek dayanak · 12.03.2026 tarihli 2026/4 sayılı genelge ve dağıtım listesi. Bu temsili örneği kendi kanıtlarınızla karşılaştırın.');
  if(row?.note)el(form,'p','Değerlendirme notu · '+row.note,'warning');
  groupResult(form,shared(code,'merged'));
  groupResult(form,shared(code,'approved'));
  const panel=el(form,'div','','performance-form ctlFields');
  field(panel,'Mevcut durum',data,'text',change).placeholder='Şart belediye genelinde nasıl uygulanıyor?';
  field(panel,'Tespit edilen eksiklik',data,'gap',change).placeholder='Hangi uygulama eksik veya hangi kayıt doğrulanamadı?';
  field(panel,'Ölçüt puanı',data,'score',change,[
   ['','0–4 seçin'],[0,'0 · Uygulama yok'],[1,'1 · %25’in altında'],[2,'2 · %25–59'],[3,'3 · %60–89'],[4,'4 · %90 ve üzeri']
  ]);
  field(panel,'Kanıt düzeyi',data,'proof',change,[
   ['','A–D seçin'],['A','A · Güncel ve doğrudan'],['B','B · Doğrudan, kapsamı veya güncelliği sınırlı'],
   ['C','C · Dolaylı veya tekil'],['D','D · Doğrulanabilir belge yok']
  ]);
  const evidence=field(panel,'Dayanak belge ve diğer bilgiler',data,'evidence',change);
  evidence.parentElement.classList.add('ctlEvidence');
  evidence.rows=2;
  evidence.placeholder='İlgili birim, tarih, referans numarası veya ek açıklama (isteğe bağlı)';
  const docs=el(form,'div','','ctlDocuments');
  evidenceEditor(docs,ctx,{
   getRow:()=>row,locked,
   async ensureRow(){
    if(!docs.isConnected||locked||importing)throw Error('Kayıt kapalı.');
    if((!row||dirty||writing)&&!await save('save'))throw Error('Taslak kaydedilemedi.');
    if(!docs.isConnected||!row||row.code!==code)throw Error('Şart değişti.');
    return row;
   },
   mark(value){
    if(!docs.isConnected)return;
    documentDirty=value;markChanges();
    if(!value&&status.textContent.startsWith('Önce belgeyi'))status.textContent='';
   },
   busy(value){
    if(!docs.isConnected)return;
    documentBusy=value;markChanges();
    form.toggleAttribute('data-evidence-busy',value);
    for(const node of form.querySelectorAll('.ctlTop,.ctlFields,.ctlActions,.ctlTools'))node.inert=value;
   }
  });
  form.append(status);
  if(locked){
   panel.querySelectorAll('textarea,input,select').forEach(n=>n.disabled=true);
   if(!closed)el(form,'small','Gönderilen katkı, grup yöneticisi iade ederse düzenlenebilir.');
   return;
  }
  const bar=el(form,'div','','ctlActions');
  button(bar,'Taslak kaydet',()=>save('save')).className='plain';
  button(bar,'Grup yöneticisine gönder',()=>save('submit')).className='primary';
  const tools=el(form,'div','','ctlTools');
  if(ctx.ai)button(tools,'TBBStr ile öneri al',()=>ctx.ai(
   [code,'TBB STR Belediyesi',conditions[code],'Belediye düzeyinde mevcut durumu ve kanıtların yeterliliğini değerlendir. Eksikleri belirt.',data.text,data.gap,data.evidence].filter(Boolean).join(' · ').slice(0,2300)
  )).className='plain';
  imports(tools);
 }
 function imports(panel){
  const details=el(panel,'details');el(details,'summary','Excel ile toplu taslak girişi');
  el(details,'p','Şablonun ilk sayfasına her şart için bir satır yazın. Yalnız mevcut durumu girilmiş yeni kayıtlar taslak olur. Mevcut kayıtlar korunur.');
  button(details,'Excel şablonu indir',()=>exportTables('İç-kontrol-girişi',[['Şartlar',[['Kod','Genel şart','Mevcut durum','Dayanak','Eksiklik','Ölçüt','Kanıt'],...allowed.map(c=>[c,conditions[c],'','','','',''])]]]));
  const file=el(details,'input');file.type='file';file.accept='.xlsx';file.setAttribute('aria-label','Doldurulmuş Excel şablonu');
  file.onchange=async()=>{
   if(!file.files[0]||writing||importing||closed)return;
   if(finishDocumentFirst()){file.value='';return}
   if(dirty&&!await save('save'))return;
   importing=true;form.inert=true;let count=0;
   try{
    const rows=await readSheet(file.files[0]);
    const drafts=new Map();
    for(const [c,,text,evidence,gap,score,proof] of rows){
     if(!allowed.includes(c)||find(c)||!has(text))continue;
     if(drafts.has(c)||score&&!/^[0-4]$/.test(score)||proof&&!/^[A-D]$/.test(proof))throw Error();
     drafts.set(c,{...blank(),text,evidence,gap,score:score?Number(score):null,proof});
    }
    if(!drafts.size){status.textContent='Aktarılabilecek yeni kayıt bulunamadı.';return}
    if(!confirm(drafts.size+' taslak idare değerlendirmesine katkı olarak kaydedilsin mi?'))return;
    for(const [c,payload] of drafts){if(!host.isConnected)return;await persist('save',c,payload);count++}
    load();status.textContent=count+' taslak kaydedildi.';
   }catch{if(count)load();status.textContent=count+' taslak kaydedildi. Şablonu, puanları ve bağlantınızı kontrol edin.'}
   finally{file.value='';importing=false;form.inert=false}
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
