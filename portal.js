import {publicYearPage,preferredYear} from './public-year.js?v=plan69';
import {periods,showPeriod,newPeriod} from './plan-entry.js?v=risk55';
import {strategyEditor,mergeStrategy} from './strategy-editor.js?v=plan69';
import {strategyReports} from './strategy-reports.js?v=plan69';
import {periodSummary} from './strategy-summary.js?v=plan69';
import {strategyRows} from './strategy-model.js?v=plan69';
const reports={annualReport:'annual',goalReport:'goals',performanceReport:'performance',budgetReport:'budget',comparison:'comparison'};
const inputAreas={monthly:'plan',controlMonth:'control',riskMonth:'risk',budgetEntry:'budget',processMonth:'process'};
const monthlyPages={planning:'planning',queue:'queue',extraTime:'time',report:'report',settings:'roles'};
const isMonth=v=>Object.hasOwn(inputAreas,v)||Object.hasOwn(monthlyPages,v);
import {takeRoute,leaveRoute,restoreRoute,refreshControls,preserveScreen,profileTabs} from './page-refresh.js?v=annual59';
import {hierarchy} from './hierarchy.js?v=route66';
import {orgSlug,superior,groups as orgGroups} from './organization.js?v=org39';
import {editTree,previewTree,validateChart} from './org-tree.js?v=org42';
import {previewDoc,editDoc} from './unit-docs.js?v=route65';
import {buildInstitution,reference,types,firstDay,checkDocument,restoredTree} from './institution.js?v=plan69';
import {revisionPanel} from './revision-panel.js?v=org42';
import {workspaceViews,menuGroups,reviewAccess,navigation,helpBar} from './navigation.js?v=action61';
import {workspace} from './workspace.js?v=task73';
import {catalogRisk} from './flow-risk.js?v=route66';
import {riskBridge,riskInbox} from './risk-link.js?v=task73';
import {pageModel,identity,editCopy,isPageText} from './page-copy.js?v=str41';
import {attainment,unitAttainment,unitMeasures,summarize,strategicMeasure,overview} from './budget-progress.js?v=plan69';
import {publicGuide} from './public-guide.js?v=menu60';
import {breakdown} from './expenses.js?v=cost25';
import {lanes} from './lanes.js?v=route66';
import {sequence} from './fen.js?v=route65';
import {unitLabel,managerLabel,contact,contactCard,civicNav,publicPage,editorial} from './civic.js?v=menu60';
import {components,assignmentText,tasks} from './workshop.js?v=plan69';
import {conditions as rules} from './conditions.js';
import {directory,deputies,allocation} from './directorates.js?v=plan69';
import {goals as baseGoals,objectives as baseObjectives} from './plan-data.js?v=plan69';
import {examples,latest,measure,categories} from './flow-model.js?v=route66';
import {draw} from './flow-drawing.js?v=route66';

