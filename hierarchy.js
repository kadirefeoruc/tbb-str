import {includeRisk,withFlowRisks} from './flow-risk.js?v=route65';
import {units,categories} from './flow-model.js?v=route65';
import {sequence} from './fen.js?v=route65';
import {hierarchyFile} from './hierarchy-export.js?v=route65';

const views=['Hedef','Birim','Kategori','Süreç'];
const names=['Stratejik hedef','Müdürlük','Süreç kategorisi','Süreç'];
const unique=items=>[...new Set(items)];
const lower=s=>s.toLocaleLowerCase('tr').normalize('NFC').trim();
const compare=(a,b)=>a.localeCompare(b,'tr',{numeric:true});
const identify=p=>p.ref+' · '+p.name;
const number=n=>String(n).padStart(2,'0');
const date=s=>new Date(s).toLocaleDateString('tr-TR',{timeZone:'Europe/Istanbul'});
function newest(records){
 const rows=new Map();
 for(const row of records){
  if(!rows.has(row.process_id)||row.revision>rows.get(row.process_id).revision)rows.set(row.process_id,row);
 }
 return rows;
}

// Both documents and the tree consume this model. Count process IDs once before
// duplicating a process across the goals or directorates to which it belongs.
export function hierarchyModel({records,published,display:label=x=>x,roleFor=()=>'',goals,objectives,state={}}){
 const {view='Hedef',approved=false,unit='',search='',detail='detailed'}=state;
 const display=u=>label(u,approved);
 const releases=newest((published||[]).filter(r=>r.revision>0));
 const source=approved?releases:newest(records),term=lower(search);
 const rows=[];
 for(const row of source.values()){
  const p=row.data;
  if(unit&&!p.units.includes(unit))continue;
  if(term&&!lower(identify(p)).includes(term))continue;
  const status=!row.revision?'Eğitim örneği':!published?'Onay bilgisi alınamadı':releases.get(row.process_id)?.revision===row.revision?'Onaylı':'Taslak';
  const nodes=p.nodes.map(n=>{
   if(n.position||n.k===0||n.k===4)return n;
   return {...n,position:n.k===2?'Şef':roleFor(n.unit,approved)||'Belirtilmedi'};
  });
  rows.push({...row,status,sourceFlow:row,data:{...p,nodes,units:unique(p.units),targets:unique(p.targets)}});
 }
 rows.sort((a,b)=>compare(a.data.ref,b.data.ref));
 const links=key=>rows.flatMap(r=>r.data[key]);
 const goalLinks=links('targets'),unitLinks=links('units');
 const targets=unique(goalLinks).sort(compare),departments=unique(unitLinks);
 const stats={processes:rows.length,goals:targets.length,units:departments.length,goalLinks:goalLinks.length,unitLinks:unitLinks.length};
 const titles=new Map(goals.map(g=>[g.code,g.code+' · '+g.title]));
 const groups=[];
 function group(key,title,predicate){
  const matches=rows.filter(r=>predicate(r.data));
  if(matches.length)groups.push({key,title,rows:matches});
 }
 switch(view){
  case 'Hedef':
   for(const code of targets)group(code,titles.get(code)||code,p=>p.targets.includes(code));
   break;
  case 'Birim':
   for(const u of (unit?[unit]:departments.sort((a,b)=>compare(display(a),display(b)))))group(u,display(u),p=>p.units.includes(u));
   break;
  case 'Kategori':
   for(const category of unique([...categories,...links('category')]))group(category,category,p=>p.category===category);
   break;
  case 'Süreç':
   for(const row of rows)groups.push({key:row.process_id,title:identify(row.data),rows:[row]});
   break;
 }
 return {view,approved,unit,search:search.trim(),detailed:detail==='detailed',display,goals,objectives,groups,rows,stats};
}

export function downloadHierarchy(format,model,filename){
 const link=document.createElement('a'),url=URL.createObjectURL(hierarchyFile(format,model));
 link.href=url;link.download=filename+'.'+format;
 document.body.append(link);
 try{link.click()}finally{link.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)}
}

