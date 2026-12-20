import {lanes} from './lanes.js?v=fen24';
import {categories,units,kinds,latest,measure,validate} from './flow-model.js?v=role30';
import {draw,contains,decisionMinY} from './flow-drawing.js?v=diamond1';

function el(parent,tag,text='',cls=''){
 const n=document.createElement(tag);n.textContent=text;n.className=cls;parent.append(n);return n;
}
function button(parent,text,fn){
 const b=el(parent,'button',text);b.onclick=fn;return b;
}
const row=parent=>el(parent,'div','','row');
function branch(parent,title){
 const d=el(parent,'details');el(d,'summary',title);return el(d,'div','','tree');
}
function field(parent,label,obj,key,choices,onchange=()=>{}){
 const l=el(parent,'label',label);
 const input=el(l,Array.isArray(choices)?'select':'input');
 if(Array.isArray(choices))for(const choice of choices){
  const [value,text]=Array.isArray(choice)?choice:[choice,choice];
  el(input,'option',text).value=value;
 }
 else if(choices==='number'){input.type='number';input.step='any'}
 input.value=obj[key]??'';
 input.oninput=()=>{obj[key]=key==='step'?+input.value:input.value;onchange()};
 return input;
}
export async function openFlows(member,request,token,bridge={}){
 const host=document.querySelector('#flows');host.hidden=false;
 const root=document.createElement('div');host.replaceChildren(root);
 const display=u=>bridge.name?.(u)||u;
 const manager=member.role==='manager';
 const api='/rest/v1/process_versions';
 let targets,versions,releases,view='Hedef';
 try{
  [targets,versions,releases]=await Promise.all([
   request('/rest/v1/strategic_targets?select=code,title&order=code',{token}),
   (async()=>{
    const rows=[];
    for(let offset=0;;offset+=500){
     const page=await request(api+'?select=process_id,revision,recorded_at,data&order=revision.asc,process_id.asc&limit=500&offset='+offset,{token});
     rows.push(...page);
     if(page.length<500)return rows;
    }
   })(),
   manager?request('/rest/v1/process_publications?select=process_id,revision',{token}):[]
  ]);
 }catch{el(root,'p','Süreçler yüklenemedi.');button(root,'Yenile',()=>openFlows(member,request,token,bridge));return}
 const goals=targets.map(t=>[t.code,t.code+' · '+t.title]);
 function tree(){
  root.oninput=null;bridge.dirty=false;
  bridge.reset=tree;bridge.show=id=>{
   const record=latest(versions).find(r=>r.process_id===id);
   if(record)edit(structuredClone(record));
  };
  root.replaceChildren();el(root,'h2','Süreç haritası');
  bridge.flow=null;const all=latest(versions);
  bridge.refresh?.(all);
  const search=el(root,'input');search.type='search';search.placeholder='Süreç adı veya referans numarası ara';search.setAttribute('aria-label','Süreç ara');
  el(root,'p',all.length+' süreç · '+targets.length+' hedef · '+units.length+' müdürlük');
  const bar=row(root);
  for(const v of ['Hedef','Kategori','Birim'])button(bar,v,()=>{view=v;tree()}).className=v===view?'active':'';
  if(manager)button(bar,'+ Yeni süreç',()=>edit({process_id:crypto.randomUUID(),revision:0,data:{name:'',category:categories[0],targets:[],units:[],nodes:[],edges:[],metrics:[]}}));
  const results=el(root,'div');
  function list(){
  results.replaceChildren();
  const term=search.value.trim().toLocaleLowerCase('tr');
  const groups=view==='Hedef'?goals:(view==='Kategori'?categories:units).map(x=>[x,display(x)]);
  for(const [key,title] of groups){
   const rows=all.filter(r=>(r.data.ref+' '+r.data.name).toLocaleLowerCase('tr').includes(term)).filter(({data:p})=>view==='Hedef'?p.targets.includes(key):view==='Kategori'?p.category===key:p.units.includes(key));
   if(term&&!rows.length)continue;
   const group=branch(results,title+' ('+rows.length+')');
   if(term)group.parentElement.open=true;
   for(const r of rows){
    const p=r.data,sub=branch(group,p.ref+' · '+p.name);
    button(sub,'Akışı ve göstergeleri aç',()=>edit(structuredClone(r)));
    for(const u of p.units.filter(u=>view!=='Birim'||u===key)){
     const list=branch(sub,display(u));
     for(const n of p.nodes.filter(n=>n.k===1&&n.unit===u))el(list,'p',n.label);
    }
   }
  }
  if(!results.childElementCount)el(results,'p','Eşleşen süreç bulunamadı.');
  }
  search.oninput=list;list();
 }
 function edit(record,archive=false){
  bridge.flow=record.process_id;
  const {data:p,revision,process_id}=record,write=manager&&!archive;
  root.replaceChildren();
  root.oninput=e=>{if(write&&e.target.getAttribute('aria-label')!=='Adım seç')bridge.dirty=true};
  root.scrollIntoView?.({block:'start'});
  button(root,'← Süreç haritası',()=>{if(!bridge.dirty||confirm('Kaydedilmemiş değişiklikler kapanacak. Devam edilsin mi?'))tree()});
  el(root,'h3',(p.ref?p.ref+' · ':'')+(p.name||'Yeni süreç'));
  el(root,'small','Eğitim modeli · Çizim, sahada uygulanmış kontrol kanıtı sayılmaz.');
  if(write&&revision){
   const state=el(root,'p','');
   const released=releases.some(r=>r.process_id===process_id&&r.revision===revision);
   const publish=button(root,released?'Yayımlandı':'Kayıtlı sürümü yayımla',async()=>{
    if(bridge.dirty){state.textContent='Önce değişiklikleri kaydedin.';return}
    if(!confirm('Kayıtlı akış, faaliyetler, hedefler, birimler ve tüm süreç ölçümleri şifresiz ekranda yayımlansın mı?'))return;
    publish.disabled=true;
    const body={process_id,revision};
    try{
     await request('/rest/v1/process_publications',{token,method:'POST',body,prefer:'return=minimal'});
     releases.push(body);publish.textContent='Yayımlandı';state.textContent='Sürüm '+revision+' kamuya açıldı.';
    }catch{state.textContent='Yayımlanamadı. Yetkinizi kontrol edip sayfayı yenileyin.';publish.disabled=false}
   });
   publish.disabled=released;
  }
  if(!archive&&versions.some(r=>r.process_id===process_id)){
   const seed=latest([]).find(r=>r.process_id===process_id);
   if(seed)button(root,'İlk model',()=>{if(!bridge.dirty)edit(seed,true);else alert('Önce değişiklikleri kaydedin.')});
  }
  const revLabel='Revizyon No. '+String(1+Number(revision||0)).padStart(2,'0')+' · Son güncelleme '+new Date(record.recorded_at||'2026-12-20').toLocaleDateString('tr-TR',{timeZone:'Europe/Istanbul'});
  el(root,'p',revision?'Sürüm '+revision+' · '+revLabel:p.nodes.length?'Eğitim örneği · '+revLabel:'Taslak','eyebrow');
  if(!archive)for(const old of versions.filter(r=>r.process_id===process_id&&r.revision<revision))button(root,'Sürüm '+old.revision,()=>{if(!bridge.dirty)edit(structuredClone(old),true);else alert('Önce değişiklikleri kaydedin.')});
  if(write){
   field(root,'Süreç adı',p,'name');field(row(root),'Kategori ',p,'category',categories);
   for(const [key,label,options] of [['targets','Hedefler',goals],['units','Birimler',units.map(u=>[u,display(u)])]]){
    const group=branch(root,label+' · Çoklu seçim'),grid=el(group,'div','','options');
    for(const [id,title] of options){
     const l=el(grid,'label'),c=el(l,'input');c.type='checkbox';c.checked=p[key].includes(id);l.append(title);
     c.onchange=()=>{p[key]=c.checked?[...p[key],id]:p[key].filter(x=>x!==id);properties()};
    }
   }
  }
  const ownerBox=el(root,'div'),summary=el(root,'p'),tools=row(root),board=el(root,'div','','board'),canvas=el(board,'canvas'),props=el(root,'div');
  let selected=p.nodes[0],drag;
  const preview=el(root,'details');el(preview,'summary','Birimler arası iş akışı');
  const figure=el(preview,'div');
  const paint=()=>{draw(canvas,p,selected,display);if(preview.open&&!drag)lanes(figure,p,display)};
  preview.ontoggle=paint;
  const stepBar=row(root);
  const node=id=>p.nodes.find(n=>n.id===id);
  if(write){
   kinds.forEach((kind,k)=>button(tools,'+ '+(k===2?'◇ ':'')+kind,()=>{
    bridge.dirty=true;let j=0,x,y;
    do{x=105+j%4*220;y=125+Math.floor(j/4)*210;j++}while(p.nodes.some(n=>Math.abs(n.x-x)<185&&Math.abs(n.y-y)<155));
    selected={id:Math.max(0,...p.nodes.map(n=>n.id))+1,k,x,y,label:kind,unit:p.units[0]||''};
    p.nodes.push(selected);properties();metrics();board.scrollTop=y-150;
   }));
   el(tools,'small','Şekli sürükleyin. Ok eklemek için şekli seçip aşağıdan hedef adımı belirleyin.');
   canvas.onpointerdown=e=>{
    const n=p.nodes.findLast(n=>contains(n,e.offsetX,e.offsetY));
    if(!n)return;
    selected=n;drag=[e.offsetX-n.x,e.offsetY-n.y];canvas.setPointerCapture(e.pointerId);properties();
   };
   canvas.onpointermove=e=>{if(drag){bridge.dirty=true;selected.x=Math.min(4000,Math.max(95,e.offsetX-drag[0]));selected.y=Math.min(5000,Math.max(selected.k===2?decisionMinY:40,e.offsetY-drag[1]));paint()}};
   canvas.onpointerup=canvas.onpointercancel=()=>drag=null;
  }
  function properties(){
   stepBar.replaceChildren();
   if(write&&p.nodes.length){
    const sel=el(stepBar,'select');
    sel.setAttribute('aria-label','Adım seç');
    for(const step of p.nodes)sel.add(new Option(step.id+' · '+step.label,step.id));
    sel.value=selected?.id;
    sel.onchange=()=>{
     selected=node(+sel.value);properties();
     board.scrollTop=selected.y-170;board.scrollLeft=selected.x-230;
    };
   }
   ownerBox.replaceChildren();
   if(!p.units.includes(p.owner))p.owner=p.units[0];
   if(write)field(row(ownerBox),'Süreç sahibi ',p,'owner',p.units.map(u=>[u,display(u)]));
   summary.textContent=[p.category,p.targets.join(', '),p.units.map(display).join(' · ')].join(' / ');
   paint();props.replaceChildren();const n=selected;if(!write||!n)return;
   const bar=row(props);
   const name=field(bar,'Adım',n,'label',null,paint);name.maxLength=100;
   name.onchange=()=>{metrics();const choice=stepBar.querySelector('select')?.selectedOptions[0];if(choice&&selected===n)choice.textContent=n.id+' · '+n.label};
   if(![0,4].includes(n.k)&&(p.owner===units[0]||n.record)){
    for(const [key,title] of [['position','Görevli'],['record','Üretilen kayıt']]){
     n[key]??='';field(bar,title,n,key).maxLength=100;
    }
   }
   if(![0,4].includes(n.k))field(bar,'Birim ',n,'unit',['',...p.units.map(u=>[u,display(u)])],paint);
   button(bar,'Şekli kaldır',()=>{
    if(p.metrics.some(m=>m.step===n.id))return alert('Önce bağlı göstergeleri başka bir faaliyete aktarın.');
    bridge.dirty=true;p.nodes=p.nodes.filter(x=>x!==n);p.edges=p.edges.filter(e=>e.a!==n.id&&e.b!==n.id);selected=p.nodes[0];properties();metrics();
   });
   if(n.k===4)return;
   const arrows=row(props);
   for(const label of n.k===2?['Evet','Hayır']:['Akış']){
    const edge=p.edges.find(e=>e.a===n.id&&e.label===(n.k===2?label:''));
    const state={to:edge?.b||''};
    field(arrows,label+' → ',state,'to',[['','Ok yok'],...p.nodes.filter(b=>b!==n&&b.k!==0).map(b=>[b.id,b.id+' · '+b.label])],()=>{
     p.edges=p.edges.filter(e=>e!==edge);
     if(state.to)p.edges.push({a:n.id,b:+state.to,label:n.k===2?label:''});properties();
    });
   }
  }
  properties();
  el(root,'h3','Yıllık süreç göstergeleri');
  el(root,'p','Birim başına süre için yıllık toplam süreyi ve yapılan iş miktarını girin. Oranlarda birimi % seçin. Toplam göstergelerinde payda birimini boş bırakın.');
  const panel=el(root,'div');
  function metrics(){
   panel.replaceChildren();
   for(const m of p.metrics){
    const box=el(panel,'div','','metric'),out=el(box,'output');
    function result(){
     const v=measure(m);
     out.textContent=(m.sample?'Eğitim örneği · Temsili · ':'')+m.year+' · '+m.name+' · '+v.toLocaleString('tr-TR',{maximumFractionDigits:5})+' '+m.unit+(m.baseUnit&&m.unit!=='%'?'/'+m.baseUnit:'');
    }
    result();
    if(!write){el(box,'p',m.type+' · '+(node(m.step)?.label||'')+' · '+display(node(m.step)?.unit));continue}
    const a=row(box),b=row(box);
    field(a,'Faaliyet',m,'step',[['','Seçin'],...p.nodes.filter(n=>n.k===1).map(n=>[n.id,n.label])]);
    field(a,'Tür',m,'type',['Girdi','Çıktı','Sonuç','Verimlilik','Kalite']);
    field(a,'Gösterge',m,'name',null,result).parentElement.style.flex=3;
    for(const [label,key,type] of [['Yıl','year','number'],['Toplam / pay','total','number'],['Birim','unit'],['İş miktarı','base','number'],['Payda birimi','baseUnit']])field(b,label,m,key,type,result);
    const c=row(box),label=el(c,'label'),check=el(label,'input');check.type='checkbox';check.checked=!!m.sample;check.onchange=()=>{m.sample=check.checked;result()};label.append('Temsili veri');
    button(c,'Sonraki yıl',()=>{bridge.dirty=true;p.metrics.push({...m,year:+m.year+1,total:'',base:'',sample:false});metrics()});
    button(c,'Kaldır',()=>{bridge.dirty=true;p.metrics=p.metrics.filter(x=>x!==m);metrics()});
   }
  }
  metrics();
  if(write){
   button(root,'+ Gösterge',()=>{bridge.dirty=true;p.metrics.push({step:p.nodes.find(n=>n.k===1)?.id||0,name:'',year:2027,type:'Girdi',total:'',base:'',unit:'',baseUnit:''});metrics()});
   const msg=el(root,'p');msg.setAttribute('role','status');
   const save=button(root,'Süreci kaydet',async()=>{
    msg.textContent=validate(p);if(msg.textContent)return;
    if(root.querySelector('input:invalid')){msg.textContent='Sayısal alanları kontrol edin.';return}
    root.inert=true;save.disabled=true;
    try{
     const body={process_id,revision:revision+1,data:structuredClone(p)};
     await request(api,{token,method:'POST',body,prefer:'return=minimal'});
     root.inert=false;versions.push({...body,recorded_at:new Date().toISOString()});tree();root.prepend('Süreç kaydedildi. ');const reopen=button(root,'Sürümü incele ve yayımla',()=>bridge.show(process_id));root.children[0].after(reopen);root.scrollIntoView?.({block:'start'});
    }catch{root.inert=false;msg.textContent='Kaydedilemedi. Bağlantıyı, oturumu ve güncel sürümü kontrol edin.';save.disabled=false}
   });
  }
 }
 tree();
}
