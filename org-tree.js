// Unit numbers are durable array indices. Sorting and reassignment only change order and parents.
const MAX_BRANCHES=64,MAX_UNITS=512,MAX_NAME=160;
const clean=s=>s.trim().replace(/\s+/gu,' ');
const key=s=>clean(s).normalize('NFC').toLocaleLowerCase('tr');
const ref=i=>'MD-'+String(i+1).padStart(2,'0');
const validText=s=>typeof s==='string'&&s.length<=MAX_NAME;
const named=s=>validText(s)&&!!s.trim();

export function upgradeChart(chart,people){
 if(chart.v===2)return structuredClone(chart);
 const {mayor,mayorName,branches,parents,order}=structuredClone(chart);
 const units=people.map(d=>({name:d.name,director:d.director||'',active:true,kind:'department'}));
 const lines=(chart.direct||'').split(/\r?\n/u).map(clean).filter(Boolean);
 const audit=new Set(['İç Denetim Birimi','İç Denetim','İç Denetim Birim Başkanlığı'].map(key));
 const seen=new Set([...audit,...units.map(u=>key(u.name))]);
 function direct(name,director=''){
  order.push(units.length);
  parents.push(-1);
  units.push({name,director,active:true,kind:'office'});
 }
 direct(lines.find(s=>audit.has(key(s)))||'İç Denetim Birimi','Deniz Ersoy');
 for(const name of lines){
  const id=key(name);
  if(seen.has(id))continue;
  seen.add(id);
  direct(name);
 }
 return {v:2,mayor,mayorName,branches,parents,order,units};
}

// Restoring a chart cannot free or reuse the identifiers of units created later.
export function padChart(data,latest){
 const c=structuredClone(data);
 for(let i=c.units.length;i<(latest?.units.length??0);i++){
  c.units.push({...latest.units[i],active:false});
  c.order.push(i);
  c.parents.push(-1);
 }
 return c;
}
export function validateChart(c){
 if(c?.v!==2||!named(c.mayor)||!validText(c.mayorName))return 'Başkanlık unvanını ve başkanın adını kontrol edin.';
 if(!Array.isArray(c.branches)||c.branches.length>MAX_BRANCHES)return 'Başkan yardımcılıklarını kontrol edin.';
 const ids=new Set([-1]),branches=new Set(),names=new Set();
 for(const b of c.branches){
  if(!Number.isInteger(b?.id)||b.id<0||b.id>=MAX_BRANCHES||ids.has(b.id))return 'Başkan yardımcılığı kodlarını kontrol edin.';
  if(!named(b.name)||!validText(b.person))return 'Her başkan yardımcılığına bir görev alanı yazın.';
  if(branches.has(key(b.name)))return 'Aynı görev alanı iki başkan yardımcılığına verilemez.';
  ids.add(b.id);branches.add(key(b.name));
 }
 if(!Array.isArray(c.units)||c.units.length<17||c.units.length>MAX_UNITS)return 'Şemadaki birim sayısını kontrol edin.';
 const n=c.units.length;
 if(!Array.isArray(c.parents)||c.parents.length!==n||!Array.isArray(c.order)||c.order.length!==n||
    new Set(c.order).size!==n||!c.order.every(i=>Number.isInteger(i)&&i>=0&&i<n&&ids.has(c.parents[i])))return 'Her birim bir üst makama bağlı olmalı ve şemada bir kez yer almalı.';
 for(const [i,u] of c.units.entries()){
  if(!named(u?.name)||!validText(u.director))return ref(i)+' biriminin adını ve yöneticisini kontrol edin.';
  if(!['office','department'].includes(u.kind)||typeof u.active!=='boolean')return ref(i)+' biriminin türünü ve durumunu kontrol edin.';
  if(!u.active)continue;
  if(names.has(key(u.name)))return 'Aynı isimde iki etkin birim olamaz. '+u.name;
  names.add(key(u.name));
 }
 return '';
}

const el=(parent,tag,text='',cls='')=>{
 const n=document.createElement(tag);n.textContent=text;if(cls)n.className=cls;parent.append(n);return n;
};
const box=(parent,cls)=>el(parent,'div','',cls);
const action=(parent,title,run,cls='plain')=>{
 const b=el(parent,'button',title,cls);b.type='button';b.onclick=run;return b;
};
function input(parent,label,name,value,run,required=false){
 const n=el(el(parent,'label',label),'input');
 n.name=name;n.value=value;n.required=required;n.maxLength=MAX_NAME;
 n.oninput=()=>run(n.value);
 return n;
}
function controls(host,items,i,label,move){
 for(const [step,title,icon] of [[-1,'Yukarı taşı','↑'],[1,'Aşağı taşı','↓']]){
  const b=action(host,icon,()=>move(i+step));
  b.disabled=i+step<0||i+step>=items.length;
  b.title=title+' · '+label;b.setAttribute('aria-label',b.title);
 }
}
function swap(items,a,b){[items[a],items[b]]=[items[b],items[a]]}
function peers(c,parent){return c.order.filter(i=>c.units[i].active&&c.parents[i]===parent)}
function hierarchy(c){
 return [{id:-1,name:'Doğrudan bağlı',person:''},...c.branches]
  .map(b=>({...b,ids:peers(c,b.id)}));
}