function el(host,tag,text='',cls=''){
 const n=document.createElement(tag);n.textContent=text;n.className=cls;host.append(n);return n;
}
function button(host,title,fn,cls=''){
 const b=el(host,'button',title,cls);b.type='button';b.onclick=fn;return b;
}
function renderTree(tree,model,state,openFlow){
 const {view,groups,display,objectives,detailed,goals,approved}=model;
 const titles=new Map(goals.map(g=>[g.code,g.code+' · '+g.title]));
 const opened=state.open;
 function branch(host,path,title,tag,cls){
  const node=el(host,'details','',cls),key=JSON.stringify([view,...path]);
  const summary=el(node,'summary');el(summary,'span',title);
  if(tag)el(summary,'span',tag,'hierCount');
  node.open=opened.has(key);
  node.ontoggle=()=>{if(node.isConnected&&opened===state.open)node.open?opened.add(key):opened.delete(key)};
  return node;
 }
 function process(host,row,groupKey){
  const p=row.data,path=[groupKey,row.process_id];
  const card=branch(host,path,identify(p),row.status,'hierProcess');
  const body=el(card,'div','','hierBody');
  const info=el(body,'dl');
  const pair=(title,value)=>{el(info,'dt',title);el(info,'dd',value)};
  pair('Sorumlu müdürlük',display(p.owner));
  pair('İş birliği',p.units.filter(u=>u!==p.owner).map(display).join(' · ')||'Yok');
  pair('Kategori',p.category);
  pair('Stratejik hedefler',p.targets.map(k=>titles.get(k)||k).join('\n'));
  if(detailed){
   const steps=sequence(p);
   for(const u of p.units.filter(u=>view!=='Birim'||u===groupKey)){
    const activities=steps.filter(n=>n.k===1&&n.unit===u);
    const list=view==='Birim'?body:branch(body,[...path,u],display(u),activities.length+' faaliyet','hierDept');
    for(const n of activities){
     const step=el(list,'div','','hierStep');
     el(step,'span',n.label);
     el(step,'span','Görevli · '+n.position);
     if(n.record)el(step,'small','Kayıt · '+n.record);
    }
   }
  }
  const foot=el(body,'div','','hierLine');
  el(foot,'small','Revizyon No. '+number(row.revision+1)+' · '+(approved?'Yayın':'Son güncelleme')+' '+date(row.recorded_at));
  if(!approved&&openFlow)button(foot,'Akışı aç',()=>openFlow(row.process_id),'plain');
 }
 const aims=new Map();
 if(view==='Hedef'){
  for(const group of groups){
   const id=group.key.split('.')[0].slice(1);
   if(!aims.has(id))aims.set(id,[]);
   aims.get(id).push(group);
  }
 }
 function renderGroup(host,group){
  const list=view==='Süreç'?host:branch(host,[group.key],group.title,group.rows.length+' süreç','hierGroup');
  for(const row of group.rows)process(list,row,group.key);
 }
 if(view==='Hedef'){
  for(const [id,items] of aims){
   const host=branch(tree,['aim',id],'A'+id+' · '+(objectives[Number(id)-1]||'Stratejik amaç'),items.length+' hedef','hierAim');
   for(const group of items)renderGroup(host,group);
  }
 }else for(const group of groups)renderGroup(tree,group);
}

