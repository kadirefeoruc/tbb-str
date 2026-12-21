// This reserved page record holds the entire chart in one immutable revision.
// Directorates are referenced by unit_no. Names and budgets stay in unit_versions.
export const orgSlug='20252029-5018-4bb0-8100-000000000008';
const limit=12;
export function initialChart(units,deputies,history=[]){
 const parents=[],order=[];
 for(const unit of units){
  const last=history.filter(r=>r.unit_no===unit.id&&r.approved!==false).at(-1);
  const id=Number(last?.data?.branch??unit.branch);
  parents[unit.id]=deputies[id]!=null?id:unit.branch;
  order.push(unit.id);
 }
 return {v:1,mayor:'Belediye Başkanı',mayorName:'',direct:'İç Denetim Birimi',
  branches:deputies.map((name,id)=>({id,name,person:['Ece Erdem','Burak Sezer','İdil Deniz'][id]||''})),parents,order};
}
const key=s=>s.trim().replace(/\s+/gu,' ').toLocaleLowerCase('tr');
const valid=(s,n)=>typeof s==='string'&&s.length<=n;
export function chartError(c,count){
 if(c?.v!==1||!valid(c.mayor,80)||!c.mayor.trim()||!valid(c.mayorName,80)||!valid(c.direct,600))return 'Başkanlık unvanını ve doğrudan bağlı birimleri kontrol edin.';
 if(!Array.isArray(c.branches)||c.branches.length>limit)return 'Başkan yardımcılıklarını kontrol edin.';
 const ids=new Set([-1]),names=new Set();
 for(const b of c.branches){
  if(!Number.isInteger(b?.id)||b.id<0||b.id>=limit||ids.has(b.id)||!valid(b.person,80)||!valid(b.name,100)||!b.name.trim())return 'Her başkan yardımcılığı için görev alanı yazın.';
  if(names.has(key(b.name)))return 'İki başkan yardımcılığına aynı görev alanı adı verilemez.';
  ids.add(b.id);names.add(key(b.name));
 }
 if(!Array.isArray(c.parents)||c.parents.length!==count||!Array.isArray(c.order)||c.order.length!==count||
    new Set(c.order).size!==count||c.order.some(i=>!Number.isInteger(i)||i<0||i>=count||!ids.has(c.parents[i])))return 'Her müdürlük şemada bir kez yer almalı ve bir üst makama bağlı olmalı.';
 if(JSON.stringify(c).length>4000)return 'Şema metni çok uzun. Lütfen adları veya doğrudan bağlı birim listesini kısaltın.';
 return '';
}
export function superior(c,id){
 return c.branches.find(b=>b.id===c.parents[id])||{id:-1,name:c.mayor,person:c.mayorName};
}
export function groups(c){
 const rows=c.branches.map((b,i)=>({...b,title:'Başkan Yardımcısı '+(i+1)}));
 if(c.parents.includes(-1))rows.unshift({id:-1,title:'Doğrudan bağlı',name:c.mayor,person:''});
 return rows.map(b=>({...b,units:c.order.filter(i=>c.parents[i]===b.id)}));
}
function move(list,from,to){
 if(from<0||to<0||to>=list.length)return;
 [list[from],list[to]]=[list[to],list[from]];
}
export function moveUnit(c,id,step){
 const peers=c.order.filter(i=>c.parents[i]===c.parents[id]);
 move(c.order,c.order.indexOf(id),c.order.indexOf(peers[peers.indexOf(id)+step]));
}
function add(host,tag,label='',cls=''){
 const n=document.createElement(tag);n.textContent=label;n.className=cls;host.append(n);return n;
}
function action(host,label,run,cls='plain'){
 const b=add(host,'button',label,cls);b.type='button';b.onclick=run;return b;
}
function input(host,label,name,text,length,change,required=false,lines=false){
 const f=add(add(host,'label',label),lines?'textarea':'input');
 f.name=name;f.value=text;f.maxLength=length;f.required=required;
 if(lines)f.rows=3;
 f.oninput=()=>change(f.value);
 return f;
}
function reorder(tools,what,i,n,swap){
 for(const [step,title,icon] of [[-1,'Yukarı taşı','↑'],[1,'Aşağı taşı','↓']]){
  const b=action(tools,icon,()=>swap(step));
  b.disabled=i+step<0||i+step>=n;b.title=title+' · '+what;b.setAttribute('aria-label',b.title);
 }
}
export function editChart({dialog,units,initial,request,token,mark,commit,focusUnit}){
 const host=add(dialog,'form','','orgEditor');
 const close=dialog.querySelector('.closePanel');
 let dirty=false,busy=false;
 const active=()=>dialog.open&&host.isConnected;
 function changed(value=true){dirty=value;mark(value)}
 const leave=()=>!busy&&(!dirty||confirm('Kaydedilmemiş şema değişikliklerinden vazgeçilsin mi?'));
 close.onclick=()=>{if(leave()){changed(false);dialog.close()}};
 const cancel=e=>{if(!leave())e.preventDefault();else changed(false)};
 dialog.oncancel=cancel;
 dialog.addEventListener('close',()=>{if(dialog.oncancel===cancel)dialog.oncancel=null},{once:true});
 host.onsubmit=e=>e.preventDefault();
 async function load(){
  host.textContent='Şema sürümleri yükleniyor…';
  try{
   const rows=await request('/rest/v1/str_bulletins?select=*&slug=eq.'+orgSlug+'&order=revision.desc&limit=25',{token});
   if(!active())return;
   const history=rows.filter(r=>r.slug===orgSlug).sort((a,b)=>b.revision-a.revision);
   const last=history[0],chart=last?JSON.parse(last.body):structuredClone(initial);
   if(chartError(chart,units.length))throw Error('Geçersiz şema');
   show(chart,last,history);
  }catch{
   if(!active())return;
   host.textContent='Şema sürümü okunamadı. Lütfen bağlantınızı ve yetkinizi kontrol edin. ';
   action(host,'Tekrar dene',load);
  }
 }
 function show(c,last,history){
  host.replaceChildren();
  const version=r=>'Revizyon '+String(1+r.revision).padStart(2,'0')+' · '+(r.approved?'Onaylı':'Taslak')+' · '+r.issued.split('-').reverse().join('.');
  add(host,'small',last?version(last):'İlk sürüm · Eğitim modeli','orgVersion');
  add(host,'p','Şema, onayladığınızda kamuya açılır. Müdürlük adları ve şeflikler için ilgili müdürlüğün Yönetim sekmesini kullanın.','orgHint');
  if(history.length){
   const old=add(host,'details','','orgPreview');add(old,'summary','Önceki sürümden başla');
   const select=add(old,'select');select.setAttribute('aria-label','Şema sürümü');
   for(const row of history)select.add(new Option(version(row),row.revision));
   select.add(new Option('İlk şema',0));
   action(old,'Forma getir',()=>{
    if(!leave())return;
    try{
     const row=history.find(r=>r.revision===Number(select.value));
     const restored=row?JSON.parse(row.body):structuredClone(initial);
     if(chartError(restored,units.length))throw Error();
     show(restored,last,history);changed();dialog.scrollTop=0;
     host.querySelector('.orgVersion').textContent=(row?version(row):'İlk şema')+' · Henüz kaydedilmedi';
    }catch{msg.textContent='Bu sürüm açılamadı.'}
   });
  }
  function section(t){const s=add(host,'section','','orgSection');add(s,'h3',t);return s}
  const top=section('1 · Başkanlık'),pair=add(top,'div','','orgPair');
  input(pair,'Başkanlık unvanı','mayor',c.mayor,80,v=>{c.mayor=v;labels()},true);
  input(pair,'Adı ve soyadı (isteğe bağlı)','mayorName',c.mayorName,80,v=>c.mayorName=v);
  input(top,'Doğrudan bağlı diğer birimler (her satıra bir birim)','direct',c.direct,600,v=>c.direct=v,false,true);
  const middle=section('2 · Başkan yardımcıları'),branches=add(middle,'div','','orgBranches');
  const plus=action(middle,'+ Başkan yardımcısı ekle',()=>{
   let id=0;while(c.branches.some(b=>b.id===id))id++;
   if(id>=limit)return;
   c.branches.push({id,name:'',person:''});changed();draw();host.elements.namedItem('branchName'+id).focus();
  });
  const bottom=section('3 · Müdürlüklerin bağlı olduğu makam');
  add(bottom,'p','Her müdürlük için bir üst makam seçin. Oklarla aynı gruptaki müdürlüklerin sırasını değiştirin.','orgHint');
  const list=add(bottom,'div','','orgUnits');
  const preview=add(host,'details','','orgPreview');add(preview,'summary','Şemayı önizle');
  const result=add(preview,'div');
  const footer=add(host,'div','','orgFooter'),msg=add(footer,'p');msg.setAttribute('role','status');
  const buttons=add(footer,'div','','orgButtons');
  add(buttons,'button','Taslağı kaydet','plain').value='draft';
  add(buttons,'button','Onayla ve yayımla').value='publish';
  action(buttons,'Vazgeç',close.onclick);
  function refresh(){
   if(!preview.open)return;
   result.replaceChildren();
   add(result,'h4',[c.mayor,c.mayorName].filter(Boolean).join(' · '));
   if(c.direct.trim())add(result,'p',c.direct.trim().split(/\n+/).join(' · '));
   for(const g of groups(c)){
    add(result,'h4',[g.title,g.name,g.person].filter(Boolean).join(' · '));
    add(result,'p',g.units.map(id=>units[id].name).join(' · ')||'Bağlı müdürlük yok');
   }
  }
  preview.ontoggle=refresh;
  host.oninput=()=>{changed();msg.textContent='';refresh()};
  function labels(){
   const choices=[[-1,(c.mayor.trim()||'Başkan')+' · Doğrudan'],...c.branches.map((b,i)=>[b.id,(i+1)+' · '+(b.name.trim()||'Yeni görev alanı')])];
   for(const s of list.querySelectorAll('select')){
    s.replaceChildren(...choices.map(([id,title])=>new Option(title,id)));
    s.value=String(c.parents[Number(s.dataset.unit)]);
   }
  }
  function drawUnits(focus){
   list.replaceChildren();
   for(const g of groups(c))g.units.forEach((id,i)=>{
    const d=units[id],row=add(list,'div','','orgUnit');
    const label=add(row,'label',d.ref+' · '+d.name);
    const s=add(row,'select');s.id=label.htmlFor='orgUnit'+id;s.dataset.unit=id;s.name='unit'+id;
    s.onchange=()=>{c.parents[id]=Number(s.value);changed();drawUnits(id)};
    reorder(add(row,'div','','orgTools'),d.name,i,g.units.length,step=>{moveUnit(c,id,step);changed();drawUnits(id)});
   });
   labels();refresh();
   if(focus!=null)host.elements.namedItem('unit'+focus)?.focus();
  }
  function draw(focus){
   branches.replaceChildren();msg.textContent='';
   c.branches.forEach((b,i)=>{
    const row=add(branches,'div','','orgBranch');
    input(row,(i+1)+'. görev alanı','branchName'+b.id,b.name,100,v=>{b.name=v;labels()},true);
    input(row,'Başkan yardımcısı (isteğe bağlı)','branchPerson'+b.id,b.person,80,v=>b.person=v);
    const tools=add(row,'div','','orgTools');
    reorder(tools,b.name||'Başkan yardımcısı',i,c.branches.length,step=>{move(c.branches,i,i+step);changed();draw(b.id)});
    const remove=action(tools,'Kaldır',()=>{
     const count=c.parents.filter(id=>id===b.id).length;
     if(count){msg.textContent='Önce bu gruba bağlı '+count+' müdürlüğü başka bir makama taşıyın.';return}
     c.branches.splice(i,1);changed();draw();
    });
    remove.setAttribute('aria-label',(i+1)+'. başkan yardımcısını kaldır');
   });
   plus.disabled=c.branches.length>=limit;
   drawUnits();if(focus!=null)host.elements.namedItem('branchName'+focus)?.focus();
  }
  draw();
  if(focusUnit!=null)host.elements.namedItem('unit'+focusUnit)?.focus();
  host.onsubmit=async e=>{
   e.preventDefault();if(busy||!active())return;
   const approved=e.submitter?.value==='publish';
   const data={v:1,mayor:c.mayor.trim(),mayorName:c.mayorName.trim(),direct:c.direct.split('\n').map(s=>s.trim()).filter(Boolean).join('\n'),
    branches:c.branches.map(b=>({id:b.id,name:b.name.trim(),person:b.person.trim()})),parents:c.parents,order:c.order};
   msg.textContent=chartError(data,units.length);if(msg.textContent)return;
   if(approved&&!confirm('Bu şema ve girilen yönetici adları kamuya açılsın mı?'))return;
   const row={slug:orgSlug,revision:(last?.revision||0)+1,kind:'Yayınlar',title:'Organizasyon şeması · Kurumsal yapı',body:JSON.stringify(data),issued:new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Istanbul'}),approved};
   busy=host.inert=true;msg.textContent='Kaydediliyor…';
   try{
    await request('/rest/v1/str_bulletins',{method:'POST',body:row,token,prefer:'return=minimal'});
    if(!active())return;
    changed(false);dialog.close();commit(row);
   }catch{msg.textContent='Kaydedilemedi. Bağlantıyı kontrol edin. Başka bir yönetici kaydetmişse son sürümü yeniden açın.'}
   finally{busy=host.inert=false}
  };
 }
 load();
}
