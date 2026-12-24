// Only opaque, authenticated Storage paths cross this boundary. No object URLs
// or credentials are serialized in the assessment or in exported reports.
const types={
 pdf:'application/pdf',jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp',
 docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
 xlsx:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
};
const extensions=Object.keys(types);
const extension=name=>String(name).split('.').pop().toLowerCase();
const fileType=name=>extension(name)==='jpg'?'JPEG':extension(name).toUpperCase();
const sizeLabel=n=>n<1024?n+' B':(n<1048576?n/1024:n/1048576).toLocaleString('tr-TR',{maximumFractionDigits:1})+(n<1048576?' KB':' MB');
function node(parent,tag,cls='',text=''){
 const n=document.createElement(tag);n.className=cls;n.textContent=text;parent.append(n);return n;
}
function action(parent,cls,text,fn){
 const b=node(parent,'button',cls,text);b.type='button';b.onclick=fn;return b;
}
function notice(parent){
 const status=node(parent,'div','evStatus');status.setAttribute('role','status');
 return (message,error=false)=>{status.textContent=message;status.classList.toggle('evError',error)};
}
function rpc(ctx,op,data,session=ctx.state.session){
 return ctx.request('/rest/v1/rpc/str_evidence',{
  method:'POST',token:ctx.token,body:{op,p:{mode:ctx.space,session,...data}}
 });
}
function objectPath(path,download=false){
 if(typeof path!=='string'||!/^[-a-z0-9_]+(?:\/[-a-z0-9_]+)+\.(?:pdf|jpe?g|png|webp|docx|xlsx)$/i.test(path))throw Error('path');
 return '/storage/v1/object/'+(download?'authenticated/':'')+'str-evidence/'+path;
}
async function validate(file){
 if(!file)return 'Önce bir dosya seçin.';
 const ext=extension(file.name);
 if(file.name.trim().lastIndexOf('.')<1||!extensions.includes(ext))return 'PDF, JPEG, PNG, WEBP, DOCX veya XLSX dosyası seçin.';
 if(file.name.length>255||/[\\/\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/.test(file.name))return 'Dosyayı kısa ve geçerli bir adla yeniden adlandırın.';
 if(!file.size||file.size>10*1024*1024)return 'Dosya boş olamaz ve boyutu 10 MB’ı aşamaz.';
 const header=new Uint8Array(await file.slice(0,1024).arrayBuffer());
 const starts=(...bytes)=>bytes.every((v,i)=>header[i]===v);
 const text=String.fromCharCode(...header);
 const valid=ext==='pdf'?text.includes('%PDF-'):
  ext==='jpg'||ext==='jpeg'?starts(255,216,255):
  ext==='png'?starts(137,80,78,71,13,10,26,10):
  ext==='webp'?text.startsWith('RIFF')&&text.slice(8,12)==='WEBP':starts(80,75,3,4);
 return valid?'':'Dosya içeriği uzantısıyla uyuşmuyor. Özgün dosyayı seçin.';
}
async function download(ctx,doc,button,report){
 button.disabled=true;
 try{
  report('Belge hazırlanıyor…');
  const blob=await ctx.request(objectPath(doc.path,true),{token:ctx.token,blob:true});
  if(!button.isConnected)return;
  if(!blob?.size||blob.size!==Number(doc.size)||!extensions.includes(extension(doc.filename))||extension(doc.filename)!==extension(doc.path))throw Error('file');
  const href=URL.createObjectURL(new Blob([blob],{type:'application/octet-stream'}));
  const a=document.createElement('a');a.download=doc.filename.replace(/[\\/\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,'_');
  a.href=href;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(href),30000);
  report('İndirme başlatıldı.');
 }catch{report('Belge indirilemedi. Bağlantınızı ve erişim yetkinizi kontrol edin.',true)}
 finally{button.disabled=false}
}
function item(parent,ctx,doc,report,remove,archive=false){
 const row=node(parent,'div','evItem');
 const content=node(row,'div','evMeta'),title=node(content,'div','evTitle');
 node(title,'span','evType',fileType(doc.filename));
 if(archive)node(title,'span','evCode',doc.code);
 node(title,'strong','',doc.title);
 node(content,'div','evDescription',doc.description);
 const date=new Date(doc.created);
 node(content,'small','evSource',[doc.filename,sizeLabel(doc.size),Number.isFinite(+date)?date.toLocaleDateString('tr-TR',{timeZone:'Europe/Istanbul'}):''].filter(Boolean).join(' · '));
 const buttons=node(row,'div','evButtons');
 const dl=action(buttons,'evDownload','İndir',()=>download(ctx,doc,dl,report));
 dl.title=doc.title+' · İndir';
 if(remove)action(buttons,'evRemove','Kaldır',()=>remove(doc)).title=doc.title+' · Kaldır';
}
function field(parent,tag,label,type){
 const wrap=node(parent,'label','',label),input=node(wrap,tag);
 if(type)input.type=type;
 input.setAttribute('aria-label',label);input.required=true;
 return input;
}
function onExpand(host,fn){
 // Defer requests for collapsed details, including nested archived sessions.
 const parents=[];
 for(let d=host.closest('details');d;d=d.parentElement?.closest('details'))parents.push(d);
 function check(){
  if(parents.some(d=>!d.open))return;
  for(const d of parents)d.removeEventListener('toggle',check);
  fn();
 }
 for(const d of parents)d.addEventListener('toggle',check);
 check();
}
function readOnly(host,ctx,row,session){
 const archive=!row;
 const root=node(host,archive?'details':'section',archive?'evBox evidenceArchive':'evBox evidenceList');
 const title=node(root,archive?'summary':'strong','evHeading',archive?'Kanıt arşivi':'Kanıt dokümanları');
 const report=notice(root),panel=node(root,'div','evRead');
 async function load(){
  panel.replaceChildren();report('Belgeler yükleniyor…');
  try{
   const docs=await rpc(ctx,archive?'archive':'list',archive?{}:{entry:row.id},session);
   if(!Array.isArray(docs))throw Error('docs');
   if(!root.isConnected)return;
   title.textContent=(archive?'Kanıt arşivi':'Kanıt dokümanları')+' ('+docs.length+')';
   if(!docs.length){
    if(archive)report('Bu oturumda erişebildiğiniz bir kanıt dokümanı bulunmuyor.');
    else root.hidden=true;
    return;
   }
   report('');
   let search;
   if(archive){
    search=node(panel,'input','evSearch');search.type='search';search.placeholder='Şart kodu, belge adı veya açıklama ara';
    search.setAttribute('aria-label','Kanıt ara');search.oninput=draw;
   }
   const list=node(panel,'div','evRows');
   function draw(){
    list.replaceChildren();
    const normalize=s=>s.toLocaleLowerCase('tr-TR').replaceAll('ı','i');
    const query=normalize(search?.value.trim()||'');
    const filtered=docs.filter(d=>!query||normalize([d.code,d.title,d.description,d.filename,fileType(d.filename)].join(' ')).includes(query));
    if(!filtered.length)node(list,'small','','Eşleşen belge bulunamadı.');
    for(const doc of filtered)item(list,ctx,doc,report,null,archive);
   }
   draw();
  }catch{
   report('Kanıt dokümanları alınamadı. Bağlantınızı ve yetkinizi kontrol edin.',true);
   action(panel,'evRetry','Yeniden dene',load);
  }
 }
 onExpand(root,load);
}
export function evidenceList(host,ctx,row){
 if(['control','risk'].includes(row?.kind)&&row.id)readOnly(host,ctx,row,row.session??ctx.state.session);
}
export function evidenceArchive(host,ctx,session=ctx.state.session){
 readOnly(host,ctx,null,session);
}
export function evidenceEditor(host,ctx,{getRow,ensureRow,locked,mark,busy}){
 const root=node(host,'section','evBox evidenceEditor');
 const title=node(root,'strong','evHeading','Kanıt dokümanları');
 const rows=node(root,'div','evRows'),base=node(root,'div','evBase'),report=notice(root);
 let docs=[],pending=false,sequence=0;
 const add=locked?null:action(base,'evAdd','+ Yeni kanıt dokümanı ekle',open);
 function draw(){
  title.textContent='Kanıt dokümanları'+(docs.length?' ('+docs.length+')':'');
  rows.replaceChildren();
  for(const doc of docs)item(rows,ctx,doc,report,locked?null:remove);
  if(add)add.disabled=docs.length>=50;
 }
 async function refresh(message='',uploaded){
  const id=getRow()?.id;
  if(!id)return;
  const seq=++sequence;
  rows.replaceChildren();report('Belgeler yükleniyor…');
  try{
   const list=await rpc(ctx,'list',{entry:id});
   if(!root.isConnected||seq!==sequence)return;
   if(!Array.isArray(list))throw Error('docs');
   docs=list;draw();
   if(uploaded&&!docs.some(doc=>doc.id===uploaded.id)){
    report('Dosya arşivde doğrulanamadı. Belgeyi kaydet düğmesiyle tekrar kontrol edebilirsiniz.',true);
    return false;
   }
   report(message||(locked&&!docs.length?'Bu değerlendirmeye belge eklenmedi.':docs.length>=50?'Bu değerlendirmede 50 belge sınırına ulaşıldı.':''));
   return true;
  }catch{
   if(seq!==sequence)return;
   report(uploaded?'Belge yüklenmiş olabilir. Kaydet düğmesiyle arşivi yeniden kontrol edin.':(message?message+' ':'')+'Belge listesi alınamadı.',true);
   if(!uploaded)action(rows,'evRetry','Listeyi yenile',()=>refresh());
  }
 }
 function setBusy(value){
  pending=value;root.inert=value;root.setAttribute('aria-busy',String(value));busy(value);
 }
 async function remove(doc){
  if(pending||locked||!confirm('“'+doc.title+'” bu değerlendirmeden kaldırılsın mı?'))return;
  setBusy(true);report('Belge kaldırılıyor…');
  try{
   await rpc(ctx,'remove',{entry:getRow().id,id:doc.id});
   if(root.isConnected)await refresh('Belge kaldırıldı.');
  }catch{report('Belge kaldırılamadı. Taslağı yenileyip tekrar deneyin.',true)}
  finally{setBusy(false)}
 }
 function open(){
  if(locked||pending||add.hidden)return;
  add.hidden=true;mark(true);report('');
  const form=node(base,'div','evForm');
  node(form,'small','evHelp','En fazla 10 MB · PDF, JPEG, PNG, WEBP, DOCX veya XLSX. Eğitimde kişisel ya da gizli bilgi içeren belge yüklemeyin.');
  const fields=node(form,'div','evFields');
  const file=field(fields,'input','Dosya seç','file');file.accept=extensions.map(x=>'.'+x).join(',');
  const name=field(fields,'input','Belge adı','text');name.maxLength=180;name.placeholder='Belgenin arşivde görünecek adı';
  const description=field(form,'textarea','Açıklama');description.maxLength=2000;description.rows=2;
  description.placeholder='Belgenin tarihi, sayısı ve hangi uygulamayı desteklediği';
  let suggested='',uploaded;
  file.onchange=()=>{
   const f=file.files[0];if(!f)return;
   if(!name.value.trim()||name.value===suggested)name.value=suggested=f.name.slice(0,name.maxLength);
   report('');
  };
  function close(){
   form.remove();mark(false);add.hidden=false;
  }
  const buttons=node(form,'div','evButtons');
  action(buttons,'evSave','Belgeyi kaydet',async()=>{
   if(pending)return;
   const f=file.files[0],title=name.value.trim(),details=description.value.trim();
   if(!f){report('Bir dosya seçin.',true);file.focus();return}
   if(!title){report('Belge adını yazın.',true);name.focus();return}
   if(!details){report('Belge açıklamasını yazın.',true);description.focus();return}
   setBusy(true);report('Dosya kontrol ediliyor…');
   try{
    if(uploaded){
     if(await refresh('Belge kaydedildi.',uploaded))close();
     return;
    }
    const issue=await validate(f);
    if(issue){report(issue,true);return}
    const row=await ensureRow();
    if(!root.isConnected)return;
    if(!row?.id){report('Önce değerlendirme taslağınızı kaydedin.',true);return}
    const mime=types[extension(f.name)];
    report('Belge yükleniyor…');
    const reservation=await rpc(ctx,'reserve',{entry:row.id,title,description:details,filename:f.name,mime,size:f.size});
    if(!root.isConnected)return;
    try{
     await ctx.request(objectPath(reservation.path),{method:'POST',token:ctx.token,body:f,uploadType:mime});
    }catch(error){
     // Network loss after a completed upload must not create a duplicate.
     if(root.isConnected&&await refresh('Belge kaydedildi.',reservation)){close();return}
     throw error;
    }
    if(!root.isConnected)return;
    uploaded=reservation;
    file.disabled=name.disabled=description.disabled=true;
    if(await refresh('Belge kaydedildi.',uploaded))close();
   }catch{
    report('Yükleme doğrulanamadı. Bağlantınızı, kayıt yetkinizi ve belge sınırını kontrol edin.',true);
   }finally{setBusy(false)}
  });
  action(buttons,'evCancel','Vazgeç',()=>{close();report('');add.focus()});
  file.focus();
 }
 if(getRow()?.id)refresh();
 else if(locked)report('Bu şartta kişisel bir kanıt kaydınız yok.');
}
