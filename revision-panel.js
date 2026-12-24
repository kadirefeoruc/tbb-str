// All revisions, including the first training record, are immutable snapshots.
// Restore copies a snapshot into the editor and keeps the latest write token.
const num=n=>String(n).padStart(2,'0');
const dateFormat=new Intl.DateTimeFormat('tr-TR',{timeZone:'Europe/Istanbul',day:'2-digit',month:'2-digit',year:'numeric'});
const timeFormat=new Intl.DateTimeFormat('tr-TR',{timeZone:'Europe/Istanbul',hour:'2-digit',minute:'2-digit'});
function stamp(value,time=true){
 if(!value||!Number.isFinite(Date.parse(value)))return '—';
 const d=new Date(value);
 return dateFormat.format(d)+(time&&String(value).includes('T')?' · '+timeFormat.format(d):'');
}
function add(parent,type,text='',cls=''){
 const node=document.createElement(type);node.className=cls;node.textContent=text;parent.append(node);return node;
}
function button(parent,text,fn,cls='revSoft'){
 const b=add(parent,'button',text,cls);b.type='button';b.onclick=fn;return b;
}
const fields={name:'Birim adı',director:'Yönetici',mail:'E-posta',phone:'Telefon',phone2:'İkinci telefon',mission:'Görev alanı',bio:'Özgeçmiş',title:'Yönetici unvanı',manager:'Yönetici görevleri',role:'Pozisyon',duty:'Görev tanımı',note:'Açıklama',mayor:'Başkanlık unvanı',mayorName:'Başkanın adı',direct:'Doğrudan bağlı birimler'};
const staffLabels={person:'Adı ve soyadı',team:'Şeflik',unit:'Alt birim',profession:'Meslek',task:'Görev tanımı',control:'Kontrol sorumluluğu',record:'Hazırladığı kayıtlar',supervisor:'Bağlı olduğu yönetici',ref:'Referans no.',role:'Pozisyon',phone:'İş telefonu',mail:'E-posta'};
function flatten(d,teams){
 const m=new Map();
 const set=(k,label,value)=>m.set(k,{label,value:String(value??'')});
 for(const [k,label] of Object.entries(fields))if(Object.hasOwn(d,k))set(k,label,d[k]);
 function rows(key,name,items,columns){
  items?.forEach((r,i)=>columns.forEach((label,j)=>set(key+'/'+i+'/'+j,name+' '+(i+1)+' · '+label,r[j])));
 }
 rows('articles','Madde',d.articles,['Başlık','Metin']);
 rows('rows','Hizmet',d.rows,['Adı','Belgeler','Süre']);
 d.teams?.forEach((t,i)=>{
  const id='teams/'+t.id;
  set(id+'/order',t.name+' · Sıra',i+1);
  set(id+'/name','Şeflik '+(i+1)+' · Adı',t.name);
  set(id+'/description',t.name+' · Görevler',t.description);
  rows(id+'/roles',t.name+' · Alt birim',t.roles,['Birim adı','Pozisyon','Görev ve kontrol','Dayanak kayıt']);
 });
 d.members?.forEach((p,i)=>{
  for(const [k,l] of Object.entries(staffLabels)){
   const key='members/'+i+'/'+k;
   set(key,'Personel '+(i+1)+' · '+(p.person||'')+' · '+l,p[k]);
   if(k==='team'&&p.team)m.get(key).display=teams.find(t=>t.id===p.team)?.name||p.unit||'Arşivdeki şeflik';
  }
 });
 d.branches?.forEach((b,i)=>{
  const label='Başkan Yardımcısı '+(i+1);
  set('branches/'+b.id+'/name',label+' · Görev alanı',b.name);
  set('branches/'+b.id+'/person',label+' · Adı ve soyadı',b.person);
  set('branches/'+b.id+'/order',b.name+' · Sıra',i+1);
 });
 d.units?.forEach((u,i)=>{
  const id='units/'+i+'/',prefix=u.name+' · ';
  set(id+'name','Birim '+(i+1)+' · Adı',u.name);
  set(id+'director',prefix+'Yönetici',u.director);
  set(id+'active',prefix+'Durum',u.active?'Aktif':'Pasif');
  set(id+'kind',prefix+'Tür',u.kind==='department'?'Müdürlük':'Birim');
  set(id+'parent',prefix+'Bağlı makam',d.parents[i]===-1?d.mayor:d.branches.find(b=>b.id===d.parents[i])?.name);
  set(id+'order',prefix+'Şemadaki sıra',d.order.indexOf(i)+1);
 });
 return m;
}
export function revisionDiff(left,right,teams=[]){
 const a=flatten(left,teams),b=flatten(right,teams),diff=[];
 for(const key of new Set([...a.keys(),...b.keys()])){
  const old=a.get(key),next=b.get(key);
  if(old?.value!==next?.value)diff.push({label:next?.label||old.label,before:old?.display??old?.value,after:next?.display??next?.value});
 }
 return diff;
}
export function revisionList(history,legacy,baseline){
 // Materialized server versions take precedence over the corresponding legacy copy.
 const byRevision=new Map();
 for(const row of [...legacy,baseline,...history])if(row?.data&&row.revision>0)byRevision.set(+row.revision,row);
 return [...byRevision.values()].sort((a,b)=>b.revision-a.revision);
}
function displayDiff(parent,left,right,teams){
 const diff=revisionDiff(left.data,right.data,teams);
 const box=add(parent,'section','','revDiff');
 add(box,'h3',diff.length?diff.length+' alanda değişiklik var':'İki sürümün içerikleri aynı.');
 if(!diff.length)return;
 const names=[left,right].map(r=>'Revizyon '+num(r.revision)+(r.approved?'':' · Taslak'));
 const heads=add(box,'div','','revCols revDiffHead');
 for(const name of names)add(heads,'b',name);
 for(const {label,before,after} of diff){
  const row=add(box,'div','','revDiffLine');
  add(row,'b',label);
  const cols=add(row,'div','','revCols');
  for(const [i,v] of [before,after].entries()){
   const cell=add(cols,'div');
   add(cell,'small',names[i]);add(cell,'span',v===undefined?'Kayıt yok':v||'—');
  }
 }
}
function meta(host,r,state){
 const bar=add(host,'div','','revMeta');
 add(bar,'strong','Revizyon '+num(r.revision)+' · '+state(r));
 add(bar,'span',stamp(r.recorded_at,!r.baseline));
 const details=add(bar,'dl');
 for(const [label,value] of [['İlk yayın',stamp(r.first_published,false)],['Düzenleyen',r.author],['Onaylayan',r.approver],['Değişiklik gerekçesi',r.reason]]){
  if(!value||value==='—')continue;
  add(details,'dt',label);add(details,'dd',value);
 }
}
export function revisionPanel({dialog,request,token,unit,kind,title,ref,baseline,baseRevision=1,baseDate,baseRecorded,mark,commit,edit,preview,validate,prepare,archive=false,legacy=[],teams=[]}){
 const panel=add(dialog,'div','','revPanel'),close=dialog.querySelector('.closePanel');
 const rpc=(op,p={})=>request('/rest/v1/rpc/str_institution',{method:'POST',token,body:{op,p:{unit_no:unit,kind,...p}}});
 const active=()=>dialog.open&&panel.isConnected;
 let busy=false,dirty=false;
 const changed=()=>{dirty=true;mark(true)};
 const leave=()=>!busy&&(!dirty||confirm('Kaydedilmemiş değişikliklerden vazgeçilsin mi?'));
 function dismiss(){
  if(!leave())return;
  mark(false);dialog.close();
 }
 close.onclick=dismiss;
 const cancel=e=>{e.preventDefault();dismiss()};
 dialog.oncancel=cancel;
 dialog.addEventListener('close',()=>{if(dialog.oncancel===cancel)dialog.oncancel=null},{once:true});
 dialog.scrollTop=0;
 async function load(){
  panel.textContent='Revizyonlar yükleniyor…';
  try{
   const history=await rpc('history');
   if(!active())return;
   if(!Array.isArray(history))throw Error();
   const expected=Math.max(0,...history.map(r=>+r.revision));
   const versions=revisionList(history,legacy,{data:baseline,revision:baseRevision,approved:true,baseline:true,first_published:baseDate,recorded_at:baseRecorded||baseDate,reason:'İlk kayıt'});
   if(baseRecorded){
    const original=versions.find(r=>r.baseline&&r.revision===baseRevision);
    if(original)original.recorded_at=baseRecorded;
   }
   render(versions,expected);
  }catch{
   if(!active())return;
   panel.textContent='Revizyonlar alınamadı. Bağlantıyı ve erişim yetkinizi kontrol edin. ';
   button(panel,'Tekrar dene',load);
  }
 }
 function render(versions,expected){
  const latest=versions[0],published=versions.find(r=>r.approved);
  const state=r=>!r.approved?'Taslak':r===published?'Yayında':'Arşiv';
  const full=r=>'Revizyon '+num(r.revision)+' · '+state(r)+' · '+stamp(r.recorded_at,false);
  panel.replaceChildren();
  add(panel,'small',[ref,title].filter(Boolean).join(' · '),'revRef');
  const nav=add(panel,'div','','revToolbar');
  const tabs=new Map();
  for(const [key,label] of [['edit','Düzenle'],['preview','Önizle'],['archive','Revizyon arşivi']])tabs.set(key,button(nav,label,()=>view(key)));
  const work=add(panel,'div'),current=add(work,'div');
  const editor=add(work,'div','','revEdit');
  const proof=add(work,'div','','revPreview');
  const reasonLabel=add(work,'label','Değişiklik gerekçesi','revReason');
  const reason=add(reasonLabel,'textarea');reason.name='reason';reason.maxLength=1500;reason.rows=2;
  reason.placeholder='Yayımlarken yaptığınız değişikliği kısaca açıklayın.';reason.oninput=changed;
  const history=add(panel,'div','','revHistory');
  const foot=add(panel,'div','','revFoot');
  const msg=add(foot,'div','','revStatus');msg.setAttribute('role','status');
  const controls=add(foot,'div','','revToolbar');
  const draft=button(controls,'Taslağı kaydet',()=>save(false));
  const publish=button(controls,'Onayla ve yayımla',()=>save(true),'revPublish');
  const leaveBtn=button(controls,'Vazgeç',dismiss,'revCancel');
  let data,mode='';
  function view(next){
   if(busy)return;
   msg.textContent='';
   for(const [key,b] of tabs)b.setAttribute('aria-pressed',String(key===next));
   work.hidden=next==='archive';history.hidden=!work.hidden;
   draft.hidden=publish.hidden=work.hidden;
   leaveBtn.textContent=work.hidden?'Kapat':'Vazgeç';
   editor.hidden=next!=='edit';proof.hidden=next!=='preview';
   if(next==='preview'){
    proof.replaceChildren();
    const error=validate(data);
    if(error){view('edit');msg.textContent=error;return}
    preview(proof,structuredClone(data));
   }
   if(next==='archive'&&!history.childElementCount)drawArchive();
   mode=next;dialog.scrollTop=0;
  }
  function open(row,restoring=false){
   data=structuredClone(row.data);
   if(prepare)data=prepare(data,latest.data);
   current.replaceChildren();editor.replaceChildren();
   meta(current,row,state);
   if(restoring){
    add(current,'p','Revizyon '+num(row.revision)+' düzenlemeye aktarıldı. Kaydedince yeni bir sürüm oluşur.','revInfo');
    changed();
   }else if(!row.approved)add(current,'p',published?'Kamuoyunda revizyon '+num(published.revision)+' görünür.':'Bu kayıt henüz yayımlanmadı.','revInfo');
   reason.value=restoring||row.approved?'':row.reason||'';
   edit(editor,data,changed);
   view('edit');
  }
  function drawArchive(){
   add(history,'p','Bir sürüm seçerek içeriğini inceleyebilir veya yeni bir revizyon için düzenleyebilirsiniz.','revInfo');
   const pickers=add(history,'div','','revCols');
   function pick(label,name,index){
    const wrap=add(pickers,'label',label),select=add(wrap,'select');
    select.name=name;
    for(const row of versions)select.add(new Option(full(row),row.revision));
    select.selectedIndex=index;
    return select;
   }
   const selected=pick('İncelenecek sürüm','revision',0);
   const other=versions.length>1?pick('Karşılaştırılacak sürüm','compare',1):null;
   const acts=add(history,'div','','revToolbar');
   const content=add(history,'div');
   const chosen=()=>versions[selected.selectedIndex];
   function inspect(){
    content.replaceChildren();
    const row=chosen();meta(content,row,state);
    preview(add(content,'div','','revPreview'),structuredClone(row.data));
   }
   selected.onchange=inspect;
   if(other){
    other.onchange=inspect;
    button(acts,'Karşılaştır',()=>{
     content.replaceChildren();
     const left=versions[other.selectedIndex],right=chosen();
     if(left===right){content.textContent='Karşılaştırma için iki farklı sürüm seçin.';return}
     displayDiff(content,left,right,teams);
     button(content,'Sürüme dön',inspect);
    });
   }
   button(acts,'Yeni revizyona aktar',()=>{if(leave())open(chosen(),true)},'revPrimary');
   inspect();
  }
  async function save(approved){
   if(busy||!active()||mode==='archive')return;
   const error=validate(data);
   if(error){if(mode!=='edit')view('edit');msg.textContent=error;return}
   const why=reason.value.trim();
   if(approved&&!why){msg.textContent='Yayımlamak için değişiklik gerekçesini yazın.';reason.focus();return}
   if(approved&&!confirm('Bu sürüm kamuoyuna açılsın mı? Önceki sürüm arşivde korunacak.'))return;
   busy=panel.inert=true;msg.textContent='Kaydediliyor…';
   let row;
   try{
    row=await rpc('save',{expected,approved,reason:why,data,baseline,base_revision:baseRevision,base_date:baseDate||null});
    if(!row?.revision||row.approved!==approved)throw Error();
   }catch{
    if(active())msg.textContent='Kaydetme doğrulanamadı. Formdaki bilgiler korunuyor. Bağlantıyı ve yetkinizi kontrol edin. Başka bir yönetici kayıt yaptıysa güncel sürümü yeniden açın.';
    return;
   }finally{busy=panel.inert=false}
   if(!active())return;
   mark(false);dialog.close();commit(row);
  }
  open(latest);
  if(archive)view('archive');
 }
 return load();
}