export function hierarchy(root,options){
 const {state,display=x=>x,openFlow}=options;
 state.view??='Hedef';state.detail??='detailed';state.search??='';state.unit??='';state.approved??=false;
 state.open??=new Set();
 const main=el(root,'section','','hierarchy');
 el(main,'div','SÜREÇ YÖNETİMİ','kicker');
 el(main,'h1','Süreç hiyerarşisi ve raporlama');
 const card=el(main,'section','','block');
 const filters=el(card,'div','','hierFilters');
 function select(label,name,choices){
  const s=el(el(filters,'label',label),'select');s.name=name;
  for(const [key,name] of choices)s.add(new Option(name,key));
  s.value=state[name];
  s.onchange=()=>{state[name]=s.value;render()};
  return s;
 }
 const view=select('Rapor kırılımı','view',views.map((v,i)=>[v,names[i]]));
 const scope=select('Müdürlük','unit',[]);
 function scopeOptions(){
  const choices=[...new Set([...(options.unitKeys||units),...options.records.flatMap(r=>r.data.units)])].map(u=>[u,display(u,state.approved)]).sort((a,b)=>compare(a[1],b[1]));
  scope.replaceChildren(new Option('Tüm kurum',''),...choices.map(([u,title])=>new Option(title,u)));
  scope.value=state.unit;
 }
 scopeOptions();
 const detail=select('Rapor türü','detail',[['detailed','Ayrıntılı · Harita ve akışlar'],['summary','Özet · Yalnız harita']]);
 const search=el(el(filters,'label','Süreç ara'),'input');search.type='search';search.name='search';
 search.placeholder='Süreç adı veya referans no';search.value=state.search;
 search.oninput=()=>{state.search=search.value;render()};
 const bar=el(card,'div','','hierLine');
 const switches=el(bar,'div','','hierTools');
 const label=el(switches,'label','','hierCheck');
 const approved=el(label,'input');approved.type='checkbox';approved.name='approved';approved.checked=state.approved;
 approved.onchange=()=>{state.approved=approved.checked;scopeOptions();render()};
 el(label,'span','Yalnızca onaylı süreçler');
 const risks=options.riskBridge?.rows?includeRisk(el(switches,'label','','hierCheck')):null;
 button(switches,'Filtreleri temizle',()=>{
  if(risks)risks.checked=false;
  state.unit=state.search=search.value='';state.approved=approved.checked=false;
  state.view=view.value='Hedef';state.detail=detail.value='detailed';state.open=new Set();scopeOptions();render();
 },'plain');
 const downloads=el(bar,'div','','hierTools');
 const pdf=button(downloads,'PDF indir',()=>download('pdf'),'primary');
 const excel=button(downloads,'Excel indir',()=>download('xlsx'),'hierExcel');
 const status=el(card,'div','','hierStatus');status.setAttribute('role','status');
 const stats=el(main,'div','','hierStats');stats.setAttribute('aria-label','Seçili kapsamdaki süreç envanteri');
 const panel=el(main,'section','','block');
 const header=el(panel,'div','','hierLine');
 const heading=el(header,'h2');
 const tools=el(header,'div','','hierTools');
 const expand=button(tools,'Tümünü aç',()=>toggle(true),'plain');
 const collapse=button(tools,'Tümünü kapat',()=>toggle(false),'plain');
 const hint=el(panel,'small','','hierHint');
 const tree=el(panel,'div','','hierTree');
 let model;
 function toggle(open){
  for(const d of tree.querySelectorAll('details'))d.open=open;
 }
 function render(){
  model=hierarchyModel(options);
  const {stats:counts,view,rows,unit,approved,detailed}=model;
  const unavailable=!Array.isArray(options.published);
  pdf.disabled=excel.disabled=expand.disabled=collapse.disabled=rows.length===0;
  status.textContent=approved?(unavailable?'Onaylı süreçler alınamadı. Sayfayı yenileyin.':'Her sürecin son onaylı sürümü listelenir. Eğitim örnekleri ve taslaklar kapsam dışıdır.'):
   'Her sürecin son sürümü listelenir. Eğitim örnekleri ve taslaklar dahildir.'+(unavailable?' Onay bilgileri alınamadı.':'');
  stats.replaceChildren();
  for(const [key,name] of [['processes','Farklı süreç'],['goals','Stratejik hedef'],['units','İlgili müdürlük'],['goalLinks','Süreç–hedef ilişkisi'],['unitLinks','Süreç–birim ilişkisi']]){
   const cell=el(stats,'div');el(cell,'strong',counts[key].toLocaleString('tr-TR'));el(cell,'span',name);
  }
  heading.textContent=(unit?model.display(unit):'Tüm kurum')+' · '+(detailed?'Ayrıntılı':'Özet')+' rapor';
  hint.textContent=(view==='Birim'?'Listede her müdürlüğün kendi faaliyetleri görünür. ':view==='Hedef'?'Harita amaç → hedef → süreç kodu ve adı sırasındadır. Ortak süreçler ilgili her hedefin altında yer alır. ':'')+
   (unit?'Sayılar seçili müdürlüğün katıldığı süreçleri ve tüm ortaklarını kapsar. ':'')+
   (detailed?'PDF’nin ilk sayfalarında ve Excel’in ilk sayfasında tüm dallar açık gösterilir. Ardından aynı sırada süreç çizimleri gelir. Her birim ayrı bir sütunda yer alır.':'Özet dosyasında yalnızca tüm dalları açık hiyerarşi haritası yer alır.');
  tree.replaceChildren();
  if(!rows.length){
   el(tree,'p',approved&&unavailable?'Onay bilgisi yüklenemedi.':approved&&!unit&&!model.search?'Henüz onaylanmış süreç yok.':'Bu filtrelerle eşleşen süreç yok.','hierEmpty');
   return;
  }
  renderTree(tree,model,state,openFlow);
 }
 async function download(format){
  if(!model.rows.length)return;
  try{
   const report=risks?.checked?await withFlowRisks(model,options.riskBridge):model;
   if(!root.isConnected||model.rows!==report.rows)return;
   downloadHierarchy(format,report,['TBB-STR',model.view,model.detailed?'Ayrıntılı':'Özet',model.approved?'Onaylı':'Tümü'].join('-')+(report.flowRisks?'-Riskler':''));
   status.textContent=(format==='pdf'?'PDF':'Excel')+' hazır · '+model.stats.processes+' farklı süreç';
  }catch{status.textContent='Dosya oluşturulamadı. Sayfayı yenileyip yeniden deneyin.'}
 }
 render();
}