export function previewTree(host,c){
 const sheet=box(host,'orgTreePreview');
 const mayor=box(sheet,'orgTreeMayor');
 el(mayor,'strong',c.mayor);
 if(c.mayorName)el(mayor,'span',c.mayorName);
 const sections=box(sheet,'orgTreeSections');
 for(const g of hierarchy(c)){
  if(g.id===-1&&!g.ids.length)continue;
  const col=el(sections,'section');
  if(g.id!==-1)el(col,'small','Başkan yardımcılığı');
  el(col,'h4',g.name);
  if(g.person)el(col,'span',g.person);
  if(!g.ids.length)el(col,'p','Bağlı birim yok.');
  for(const id of g.ids){
   const u=c.units[id],row=box(col,'orgTreeLeaf');
   el(row,'small',ref(id));el(row,'strong',u.name);
   if(u.director)el(row,'span',u.director);
  }
 }
}

export function editTree(host,c,change,focusUnit,publishedCount=c.units.length){
 const start=c.units.length;
 const root=box(host,'orgEditor orgTree');
 const section=title=>{const s=el(root,'section','','orgSection');el(s,'h3',title);return s};
 const focus=name=>root.querySelector('[name="'+name+'"]')?.focus();
 const top=section('1 · Başkanlık'),pair=box(top,'orgPair');
 input(pair,'Başkanlık unvanı','mayor',c.mayor,s=>{c.mayor=s;change()},true);
 input(pair,'Ad ve soyad (isteğe bağlı)','mayorName',c.mayorName,s=>{c.mayorName=s;change()});
 el(top,'p','Birimi doğrudan başkana bağlamak için üst makamını “Başkanlık · Doğrudan” olarak seçin.','orgHint');
 const second=section('2 · Başkan yardımcıları'),branches=box(second,'orgBranches');
 const plus=action(second,'+ Başkan yardımcısı ekle',()=>{
  let id=0;while(c.branches.some(b=>b.id===id))id++;
  if(id>=MAX_BRANCHES)return;
  c.branches.push({id,name:'',person:''});change();drawBranches();focus('branchName'+id);
 });
 const warning=el(second,'p','','orgTreeWarning');warning.setAttribute('role','alert');warning.tabIndex=-1;
 const third=section('3 · Birimler ve bağlı oldukları makamlar');
 el(third,'p','Yeni birim başkana bağlı olarak açılır. Sıra okları aynı makama bağlı birimleri taşır. Adı ve yöneticiyi müdürlük sayfasından değiştirin. Pasif birimlerin kaydı korunur.','orgHint');
 const bar=box(third,'orgTreeBar');
 const count=el(bar,'strong');
 const addUnit=action(bar,'+ Birim ekle',()=>{
  if(c.units.length>=MAX_UNITS)return;
  const empty=c.units.findIndex(u=>!u.name.trim());
  if(empty>=0){focus('unitName'+empty);return}
  const id=c.units.length;
  c.units.push({name:'',director:'',kind:'office',active:true});
  c.order.push(id);c.parents.push(-1);
  change();drawUnits();focus('unitName'+id);
 },'primary');
 const search=el(third,'input');search.type='search';search.placeholder='Birim adı, kodu veya yönetici ara';
 search.setAttribute('aria-label',search.placeholder);search.oninput=filter;
 const list=box(third,'orgUnits');
 const none=el(third,'p','Eşleşen birim bulunamadı.','orgTreeEmpty');
 function filter(){
  const text=key(search.value);let visible=false;
  for(const row of list.querySelectorAll('[data-row]')){
   const id=Number(row.dataset.row),u=c.units[id];
   row.hidden=!key([ref(id),u.name,u.director].join(' ')).includes(text);
   if(!row.hidden)visible=true;
  }
  for(const group of list.children)group.hidden=!group.querySelector('[data-row]:not([hidden])');
  none.hidden=visible;
 }
 function labels(){
  const options=[[-1,'Başkanlık · Doğrudan'],...c.branches.map((b,i)=>[b.id,(i+1)+' · '+(b.name.trim()||'Yeni görev alanı')])];
  for(const s of list.querySelectorAll('select[data-parent]')){
   s.replaceChildren(...options.map(([id,label])=>new Option(label,id)));
   s.value=String(c.parents[Number(s.dataset.parent)]);
  }
 }
 function branchLabel(b,i){
  const name=b.name.trim()||'Yeni görev alanı';
  for(const s of list.querySelectorAll('select[data-parent]'))s.options[i+1].textContent=(i+1)+' · '+name;
  const heading=list.querySelector('[data-branch="'+b.id+'"]');
  if(heading)heading.textContent=name;
 }
 function drawBranches(){
  branches.replaceChildren();warning.textContent='';
  c.branches.forEach((b,i)=>{
   const row=box(branches,'orgBranch');
   input(row,(i+1)+'. görev alanı','branchName'+b.id,b.name,s=>{b.name=s;branchLabel(b,i);change()},true);
   input(row,'Başkan yardımcısı (isteğe bağlı)','branchPerson'+b.id,b.person,s=>{b.person=s;change()});
   const tools=box(row,'orgTools');
   controls(tools,c.branches,i,b.name||'Başkan yardımcılığı',j=>{
    swap(c.branches,i,j);change();drawBranches();focus('branchName'+b.id);
   });
   const remove=action(tools,'Kaldır',()=>{
    const n=c.parents.filter(id=>id===b.id).length;
    if(n){warning.textContent='Önce bu gruba bağlı '+n+' birimi başka bir makama taşıyın. Pasif birimleri de kontrol edin.';warning.focus();return}
    c.branches.splice(i,1);change();drawBranches();plus.focus();
   });
   remove.setAttribute('aria-label',(i+1)+'. başkan yardımcılığını kaldır');
  });
  plus.disabled=c.branches.length>=MAX_BRANCHES;
  drawUnits();
 }
 function drawUnits(){
  list.replaceChildren();search.value='';warning.textContent='';
  const active=c.units.filter(u=>u.active).length;
  count.textContent=active+' etkin · '+(c.units.length-active)+' pasif';
  addUnit.disabled=c.units.length>=MAX_UNITS;
  const [direct,...others]=hierarchy(c);
  for(const g of [...others,direct,{id:null,name:'Pasif birimler',ids:c.order.filter(i=>!c.units[i].active)}]){
   if(!g.ids.length)continue;
   const group=box(list,'orgTreeGroup');
   el(group,'h4',g.name).dataset.branch=g.id;
   for(const [i,id] of g.ids.entries()){
    const u=c.units[id],item=box(group,'orgTreeItem');
    item.dataset.row=id;
    if(id>=publishedCount){
     const pair=box(item,'orgPair');
     const kind=el(el(pair,'label','Birim türü'),'select');kind.name='unitKind'+id;
     kind.add(new Option('Birim','office'));kind.add(new Option('Müdürlük','department'));
     kind.value=u.kind;kind.onchange=()=>{u.kind=kind.value;change()};
     const label=input(pair,'Birim adı','unitName'+id,u.name,s=>{u.name=s;change()},true);
     label.placeholder='Örn. Özel Kalem';
     input(pair,'Yönetici (isteğe bağlı)','unitDirector'+id,u.director,s=>{u.director=s;change()});
    }
    const row=box(item,'orgUnit');
    const caption=el(row,'label',ref(id)+' · '+(id<publishedCount?u.name:'Yeni birim'));
    if(u.director&&id<publishedCount)el(caption,'small',u.director);
    const s=el(row,'select');s.id=caption.htmlFor='orgUnit'+id;s.dataset.parent=id;s.name='unit'+id;
    s.onchange=()=>{c.parents[id]=Number(s.value);change();drawUnits();focus('unit'+id)};
    const tools=box(row,'orgTools');
    if(u.active)controls(tools,g.ids,i,u.name,j=>{
     swap(c.order,c.order.indexOf(id),c.order.indexOf(g.ids[j]));change();drawUnits();focus('unit'+id);
    });
    if(id>=start&&id===c.units.length-1){
     action(tools,'Yeni kaydı kaldır',()=>{
      c.units.pop();c.parents.pop();c.order.splice(c.order.indexOf(id),1);change();drawUnits();addUnit.focus();
     },'plain orgTreeDeactivate').title='Kaydedilmemiş birimi kaldır';
    }
    const toggle=action(tools,u.active?'Pasife al':'Etkinleştir',()=>{
     u.active=!u.active;change();drawUnits();focus('active'+id);
    },'plain orgTreeDeactivate');
    toggle.name='active'+id;toggle.title=(u.active?'Pasife al · ':'Etkinleştir · ')+u.name;
   }
  }
  labels();filter();
 }
 drawBranches();
 if(focusUnit!=null)queueMicrotask(()=>focus('unit'+focusUnit));
}
