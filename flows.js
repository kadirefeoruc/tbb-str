import {riskOverlay,includeRisk,withFlowRisks,retainStepKeys,loadRiskIndex,riskSummary} from './flow-risk.js?v=route65';
import {assistant} from './flow-ai.js?v=route65';
import {hierarchyModel,downloadHierarchy} from './hierarchy.js?v=route65';
import {lanes} from './lanes.js?v=route65';
import {categories,units as initialUnits,kinds,latest,measure,validate} from './flow-model.js?v=route65';
import {draw,contains,decisionMinY} from './flow-drawing.js?v=route65';

function el(parent,tag,text='',cls=''){
 const n=document.createElement(tag);n.textContent=text;n.className=cls;parent.append(n);return n;
}
function button(parent,text,fn){
 const b=el(parent,'button',text);b.type='button';b.onclick=fn;return b;
}
const row=parent=>el(parent,'div','','row');
function mapIcon(parent,path){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
 svg.classList.add('glyph');
 const shape=document.createElementNS(svg.namespaceURI,'path');
 shape.setAttribute('d',path);svg.append(shape);parent.prepend(svg);
}
function mapDisclosure(parent,id,label){
 const group=el(parent,'div','','mapDisclosure');
 const trigger=button(group,label,toggle),panel=el(group,'div','','mapPopup');
 panel.id=id;panel.hidden=true;
 trigger.setAttribute('aria-controls',id);trigger.setAttribute('aria-expanded','false');
 let listeners;
 function close(restore=false){
  listeners?.abort();panel.hidden=true;trigger.setAttribute('aria-expanded','false');
  if(restore)trigger.focus({preventScroll:true});
 }
 function toggle(){
  if(!panel.hidden)return close(true);
  trigger.setAttribute('aria-expanded','true');panel.hidden=false;
  listeners=new AbortController();
  const outside=e=>{if(!group.contains(e.target))close()};
  for(const event of ['pointerdown','focusin'])document.addEventListener(event,outside,{signal:listeners.signal,capture:true});
  (panel.querySelector('button')||trigger).focus({preventScroll:true});
 }
 group.onkeydown=e=>{if(e.key==='Escape'&&!panel.hidden){e.preventDefault();e.stopPropagation();close(true)}};
 return {trigger,panel,close};
}
function branch(parent,title,path){
 const d=el(parent,'details');el(d,'summary',title);
 if(path)d.dataset.branch=JSON.stringify(path);
 return el(d,'div','','tree');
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
 if(Array.isArray(choices))input.onchange=()=>{if(input.isConnected&&String(obj[key]??'')!==input.value)input.oninput()};
 return input;
}
export async function openFlows(member,request,token,bridge={}){
 const host=document.querySelector('#flows');host.hidden=false;
 const root=document.createElement('div');host.replaceChildren(root);
 const display=u=>bridge.name?.(u)||u;
 const manager=member.role==='manager';
 const api='/rest/v1/process_versions';
 let activeOverlay=null,targets=[],versions=[],releases=[],view='Hedef',goals=[],epoch=0,active=null;
 const blank=()=>({process_id:crypto.randomUUID(),revision:0,data:{name:'',category:categories[0],targets:[],units:[],nodes:[],edges:[],metrics:[]}});
 function currentGoals(){
  const names=new Map((bridge.goals?.()||[]).map(t=>[t.code,t.title]));
  return targets.map(t=>({...t,title:names.get(t.code)||t.title}));
 }
 function goalLabels(){return currentGoals().map(t=>[t.code,t.code+' · '+t.title])}
 // Invalidate pending reads when the user starts editing or changes the active flow.
 root.addEventListener('input',()=>{epoch++},true);
 root.addEventListener('click',e=>{if(e.target.closest('button'))epoch++},true);
 root.addEventListener('pointerdown',e=>{if(e.target.tagName==='CANVAS')epoch++},true);
 async function pages(path,id){
  const rows=[];
  for(let offset=0;id===epoch&&root.isConnected;offset+=500){
   const page=await request(path+'&limit=500&offset='+offset,{token});
   rows.push(...page);
   if(page.length<500)break;
  }
  return rows;
 }
 async function reload(){
  if(!root.isConnected)return;
  if(root.inert)throw Error('Süreç kaydı devam ediyor.');
  const id=++epoch;
  let nextTargets,nextVersions,nextReleases;
  try{
   [nextTargets,nextVersions,nextReleases]=await Promise.all([
    request('/rest/v1/strategic_targets?select=code,title&order=code',{token}),
    pages(api+'?select=process_id,revision,recorded_at,data&order=revision.asc,process_id.asc',id),
    manager?pages('/rest/v1/process_publications?select=process_id,revision&order=revision.asc,process_id.asc',id):
     pages('/rest/v1/rpc/published_flows?select=process_id,revision&order=process_id',id).catch(()=>null)
   ]);
  }catch(error){
   if(!root.isConnected||id!==epoch)return;
   if(!bridge.show){
    root.replaceChildren();el(root,'p','Süreçler yüklenemedi.');
    button(root,'Yenile',initial);
   }
   throw error;
  }
  if(!root.isConnected||id!==epoch)return;
  const all=latest(nextVersions);
  let record;
  if(active){
   const {process_id,archive,revision,isNew}=active;
   record=isNew?blank():archive?
    (revision?nextVersions:latest([])).find(r=>r.process_id===process_id&&r.revision===revision):
    all.find(r=>r.process_id===process_id);
   if(!record)throw Error('Açık süreç sürümüne erişilemiyor.');
  }
  const opened=new Set([...root.querySelectorAll('details[open]')].map(d=>d.dataset.branch||d.querySelector('summary')?.textContent));
  const search=root.querySelector('input[type=search]')?.value||'';
  const {scrollTop,scrollLeft}=root.querySelector('.board')||{};
  const step=root.querySelector('[aria-label="Adım seç"]')?.value;
  targets=nextTargets;versions=nextVersions;releases=nextReleases;
  if(record){
   bridge.dirty=false;
   edit(structuredClone(record),active.archive,false,{step,risks:activeOverlay?.enabled()});
   const next=root.querySelector('.board');
   if(next){next.scrollTop=scrollTop||0;next.scrollLeft=scrollLeft||0}
   bridge.refresh?.(all);
  }else tree(search,all);
  if(record||opened.size||search)for(const d of root.querySelectorAll('details'))d.open=opened.has(d.dataset.branch||d.querySelector('summary')?.textContent);
  return all;
 }
 bridge.reloadFlows=reload;
 bridge.syncFlowRisk=()=>activeOverlay?.sync();
 function mountCreation(actions,panel,navigate){
  const toolbar=el(actions,'div','','mapCreate');
  function start(data){
   if(!manager||!toolbar.isConnected||!root.isConnected||!navigate())return;
   const record=blank();
   if(data)record.data=data;
   bridge.dirty=!!data;
   edit(record,false,!!data);
  }
  if(manager){
   const add=button(toolbar,'Yeni süreç çiz',()=>start());
   add.className='mapNew';mapIcon(add,'M12 5v14M5 12h14');
  }
  const ai=assistant(panel,{riskBridge:bridge.riskBridge,toolbar,display,goals:goalLabels(),request,token,apply:manager?start:null});
  mapIcon(ai,'M10 4q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9ZM19 2v6m-3-3h6');
 }
 function tree(searchValue='',all=latest(versions)){
  const units=[...new Set([...(bridge.unitKeys?.()||initialUnits),...all.flatMap(r=>r.data.units)])];
  epoch++;active=null;activeOverlay=null;goals=goalLabels();
  root.oninput=null;root.onkeydown=null;bridge.dirty=false;
  bridge.reset=tree;bridge.show=id=>{
   const record=latest(versions).find(r=>r.process_id===id);
   if(record)edit(structuredClone(record));
  };
  root.replaceChildren();
  bridge.flow=null;bridge.creating=false;bridge.mountCreation=mountCreation;
  bridge.refresh?.(all);
  const top=el(root,'div','','mapTop'),title=el(top,'div','','mapTitle');
  el(title,'h2','Süreç haritası');
  el(title,'span',all.length+' süreç · '+targets.length+' hedef · '+units.length+' birim');
  const tools=el(root,'div','','mapTools'),find=el(tools,'div','','mapFind');
  mapIcon(find,'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6');
  const search=el(find,'input');search.type='search';search.placeholder='Süreç adı veya referans no ara';
  search.setAttribute('aria-label','Süreç ara');search.value=searchValue;
  const bar=el(tools,'div','','mapBar'),tabs=el(bar,'div','','mapTabs');
  tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','Görünüm');
  el(tabs,'span','Görünüm').setAttribute('aria-hidden','true');
  const views=['Hedef','Kategori','Birim','Süreç'];
  const choices=views.map((name,i)=>{
   const tab=button(tabs,name,()=>{if(view!==name){view=name;list()}});
   tab.id='flowView'+i;tab.setAttribute('role','tab');tab.setAttribute('aria-controls','flowResults');
   tab.onkeydown=e=>{
    const next={ArrowRight:(i+1)%views.length,ArrowLeft:(i+views.length-1)%views.length,Home:0,End:views.length-1}[e.key];
    if(next===undefined)return;
    e.preventDefault();choices[next].focus();choices[next].click();
   };
   return tab;
  });
  const reports=el(bar,'div','','mapReports');
  const hierarchy=button(reports,'Hiyerarşi ve raporlama',()=>bridge.openHierarchy?.());
  mapIcon(hierarchy,'M9 3h6v5H9zM3 16h6v5H3zM15 16h6v5h-6zM12 8v4M6 16v-4h12v4');
  const downloads=mapDisclosure(reports,'flowDownloads','Dışa aktar');
  mapIcon(downloads.trigger,'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5');
  const info=mapDisclosure(reports,'flowExportInfo','');
  info.trigger.setAttribute('aria-label','Dışa aktarma bilgisi');
  mapIcon(info.trigger,'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6m0-10v.5');
  const status=el(root,'small','','mapStatus');
  status.setAttribute('role','status');
  const risks=bridge.riskBridge?.rows?includeRisk(el(downloads.panel,'label')):null;
  let model;
  async function download(format){
   if(!model?.rows.length)return;
   downloads.close(true);
   try{
    const report=risks?.checked?await withFlowRisks(model,bridge.riskBridge):model;
    if(!status.isConnected||report.rows!==model.rows||host.hidden)return;
    downloadHierarchy(format,report,'TBB-STR-'+view+'-Hiyerarşisi'+(report.flowRisks?'-Riskler':''));
    status.textContent=(format==='pdf'?'PDF':'Excel')+' hazır · '+model.stats.processes+' farklı süreç';
   }catch{status.textContent='Dosya oluşturulamadı. Lütfen yeniden deneyin.'}
  }
  const buttons=[button(downloads.panel,'PDF indir',()=>download('pdf')),button(downloads.panel,'Excel indir',()=>download('xlsx'))];
  const results=el(root,'div','','mapResults');
  results.id='flowResults';results.setAttribute('role','tabpanel');
  function list(){
  choices.forEach((tab,i)=>{
   const selected=views[i]===view;
   tab.setAttribute('aria-selected',String(selected));tab.tabIndex=selected?0:-1;
   if(selected)results.setAttribute('aria-labelledby',tab.id);
  });
  results.replaceChildren();
  const people=bridge.context?.()?.people||[];
  model=hierarchyModel({records:all,published:releases,display,
   roleFor:key=>people.find(d=>d.key===key)?.role,goals:currentGoals(),
   objectives:bridge.objectives?.()||[],state:{view,search:search.value}});
  downloads.close();info.close();
  [downloads.trigger,...buttons].forEach(b=>b.disabled=!model.rows.length);
  status.textContent='';
  info.panel.textContent=model.rows.length?
   (model.search?'Yalnızca aramayla eşleşen '+model.stats.processes+' süreç':'Tüm süreçler')+
   ' seçili görünüme göre aktarılır. Dosyada önce hiyerarşi haritası, ardından aynı sırayla süreç çizimleri yer alır. Her birim ayrı bir sütunda gösterilir.':
   'Dışa aktarmak için aramanızla eşleşen en az bir süreç olmalı.';
  for(const {key,title,rows} of model.groups){
   const group=branch(results,title+' ('+rows.length+')',[key]);
   if(model.search)group.parentElement.open=true;
   for(const r of rows){
    const p=r.data,sub=view==='Süreç'?group:branch(group,p.ref+' · '+p.name,[key,r.process_id]);
    button(sub,'Akışı ve göstergeleri aç',()=>bridge.show(r.process_id));
    for(const u of p.units.filter(u=>view!=='Birim'||u===key)){
     const list=branch(sub,display(u),[key,r.process_id,u]);
     for(const n of p.nodes.filter(n=>n.k===1&&n.unit===u))el(list,'p',n.label);
    }
   }
  }
  if(!results.childElementCount)el(results,'p','Eşleşen süreç bulunamadı.');
  }
  search.oninput=list;list();
 }
 function edit(record,archive=false,draft=false,restore=null){
  epoch++;activeOverlay=null;goals=goalLabels();
  bridge.flow=record.process_id;
  const {data:p,revision,process_id}=record,write=manager&&!archive;
  const units=[...new Set([...(bridge.unitKeys?.()||initialUnits),...p.units])];
  active={process_id,revision,archive,isNew:!revision&&!p.ref};
  bridge.creating=active.isNew;
  root.replaceChildren();
  root.oninput=e=>{if(write&&e.target.getAttribute('aria-label')!=='Adım seç'){bridge.dirty=true;activeOverlay?.paint()}};
  if(!restore)root.scrollIntoView?.({block:'start'});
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
  el(root,'p',draft?'Yapay zekâ taslağı · Henüz kaydedilmedi':revision?'Sürüm '+revision+' · '+revLabel:p.nodes.length?'Eğitim örneği · '+revLabel:'Taslak','eyebrow');
  if(!archive)for(const old of versions.filter(r=>r.process_id===process_id&&r.revision<revision))button(root,'Sürüm '+old.revision,()=>{if(!bridge.dirty)edit(structuredClone(old),true);else alert('Önce değişiklikleri kaydedin.')});
  if(p.nodes.length)assistant(root,{p,riskBridge:bridge.riskBridge,display,goals,request,token,apply:write?data=>{
   bridge.dirty=true;edit({...record,data:retainStepKeys(data,p)},false,true);
  }:null});
  const checks=new Map(),unitChoices=units.map(u=>[u,display(u)]);
  function includeUnit(u){
   if(!u)return;
   if(!p.units.includes(u))p.units.push(u);
   if(checks.has(u))checks.get(u).checked=true;
   if(!p.owner)p.owner=u;
   for(const n of p.nodes)if(!n.unit)n.unit=p.owner;
  }
  if(write){
   field(root,'Süreç adı',p,'name');field(row(root),'Kategori ',p,'category',categories,()=>properties());
   for(const [key,label,options] of [['targets','Hedefler',goals],['units','Birimler',units.map(u=>[u,display(u)])]]){
    const group=branch(root,label+' · Çoklu seçim'),grid=el(group,'div','','options');
    if(key==='units'){
     group.parentElement.open=true;
     group.classList.add('unitChoices');
     el(group,'small','Birden fazla müdürlük seçebilirsiniz. Her müdürlüğe en az bir faaliyet atayın.');
    }
    for(const [id,title] of options){
     const l=el(grid,'label'),c=el(l,'input');c.type='checkbox';c.checked=p[key].includes(id);l.append(title);
     if(key==='units')checks.set(id,c);
     c.onchange=()=>{
      bridge.dirty=true;
      if(key==='units'&&c.checked)includeUnit(id);
      else{
       p[key]=c.checked?[...p[key],id]:p[key].filter(x=>x!==id);
       if(key==='units'){
        if(p.owner===id)p.owner=p.units[0]||'';
        for(const n of p.nodes)if(n.unit===id)n.unit=[0,4].includes(n.k)?p.owner:'';
       }
      }
      properties();
     };
    }
   }
  }
  const ownerBox=el(root,'div'),summary=el(root,'p'),tools=row(root),board=el(root,'div','','board'),canvas=el(board,'canvas'),props=el(root,'div');
  let selected=p.nodes.find(n=>String(n.id)===restore?.step)||p.nodes[0],drag,link=null;
  const connectors=el(root,'div','','connections');
  root.insertBefore(connectors,board);
  const hint=el(root,'div','','connectionHint');
  hint.setAttribute('aria-live','polite');root.insertBefore(hint,board);
  function cancelLink(){link=null;canvas.style.cursor='';hint.textContent=''}
  function connect(from,to,label){
   if(to&&(to===from||to.k===0)){hint.textContent='Başlangıç dışında farklı bir hedef seçin.';return false}
   if(to&&from.k===2&&p.edges.some(e=>e.a===from.id&&e.b===to.id&&e.label!==label)){
    hint.textContent='Evet ve Hayır için farklı hedefler seçin.';return false;
   }
   p.edges=p.edges.filter(e=>e.a!==from.id||(e.label||'')!==label);
   if(to)p.edges.push({a:from.id,b:to.id,label});
   bridge.dirty=true;cancelLink();
   hint.textContent=to?from.id+' · '+from.label+' → '+(label?label+' → ':'')+to.id+' · '+to.label:'Ok kaldırıldı.';
   return true;
  }
  function arm(from,label){
   link={from,label};canvas.style.cursor='crosshair';
   hint.textContent=from?from.id+' · '+from.label+' '+label+' → Hedef kutuya tıklayın.':'Önce okun çıkacağı kutuya tıklayın.';
   properties();
  }
  function pick(n){
   if(!link){selected=n;cancelLink();properties();return}
   if(!link.from){
    if(n.k===4){hint.textContent='Bitiş kutusundan ok çıkamaz. Başka bir kutu seçin.';return}
    selected=n;
    if(n.k===2){cancelLink();hint.textContent='Evet veya Hayır okunu seçin.';properties()}
    else arm(n,'');
   }else if(connect(link.from,n,link.label)){selected=n;properties()}
  }
  const preview=el(root,'details');el(preview,'summary','Birimler arası iş akışı');
  const figure=el(preview,'div');
  const paint=()=>{draw(canvas,p,selected,display);activeOverlay?.paint();if(preview.open&&!drag)lanes(figure,p,display)};
  preview.ontoggle=paint;
  const stepBar=row(root);root.insertBefore(stepBar,connectors);
  const node=id=>p.nodes.find(n=>n.id===id);
  // This overlay never writes into the public process JSON. Begin on a
  // saved revision only; the user can keep editing with the switch off.
  if(bridge.riskBridge?.rows&&bridge.riskBridge.open&&!archive&&!draft&&!active.isNew){
   activeOverlay=riskOverlay(board,record,bridge.riskBridge,()=>bridge.dirty);
   if(restore?.risks)activeOverlay.restore();
  }
  const atPointer=e=>{
   const r=canvas.getBoundingClientRect();
   return [(e.clientX-r.left)*canvas.width/r.width,(e.clientY-r.top)*canvas.height/r.height];
  };
  if(!write&&activeOverlay)canvas.onclick=e=>{
   const [x,y]=atPointer(e),n=p.nodes.findLast(n=>contains(n,x,y));
   if(n)activeOverlay.hit(n);
  };
  let lastStep=Math.max(0,...p.nodes.map(n=>n.id));
  for(const old of versions)if(old.process_id===process_id)for(const n of old.data.nodes)lastStep=Math.max(lastStep,n.id);
  if(write){
   kinds.forEach((kind,k)=>button(tools,'+ '+(k===2?'◇ ':'')+kind,()=>{
    cancelLink();bridge.dirty=true;let j=0,x,y;
    do{x=105+j%4*220;y=125+Math.floor(j/4)*210;j++}while(p.nodes.some(n=>Math.abs(n.x-x)<185&&Math.abs(n.y-y)<155));
    selected={id:++lastStep,stepKey:crypto.randomUUID(),k,x,y,label:kind,unit:p.owner||p.units[0]||''};
    p.nodes.push(selected);properties();metrics();board.scrollTop=y-150;board.scrollLeft=x-300;
   }));
   el(tools,'small','Kutuları sürükleyerek taşıyın. Ok için kaynak kutuyu seçin, Ok ekle’ye basın ve hedef kutuya tıklayın.');
   canvas.onpointerdown=e=>{
    if(e.button!==0||drag)return;
    const [x,y]=atPointer(e),n=p.nodes.findLast(n=>contains(n,x,y));
    if(!n)return;
    if(link){pick(n);return}
    if(activeOverlay?.hit(n))return;
    pick(n);drag={id:e.pointerId,dx:x-n.x,dy:y-n.y};
    if(e.isTrusted)canvas.setPointerCapture(e.pointerId);
   };
   canvas.onpointermove=e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const [x,y]=atPointer(e);
    bridge.dirty=true;selected.x=Math.min(4000,Math.max(95,x-drag.dx));selected.y=Math.min(5000,Math.max(selected.k===2?decisionMinY:40,y-drag.dy));paint();
   };
   canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(drag?.id===e.pointerId){drag=null;paint()}};
   root.onkeydown=e=>{if(e.key==='Escape'&&link){cancelLink();properties()}};
  }
  function properties(){
   stepBar.replaceChildren();connectors.replaceChildren();
   if(write&&p.nodes.length){
    const sel=el(stepBar,'select');
    sel.setAttribute('aria-label','Adım seç');
    for(const step of p.nodes)sel.add(new Option(step.id+' · '+step.label,step.id));
    sel.value=selected?.id;
    sel.onchange=()=>{
     pick(node(+sel.value));
     board.scrollTop=selected.y-170;board.scrollLeft=selected.x-230;
    };
   }
   ownerBox.replaceChildren();
   if(!p.units.includes(p.owner))p.owner=p.units[0];
   if(write){
    const owner=field(row(ownerBox),'Süreç sahibi ',p,'owner',[['','Müdürlük seçin'],...unitChoices],()=>{
     includeUnit(p.owner);
     for(const n of p.nodes)if([0,4].includes(n.k))n.unit=p.owner;
     bridge.dirty=true;properties();
    });
    owner.setAttribute('aria-label','Süreç sahibi');owner.options[0].disabled=true;
   }
   summary.textContent=[p.category,p.targets.join(', '),p.units.map(display).join(' · ')].join(' / ');
   paint();props.replaceChildren();const n=selected;if(!write||!n)return;
   const bar=row(props);
   const name=field(bar,'Adım',n,'label',null,paint);name.maxLength=100;
   name.onchange=()=>{metrics();const choice=stepBar.querySelector('select')?.selectedOptions[0];if(choice&&selected===n)choice.textContent=n.id+' · '+n.label};
   if(![0,4].includes(n.k)&&(p.owner===initialUnits[0]||n.record||n.position)){
    for(const [key,title] of [['position','Görevli'],['record','Üretilen kayıt']]){
     n[key]??='';field(bar,title,n,key).maxLength=100;
    }
   }
   if(![0,4].includes(n.k)){
    const unit=field(bar,'Birim ',n,'unit',[['','Birim seçin'],...unitChoices],()=>{includeUnit(n.unit);bridge.dirty=true;properties()});
    unit.setAttribute('aria-label','Adım birimi');
    unit.options[0].disabled=true;
   }
   button(bar,'Şekli kaldır',()=>{
    if(p.metrics.some(m=>m.step===n.id))return alert('Önce bağlı göstergeleri başka bir faaliyete aktarın.');
    cancelLink();bridge.dirty=true;p.nodes=p.nodes.filter(x=>x!==n);p.edges=p.edges.filter(e=>e.a!==n.id&&e.b!==n.id);selected=p.nodes[0];properties();metrics();
   });
   if(link){
    button(connectors,'Ok eklemeyi iptal et',()=>{cancelLink();properties()});
    return;
   }
   if(n.k===4){
    button(connectors,'Ok ekle',()=>arm(null,''));
    el(connectors,'small','Bitiş seçili. Ok eklemek için kaynak kutuyu belirleyin.');
    return;
   }
   for(const label of n.k===2?['Evet','Hayır']:['']){
    const edge=p.edges.find(e=>e.a===n.id&&(e.label||'')===label);
    const wrap=row(connectors),state={to:edge?.b||''};
    button(wrap,label?label+' oku ekle':'Ok ekle',()=>arm(n,label)).className='linkAction';
    const target=field(wrap,(label||'Akış')+' → ',state,'to',[['','Ok yok'],...p.nodes.filter(b=>b!==n&&b.k!==0).map(b=>[b.id,b.id+' · '+b.label])],()=>{
     if(!connect(n,node(+state.to),label))state.to=edge?.b||'';
     properties();
    });
    target.setAttribute('aria-label',(label||'Akış')+' hedefi');
    if(edge)button(wrap,(label?label+' ':'')+'Oku kaldır',()=>{connect(n,null,label);properties()});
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
     if(bridge.riskBridge?.rows)loadRiskIndex(bridge.riskBridge).then(index=>{
      if(!reopen.isConnected)return;
      const review=riskSummary(body,index).stale;
      if(review)reopen.after(' '+review+' riskin adım bağlantısı değişti. Risk analizi sayfasından inceleyin.');
     }).catch(()=>{if(reopen.isConnected)reopen.after(' Risk bağlantıları kontrol edilemedi.');});
    }catch{root.inert=false;msg.textContent='Kaydedilemedi. Bağlantıyı, oturumu ve güncel sürümü kontrol edin.';save.disabled=false}
   });
  }
 }
 async function initial(){
  root.textContent='Süreçler yükleniyor…';
  try{await reload()}catch{/* The retry button remains available for the initial load. */}
 }
 await initial();
}