function el(parent,tag,text='',cls=''){
 const item=document.createElement(tag);
 item.className=cls;item.textContent=text;parent.append(item);return item;
}
function button(parent,label,fn,cls='plain'){
 const item=el(parent,'button',label,cls);
 item.type='button';item.onclick=fn;return item;
}
const box=(parent,cls='block')=>el(parent,'div','',cls);
const fmt=v=>Number(v).toLocaleString('tr-TR',{maximumFractionDigits:4});
const money=v=>fmt(v/1000000)+' mn TL';
const date=v=>v?new Date(v).toLocaleDateString('tr-TR',{timeZone:'Europe/Istanbul'}):'30.11.2026';
function stats(parent,items){
 const group=box(parent,'stats');
 for(const [label,value,note] of items){
  const b=box(group,'block');el(b,'span',label,'muted');el(b,'strong',value);el(b,'small',note);
 }
}
function meter(parent,label,value,detail){
 const line=box(parent,'meter');
 el(line,'span',label);el(line,'strong',detail);
 const bar=el(line,'progress');bar.max=100;bar.value=Math.max(0,Math.min(100,value));bar.setAttribute('aria-label',label);
}
function table(parent,headers,rows){
 const scroll=box(parent,'scroll');scroll.tabIndex=0;
 const t=el(scroll,'table');
 const header=t.createTHead().insertRow();
 for(const label of headers)el(header,'th',label).scope='col';
 const body=t.createTBody();
 for(const values of rows){
  const row=body.insertRow();
  for(const value of values){
   const cell=row.insertCell();
   if(typeof value==='function')value(cell);else if(['Ulaşıldı','İzlenmeli','Geciken','Tamamlanan','Devam eden'].includes(value))el(cell,'span',value,'stateTag '+(['Ulaşıldı','Tamamlanan'].includes(value)?'ok':value==='Geciken'?'late':'pending'));
   else cell.textContent=value;
  }
 }
}
function picker(parent,label,choices,value,onchange){
 const l=el(parent,'label',label+' '),s=el(l,'select');
 for(const [v,t] of choices)s.add(new Option(t,v));
 s.value=value;s.onchange=()=>onchange(s.value);
 return s;
}
function disclosure(parent,label){
 const d=el(parent,'details');el(d,'summary',label);return d;
}
export function createPortal(request){
 const root=document.querySelector('#portal'),nav=document.querySelector('#navigation'),notice=document.querySelector('#notice');
 let removeGuide;
 const model=pageModel(baseGoals,baseObjectives,directory),read=model.read;
 let goals=baseGoals,objectives=baseObjectives,registry={},live=null;
 function useRegistry(){
  ({goals,objectives}=mergeStrategy(goals,objectives,registry.docs||[]));
  live=periodSummary(registry,goals,period);
 }
 function strategyContext(host){
  const mode=reports[view],origin=view;
  return {approvedPlan:refreshState.activePlan,mode,view,request,token:session,manager,people,goals,objectives,year,refreshState,go,docs:registry.docs||[],unit:unitId,
   mark:v=>{if(host.isConnected)dirty=v},
   commit:row=>{
    if(!host.isConnected||!row.published)return;
    registry.docs=[...(registry.docs||[]).filter(r=>r.key!==row.key),row];
    useRegistry();
    if(!mode)render();
   },
   plan:(category,unit,y,code)=>go('planning',unit,category,{year:y,track:code}),
   report:(unit,y)=>go(({goals:'goalReport',performance:'performanceReport',program:'budgetReport'})[origin],unit,undefined,{year:y})
  };
 }
 function planner(){
  if(!session)return;
  if(manager){
   const host=box(root,'plannerSlot');strategyEditor(host,strategyContext(host));
  }else{
   const row=box(root,'planTools');
   button(row,view==='program'?'Bütçe gerçekleşmelerine git':'Performans gerçekleşmelerine git',()=>go(view==='program'?'budgetEntry':'monthly'),'primary');
  }
 }
 function periodPicker(host,data=live){
  if(!data)return;
  picker(host,'İzleme ayı',data.periods.map(p=>[p,p]),data.period,p=>{
   if(!canLeave())return;
   period=p;live=periodSummary(registry,goals,p);render()
  });
  el(host,'small','Yalnızca yayımlanan sonuçlar yer alır. Boş alanlar sıfır sayılmaz.');
 }
 function monthlyBudget(host,unit=null){
  const rows=live.rows.budget.filter(r=>(unit===null||r.unit===unit)&&r.count);
  if(!rows.length){el(host,'p','Bu dönem için yayımlanmış bütçe gerçekleşmesi yok.');return}
  comparison(host,['Müdürlük ve faaliyet','Program / Alt program','Ekonomik kod','Yıllık ödenek','Dönem planı','Harcama','İş ilerlemesi','Harcama oranı'],rows.map(r=>[
   c=>{button(c,people[r.unit].name,()=>go('org',r.unit,'Bütçe'));el(c,'small',r.activity)},r.program+' / '+r.subprogram,r.economic,
   tlValue(r.annualTarget),tlValue(r.target),tlValue(r.actual),rateCell(r.job,'physical'),rateCell(r.cash,'financial')
  ]),'unitComparison');
 }
 const tlValue=n=>n==null?'—':fmt(n)+' TL';
 function monthlyPerformance(host,unit=null,data=live){
  const rows=data.rows.performance.filter(r=>(unit===null||r.unit===unit)&&r.count);
  if(!rows.length){el(host,'p','Bu dönem için yayımlanmış gösterge yok.');return}
  table(host,['Müdürlük','Gösterge','Dönem hedefi','Gerçekleşme','İlerleme'],rows.map(r=>[
   c=>button(c,people[r.unit].name,()=>go('org',r.unit,'Hedefler')),r.name,
   r.target==null?'—':fmt(r.target)+' '+r.measure,fmt(r.actual)+' '+r.measure,rateCell(r.score,'physical')
  ]));
 }

 function applyTexts(rows){
  model.apply(rows);
  goals=baseGoals.map(g=>({...g,title:read(g.code),kpi:read(g.code+'K')}));
  objectives=baseObjectives.map((_,i)=>read('A'+(i+1)));useRegistry();
 }
 function activity(d){return d.activities.map((_,i)=>read('act'+d.id+'-'+i)).join(' · ')}
 function openText(initial){
  if(!manager||!session)return;
  const current=bridge;
  panel('Metni düzenle');
  editCopy({dialog,model,page:view,request,token:session,initial,mark:v=>{if(current===bridge)dirty=v},commit:row=>{
   if(current!==bridge)return;
   applyTexts([...model.published.values(),row]);render()
  }});
  if(view==='org'){
   const host=dialog.querySelector('.copyEditor');
   const jump=button(host,'Şemayı düzenle',()=>{
    dialog.querySelector('.closePanel').click();
    if(!dialog.open)dialog.addEventListener('close',()=>{if(current===bridge&&view==='org'&&!dialog.open)openChart()},{once:true});
   },'plain orgJump');
   host.prepend(jump);
  }
 }
 const stamp=el(root.parentNode,'small','','pageStamp');root.before(stamp);
 const special=['flows','user-admin'];
 let assignment,assignmentFailed,news=[],lastPublic="",syncing=false;
 let session,view,records,history,people,results,bridge,manager,ready,failed,editing,dirty,unitId,tab,period,track;
 let publications=[],institution;
 const unitName=key=>institution?.units.find(d=>d.key===key)?.name||key;
 const sum=key=>people.reduce((total,d)=>total+Number(d[key]),0);
 function canLeave(){
  if(root.querySelector('[data-evidence-busy]')){
   alert('Belge işleminin tamamlanmasını bekleyin.');return false;
  }
  return !(dirty||bridge?.dirty)||confirm('Kaydedilmemiş değişikliklerden vazgeçilsin mi?');
 }
 window.addEventListener('beforeunload',e=>{if(dirty||bridge?.dirty||bridge?.usersDirty?.()){e.preventDefault();e.returnValue=''}});
 const trail=[];
 let localBack=null,refreshState={},pending=takeRoute(),updating=false,loadId=0;
 window.addEventListener('pagehide',()=>leaveRoute({panel:!!session,view,unitId,tab,year,space}));
 function resume(){
  if(!pending||pending.panel!==!!session)return;
  const allowed=session?menuGroups(manager,enabled,workAccess).flatMap(g=>g[2].map(([k])=>k)).concat('annual','guide',...(manager?['planning']:[])):['about','monitor','org','directory','catalog','performance','control','program','goals','risk','publicActions','bulletins','annual','annualReport'];
  const dest=restoreRoute(pending,allowed,manager,institution.active);
  pending=null;
  if(!dest)return;
  ({view,unitId,tab,year,space}=dest);
  initialState=null;pick.value=space;
  if(view!=='home')trail.push({view:'home',unitId:null,tab:'Genel bakış',track:'',period:'auto',filter:'',year:2026,span:11,y:0,open:[],fields:[]});
 }
 const back=button(root.parentNode,'← Geri',()=>{
  if(localBack?.())return;
  if(!canLeave())return;
  if(editing){dirty=editing=false;render();return}
  if(view==='flows'&&bridge.flow&&!['catalog','hierarchy'].includes(trail.at(-1)?.view)&&trail.at(-1)?.tab!=='Süreçler'){bridge.reset();return}
  const prev=trail.pop();if(!prev)return;
  if(bridge?.dirty||bridge?.creating)bridge.reset?.();
  ({view,unitId,tab,track,period,filter,year,span}=prev);live=periodSummary(registry,goals,period);transfer=null;
  refreshState=prev.hierarchy||{};refreshUI.clear();
  dirty=editing=false;render();
  if(view==='catalog'&&prev.fields.length){
   const [,unit,category,search]=root.querySelectorAll('.filters select,.filters input');
   if(search){unit.value=prev.fields[1];unit.onchange();category.value=prev.fields[2];category.onchange();search.value=prev.fields[3];search.oninput()}
  }
  for(const d of root.querySelectorAll('details'))if(prev.open.includes(d.querySelector('summary')?.textContent)){d.open=true;d.ontoggle?.()}
  window.scrollTo(0,prev.y);
 },'plain pageBack');
 root.before(back);back.hidden=true;
 let space='training',transfer,role,enabled=false,initialState=null,workAccess=reviewAccess();
 const help=helpBar(root,()=>({session,manager,view,unitId,tab,track,bridge,enabled,role,sample:()=>go('risk'),controlLead:space==='training'&&workAccess.controlLead}),()=>go('guide'));
 help.line.prepend(back,stamp);
 notice.before(help.line);
 const refreshUI=refreshControls(help.line,refreshPage);
 const pick=picker(help.line,'Çalışma',[['training','Eğitim'],['corporate','Kurumsal']],space,async value=>{
  // Keep the current mode and edits intact until the new permissions arrive.
  pick.value=space;
  if(!session||!enabled||!ready||updating||pick.disabled||value===space||!['training','corporate'].includes(value))return;
  const current=bridge,screen=refreshState,load=loadId;
  const active=()=>bridge===current&&refreshState===screen&&loadId===load;
  pick.disabled=true;
  let state;
  try{
   state=await request('/rest/v1/rpc/str_workspace',{method:'POST',token:session,body:{op:'list',p:{mode:value}}});
   if(!state?.me||!state.session||!Array.isArray(state.rows))throw Error('Eksik veri');
  }catch{
   if(active())alert('Çalışma alanı değiştirilemedi. Bağlantınızı kontrol edip yeniden deneyin.');
   return;
  }finally{pick.disabled=false}
  if(!active()||!canLeave())return;
  if(bridge.dirty||bridge.creating)bridge.reset?.();
  workAccess=reviewAccess(state);
  if(!manager&&view==='controlReview'&&!workAccess.controlReview)view='controlEntry';
  initialState=workspaceViews.includes(view)||view==='home'?state:null;
  refreshState={};space=value;transfer=null;draft={};track=filter='';dirty=false;trail.length=0;render();
 });
 pick.parentNode.className='spacePick';
 help.group.before(pick.parentNode);
 function visit(key){
  hide();
  go(key);
  if(key==='flows'&&!bridge.dirty&&!bridge.flow)bridge.reset?.();
 }
 function mountWork(brief=false){
  const host=box(root,brief?'workTasks':'workspace');
  const initial=initialState;initialState=null;
  return workspace(host,{
   updateBell,view,go,manager,role,people,allUnits:institution.units,goals,records,token:session,request,assignment,space,refreshState,
   taskFlow(actions,parent,p){
    const panel=box(parent,'fenChart');panel.hidden=true;
    const toggle=button(actions,'Süreci aç',()=>{
     panel.hidden=!panel.hidden;
     if(!panel.hidden&&!panel.childElementCount)lanes(panel,p,unitName);
     toggle.textContent=panel.hidden?'Süreci aç':'Şemayı kapat';
     toggle.setAttribute('aria-expanded',String(!panel.hidden));
     if(!panel.hidden)panel.scrollIntoView({block:'nearest'});
    });
    toggle.setAttribute('aria-expanded','false');
   },
   year,focus:refreshState.riskFocus,setRiskContext:r=>{if(host.isConnected){refreshState.riskContext=r;bridge.refreshAssistant?.()}},code:track,id:filter,draft,enabled,initial,clearDraft:()=>{draft={}},
   onState:state=>{
    const access=reviewAccess(state);
    if(manager||Object.keys(access).every(k=>access[k]===workAccess[k]))return;
    workAccess=access;
    pages=[...menuGroups(manager,enabled,workAccess).flatMap(group=>group[2]),['guide','Kullanım kılavuzu']];
    nav.replaceChildren();navigation(nav,manager,view,visit,icon,enabled,workAccess);
   },
   retry:()=>{if(canLeave())load(bridge)},
   mark:value=>{if(host.isConnected)dirty=value},
   monthly:(row,action,index)=>go('monthly',action.unit,row.kind,{transfer:{row,action,index}}),
   ai:(text,callback)=>bridge.openAssistant?.(text,callback,true)
  },brief);
 }

 function go(next,id=null,section='Genel bakış',options={}){
  if(next==='riskReview'){next='riskEntry';options={...options,riskFocus:{review:true}}}
  if(next==='riskMatrix'||next==='riskStrategy'){options={...options,riskFocus:{report:next==='riskMatrix'?'matrix':'strategy'}};next='riskReport'}
  if(!canLeave())return false;
  if(next==='monthly'&&!options.transfer){
   if(section==='queue')next='queue';
   else next=Object.keys(inputAreas).find(key=>inputAreas[key]===section)||'monthly';
  }
  if(next==='home')trail.length=0;
  else if(view!==next||unitId!==id||tab!==section||options.year!==undefined&&options.year!==year){
   trail.push({view,unitId,tab,track,period,filter,year,span,y:window.scrollY,hierarchy:view==='hierarchy'?refreshState:undefined,
    fields:[...root.querySelectorAll('.filters select,.filters input')].map(s=>s.value),
    open:[...root.querySelectorAll('details[open]>summary')].map(s=>s.textContent)});
   if(trail.length>60)trail.shift();
  }
  if(bridge?.dirty||bridge?.creating)bridge.reset?.();
  if(next==='home'||next==='monitor'){period='auto';live=periodSummary(registry,goals)}
  year=options.year??(!session&&['performance','annualReport'].includes(next)?preferredYear(next,news,registry):2026);track=options.track??'';filter=options.filter??'';
  if(!session&&pending?.panel&&next!=='home')pending=null;
  refreshUI.clear();refreshState={riskFocus:options.riskFocus};transfer=options.transfer;dirty=editing=false;view=next;unitId=id;tab=section;render();window.scrollTo(0,0);return true;
 }
 function render(){
  document.body.classList.toggle('publicSite',!session);
  document.title=session?'TBB STR Belediyesi · Yönetim paneli':'TBB STR Belediyesi · Kurumsal bilgi portalı';
  if(view==='org'&&unitId!==null&&!institution.units[unitId]?.active)unitId=null;
  if(!session)civicNav(go,view,institution.active);
  else document.querySelector('#civicNav').replaceChildren();
  localBack=null;back.hidden=!trail.length&&!editing;
  pages=[['home','Genel bakış'],['org','Organizasyon'],['goals','Stratejik plan'],['performance','Performans programı'],['program','Program bütçe'],['catalog','Süreçler'],['control','İç kontrol'],['risk','Risk yönetimi'],['publicActions','Eylem planları']];
  pages.push(['guide','Kullanım kılavuzu'],['annualReport','Faaliyet raporu']);
  if(session)pages=[...menuGroups(manager,enabled,workAccess).flatMap(group=>group[2]),['guide','Kullanım kılavuzu']];
  pick.value=space;
  pick.parentNode.hidden=!session||!enabled||!(workspaceViews.includes(view)||['home','control','risk','flows','catalog','hierarchy'].includes(view));
  nav.classList.toggle('groupMenu',!!session);
  const route=view==='planning'?(tab==='budget'?'program':'performance'):view;
  nav.replaceChildren();setup();crumb.textContent=view==='risk'&&session?'Örnek risk analizi':pages.find(([k])=>k===route)?.[1]||'Yıllık hedefler';
  if(session)navigation(nav,manager,route,visit,icon,enabled,workAccess);else for(const [key,title] of pages){
   const b=button(nav,'',()=>{hide();go(key)});icon(b,key==='annualReport'?'report':key==='performance'?'program':key);el(b,'span',title);b.title=title;b.setAttribute('aria-label',title);
   if(key===view)b.setAttribute('aria-current','page');
  }
  for(const key of special)document.getElementById(key).hidden=key!==view;
  if(session)queueMicrotask(()=>{bridge?.refreshAssistant?.();if(view==='flows')bridge.syncFlowRisk?.()});
  root.replaceChildren();notice.replaceChildren();
  stamp.hidden=view==='org'&&unitId!==null;
  const relevant=['catalog','hierarchy'].includes(view)?records:['directory','org','program'].includes(view)?people:view==='bulletins'?news:['home','monitor'].includes(view)?[...people,...news,...records]:[];
  const dates=relevant.map(r=>r.recorded_at||r.issued).filter(Boolean).map(v=>Date.parse(v)).filter(Number.isFinite);
  if(!session&&['home','about','performance','annualReport'].includes(view))dates.push(Date.parse('2026-12-24'));
  const orgDate=Date.parse(institution.chartVersion.recorded_at);
  if(view==='org'&&Number.isFinite(orgDate))dates.push(orgDate);
  stamp.textContent='Sayfa güncelleme tarihi · '+date(new Date(Math.max(Date.parse(workspaceViews.includes(view)||session&&['control','catalog','flows'].includes(view)?'2026-12-22':['home','monitor','performance','goals','program','org','publicActions','hierarchy'].includes(view)||model.groups.some(g=>g.pages.includes(view))?'2026-12-21':'2026-12-20'),...dates,...model.dates(view).map(v=>Date.parse(v)).filter(Number.isFinite))));

  if(session&&['control','org','risk'].includes(view)){
   if(assignment){
    const card=box(notice,'block workshopTask');
    el(card,'strong','Atölye görevim');el(card,'p',assignmentText(assignment,institution.units));
    const links=box(card,'tabs');
    button(links,'Müdürlüğüm',()=>go('org',assignment.unit));
    button(links,'Bileşenimi aç',()=>go('control'));
    if(enabled)button(links,'Mevcut durum analizi',()=>go('controlEntry'),'primary');
    button(links,enabled?'Risk analizi':'Örnek risk analizi',()=>go(enabled?'riskEntry':'risk'));
   }else if(assignmentFailed){
    el(notice,'span','Atölye görevi yüklenemedi. ');
    button(notice,'Yeniden dene',()=>load(bridge));
   }
  }
  if(failed){
   el(notice,'span','Güncel kayıtlar alınamadı. Eğitim modeli gösteriliyor. ');
   button(notice,'Yeniden dene',()=>{if(canLeave()){dirty=editing=false;load(bridge)}});
  }
  if(!ready&&!special.includes(view)){el(root,'p','Belediye verileri yükleniyor.');return}
  if(session&&workspaceViews.includes(view))return mountWork();
  if(session&&view==='hierarchy')return showHierarchy();
  if(session&&view==='units'){
   heading('KURUMSAL YAPI','Müdürlükler','Görev, iletişim ve izleme bilgilerine ulaşmak için müdürlüğü seçin.');
   const list=box(root,'taskGrid');
   for(const p of [...institution.active].sort((a,b)=>a.name.localeCompare(b.name,'tr'))){
    const b=button(list,'',()=>go('org',p.id),'taskCard');
    el(b,'b',unitLabel(p));el(b,'small',p.director||'Birimi aç →');el(b,'small',p.ref+' · '+superior(currentChart(),p.id).name);
   }
   return;
  }
  if(view==='guide'){
   heading('TBB STR · ATÖLYE','Kullanım kılavuzu','Adımları ayrı sekmede açarak uygulama ile yan yana takip edebilirsiniz.');
   const link=el(root,'a','Kılavuzu ayrı sekmede aç ↗');link.href='./kilavuz.html';link.target='_blank';link.rel='noopener';
   const frame=el(root,'iframe');frame.src=link.href;frame.title='TBB STR kullanım kılavuzu';frame.style.cssText='display:block;width:100%;height:72vh;margin-top:14px;border:none;border-radius:16px;background:white';
   return;
  }
  if(manager&&view==='editorial'){
   const current=bridge;
   return editorial(root,request,session,v=>{if(bridge===current&&view==='editorial')dirty=v});
  }
  if(!session&&['home','about','monitor','bulletins','directory'].includes(view)){
   publicPage({view,root,go,icon,people:institution.active,goals,results,summary,news,records,report:report(),panel,modal:dialog,tab,sample});return;
  }
  if(!session&&['annualReport','performance'].includes(view)){
   publicYearPage({root,view,year,goals,people,news,registry,results,summary,go,read,table,icon,
    section:refreshState.publicSection??(['plan','process'].includes(tab)?'monthly':'goals'),
    setSection:key=>{refreshState.publicSection=key},
    setYear:y=>{year=y;period='auto';render();root.querySelector('.yearSelect')?.focus({preventScroll:true})},
    monthly:performanceDetails});
   return;
  }
  if(session&&Object.hasOwn(reports,view)){
   const host=box(root,'strategyReportHost');
   return Promise.resolve(strategyReports(host,strategyContext(host))).catch(()=>{
    if(host.isConnected){host.replaceChildren();el(host,'p','Rapor alınamadı.');button(host,'Tekrar dene',render)}
    return false
   });
  }
  extra();if(view==='home')home();
  if(view==='org')unitId===null?org():profile(institution.units[unitId]);
  if(view==='goals')strategy();
  if(view==='program')program();
  if(view==='catalog')catalog();
  if(isMonth(view)||view==='publicActions'){
   const host=box(root,'monthly-host');
   host.textContent='İzleme ekranı yükleniyor.';
   return import('./monthly.js?v=plan69').then(module=>{
    if(!host.isConnected)return;
    host.replaceChildren();
    if(view!=='publicActions'&&session)return module.monthly(host,request,session,people,records,manager,{
     refreshState,mark:value=>{if(host.isConnected)dirty=value},
     afterPublish:async()=>{
      const [actions,indicators,published]=await Promise.all(['str_monthly_public','str_indicator_public','str_strategy_public'].map(k=>request('/rest/v1/rpc/'+k)));
      if(!host.isConnected)return;
      registry=published||{};summary=[...actions,...indicators];useRegistry();
     },
     onBack:fn=>{if(host.isConnected)localBack=fn},transfer,page:transfer?'planning':monthlyPages[view]||'entries',unit:unitId,category:inputAreas[view]&&!transfer?inputAreas[view]:tab,
     goals:goals.map(g=>({...g,performanceCode:g.performanceCode??'PG'+g.code.slice(1)+'.1'})),year:view==='planning'?year:undefined,code:view==='planning'?track:undefined,approved:directory.map(d=>history.findLast(v=>v.approved&&v.unit_no===d.id))
    });
    else return module.publicMonthly(host,request,people,tab,sample,refreshState);
   }).catch(()=>{
    host.textContent='İzleme ekranı açılamadı. ';
    button(host,'Tekrar dene',render);return false;
   });
  }
 }
 function heading(kicker,title,subtitle){
  el(root,'div',kicker,'kicker');
  const editable=read(view+'Title')&&(view!=='org'||unitId===null);
  if(!editable){el(root,'h1',title);if(subtitle)el(root,'p',subtitle,'muted');return}
  const top=box(root,'copyHeading');
  el(top,'h1',read(view+'Title'));
  if(manager&&view==='org'){
   const actions=box(top,'orgActions');
   if(!failed){
    button(actions,'Şemayı düzenle',()=>openChart(),'primary').setAttribute('aria-haspopup','dialog');
    button(actions,'Şema arşivi',()=>openChart(null,true)).setAttribute('aria-haspopup','dialog');
   }
   button(actions,'Metni düzenle',()=>openText(),'plain editPageText');
  }else if(manager&&view!=='goals')button(top,'Metni düzenle',()=>openText(),'primary editPageText');
  el(root,'p',read(view+'Intro'),'muted pageIntro');
  if(view==='performance'&&title==='Yayımlanan aylık göstergeler')el(root,'p',subtitle,'muted');


 }
 const patterns={
 editorial:'M3 4h18v16H3zM7 8h10M7 12h10M7 16h5',
 home:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
 org:'M9 3h6v5H9z M3 16h6v5H3z M15 16h6v5h-6z M12 8v4M6 16v-4h12v4',
 goals:'M21 12a9 9 0 1 1-9-9 M17 12a5 5 0 1 1-5-5 M12 12l9-9m-1 5h-4V4',
 program:'M3 20h18M5 16V9m7 7V3m7 13v-5',
 budget:'M20 7H5a2 2 0 0 1 0-4h12v4M3 5v13a2 2 0 0 0 2 2h15V7M21 12h-6v4h6z',
 catalog:'M5 3h14v5H5z M5 16h14v5H5z M12 8v8m-3-3 3 3 3-3',
 flows:'M4 3h6v6H4zM14 15h6v6h-6zM10 6h7v9M7 9v9h7',
 control:'M8 4H4v17h16V4h-4M8 2h8v5H8zM8 14l3 3 5-6',
 risk:'M12 2 3 6v5q0 6 9 11 9-5 9-11V6zM12 8v5m0 3v.3',
 monthly:'M3 5h18v16H3zM7 3v5m10-5v5M3 11h18m-13 5h2m4 0h2',
 report:'M5 2h10l5 5v15H5zM14 2v6h6M9 17v-4m4 4v-6m4 6v-2',
 guide:'M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20',
 'user-admin':'M12 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M1 21a7 7 0 0 1 14 0M16 5q7 3 0 7m1 3q5 1 5 6',
 settings:'M3 7h5m4 0h9M3 17h10m4 0h4M8 4h4v6H8zM13 14h4v6h-4z',
 'strategic-plan':'M2 8l10-5 10 5-10 5zM6 11v6l6 3 6-3v-6M22 8v8',
 publicActions:'M4 5h16v16H4zM8 3v4m8-4v4M8 12h8m-8 4h5',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6',
 alert:'M4 17q2-3 2-8a6 6 0 0 1 12 0q0 5 2 8zM10 21h4',
 menu:'M3 6h18M3 12h18M3 18h18',
 done:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M8 12l3 3 5-6',
 clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6v6l4 2',
 arrow:'M6 18 18 6H7m11 0v11'
 };
 function icon(parent,key){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
  svg.innerHTML='<path d="'+patterns[key]+'"/>';svg.classList.add('glyph');parent.prepend(svg);
 }
 icon(help.manual,'guide');
 const top=document.querySelector('.top>div'),brand=top.querySelector('.brand');
 const toggle=button(top,'',()=>{nav.classList.toggle('open');toggle.setAttribute('aria-expanded',nav.classList.contains('open'))},'topIcon');
 toggle.setAttribute('aria-label','Menüyü aç veya kapat');icon(toggle,'menu');top.prepend(toggle);
 const crumb=el(top,'span','','crumb'),tools=box(top,'quick');
 brand.after(crumb,tools);
 const profileRole=document.querySelector('#membership-role');
 profileRole.tabIndex=0;profileRole.setAttribute('role','button');profileRole.title='Profilim';
 profileRole.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();profileRole.click()}};
 profileRole.onclick=()=>{if(!session)return;panel('Profilim');el(dialog,'p','TBB STR Belediyesi · '+profileRole.textContent);
  el(dialog,'p','Sorgu kotası kontrol ediliyor…','quotaLabel');
  const label=dialog.querySelector('.quotaLabel');
  request('/rest/v1/rpc/str_ai',{method:'POST',token:session,body:{op:'mine'}}).then(q=>label.textContent='TBBStr · '+Math.max(0,q.cap-q.used)+' / '+q.cap+' sorgu kaldı').catch(()=>label.textContent='Kota alınamadı.');
  button(dialog,'Çıkış',()=>{dialog.close();document.querySelector('#logout').click()});
 };
 const dialog=el(document.body,'dialog','','sideView');
 const hide=()=>{nav.classList.remove('open');toggle.setAttribute('aria-expanded','false')};
 document.addEventListener('click',e=>{if(!toggle.contains(e.target)&&!nav.contains(e.target))hide()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')hide()});
 let pages=[],summary=[],span=11,filter='',draft={},year=2026;
 function panel(title){
  dialog.replaceChildren();const close=button(dialog,'×',()=>dialog.close(),'closePanel');close.setAttribute('aria-label','Kapat');
  el(dialog,'h2',title);dialog.showModal();
 }
 function updateBell(n){
  const bell=tools.querySelector('[aria-label="Bildirimler"]');if(!bell)return;
  bell.querySelector('sup')?.remove();
  bell.title=n?'Bildirimler · '+n+' acil bildirim':'Bildirimler';
  if(n){
   bell.style.position='relative';
   el(bell,'sup',String(n)).style.cssText='position:absolute;right:0;top:0;background:#b42337;color:white;border-radius:12px;font:bold 12px/18px sans-serif;min-width:18px';
  }
 }
 function setup(){
  help.update();
  tools.replaceChildren();
  const quick=(key,label,fn)=>{const b=button(tools,'',fn,'topIcon');icon(b,key);b.title=label;b.setAttribute('aria-label',label);return b};
  const s=picker(tools,'',[[0,'Plan yılı'],...[2025,2026,2027,2028,2029].map(y=>[y,y+' · Hedefler'])],view==='annual'?year:0,v=>{if(+v){go('annual',null,undefined,{year:+v})}});
  s.setAttribute('aria-label','Plan yılı');
  quick('search','Genel arama',()=>{
   panel('Platformda ara');const input=el(dialog,'input');input.placeholder='Modül, müdürlük, hedef veya süreç';input.type='search';
   const list=box(dialog,'finder');
   const entries=[...pages.map(([k,t])=>[t,()=>visit(k)]),...institution.active.map(d=>[unitLabel(d),()=>go('org',d.id)]),...goals.map(g=>[g.code+' · '+g.title,()=>{go('catalog',null,undefined,{track:g.code})}]),...records.map(r=>[r.data.ref+' · '+r.data.name,()=>{go('catalog');const f=root.querySelector('input[type=search]');if(f){f.value=r.data.ref;f.dispatchEvent(new Event('input'))}}])];
   input.oninput=()=>{list.replaceChildren();for(const [label,fn] of entries)if(label.toLocaleLowerCase('tr').includes(input.value.trim().toLocaleLowerCase('tr')))button(list,label,()=>{dialog.close();fn()});if(!list.children.length)el(list,'p','Eşleşme bulunamadı.')};
   input.oninput();input.focus();
  }).append('Ara');
  quick('alert','Bildirimler',()=>{
   panel('Bildirimler');
   if(session)riskInbox(el(dialog,'section'),{request,token:session,space,manager,updateBell});
   el(dialog,'p','Yayımlanan stratejik gösterge sonucu · '+(live?.strategy.count??0));
   el(dialog,'p','Yayımlanan aylık birim özeti · '+summary.length);
   if(session){el(dialog,'p','Aylık giriş dönemi ayın ilk beş günüdür. Beşinci gün tatilse süre ilk iş günü sonuna kadar uzar.');
    button(dialog,'Görevlerim',()=>{dialog.close();go('tasks')});button(dialog,'Onay kutusunu aç',()=>{dialog.close();go('monthly',null,'queue')})}
   else button(dialog,'Yayımlanan eylemleri incele',()=>{dialog.close();go('publicActions')});
  });
  if(session)quick('guide','Kullanım kılavuzu',()=>help.manual.hidden?go('guide'):help.manual.click());
 }
 const colors=['#8175ed','#35b9b5','#4b9afa','#ff9b62','#ec6486'];
 const sourceProcesses=examples();
 const sample=directory.flatMap((d,i)=>['control','risk'].map((area,j)=>{
  const score=[100,75,100,50,85,100,55,100,70,100,100,90,35,100,65,100][(i+j*3)%16];
  const before=[20,12,16,8,6,15,12,9,16,20,10,8,15,12,6,9][i];
  return {id:i,area,score,before,after:[12,6,8,4,3,10,6,6,12,15,8,4,9,8,3,6][i],state:score===100?0:score<=50?1:2}
 }));
 const labels=['Tamamlanan','Geciken','Devam eden','Toplam eylem'];
 // Rehberdeki olasılık × etki hücrelerinin beş düzeyi.
 const band=n=>n>=20?0:n>=12?1:n>=6?2:n>=3?3:4;
 const tones=['#be0113','#fa2e00','#ffd625','#d0d920','#6dc723'];
 const levels=['A · Çok yüksek','B · Yüksek','C · Orta','D · Düşük','E · Çok düşük'];
 const pct=rateLabel;
 const report=()=>({...overview(people,records,measure,goals,[],summary,sample),...(live||{})});
 const scores=d=>live?live.totals(d.id).program:summarize(unitMeasures(d,records,measure));
 const coverage=p=>p.count?(p.hits+' / '+p.count+' hedefe ulaştı'+(p.total>p.count?' · '+(p.total-p.count)+' eksik':'')):'Veri yok';
 const periodLabel=p=>p==='model'?'Kasım 2026 · Temsili':p+' · Yayımlanan';
 function actionTable(host,rows){
  table(host,['Müdürlük','Plan','Eylem','İlerleme','Durum'],rows.map(r=>[c=>button(c,people[r.id].name,()=>{dialog.close();go('org',r.id,session?'Birim planları':'Genel bakış')}),r.area==='risk'?'Risk':'İç kontrol',directory[r.id][r.area],pct(r.score),labels[r.state]]));
 }
 function ringCard(host,label,value,info,i,fn){
  const b=button(host,'',fn,'gauge');b.style.setProperty('--tone',colors[i]);
  const text=box(b,'gaugeText');el(text,'b',label);el(text,'small',info);
  const ring=box(b,'arc');ring.style.setProperty('--amount',Math.min(100,value??0)+'%');el(ring,'strong',pct(value));
 }
 function home(){
  const h=box(root,'hero dashHead');
  el(h,'h1',session?'Çalışma alanım':'Genel bakış');
  if(session&&space==='training'){
   el(h,'span','Eğitim · Oturum ilerlemesi','tag');
   button(h,'Görevlerim →',()=>go('tasks'),'primary');mountWork(true);return;
  }
  el(h,'span','Dönem ve kapsam kartlarda belirtilmiştir','tag');
  button(h,'Yayımlanan sonuçlar →',()=>go('publicActions'));
  if(session){button(h,'Görevlerim →',()=>go('tasks'),'primary');mountWork(true)}
  const cards=box(root,'gauges'),data=report(),kpis=data.program;
  ringCard(cards,'Stratejik plan',data.strategy.average,periodLabel(data.period)+' · '+coverage(data.strategy),0,()=>go('goals'));
  ringCard(cards,'Performans',kpis.average,periodLabel(data.period)+' · '+coverage(kpis),1,()=>go('performance'));
  ringCard(cards,'Program bütçe',data.cash,live?live.label+' · '+tlValue(data.spent):'Kasım 2026 · Temsili · '+money(data.spent),2,()=>go('program'));
  for(const [i,key] of ['control','risk'].entries()){
   const a=data.actions[key];
   ringCard(cards,i?'Risk kontrolü':'İç kontrol',a.average,(a.month||'2026 · Temsili')+' · '+a.count+' eylem',3+i,()=>go('publicActions',null,key));
  }
  const grid=box(root,'dashboard'),a=box(grid,'sheet trend'),head=box(a,'dashHead');
  if(live){
   el(head,'h2','Aylık izleme · Yayımlanan sonuçlar');
   periodPicker(head);monthlyPerformance(a);
  }else{
  el(head,'h2','Tam hedefe ulaşanların payı · Temsili 2026');
  picker(head,'',[[11,'Yıl başından'],[6,'Son 6 ay'],[3,'Son 3 ay']],span,v=>{span=+v;render()}).setAttribute('aria-label','Grafik dönemi');
  const legend=box(a,'legend');el(legend,'span','Gerçekleşme');el(legend,'span','Hedef');
  const values=[...[3,6,5,8,7,10,9,12,11,13].map(n=>Math.round(100*n/48)),kpis.count?100*kpis.hits/kpis.count:null].slice(-span);
  const targets=[10,12,15,18,20,22,24,26,29,31,33].slice(-span);
  const max=100;
  const months='Oca Şub Mar Nis May Haz Tem Ağu Eyl Eki Kas'.split(' ').slice(-span);
  const point=(n,i)=>[38+500*i/(span-1),217-n*200/max];
  const path=arr=>arr.map((n,i)=>(i?'L':'M')+point(n,i).join(' ')).join(' ');
  const chart=button(a,'',()=>{panel('Aylık performans · Eğitim örneği');table(dialog,['Ay','Gerçekleşme','Hedef'],months.map((m,i)=>[m,pct(values[i]),pct(targets[i])]))},'plot');
  chart.setAttribute('aria-label','Aylık performans değerlerini aç');
  chart.innerHTML=`<svg viewBox="0 0 560 252"><defs><linearGradient id="wash" x2="0" y2="1"><stop stop-color="#9485ff" stop-opacity=".57"/><stop offset="1" stop-color="#9485ff" stop-opacity=".035"/></linearGradient></defs>
  ${[0,max/4,max/2,3*max/4,max].map(n=>'<path d="M38 '+(217-n*200/max)+'h500" stroke="#e9ebf6"/><text y="'+(222-n*200/max)+'">'+String(n).replace('.',',')+'</text>').join('')}
  <path d="${path(values)} V217 H38Z" fill="url(#wash)"/><path d="${path(values)}" stroke="#8374ed" stroke-width="3.5" fill="none" stroke-linejoin="round"/>
  <path d="${path(values.map((_,i)=>targets[i]))}" stroke="#20b6ae" stroke-dasharray="6 5" stroke-width="2.5" fill="none"/>
  ${values.map((v,i)=>'<circle cx="'+point(v,i)[0]+'" cy="'+point(v,i)[1]+'" r="4.5" fill="white" stroke="#8374ed" stroke-width="2.5"><title>'+months[i]+' · '+pct(v)+'</title></circle><text text-anchor="middle" x="'+point(v,i)[0]+'" y="244">'+months[i]+'</text>').join('')}</svg>`;
  }
  const tiles=box(grid,'tiles');tiles.setAttribute('aria-label','Temsili eylemler');
  labels.forEach((l,i)=>{
   const rows=sample.filter(r=>i===3||r.state===i);
   const b=button(tiles,'',()=>{panel(l+' · Eğitim örneği');actionTable(dialog,rows)},'tile');
   icon(b,['done','alert','clock','control'][i]);el(b,'strong',rows.length);el(b,'span',l);
   b.insertAdjacentHTML('beforeend','<svg viewBox="0 0 160 36" preserveAspectRatio="none"><path fill="#ffffff20" stroke="#ffffff66" stroke-width="1.5" d="M-4 24 Q20 2 43 18 T90 19 T132 15 T166 8 V40H-4Z"/></svg>');
  });
  riskChart(grid);
  const bar=box(grid,'sheet ranking');el(bar,'h2','Müdürlük bazında performans');el(bar,'small','Ortalama iş ilerlemesi · '+periodLabel(data.period));
  const bars=box(bar,'bars');
  people.forEach(d=>{
   const v=scores(d).average;
   const b=button(bars,'',()=>go('org',d.id,'Hedefler'),'column');b.title=d.name+' · '+pct(v);b.setAttribute('aria-label',b.title);
   const rail=box(b,'rail');box(rail,'ink').style.height=(v??0)+'%';el(b,'span',d.ref.slice(-2));
  });
  const key=el(bar,'small','Müdürlük kodunu seçerek göstergeleri inceleyin.');
  for(const [i,b] of [...bars.children].entries())b.onfocus=b.onmouseenter=()=>key.textContent=people[i].name+' · '+b.title.split(' · ').at(-1);
  const time=box(grid,'sheet timeline');el(time,'h2','Stratejik plan takvimi');el(time,'small','Yıllık hedefler · 2025 – 2029');
  const line=box(time,'years');
  for(let y=2025;y<=2029;y++)button(line,y,()=>{go('annual',null,undefined,{year:y})},y===2026?'current':'');
  const link=box(time,'dashHead');el(link,'b','Aylık izleme');button(link,session?'Onay kutusu →':'Eylem planları →',()=>session?go('monthly',null,'queue'):go('publicActions'));
  el(time,'small','Aralık 2026 verileri için son giriş · 5 Ocak 2027');
 }
 function riskChart(host){
  const a=box(host,'sheet distribution');el(a,'h2','Risk dağılımı');el(a,'small','Kalıntı risk düzeyleri · Eğitim örneği');
  const risks=sample.filter(x=>x.area==='risk'),body=box(a,'riskBody'),ring=button(body,'',()=>go('risk'),'wheel');
  const inside=box(ring,'inside');el(inside,'strong',risks.length);el(inside,'span','Risk');
  let from=0;const pieces=[],key=box(body,'keys');
  levels.forEach((l,i)=>{
   const count=risks.filter(x=>band(x.after)===i).length,end=from+count*360/risks.length;
   const tone=tones[i];
   if(!count){const b=el(key,'span',l,'key');b.style.setProperty('--tone',tone);el(b,'strong','0');return}
   if(count)pieces.push(tone+' '+from+'deg '+(end-2)+'deg, white '+(end-2)+'deg '+end+'deg');
   from=end;
   const b=button(key,l,()=>{go('risk',null,undefined,{filter:i})},'key');b.style.setProperty('--tone',tone);el(b,'strong',count);
  });ring.style.background='conic-gradient('+pieces.join(',')+')';
 }
 function performanceDetails(root,showSample){
   const inYear=e=>session||String(e.period).startsWith(year+'-');
   const matching=summary.filter(r=>inYear(r)&&['plan','process'].includes(r.area));
   const activeMonthly=matching.length>0;
   const current=session?live:periodSummary({...registry,events:(registry.events||[]).filter(e=>
    e.action==='publish'&&inYear(e)||e.action==='plan'&&String(e.period)===String(year))},goals,period);
   if(current){
    const c=box(root);
    el(c,'h2','Performans gerçekleşmeleri');
    periodPicker(box(c,'planTools'),current);monthlyPerformance(c,null,current);
    return;
   }
   if(showSample){
    const data=session?report():overview(people,records,measure,goals,[],summary,sample);
    stats(root,[['İş ilerlemesi',pct(data.program.average),'Kasım 2026 · Temsili'],['Göstergeler',data.program.count+' / '+data.program.total,coverage(data.program)],['Hedefe ulaşan',String(data.program.hits),'Kasım 2026 · Temsili']]);
    const acts=disclosure(root,'Müdürlüklerin program faaliyetleri');
    for(const d of people){
     el(acts,'h3',d.name);el(acts,'p',activity(d));
     if(manager)button(acts,'Faaliyetleri düzenle',()=>openText('act'+d.id+'-0'),'plain');
    }
   }
   if(activeMonthly){

    const card=box(root),tools=box(card,'tabs'),list=box(card,'');
    el(card,'h2','Yayımlanan aylık sonuçlar');
    el(card,'p','Aylık sonuçlar, yayımlanan göstergelerden kaçının hedefe ulaştığını gösterir.');
    const rows=matching;
    const areas=[['plan','Performans programı'],['process','Süreç göstergeleri']].filter(([k])=>rows.some(r=>r.area===k));
    const area=picker(tools,'Alan',areas,areas.some(([k])=>k===tab)?tab:areas[0][0],periods);
    const month=picker(tools,'Dönem',[],'',paint);
    function periods(){
     month.replaceChildren(...[...new Set(rows.filter(r=>r.area===area.value).map(r=>r.period))].sort().reverse().map(v=>new Option(v,v)));paint()
    }
    function paint(){
     list.replaceChildren();table(list,['Müdürlük','Hedefine ulaşan / yayımlanan','Tam hedefe ulaşanların payı'],rows.filter(r=>r.area===area.value&&r.period===month.value).map(r=>[c=>button(c,people[r.unit].name,()=>go('org',r.unit,'Hedefler')),r.hits+' / '+r.published,c=>meter(c,people[r.unit].name,100*r.hits/r.published,pct(100*r.hits/r.published))]));
    }
    periods();
   }
   if(!showSample)return;
   const units=box(root);el(units,'h2','Kasım 2026 · Temsili birim hedefleri');
   table(units,['Müdürlük','İş ilerlemesi','Tam hedefe ulaşan','Gösterge sayısı'],people.map(d=>{
    const p=session?scores(d):summarize(unitMeasures(d,records,measure));
    return [c=>button(c,d.name,()=>go('org',d.id,'Hedefler')),rateCell(p.average,'physical'),coverage(p),p.total];
   }));
 }
 function extra(){
  if(view==='annual'){
   heading('STRATEJİK PLAN',year+' hedefleri','Performans programı · Planlanan değerler');
   table(box(root),['Kod','Hedef','Gösterge',year],goals.map(g=>[g.code,c=>button(c,g.title,()=>{go('catalog',null,undefined,{track:g.code})}),g.kpi,fmt(g.annual[year])+' '+g.unit]));
  }
  if(view==='performance'){
   heading('PERFORMANS PROGRAMI','Birim performansı','İş ilerlemesi, ölçülen göstergelerin hedefe ulaşma yüzdelerinin ortalamasıdır. Tam hedefe ulaşan gösterge sayısı ayrıca verilir.');
   planner();
   performanceDetails(root,true);
  }
  if(view==='risk'){
   if(session&&enabled)button(root,'Risk analizine geç →',()=>go('riskEntry'),'primary');
   heading('RİSK YÖNETİMİ','Risk haritası','Eğitim örneği · Risk puanı, olasılık ile etkinin çarpımıdır. Renkler A–E düzeylerini gösterir.');
   const wrap=box(root,'two');const card=box(wrap);el(card,'h2','Doğal ve kalıntı risk');
   const risks=sample.filter(r=>r.area==='risk');
   levels.forEach((l,i)=>{const counts=['before','after'].map(k=>risks.filter(r=>band(r[k])===i).length);meter(card,l,100*counts[1]/risks.length,counts.join(' → '))});
   riskChart(wrap);
   card.querySelectorAll('progress').forEach((bar,i)=>bar.style.setProperty('--tone',tones[i]));card.classList.add('riskMeters');
   const matrix=box(root,'block riskGrid');el(matrix,'h2','Kalıntı risk matrisi');
   el(matrix,'small','Satırlar olasılığı, sütunlar etkiyi gösterir. Hücrelerde risk sayısı yer alır.');
   const likelihood=[3,2,2,2,1,2,3,2,4,3,2,2,3,2,1,3];
   const levelNames=['Çok düşük','Düşük','Orta','Yüksek','Çok yüksek'],odds=['Çok zayıf olasılık','Zayıf olasılık','Olası','Yüksek olasılık','Neredeyse kesin'];
   table(matrix,['Olasılık ↑ / Etki →',...levelNames.map((name,i)=>(i+1)+' · '+name)],[5,4,3,2,1].map(y=>[y+' · '+odds[y-1],...[1,2,3,4,5].map(x=>c=>{
    const subset=risks.filter(r=>likelihood[r.id]===y&&r.after===x*y);
    const b=button(c,subset.length||'–',()=>{panel('Olasılık '+y+' · Etki '+x+' · Puan '+(x*y));actionTable(dialog,subset)},'riskSquare level'+band(x*y));b.disabled=!subset.length;b.style.setProperty('--tone',tones[band(x*y)]);b.title=levels[band(x*y)]+' · '+(x*y)+' puan';b.setAttribute('aria-label',odds[y-1]+', etki '+levelNames[x-1]+', '+b.title+', '+subset.length+' risk');
   })]));
   const legend=box(matrix,'riskLegend');
   for(let i=4;i>=0;i--){const item=el(legend,'span',levels[i]);item.style.setProperty('--tone',tones[i])}
   const list=box(root),tabs=box(list,'tabs');
   picker(tabs,'Kalıntı risk',[['','Tümü'],...levels.map((l,i)=>[i,l])],filter,x=>{filter=x===''?'':+x;render()});
   if(session)button(tabs,'Aylık ilerleme →',()=>go('monthly',null,'risk'));
   table(list,['Müdürlük','Süreç / risk olayı','Doğal','Kalıntı','Kontrol eylemi','İlerleme'],risks.filter(r=>filter===''||band(r.after)===filter).map(r=>[people[r.id].name,sourceProcesses[r.id*5].data.name+' faaliyetinde uygunluk eşiğinin altına düşülmesi',r.before,r.after+' · '+levels[band(r.after)],directory[r.id].risk,pct(r.score)]));
  }
  if(!session&&['control','risk'].includes(view)){
   const published=summary.filter(r=>r.area===view);
   const label=view==='risk'?'Risk kontrol eylemleri':'İç kontrol uyum eylemleri';
   const boxTop=box(root);button(boxTop,label+' · Yayımlanan sonuçlara git →',()=>go('publicActions',null,view));
   if(published.length)el(boxTop,'small','Son yayımlanan dönem · '+published.map(r=>r.period).sort().at(-1));
  }
  if(view==='control'){
   heading('KAMU İÇ KONTROL STANDARTLARI',session?'Şart kataloğu':'İç kontrol','5 bileşen · 18 standart · 79 genel şart');
   const cards=box(root,'gauges'),card=box(root),controls=box(card,'tabs'),rows=Object.entries(rules),names={KOS:'Kontrol ortamı',RDS:'Risk değerlendirme',KFS:'Kontrol faaliyetleri','BİS':'Bilgi ve iletişim','İS':'İzleme'};
   const group=picker(controls,'Bileşen',[['','Tümü'],...Object.entries(names)],assignment?.part||'',()=>paint());
   const search=el(controls,'input');search.type='search';search.placeholder='Şart kodu veya metni';search.oninput=()=>paint();
   const localNotes=session&&!enabled;
   if(localNotes){
     el(card,'small','Kişisel çalışma taslağı · 0–4 ölçüt ve A–D kanıt puanı. Sol üstteki yenileme simgesi notları korur. Oturumu kapatmak veya tarayıcıyı tamamen yenilemek notları siler. Önce taslağınızı indirin.');
    button(controls,'Taslağı indir',()=>{
     const a=el(card,'a');a.download='ic-kontrol-taslagi.json';a.href=URL.createObjectURL(new Blob([JSON.stringify(draft,null,2)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);a.remove()
    });
    button(controls,'Aylık izleme →',()=>go('monthly',null,'control'));
   }
   const list=box(card,'standards');
   function gauges(){
    cards.replaceChildren();
    Object.entries(names).forEach(([key,name],i)=>{
     const all=rows.filter(([k])=>k.startsWith(key+' ')),n=all.filter(([k])=>draft[k]?.score&&draft[k]?.proof&&draft[k]?.text?.trim()).length;
     ringCard(cards,name,localNotes?100*n/all.length:100*all.length/rows.length,localNotes?n+' / '+all.length+' tamamlandı':all.length+' şart · pay',i,()=>{group.value=key;search.value='';paint()});
    });
   }
   function paint(){
    list.replaceChildren();const selected=rows.filter(([k,t])=>k.startsWith(group.value)&&(k+' '+t).toLocaleLowerCase('tr').includes(search.value.toLocaleLowerCase('tr')));
    if(!selected.length)el(list,'p','Eşleşen şart yok.');
    else table(list,['Kod','Genel şart',...(localNotes?['Mevcut durum','Ölçüt','Kanıt']:[])],selected.map(([k,t])=>{
     if(!session)return [k,t];
     if(enabled)return [k,c=>{c.append(t);if(manager||k.startsWith(assignment?.part+' '))button(c,space==='training'&&workAccess.controlLead?'Grup takibi →':'Değerlendir →',()=>go('controlEntry',null,undefined,{track:k}),'plain')}];
     const data=draft[k]??={};
     return [k,t,c=>{const f=el(c,'textarea');f.setAttribute('aria-label',k+' mevcut durum');f.value=data.text||'';f.oninput=()=>{data.text=f.value;gauges()}},
     ...[['score','01234'],['proof','ABCD']].map(([field,values])=>c=>picker(c,'',[['','—'],...[...values].map(v=>[v,v])],data[field]||'',v=>{data[field]=v;gauges()}).setAttribute('aria-label',k+' '+field))];
    }));
   }
   gauges();paint();
   if(session&&enabled)return;
   const actions=box(root);el(actions,'h2','Uyum eylemleri · Eğitim örneği');actionTable(actions,sample.filter(r=>r.area==='control'));
  }
 }
 function currentChart(){return institution.chart}
 function chartStamp(host){
  const v=institution.chartVersion;
  el(host,'small','OŞ-STR · '+versionText(v),'recordStamp');
 }
 function versionText(v){
  return 'Revizyon No. '+String(v.revision).padStart(2,'0')+' · Son güncelleme '+date(v.recorded_at)+(v.first_published?' · İlk yayın '+date(v.first_published):'');
 }
 function accepted(row,current){
  if(bridge!==current)return;
  if(row.approved){
   publications=[...publications.filter(r=>r.unit_no!==row.unit_no||r.kind!==row.kind),row];
   merge();
   if(row.kind==='chart'||row.kind==='general')current.refreshTeams?.();
  }
  dirty=false;render();
  const msg=row.approved?'Yayımlandı. Önceki sürüm revizyon arşivinde saklanıyor.':'Taslak kaydedildi. Kamuya açık sürüm değişmedi.';
  el(notice,'p',msg,'block').setAttribute('role','status');
 }
 async function openChart(focusUnit=null,archive=false){
  if(!manager||!session||editing||failed)return;
  const current=bridge,version=institution.chartVersion;
  panel(archive?'Şema revizyon arşivi':'Şemayı düzenle');
  const load=el(dialog,'p','Şema kayıtları yükleniyor…');
  let old=[];
  try{
   old=await request('/rest/v1/str_bulletins?select=*&slug=eq.'+orgSlug+'&order=revision.desc',{token:session});
  }catch{
   if(load.isConnected)load.textContent='Eski şema sürümleri alınamadı. Sayfayı yenileyip tekrar deneyin.';
   return;
  }
  if(current!==bridge||!load.isConnected||!dialog.open)return;
  load.remove();
  const legacy=institution.legacyCharts(old.filter(r=>r.slug===orgSlug));
  const c=currentChart();
  revisionPanel({dialog,request,token:session,unit:-1,kind:'chart',title:'Organizasyon şeması',ref:'OŞ-STR',archive,
   baseline:version.data,baseRevision:version.revision,baseDate:version.first_published||firstDay,baseRecorded:version.recorded_at,legacy,
   edit:(host,data,change)=>editTree(host,data,change,focusUnit,c.units.length),
   preview:previewTree,validate:validateChart,prepare:(data,last)=>restoredTree(data,last,c),
   mark:v=>{if(current===bridge)dirty=v},commit:r=>accepted(r,current)});
 }
 function openRecord(d,kind,archive=false){
  if(!manager||!session||editing||failed)return;
  const current=bridge,v=d.versions[kind],title=types[kind][1];
  panel(archive?title+' · Revizyon arşivi':types[kind][2]);
  revisionPanel({dialog,request,token:session,unit:d.id,kind,title:unitLabel(d)+' · '+title,
   ref:reference(d,kind),baseline:v.data,baseRevision:v.revision,baseDate:v.first_published||firstDay,baseRecorded:v.recorded_at,
   archive,legacy:institution.legacyDocs(d,kind),teams:d.docs.structure.teams,
   edit:(host,data,change)=>editDoc(host,data,change,kind,d),preview:(host,data)=>previewDoc(host,data,kind,d),
   validate:data=>checkDocument(data,kind,d,institution.units),
   mark:v=>{if(current===bridge)dirty=v},commit:r=>accepted(r,current)});
 }
 function org(){
  heading('KURUMSAL YAPI','Organizasyon şeması','Görevleri, hizmetleri ve göstergeleri incelemek için bir müdürlük seçin.');
  chartStamp(root);
  const chart=currentChart(),groups=orgGroups(chart).filter(g=>g.id!==-1);
  const head=box(root,'chief');el(head,'b',chart.mayor);
  if(chart.mayorName)el(head,'span',chart.mayorName);
  const columns=box(root,'treegrid orgGrid'+(groups.length>3?' orgMany':''));
  columns.style.setProperty('--org-columns',Math.max(1,Math.min(3,groups.length)));
  if(!groups.length)columns.hidden=true;
  function link(col,id){
   const d=institution.units[id],b=button(col,d.name,()=>go('org',id),'unitLink');
   b.dataset.unit=id;
   el(b,'small',d.ref+'  ↗');
   if(d.director)el(b,'span',d.director,'officerName');
   el(b,'small',versionText(d.versions.general));
  }
  for(const g of groups){
   const col=box(columns);
   el(col,'small',g.title,'kicker');el(col,'h3',g.name);
   if(g.person)el(col,'p',g.person,'orgPerson');
   const active=g.units.filter(i=>chart.units[i].active);
   if(!active.length)el(col,'p','Bağlı müdürlük yok.','muted');
   active.forEach(id=>link(col,id));
  }
  const direct=chart.order.filter(i=>chart.parents[i]===-1&&chart.units[i].active);
  if(direct.length){
   const card=box(root,'block directOffices');
   el(card,'h2','Doğrudan başkanlığa bağlı birimler');
   const grid=box(card,'directLinks');
   direct.forEach(id=>link(grid,id));
  }
 }
 function budget(parent,d){
  const held=d.id===0?9400000:0;
  const remaining=d.budget-d.spent;
  const work=unitAttainment(d,records,measure),cash=attainment(d.spent,d.budget);
  const pair=box(parent,'two');
  el(parent,'small','İş ilerlemesi ölçülen birim hedeflerinin eşit ağırlıklı ortalamasıdır.');
  meter(pair,'İş ilerlemesi · 3 birim hedefi',work??0,rateLabel(work));
  pair.firstChild.classList.add('physical','rateLine');
  meter(pair,'Bütçe kullanımı · 2026',cash??0,rateLabel(cash));
  pair.lastChild.classList.add('financial','rateLine');
  el(parent,'p','Bakiye '+money(remaining)+(held?' · Sözleşmeye bağlı '+money(held)+' · Serbest '+money(remaining-held)+' (B-08)':''));
 }
 const tl=cents=>(cents/100).toLocaleString('tr-TR',{minimumFractionDigits:2,maximumFractionDigits:2});
 function expenses(parent,d){
  const area=box(parent,'expense');
  el(area,'h3','Harcama dağılımı · Ocak–Kasım 2026');
  documentRef(area,d,'BÜT');
  el(area,'p','Temsili eğitim verisi. Paylar, müdürlüğün toplam harcaması üzerinden hesaplanmıştır.','muted');
  const rows=breakdown(d).map(({title,cents,share})=>[title,tl(cents),cell=>{
   if(share===null){cell.textContent='—';return}
   const meter=el(cell,'progress');meter.max=100;meter.value=share;meter.setAttribute('aria-label',title);
   el(cell,'span','%'+share);
  }]);
  rows.push(['Toplam',tl(Math.round(d.spent*100)),d.spent?'%100':'—']);
  table(area,['Gider türü','Tutar (TL)','Pay'],rows);
 }
 function serviceStandards(d){
  const card=box(root,'block serviceStandards');
  el(card,'div','TBB STR Belediye Başkanlığı · '+unitLabel(d),'kicker');
  el(card,'h2','Hizmet Standartları Tablosu');documentRef(card,d,'HST');
  el(card,'p','Eğitim örneği · Süreler TBB STR için belirlenen temsili hizmet taahhütleridir. Başvuru ve iletişim bilgileri ders amaçlıdır.');
  if(d.id!==0)el(card,'small','Bu örnek tablo seçili hizmetleri kapsar.');
  if(d.docs.services.rows.length)table(card,['Sıra no','Hizmetin adı','Başvuruda istenen belgeler','Hizmetin tamamlanma süresi (en geç)'],d.docs.services.rows.map((row,i)=>[i+1,...row]));
  else el(card,'p','Bu birime ait hizmet standardı henüz yayımlanmadı.');
  if(d.docs.services.note)el(card,'p',d.docs.services.note,'docText');
  el(card,'p','Listede bulunmayan bir belge istenirse, eksiksiz başvuruya rağmen hizmet süresinde tamamlanmazsa veya bir hizmetin tabloda yer almadığını tespit ederseniz aşağıdaki ilk ya da ikinci müracaat yerine başvurabilirsiniz. Olumsuz sonuçların gerekçesi ve varsa itiraz mercii ile süresi bildirilir.');
  const c=contact(d),pair=box(card,'two');
  const parent=superior(currentChart(),d.id),direct=parent.id===-1;
  const parentRole=direct?parent.name:'Belediye Başkan Yardımcısı · '+parent.name;
  for(const [title,name,role,address,phone,fax,mail] of [
   ['İlk müracaat yeri',c.director||'İsim belirtilmedi',managerLabel(d),'B Blok, Kat 2',c.phone,2100+d.id,c.mail],
   ['İkinci müracaat yeri',parent.person||'İsim belirtilmedi',parentRole,'A Blok, Kat 1','Dahili '+(1001+parent.id),2001+parent.id,(direct?'baskan':'baskan.yardimcisi'+(parent.id+1))+'@tbbstr.example.org']
  ]){
   const col=box(pair);el(col,'h3',title);el(col,'strong',name);
   el(col,'address',[role,'Belediye Meydanı No. 1, '+address+', STR','Telefon · '+phone,'Faks · Dahili '+fax,mail].join('\n'));
  }
  chartStamp(card);
  const link=el(card,'a','Kamu Hizmetlerinin Sunumunda Uyulacak Usul ve Esaslara İlişkin Yönetmelik · Madde 6 ve 12, Ek 2 ve Ek 3');
  link.href='https://www.resmigazete.gov.tr/eskiler/2009/07/20090731-1.htm';link.target='_blank';link.rel='noopener noreferrer';
 }
 function rosterPanel(d,team,staff,focus=-1){
  panel(team+' Şefliği');
  el(dialog,'small',unitLabel(d)+' · '+staff.length+' kişi · Kurgu personel ve temsili iş iletişim bilgileri','recordStamp');
  if(!staff.length){el(dialog,'p','Bu şeflik için henüz personel kaydı yayımlanmadı.');return}
  el(dialog,'p','Görev tanımını incelemek için personelin adına tıklayın.');
  const group=box(dialog,'teamRoster');
  for(const [j,p] of staff.entries()){
   const detail=el(group,'details'),head=el(detail,'summary');
   el(head,'strong',p.person);
   el(head,'span',[p.role,p.profession].filter(Boolean).join(' · '));
   el(head,'small',p.role==='Şef'?team+' Şefliği':p.unit);
   el(head,'span','İş telefonu · '+p.phone);
   el(head,'span',p.mail);
   const duty=box(detail,'jobDescription');
   el(duty,'strong','Görev tanımı');
   el(duty,'small',p.ref+' · '+versionText(d.versions.staff),'recordStamp');
   el(duty,'p',p.task);
   for(const [k,v] of [['Kontrol sorumluluğu',p.control],['Hazırladığı kayıtlar',p.record],['Bağlı olduğu yönetici',p.supervisor]]){
    el(duty,'b',k);el(duty,'p',v);
   }
   if(j===focus)detail.open=true;
  }
  dialog.scrollTop=0;
  if(focus>=0)group.children[focus].scrollIntoView({block:'nearest'});
 }
 function profile(d){
  const sourcePage=trail.findLast(r=>r.view!=='org'||r.unitId==null)?.view;
  button(root,'← Tüm müdürlükler',()=>go(sourcePage==='org'?'org':session?'units':'directory'));
  const parent=superior(currentChart(),d.id),isBase=d.id<directory.length;
  const {general,regulation,duties,structure,staff}=d.docs;
  heading(d.ref+'   /   '+parent.name+(parent.person?' · '+parent.person:''),unitLabel(d),'');
  documentRef(root,d,'MD');
  if(editing&&manager&&isBase)return editor(d);
  const linked=records.filter(r=>r.data.units.includes(d.key));
  const goalList=goals.filter(g=>g.owner===d.id||g.partners?.includes(d.id)||linked.some(r=>r.data.targets.includes(g.code)));
  if(!isBase){
   stats(root,[['Bağlı olduğu makam',parent.name,d.ref],['Alt birim',structure.teams.length+' şeflik',staff.members.length+' personel kaydı'],['Süreçler',linked.length+' süreç',goalList.length+' stratejik hedef']]);
  }else if(live){
   const data=live.totals(d.id);
   stats(root,[['Dönem planı',tlValue(data.budget),live.label],['Bütçe kullanımı',rateLabel(data.cash),tlValue(data.spent)],['İş ilerlemesi',rateLabel(data.program.average),live.period+' · '+coverage(data.program)],['Stratejik plan',goalList.length+' hedef',linked.length+' bağlı süreç']]);
  }else stats(root,[['Ödenek',money(d.budget),'2026 · Temsili'],['Bütçe kullanımı',rateLabel(attainment(d.spent,d.budget)),money(d.spent)],['İş ilerlemesi',rateLabel(unitAttainment(d,records,measure)),'Kasım 2026 · '+coverage(scores(d))],['Stratejik plan',goalList.length+' hedef',linked.length+' bağlı süreç']]);
  const tabs=box(root,'tabs');
  for(const label of profileTabs(!!session,manager)){
   button(tabs,label,()=>go('org',d.id,label),label===tab?'chosen':'plain');
  }
  const selected=Object.keys(types).find(k=>types[k][3]===tab);
  if(manager&&selected&&!failed){
   const bar=box(root,'orgActions docActions');
   button(bar,types[selected][2],()=>openRecord(d,selected),'primary').setAttribute('aria-haspopup','dialog');
   button(bar,'Sürümleri karşılaştır',()=>openRecord(d,selected,true)).setAttribute('aria-haspopup','dialog');
   if(selected==='duties')button(bar,'Şeflik görevlerini düzenle',()=>openRecord(d,'structure'));
  }
  if(tab==='Genel bakış'){
   contactCard(root,d);documentRef(root.lastElementChild,d,'İLT');
   if(general.bio){
    const bio=box(root);
    el(bio,'h2',(d.id===0&&d.director==='Selin Yalın'?'Kurgu özgeçmiş':'Özgeçmiş')+(d.director?' · '+d.director:''));documentRef(bio,d,'ÖZ');
    el(bio,'p',general.bio,'docText');
   }
   const card=box(root);el(card,'h2','Görev alanı');documentRef(card,d,'GA');
   el(card,'p',general.mission||'Görev alanı henüz yayımlanmadı.','docText');
   if(isBase){
    if(live)monthlyBudget(card,d.id);else{budget(card,d);expenses(card,d)}
    if(session){el(card,'h3','Atölye incelemesi');el(card,'p',d.evidence)}
    unitPerformance(card,d);
   }
  }
  if(tab==='Alt organizasyon'){
   const card=box(root);el(card,'h2',d.kind==='office'?'Birim organizasyon şeması':'Müdürlük organizasyon şeması');
   documentRef(card,d,'OŞ');
   el(card,'h3',managerLabel(d),'fenBoss');
   const branches=structure.teams;
   el(card,'p',branches.length?'Şeflik adını seçerek ekibe, alt birim adını seçerek görev ayrıntısına ulaşabilirsiniz.':'Henüz bir alt birim yayımlanmadı.','muted');
   const tree=box(card,'fenTree');
   tree.style.gridTemplateColumns='repeat('+Math.max(1,Math.min(4,branches.length))+',minmax(0,1fr))';
   for(const team of branches){
    const members=staff.members.filter(p=>p.team===team.id);
    const branch=el(tree,'article');
    const open=button(branch,team.name+' Şefliği',()=>rosterPanel(d,team.name,members),'staffTeam');
    open.setAttribute('aria-haspopup','dialog');
    el(open,'small',members.length?members.length+' kişi · Ekibi gör →':'Personel listesi →');
    for(const [unit,role,description,record] of team.roles){
     const idx=members.findIndex(p=>p.unit===unit);
     const item=el(branch,'section');
     const link=button(item,unit,()=>{
      if(idx>=0)return rosterPanel(d,team.name,members,idx);
      panel(unit);el(dialog,'h3',role);el(dialog,'p',description);el(dialog,'p',record,'muted');
      button(dialog,'Şeflik personeli',()=>{dialog.close();rosterPanel(d,team.name,members)});
     },'staffUnit');
     link.setAttribute('aria-haspopup','dialog');el(link,'small',role);
     if(idx>=0)el(link,'span',members[idx].person+' ↗');
    }
   }
   button(card,'Görev ve sorumlulukları incele',()=>go('org',d.id,'Görevler'));
  }
  if(tab==='Personel'){
   const card=box(root);el(card,'h2','Personel ve görev kartları');documentRef(card,d,'PRS');
   if(!staff.members.length)el(card,'p','Henüz personel kaydı yayımlanmadı.');
   for(const team of structure.teams){
    const members=staff.members.filter(p=>p.team===team.id);
    if(!members.length)continue;
    el(card,'h3',team.name+' Şefliği');
    table(card,['Personel ve görev tanımı','Görev','Meslek','İş telefonu','İş e-postası'],members.map((p,i)=>[
     c=>button(c,p.person,()=>rosterPanel(d,team.name,members,i)),p.role,p.profession||'—',p.phone||'—',p.mail||'—']));
   }
  }
  if(tab==='Görevler'){
   const card=box(root);el(card,'h2',managerLabel(d));documentRef(card,d,'GT');
   el(card,'p',duties.manager||'Yönetici görev tanımı henüz yayımlanmadı.','docText');
   if(duties.role){el(card,'h3',duties.role);el(card,'p',duties.duty,'docText')}
   if(structure.teams.length)documentRef(card,d,'OŞ');
   for(const [i,t] of structure.teams.entries()){
    el(card,'h3',(i+1)+' · '+t.name+' Şefliği');el(card,'p',t.description,'docText');
    if(t.roles.length)table(card,['Alt birim','Pozisyon','Görev ve kontrol','Dayanak kayıt'],t.roles);
   }
   if(session&&d.sensitive){el(card,'h3','Hassas görev önlemi');el(card,'p',d.sensitive)}
   if(linked.length)table(card,['Süreç','Birimin faaliyetleri'],linked.map(({data:p})=>{
    const steps=sequence(p).filter(n=>n.k===1&&n.unit===d.key);
    const correction=n=>p.edges.some(e=>e.b===n.id&&e.label==='Hayır');
    const normal=steps.filter(n=>!correction(n)).map(n=>n.label).join(' → ');
    const fixes=steps.filter(correction).map(n=>n.label);
    return [p.name,[normal,fixes.length?'Düzeltme gerektiğinde '+fixes.join(' / '):''].filter(Boolean).join(' · ')];
   }));
  }
  if(tab==='Yönetmelik'){
   const card=box(root);el(card,'h2',d.id===16?'İç denetim yönergesi':'Görev ve çalışma yönetmeliği');documentRef(card,d,'YÖN');
   if(!regulation.articles.length)el(card,'p','Henüz bir metin yayımlanmadı.');
   else el(card,'p','TBB STR Belediyesi · Eğitim örneği','muted');
   for(const [i,[name,text]] of regulation.articles.entries()){
    el(card,'h3','Madde '+(i+1)+' · '+name);el(card,'p',text,'docText');
   }
  }
  if(tab==='Hizmet standartları')serviceStandards(d);
  if(tab==='Hedefler'){
   const summary=box(root);
   if(isBase)unitPerformance(summary,d);
   if(session&&isBase)button(summary,'Aylık göstergeleri aç',()=>go('monthly',d.id,'plan'));
   if(goalList.length)goalTable(box(root),goalList);else el(summary,'p','Henüz bu birime bağlı stratejik hedef yok.');
  }
  if(tab==='Süreçler'){
   documentRef(root,d,'SÜL');
   if(!linked.length)el(root,'p','Bu birimle ilişkilendirilmiş bir süreç bulunmuyor.','block');
   for(const r of linked)service(root,r,d.key);
  }
  if(tab==='Kontrol listeleri'){
   const host=el(root,'div','Kontrol listeleri yükleniyor…','unitCheckHost');
   const context={unit:d,label:unitLabel(d),linked,space:session?space:'public',
    memory:session?bridge.checklists:bridge.publicPicks};
   import('./checklists.js?v=route66').then(({showChecklists})=>{
    if(!host.isConnected)return;
    host.replaceChildren();
    showChecklists(host,context);
   }).catch(()=>{host.textContent='Kontrol listeleri yüklenemedi. Sayfayı yenileyin.'});
  }
  if(tab==='Bütçe'){
   const card=box(root);
   if(!isBase)el(card,'p','Bu birime ait yayımlanmış ödenek veya harcama kaydı bulunmuyor.');
   else if(live){periodPicker(box(card,'planTools'));monthlyBudget(card,d.id)}
   else{budget(card,d);expenses(card,d);programRows(card,[d]);goalBudget(box(root),[d])}
   if(session&&isBase)button(card,'Bütçe gerçekleşmelerine git',()=>go('budgetEntry',d.id));
  }
  if(tab==='Belgeler'||(manager&&tab==='Revizyon arşivi')){
   const arch=tab==='Revizyon arşivi';
   const card=box(root);el(card,'h2',arch?'Revizyon arşivi':'Belge ve revizyon kaydı');
   el(card,'p',arch?'Yayımlanmış sürüm aşağıda gösterilir. Taslakları ve eski metinleri incelemek, karşılaştırmak veya geri almak için bir kayıt seçin.':'Her belge bağımsız numaralandırılır. Aşağıdaki bağlantılar yayındaki sürümü açar.');
   for(const [kind,[,label,,dest]] of Object.entries(types)){
    const v=d.versions[kind],line=box(card,'recordIndex');
    button(line,label,()=>arch?openRecord(d,kind,true):go('org',d.id,dest));
    el(line,'small',reference(d,kind)+' · '+versionText(v),'recordStamp');
   }
   if(arch){
    const line=box(card,'recordIndex');button(line,'Organizasyon şeması',()=>openChart(d.id,true));chartStamp(line);
   }else{
    for(const r of linked)el(card,'small',r.data.ref+' · '+r.data.name+' · '+revisionInfo(r),'recordStamp');
   }
  }
  if(tab==='Birim planları'&&session){
   if(enabled){
    const risk=box(root);el(risk,'h2','Birim risk kontrol eylem planı');
    el(risk,'small',d.name+' · '+(space==='training'?'Eğitim':'Kurumsal'));
    const body=box(risk,'unitRiskPreview');
    const show=items=>{body.replaceChildren();table(body,['Eylem','Sorumlu','İzleme','Çıktı'],items)};
    show([['Onaylı eylemler yükleniyor…','—','—','—']]);
    bridge.riskBridge.published(d.id).then(rows=>{
     if(!body.isConnected)return;
     const items=rows.flatMap(r=>(r.data.actions||[]).map(a=>[a.text,institution.units[a.unit]?.name||d.name,a.due,a.output]));
     show(items.length?items:[['Bu birimde görüntülenebilir onaylı risk eylemi yok.','—','—','—']]);
    }).catch(()=>{if(body.isConnected)show([['Risk eylemleri yüklenemedi.','—','—','—']])});
    button(risk,'Birim planını aç',()=>go('riskPlan',null,undefined,{riskFocus:{unit:d.id}}));
   }
   if(!isBase){if(!enabled)el(root,'p','Bu birime ait yayımlanmış eylem planı yok.','block');return}
   for(const [title,code,action] of [['Birim iç kontrol uyum planı','İK',d.control],['Birim risk kontrol planı','RK',d.risk]]){
    if(code==='RK'&&enabled)continue;
    const card=box(root);
    el(card,'h2',title);el(card,'small','Eğitim için örnek birim kaydı · İdare planına aktarılmadı.');
    table(card,['Eylem','Sorumlu','İzleme','Çıktı'],[[action,d.role,'Her ayın 5. günü',code==='İK'?'Kontrol tutanağı':'Yeniden kontrol formu']]);
    documentRef(card,d,code);
    button(card,'Aylık ilerlemeyi aç',()=>go('monthly',d.id,code==='İK'?'control':'risk'));
   }
  }
  if(tab==='Yönetim'&&manager&&!failed){
   const card=box(root);el(card,'h2','Birim yönetimi');
   el(card,'p','Bağlı olduğu makam · '+parent.name+(parent.person?' · '+parent.person:''));
   chartStamp(card);
   const actions=box(card,'orgActions docActions');
   button(actions,d.kind==='office'?'Birimi düzenle':'Müdürlüğü düzenle',()=>openRecord(d,'general'),'primary');
   button(actions,'Şemayı düzenle',()=>openChart(d.id)).setAttribute('aria-haspopup','dialog');
   button(actions,'Revizyon arşivi',()=>go('org',d.id,'Revizyon arşivi'));
   if(isBase)button(actions,'Eğitim kayıtlarını düzenle',()=>{editing=true;render()});
   for(const [kind,[,label,edit]] of Object.entries(types)){
    const line=box(card,'recordIndex');
    button(line,edit,()=>openRecord(d,kind));el(line,'small',label+' · '+versionText(d.versions[kind]),'recordStamp');
   }
   for(const row of [...history].reverse().filter(r=>r.unit_no===d.id)){
    const details=disclosure(card,'Eğitim kaydı '+row.revision+' · '+date(row.recorded_at)+(row.approved?' · Onaylı':' · Taslak'));
    for(const [key,label] of fields)el(details,'p',label+' · '+(row.data[key]??'—'));
   }
  }
 }
 function revisionInfo(r){
  return 'Revizyon No. '+String(1+Number(r.revision||0)).padStart(2,'0')+' · Son güncelleme '+date(r.recorded_at||'2026-12-20')+(r.approved===false?' · Taslak':'');
 }
 function documentRef(card,d,type){
  const kind=({MD:'general',İLT:'general',ÖZ:'general',GA:'general',OŞ:'structure',PRS:'staff',GT:'duties',YÖN:'regulation',HST:'services'})[type];
  if(kind&&d.versions){
   const label=type==='MD'?d.ref:type+'-'+d.ref;
   el(card,'small',label+' · '+versionText(d.versions[kind]),'recordStamp');return;
  }
  const info=d.trainingVersion||d;
  if(type==='HG'){el(card,'small','HG-'+d.ref+' · '+revisionInfo({...d,revision:(d.revision||0)+1,recorded_at:Math.max(Date.parse(d.recorded_at||'2026-12-21'),Date.parse('2026-12-21'))}),'recordStamp');return}
  el(card,'small',(type==='MD'?d.ref:type+'-'+d.ref)+' · '+revisionInfo(info),'recordStamp');

 }
 function unitPerformance(parent,d){
  if(live){el(parent,'h3','Birim göstergeleri');periodPicker(box(parent,'planTools'));monthlyPerformance(parent,d.id);return}
  el(parent,'h3','Birim hedefleri · 2026');documentRef(parent,d,'HG');
  const unit=scores(d);
  el(parent,'p','Kasım 2026 · Temsili iş ilerlemesi '+pct(unit.average)+' · '+coverage(unit),'muted');
  table(parent,['Süreç ve gösterge','Hedef','Ölçüm','İlerleme','Durum'],unitMeasures(d,records,measure).map(({k,r,m,value,score})=>{
   const v=value??'—';
   const suffix=' '+k.unit+(k.baseUnit&&k.unit!=='%'?'/'+k.baseUnit:'');
   return [c=>{el(c,'b',r?.data.name||'—');if(r)el(c,'small',r.data.ref+' · '+revisionInfo(r));el(c,'small',m?.name||'Eşleşen ölçüm yok');if(m){const note=disclosure(c,'Ölçüm yöntemi');el(note,'p',k.code+' · '+(k.type==='Sonuç'?'Koşulu sağlayan kayıt sayısı / incelenen ilgili kayıt sayısı × 100. Eğitim örneği 100 gözlem üzerinden hesaplanır.':k.lower?'Toplam işlem süresi / tamamlanan iş miktarı. Düşük süre daha iyidir.':'Dönemde tamamlanan miktarların toplamı.'));el(note,'p','Doğrulama kaydı · '+k.proof)}},
    (k.lower?'≤ ':'≥ ')+fmt(k.target)+suffix,v==='—'?v:fmt(v)+suffix,
    pct(score),score==null?'Veri yok':score===100?'Ulaşıldı':'İzlenmeli'];
  }));
 }
 const fields=[['budget','Eğitim örneği ödeneği (TL)'],['spent','Eğitim örneği harcaması (TL)'],['sensitive','Hassas görev'],['control','Birim uyum eylemi'],['risk','Birim risk eylemi']];
 function editor(d){
  const form=el(root,'form','','block editor');
  el(form,'h2','Eğitim kayıtları');
  const last=history.findLast(r=>r.unit_no===d.id),source=institution.oldUnits[d.id];
  for(const [key,label] of fields){
   const l=el(form,'label',label);
   const input=el(l,['role','name','budget','spent','director','mail','phone','phone2'].includes(key)?'input':'textarea');
   if(['budget','spent'].includes(key)){input.type='number';input.min='0';input.max='99999999999';input.step='0.01'}
   input.name=key;input.value=last?.data[key]??d[key]??'';input.required=true;
   if(key==='mail'){input.type='email';input.maxLength=150}
   if(key==='phone'||key==='phone2'){input.type='tel';input.maxLength=40;input.pattern='.*[0-9].*'}
   if(input.type==='text'||input.type==='textarea')input.maxLength=input.type==='text'?100:1500;
  }
  const msg=el(form,'p');msg.setAttribute('role','status');
  const buttons=box(form,'tabs');
  const draft=el(buttons,'button','Taslağı kaydet');draft.value='draft';
  const publish=el(buttons,'button','Onayla ve yayımla');publish.value='publish';
  button(buttons,'Vazgeç',()=>go('org',d.id,'Yönetim'));
  form.oninput=()=>dirty=true;
  form.onsubmit=async e=>{
   e.preventDefault();
   if(form.inert)return;
   const data=Object.fromEntries(new FormData(form));
   for(const k of Object.keys(data)){
    data[k]=data[k].trim();
    if(!data[k]){msg.textContent='Boş alan bırakmayın.';return}
   }
   for(const k of ['name','director','mail','phone','phone2','teams','role','mission','duty'])data[k]=source[k]||'';
   data.trainingOnly=true;
   data.profileRevision=source.revision||0;
   data.profileDate=source.recorded_at||'2026-12-20';
   for(const key of ['budget','spent'])data[key]=+data[key];
   // Retain the legacy 0..2 code for old clients. The chart revision owns all affiliations.
   const parent=superior(currentChart(),d.id);
   data.branch=parent.id>=0&&parent.id<deputies.length?parent.id:Number(d.branch);
   data.branchLabel=parent.name;
   if(data.spent+(d.id===0?9400000:0)>data.budget){msg.textContent='Harcama ve taahhüt toplamı ödeneği aşamaz.';return}
   const approved=e.submitter?.value==='publish';
   if(approved&&!confirm('Eğitim ödeneği ve harcama tutarı kamuya açılsın mı? Hassas görev ve eylem notları kurum içinde kalır.'))return;
   const body={unit_no:d.id,revision:(last?.revision||0)+1,approved,data};
   const current=bridge;
   form.inert=true;
   try{
    await request('/rest/v1/unit_versions',{method:'POST',token:session,body,prefer:'return=minimal'});
    if(current!==bridge)return;
    history.push({...body,recorded_at:new Date().toISOString()});merge();
    dirty=editing=false;render();notice.textContent=approved?'Yayın güncellendi.':'Taslak kaydedildi.';
   }catch{msg.textContent='Kayıt alınamadı. Sürüm çakışmasını veya bağlantıyı kontrol edin.'}
   finally{form.inert=false}
  };
 }
 function goalTable(parent,list){
  const selected=live?.period||'model',annual=!live;
  if(view!=='goals')el(parent,'h3','Stratejik hedefler · '+periodLabel(selected));
  table(parent,['Hedef ve gösterge',annual?'2026 hedefi':'Dönem hedefi',annual?'Temsili değer':'Yayımlanan','İlerleme','Değerlendirme'],list.map(g=>{
   const r=live?.rows.strategy.find(row=>row.code===g.code);
   const {target,value,score}=live?{target:r?.target,value:r?.actual,score:r?.score}:strategicMeasure(g,[],'model');
   const valueText=v=>v==null?'—':fmt(v)+' '+g.unit;
   return [cell=>{button(cell,g.code+' · '+g.title,()=>{go('catalog',null,undefined,{track:g.code})});el(cell,'small',g.kpi)},
    valueText(target),valueText(value),pct(score),score==null?'Yayımlanmadı':score===100?'Ulaşıldı':'İzlenmeli'];
  }));
 }
 function strategy(){
  const plans=periods(model.published),next=(plans[0]?.start||2025)+5;
  const chosen=plans.find(p=>p.start===refreshState.planStart);
  const start=chosen?.start||2025;
  heading(start+' – '+(start+4),'Stratejik plan', '');
  const controls=box(root,'tabs');
  if(plans.length){
   const select=picker(controls,'Plan dönemi',[...plans.map(p=>p.start),2025].map(y=>[y,y+'–'+(y+4)]),start,v=>{
    if(!canLeave()){select.value=start;return}
    dirty=false;refreshState={planStart:+v};render();
   });
  }
  if(session){
   const gate=box(root,'block strEditor'),bar=box(gate,'seLine');
   const approved=manager?refreshState.approvedPlan:null;
   const actions=[['update','Mevcut planı güncelle'],['new','Yeni plan verilerini gir']];
   for(const [id,label] of actions){
    const btn=button(bar,label,()=>{
     if(!manager||!session||refreshState.approvedPlan!==id||refreshState.activePlan)return;
     refreshState.activePlan=id;render();
    },approved===id?'primary':'plain');
    btn.disabled=approved!==id||!!refreshState.activePlan;
    if(btn.disabled)btn.style.opacity='.55';
   }
   if(manager&&!approved){
    const menu=disclosure(bar,'Yönetici onayı');
    for(const [id,label] of actions)button(menu,label+' · Onay ver',()=>{
     if(!manager||!session||!menu.isConnected||!confirm(label+' işlemi bu sayfa için açılsın mı?'))return;
     refreshState={approvedPlan:id};render();
    });
   }
   if(approved)button(bar,'Girişi kilitle',()=>{
    if(!canLeave())return;
    dirty=false;refreshState={};render();
   });
   el(gate,'small',approved?(approved==='update'?'2025–2029 · Güncelleme onaylandı.':next+'–'+(next+4)+' · Yeni plan girişi onaylandı.'):'Veri girişi için yönetici onayı gerekiyor.');
   if(approved==='new'&&refreshState.activePlan==='new'){
    newPeriod(gate,strategyContext(gate),next,rows=>{
     applyTexts([...model.published.values(),...rows]);refreshState={planStart:next};render();
    });
    return;
   }
   if(approved==='update'&&refreshState.activePlan==='update')planner();
   else if(manager)button(controls,'Rapor al',()=>go('goalReport',null,undefined,{year}));
   else planner();
  }
  if(chosen){showPeriod(root,chosen);return}
  identity(root,read);
  const result=report().strategy;
  el(controls,'strong','Ortalama ilerleme '+pct(result.average)+' · '+coverage(result));
  if(live)periodPicker(controls);
  else el(controls,'small','Kasım 2026 · Temsili sonuçlar');
  if(results.length){
   const archive=disclosure(root,'Önceki çeyrek sonuçları · Arşiv');
   el(archive,'p','Bu eski kayıtlar yeni izleme hesaplarına katılmaz.');
   table(archive,['Dönem','Gösterge','Dönem hedefi','Gerçekleşen'],results.map(r=>[r.report_year+' / '+r.quarter+'. çeyrek',r.code,fmt(r.period_target),fmt(r.realized)]));
  }
  for(const [i,o] of objectives.entries()){
   const card=box(root);el(card,'h2','A'+(i+1)+' · '+o);
   const list=goals.filter(g=>g.code.startsWith('H'+(i+1)+'.'));
   goalTable(card,list);
   const details=disclosure(card,'Yıllık hedef değerleri');
   el(details,'p','2024 başlangıç değerleri ve Kasım 2026 sonuçları eğitim için temsilidir. Hedef ilerlemesi sonuç göstergesinden hesaplanır.');
   table(details,['Kod','Tür','Gösterge','Birim','2024 baz',2025,2026,2027,2028,2029,'Kasım 2026'],list.flatMap(g=>(g.indicators||[{...g,type:'Sonuç'}]).map(m=>[m.code,m.type,m.kpi,m.unit,m.baseline==null?'—':fmt(m.baseline),...Object.values(m.annual).map(v=>fmt(v)),m.value==null?'—':fmt(m.value)])));
  }
 }
 function rateLabel(value){
  return value==null?'—':'%'+fmt(+value.toFixed(1));
 }
 function rateCell(value,type,detail=''){
  return cell=>{
   cell.className='budgetRate '+type;
   const label=type==='physical'?'Hedefe ulaşma':'Bütçe kullanımı';
   cell.dataset.label=label;
   const group=box(cell,'rateLine');
   if(value!=null){
    const bar=el(group,'progress');bar.max=100;bar.value=value;bar.setAttribute('aria-label',label);
   }
   el(group,'strong',rateLabel(value));
   if(detail)el(cell,'small',detail);
  };
 }
 function comparison(parent,headers,rows,kind){
  const host=box(parent,'budgetComparison '+kind);
  table(host,headers,rows);
  for(const row of host.querySelectorAll('tbody tr'))[...row.cells].forEach((cell,i)=>cell.dataset.label=headers[i]);
 }
 function programRows(parent,dirs){
  el(parent,'p','Ocak–Kasım 2026 · İş ilerlemesi, müdürlüğün ölçülen birim hedeflerine ulaşma oranlarının eşit ağırlıklı ortalamasıdır.','muted');
  comparison(parent,['Müdürlük','Program faaliyetleri','Ödenek','Harcama','Bakiye','İş ilerlemesi','Bütçe kullanımı'],dirs.map(d=>[
   c=>button(c,d.name,()=>go('org',d.id)),activity(d),money(d.budget),money(d.spent),money(d.budget-d.spent),
   rateCell(unitAttainment(d,records,measure),'physical'),rateCell(attainment(d.spent,d.budget),'financial')
  ]),'unitComparison');
 }
 function goalBudget(parent,dirs){
  el(parent,'h2',read('allocTitle'));if(manager&&view==='program')button(parent,'Bütçe açıklamalarını düzenle',()=>openText('allocTitle'),'plain');
  el(parent,'p',read('allocation')+(dirs.length===1?' Bütçe tutarları yalnızca bu müdürlüğe aittir.':''),'muted');
  const content=box(parent,'budgetRows');
  el(content,'p','Ocak–Kasım 2026 · Temsili gerçekleşmeler yıllık hedef ve ödenekle karşılaştırılır.','muted');
   comparison(content,['Hedef','Ödenek','Harcama','İş ilerlemesi','Bütçe kullanımı'],allocation(dirs).map(r=>{
    const g=goals.find(g=>g.code===r.code);
    const {target,value,score}=strategicMeasure(g,[],'model');
    const note=value==null||target==null?'Veri yok':fmt(+value)+' / '+fmt(+target)+' '+g.unit+(g.lower?' · en çok':'');
    return [cell=>{button(cell,g.code+' · '+g.title,()=>go('catalog',null,undefined,{track:g.code}));el(cell,'small',g.kpi)},
     money(r.budget),money(r.spent),rateCell(score,'physical',note),rateCell(attainment(r.spent,r.budget),'financial',money(r.budget-r.spent)+' kaldı')];
   }),'goalComparison');
  el(parent,'p','İş ilerlemesi gerçekleşen değerin hedefe oranıdır. Düşük değerin daha iyi olduğu göstergelerde hedef gerçekleşene bölünür. İlerleme %100 ile sınırlıdır. Yeşil çubuğun altında gerçekleşen değer ve hedef, mor çubuğun altında kalan ödenek yer alır.','muted');
 }
 function program(){
  heading('PROGRAM BÜTÇE','Program bütçe','Müdürlüklerin faaliyetleri ve ödenekleri');
  planner();
  if(live){
   const host=box(root);
   periodPicker(box(host,'planTools'));monthlyBudget(host);
   el(host,'p','Oranlar seçili ayın hedef ve harcama planına göre hesaplanır.','muted');
   return
  }
  stats(root,[['Ödenek',money(sum('budget')),'2026'],['Harcama',money(sum('spent')),'30 Kasım'],['Bakiye',money(sum('budget')-sum('spent')),'Taahhütler dâhil'],['Kapasite geliştirme','100 mn TL','2027 · Dağıtılmadı']]);
  const data=report(),card=box(root);el(card,'h2','2026 müdürlükleri');
  el(card,'p','İş ilerlemesi '+pct(data.program.average)+' · Bütçe kullanımı '+pct(data.cash));programRows(card,people);
  goalBudget(box(root),people);
  const next=box(root);el(next,'h2',read('capacity'));
  el(next,'p',read('reserve'));
 }
 function service(parent,r,key){
  const p=r.data,details=disclosure(parent,p.ref+' · '+p.name+'   /   '+p.category);el(details.firstElementChild,'small',revisionInfo(r),'recordStamp');
  details.dataset.processId=r.process_id;
  if(session&&enabled&&view==='catalog')catalogRisk(details.firstElementChild,r,bridge.riskBridge);
  details.ontoggle=()=>{
   if(!details.open||details.childElementCount>1)return;
   el(details,'p','Süreç sahibi · '+unitName(p.owner)+'   /   '+p.targets.join(', ')+'   /   Sürüm '+r.revision+' · '+revisionInfo(r));
   el(details,'small','Eğitim modeli · Sahada uygulandığına ilişkin kanıt oluşturmaz.');
   const tags=box(details,'tabs');
   for(const u of p.units)button(tags,unitName(u),()=>go('org',institution.units.find(x=>x.key===u)?.id??null,'Süreçler'));
   if(session&&bridge.show)button(tags,'Akış panosunda aç ↗',()=>{if(go('flows'))bridge.show(r.process_id)},'primary');
   const multi=p.owner===directory[0].key||p.nodes.some(n=>n.record);
   if(multi){
    el(details,'h3','Birimler arası iş akışı');
    el(details,'p','Okları izleyin. Kırmızı yol düzeltmeyi, yeşil yol uygunluk sonrası işlemi gösterir. Dar ekranda şemayı yana kaydırabilirsiniz.');
    lanes(box(details,'fenChart'),p,unitName);
   }
   const canvas=el(box(multi?disclosure(details,'Serbest çizim görünümü'):details,'diagram'),'canvas');canvas.setAttribute('aria-label',p.name+' akış şeması');
   draw(canvas,p,null,unitName);
   const steps=disclosure(details,'Faaliyet ve sorumluluk listesi');
   if(multi){
    steps.open=true;
    table(steps,['Adım','Müdürlük','Görevli','Üretilen kayıt'],sequence(p).filter(n=>![0,4].includes(n.k)).map((n,i)=>[String(sequence(p).indexOf(n)+1).padStart(2,'0')+' · '+n.label,unitName(n.unit),n.position||institution.units.find(d=>d.key===n.unit)?.role,n.record||'—']));
   }else table(steps,['Adım','Müdürlük','Görevli'],p.nodes.filter(n=>![0,4].includes(n.k)).map(n=>[n.label,unitName(n.unit),n.k===2?'Şef':institution.units.find(d=>d.key===n.unit)?.role]));
   el(details,'small','Çıktı dönem toplamıdır. Birim süre, toplam işlem süresinin iş miktarına bölümüdür. Temsili sonuç ve kalite oranları 100 gözlem üzerinden gösterilir.');
   if(key&&key!==p.owner)el(details,'small','Gösterilen değerler ortak sürecin tamamına aittir.');
   el(details,'h3','Süreç ölçümleri');
   table(details,['Dönem','Tür','Gösterge','Pay / toplam','İş miktarı','Değer'],p.metrics.map(m=>{
    const value=measure(m);
    return [m.year+(m.sample?' · Temsili':''),m.type,m.name,m.total===''?'—':fmt(m.total),m.base===''?'—':fmt(m.base)+' '+m.baseUnit,value==='—'?value:fmt(value)+' '+m.unit+(m.baseUnit&&m.unit!=='%'?'/'+m.baseUnit:'')];
   }));
  };
 }
 function catalog(){
  heading('SÜREÇ HARİTASI','Hizmetler ve iş akışları','Hedef → Süreç → Birim → Faaliyet · Temsili eğitim modeli');
  if(session){
   const actions=box(root,'catalogActions'),current=bridge;
   button(actions,'Süreç hiyerarşisi ve raporlama',()=>go('hierarchy'),'plain');
   current.mountCreation?.(actions,root,()=>current===bridge&&view==='catalog'&&go('flows'));
  }
  const controls=box(root,'filters');
  let unit='',category='';
  picker(controls,'Hedef',[['','Tümü'],...goals.map(g=>[g.code,g.code+' · '+g.title])],track,x=>{track=x;list()});
  picker(controls,'Birim',[['','Tümü'],...institution.active.map(d=>[d.key,d.name])],unit,x=>{unit=x;list()});
  picker(controls,'Kategori',[['','Tümü'],...categories.map(c=>[c,c])],category,x=>{category=x;list()});
  const search=el(controls,'input');search.placeholder='Süreç ara';search.type='search';search.setAttribute('aria-label','Süreç ara');search.oninput=list;
  const content=box(root);
  function list(){
   content.replaceChildren();
   const rows=records.filter(({data:p})=>(!track||p.targets.includes(track))&&(!unit||p.units.includes(unit))&&(!category||category===p.category)&&(p.ref+' '+p.name).toLocaleLowerCase('tr').includes(search.value.toLocaleLowerCase('tr').trim()));
   el(content,'h2',rows.length+' süreç');
   for(const r of rows)service(content,r,unit);
  }
  list();
 }
 async function approvedFlows(){
  const approved=[];
  for(let offset=0;;offset+=500){
   const batch=await request('/rest/v1/rpc/published_flows?order=process_id&limit=500&offset='+offset);
   approved.push(...batch);
   if(batch.length<500)return latest(approved).filter(r=>r.revision>0);
  }
 }
 async function showHierarchy(){
  const host=box(root,'hierarchyHost'),current=bridge;
  host.textContent='Süreç envanteri hazırlanıyor…';
  const published=await approvedFlows().catch(()=>null);
  if(current!==bridge||!host.isConnected)return;
  host.replaceChildren();
  if(!bridge.show||failed){
   el(host,'p','Güncel süreç envanteri alınamadı. Sol üstteki yenileme simgesini kullanın.','warning');
   return;
  }
  const unit=key=>institution.units.find(p=>p.key===key);
  hierarchy(host,{records,published,riskBridge:current.riskBridge,goals,objectives,state:refreshState,unitKeys:institution.active.map(d=>d.key),
   display:(u,a)=>unit(u,a)?.name||u,roleFor:(u,a)=>unit(u,a)?.role||'',
   openFlow:id=>{if(go('flows'))current.show(id)}
  });
  return published!==null;
 }
 function merge(){
  institution=buildInstitution({history,oldChart:model.published.get(orgSlug),rows:publications,contact});
  // Programme data has a fixed 16-unit financial scope. Keep structural additions out of its denominators.
  people=institution.units.slice(0,directory.length);
 }
 async function readPublic(){
  return Promise.all(['published_units','published_results','published_flows','str_monthly_public','str_public_bulletins','str_indicator_public','str_strategy_public','str_institution_public'].map(k=>request('/rest/v1/rpc/'+k)));
 }
 function applyPublic(data){
  const [rows,pub,published,monthly,articles]=data;registry=data[6]||{};
  publications=data[7]||[];history=rows;results=pub;records=latest(published);summary=[...(monthly||[]),...(data[5]||[])];applyTexts(articles||[]);news=(articles||[]).filter(n=>!isPageText(n));merge();
  lastPublic=JSON.stringify(data);
 }
 async function syncPublic(){
  if(session||syncing||updating||!ready||document.hidden||document.querySelector('dialog[open]:not(.assistantWindow dialog)')||!['home','org','directory','monitor','bulletins','program','performance','annualReport','goals','publicActions'].includes(view))return;
  const current=bridge;
  syncing=true;
  try{
   const id=loadId,data=await readPublic();
   if(id!==loadId||current!==bridge||session||document.querySelector('dialog[open]:not(.assistantWindow dialog)')||(!failed&&lastPublic===JSON.stringify(data)))return;
   const restore=preserveScreen(root,view);
   applyPublic(data);failed=false;await render();restore();
  }catch{if(current===bridge&&!session&&!updating&&!failed){failed=true;el(notice,'span','Güncelleme alınamadı. Son alınan veriler gösteriliyor.')}}
  finally{syncing=false}
 }
 setInterval(syncPublic,60000);
 document.addEventListener('visibilitychange',syncPublic);
 async function readPanel(manual){
  const optional=(promise,otherwise)=>manual?promise:promise.catch(()=>otherwise);
  const [rows,pub,mine,texts,actions,indicators,publication,institute,state]=await Promise.all([
   request('/rest/v1/unit_versions?select=unit_no,revision,recorded_at,data,approved&order=revision.asc,unit_no.asc',{token:session}),
   request('/rest/v1/rpc/published_results'),
   tasks(request,session,{op:'mine'}).catch(()=>false),
   optional(request('/rest/v1/rpc/str_public_bulletins'),[]),
   optional(request('/rest/v1/rpc/str_monthly_public'),[]),
   optional(request('/rest/v1/rpc/str_indicator_public'),[]),
   optional(request('/rest/v1/rpc/str_strategy_public'),{}),
   manager?request('/rest/v1/rpc/str_institution',{method:'POST',token:session,body:{op:'current',p:{}}}):request('/rest/v1/rpc/str_institution_public'),
   request('/rest/v1/rpc/str_workspace',{method:'POST',token:session,body:{op:'list',p:{mode:space}}}).catch(()=>null)
  ]);
  const available=!!state?.me&&Array.isArray(state.rows)&&!!state.session;
  if(manual&&enabled&&!available&&workspaceViews.includes(view))throw Error('Atölye verisi yenilenemedi.');
  return ()=>{
   if(!manual||available)enabled=available;
   if(available)workAccess=reviewAccess(state);
   initialState=available&&(workspaceViews.includes(view)||view==='home')?state:null;
   registry=publication||{};summary=[...actions,...indicators];applyTexts(texts||[]);assignmentFailed=mine===false;assignment=mine||null;
   publications=institute||[];history=rows;results=pub;merge();bridge?.refreshTeams?.();
  };
 }
 async function load(current){
  const id=++loadId;
  ready=failed=false;render();
  try{
   const apply=session?await readPanel(false):await readPublic().then(data=>()=>applyPublic(data));
   if(current!==bridge||id!==loadId)return;
   apply();
  }catch{if(current!==bridge||id!==loadId)return;failed=true}
  resume();ready=true;render();
 }
 async function refreshPage(message){
  if(!ready||updating){message('Veriler yükleniyor. Lütfen bekleyin.');return}
  const current=bridge,screen=refreshState,active=()=>current===bridge&&screen===refreshState;
  if(root.querySelector('[data-evidence-busy]')){message('Belge işleminin tamamlanmasını bekleyin.');return}
  const changed=dirty||view==='flows'&&current.dirty||view==='user-admin'&&current.usersDirty?.();
  if(changed&&!confirm('Bu sayfadaki kaydedilmemiş değişiklikler silinecek. Sayfa yenilensin mi?'))return;
  const restore=preserveScreen(root,view);
  const panel=special.includes(view)?document.getElementById(view):root;
  if(panel.inert||panel.querySelector('form[inert]')){message('Kaydın tamamlanmasını bekleyin.');return}
  updating=true;loadId++;
  panel.inert=true;
  try{
   if(view==='user-admin'){
    const ok=await current.reloadUsers();
    if(ok===false)throw Error('Veriler alınamadı.');
   }else{
    const apply=session?await readPanel(true):await readPublic().then(data=>()=>applyPublic(data));
    if(!active())return;
    apply();
    if(session&&['flows','hierarchy','catalog','org','home','program','performance','monthly','settings','report','riskEntry','riskReview','riskMatrix','riskPlan','riskReport','riskStrategy'].includes(view)){
     if(!await current.reloadFlows())throw Error('Süreç verisi alınamadı.');
    }
    if(!active())return;
    failed=false;dirty=false;
    if(await render()===false)throw Error('Güncelleme tamamlanamadı.');
   }
   if(!active())return;
   restore();
   message('Sayfa yenilendi.');
  }catch{
   if(active())message('Yenileme tamamlanamadı. Bağlantınızı ve oturumunuzu kontrol edin.',true);
  }finally{
   panel.inert=false;updating=false;
  }
 }
 function start(member,token){
  refreshState={};refreshUI.clear();space=token&&pending?.panel&&pending.space==='corporate'?'corporate':'training';
  role=member?.role;transfer=initialState=null;enabled=false;workAccess=reviewAccess();help.modal.close();
  registry={};live=null;applyTexts([]);news=[];lastPublic='';assignment=null;assignmentFailed=false;trail.length=0;dialog.close();dialog.replaceChildren();draft={};summary=[];year=2026;filter='';hide();session=token;manager=member?.role==='manager';
  unitId=null;editing=dirty=false;view='home';track='';period='auto';
  records=examples();history=[];publications=[];merge();results=[];
  const current={activeUnits:()=>institution.active,unitKeys:()=>institution.active.map(d=>d.key),context:()=>({space,risk:refreshState.riskContext,people:institution.units,records,view,unitId,track,assignment,flow:view==="flows"?current.flow:null}),name:unitName,goals:()=>goals,objectives:()=>objectives,openHierarchy:()=>go('hierarchy'),refresh(rows){if(current===bridge){records=rows;if(!updating&&ready&&!dirty&&!editing&&!workspaceViews.includes(view)&&!isMonth(view)&&!Object.hasOwn(reports,view)&&!special.includes(view))render()}}};
  if(token)current.checklists=new Map();
  else current.publicPicks=new Map();
  if(token)current.riskBridge=riskBridge({request,token,go,get:()=>({space,enabled,active:current===bridge,people:institution.units})});
  removeGuide?.();removeGuide=session?null:publicGuide(()=>!session&&bridge===current&&ready?{people:institution.active,live:!!live,records,unitId:view==='org'?unitId:null}:null,go);
  bridge=current;load(current);if(!session&&new URLSearchParams(location.search).get('birim')==='fen-isleri')go('org',0);return current;
 }
 document.querySelector('#home').onclick=()=>go('home');
 return {start,canLeave,resumeLogin:()=>!!pending?.panel,home:()=>go('home')};
}
