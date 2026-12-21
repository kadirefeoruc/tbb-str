import {strategyEditor,mergeStrategy} from './strategy-editor.js?v=str41';
import {strategyReports} from './strategy-reports.js?v=str41';
import {periodSummary} from './strategy-summary.js?v=str41';
import {strategyRows} from './strategy-model.js?v=str41';
const reports={annualReport:'annual',goalReport:'goals',performanceReport:'performance',budgetReport:'budget',comparison:'comparison'};
const inputAreas={monthly:'plan',controlMonth:'control',riskMonth:'risk',budgetEntry:'budget',processMonth:'process'};
const monthlyPages={planning:'planning',queue:'queue',extraTime:'time',report:'report',settings:'roles'};
const isMonth=v=>Object.hasOwn(inputAreas,v)||Object.hasOwn(monthlyPages,v);
import {takeRoute,leaveRoute,restoreRoute,refreshControls,preserveScreen} from './page-refresh.js?v=str41';
import {hierarchy} from './hierarchy.js?v=rap40';
import {orgSlug,initialChart,chartError,superior,groups as orgGroups,editChart} from './organization.js?v=org39';
import {workspaceViews,menuGroups,navigation,helpBar} from './navigation.js?v=str41';
import {workspace} from './workspace.js?v=str41';
import {pageModel,identity,editCopy,isPageText} from './page-copy.js?v=str41';
import {staffFor} from './fen-staff.js?v=role30';
import {attainment,unitAttainment,unitMeasures,summarize,strategicMeasure,overview} from './budget-progress.js?v=denk31';
import {standards} from './standards.js?v=rev26';
import {publicGuide} from './public-guide.js?v=role30';
import {breakdown} from './expenses.js?v=cost25';
import {lanes} from './lanes.js?v=fen24';
import {managerDuty,structure,articles as fenArticles,sequence} from './fen.js?v=role30';
import {contact,contactCard,civicNav,publicPage,editorial} from './civic.js?v=str41';
import {components,assignmentText,tasks} from './workshop.js?v=rap40';
import {conditions as rules} from './conditions.js';
import {directory,deputies,allocation} from './directorates.js?v=olcu33';
import {goals as baseGoals,objectives as baseObjectives} from './plan-data.js';
import {examples,latest,measure,categories} from './flow-model.js?v=olcu33';
import {draw} from './flow-drawing.js?v=ok34';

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
  return {mode,view,request,token:session,manager,people,goals,objectives,year,refreshState,go,docs:registry.docs||[],unit:unitId,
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
 function periodPicker(host){
  if(!live)return;
  picker(host,'İzleme ayı',live.periods.map(p=>[p,p]),live.period,p=>{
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
 function monthlyPerformance(host,unit=null){
  const rows=live.rows.performance.filter(r=>(unit===null||r.unit===unit)&&r.count);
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
 const unitName=key=>people?.find(d=>d.key===key)?.name||key;
 const sum=key=>people.reduce((total,d)=>total+Number(d[key]),0);
 function canLeave(){
  return !(dirty||bridge?.dirty)||confirm('Kaydedilmemiş değişikliklerden vazgeçilsin mi?');
 }
 window.addEventListener('beforeunload',e=>{if(dirty||bridge?.dirty||bridge?.usersDirty?.()){e.preventDefault();e.returnValue=''}});
 const trail=[];
 let localBack=null,refreshState={},pending=takeRoute(),updating=false,loadId=0;
 window.addEventListener('pagehide',()=>leaveRoute({panel:!!session,view,unitId,tab,year,space}));
 function resume(){
  if(!pending||pending.panel!==!!session)return;
  const allowed=session?menuGroups(manager,enabled).flatMap(g=>g[2].map(([k])=>k)).concat('annual','guide',...(manager?['planning']:[])):['about','monitor','org','directory','catalog','performance','control','program','goals','risk','publicActions','bulletins','annual'];
  const dest=restoreRoute(pending,allowed,manager,people.length);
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
  if(bridge?.dirty)bridge.reset?.();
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
 let space='training',transfer,role,enabled=false,initialState=null;
 const help=helpBar(root,()=>({session,manager,view,unitId,tab,track,bridge,enabled,role}),()=>go('guide'));
 help.line.prepend(back,stamp);
 notice.before(help.line);
 const refreshUI=refreshControls(help.line,refreshPage);
 const pick=picker(help.line,'Çalışma',[['training','Eğitim'],['corporate','Kurumsal']],space,value=>{
  if(!canLeave()){pick.value=space;return}
  refreshState={};space=value;initialState=null;transfer=null;draft={};track=filter='';dirty=false;trail.length=0;render();
 });
 pick.parentNode.className='spacePick';
 help.info.before(pick.parentNode);
 function visit(key){
  hide();
  go(key);
 }
 function mountWork(brief=false){
  const host=box(root,brief?'workTasks':'workspace');
  const initial=initialState;initialState=null;
  return workspace(host,{
   view,go,manager,role,people,goals,records,token:session,request,assignment,space,refreshState,
   code:track,id:filter,draft,enabled,initial,clearDraft:()=>{draft={}},
   retry:()=>{if(canLeave())load(bridge)},
   mark:value=>{if(host.isConnected)dirty=value},
   monthly:(row,action,index)=>go('monthly',action.unit,row.kind,{transfer:{row,action,index}}),
   ai:text=>{
    const launcher=document.querySelector('#tbb-assist>button');
    if(!launcher)return;
    launcher.click();
    const field=document.querySelector('#tbb-assist textarea[name=question]');
    if(field){field.value=text;field.dispatchEvent(new Event('input',{bubbles:true}));field.focus()}
   }
  },brief);
 }

 function go(next,id=null,section='Genel bakış',options={}){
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
  if(bridge?.dirty)bridge.reset?.();
  if(next==='home'||next==='monitor'){period='auto';live=periodSummary(registry,goals)}year=options.year??2026;track=options.track??'';filter=options.filter??'';
  if(!session&&pending?.panel&&next!=='home')pending=null;
  refreshUI.clear();refreshState={};transfer=options.transfer;dirty=editing=false;view=next;unitId=id;tab=section;render();window.scrollTo(0,0);return true;
 }
 function render(){
  document.body.classList.toggle('publicSite',!session);
  document.title=session?'TBB STR Belediyesi · Yönetim paneli':'TBB STR Belediyesi · Kurumsal bilgi portalı';
  if(!session)civicNav(go,view,people);
  else document.querySelector('#civicNav').replaceChildren();
  localBack=null;back.hidden=!trail.length&&!editing;
  pages=[['home','Genel bakış'],['org','Organizasyon'],['goals','Stratejik plan'],['performance','Performans programı'],['program','Program bütçe'],['catalog','Süreçler'],['control','İç kontrol'],['risk','Risk yönetimi'],['publicActions','Eylem planları']];
  pages.push(['guide','Kullanım kılavuzu']);
  if(session)pages=[...menuGroups(manager,enabled).flatMap(group=>group[2]),['guide','Kullanım kılavuzu']];
  pick.value=space;
  pick.parentNode.hidden=!session||!enabled||!(workspaceViews.includes(view)||['home','control','risk'].includes(view));
  nav.classList.toggle('groupMenu',!!session);
  const route=view==='planning'?(tab==='budget'?'program':'performance'):view;
  nav.replaceChildren();setup();crumb.textContent=pages.find(([k])=>k===route)?.[1]||'Yıllık hedefler';
  if(session)navigation(nav,manager,route,visit,icon,enabled);else for(const [key,title] of pages){
   const b=button(nav,'',()=>{hide();go(key)});icon(b,key);el(b,'span',title);b.title=title;b.setAttribute('aria-label',title);
   if(key===view)b.setAttribute('aria-current','page');
  }
  for(const key of special)document.getElementById(key).hidden=key!==view;
  root.replaceChildren();notice.replaceChildren();
  stamp.hidden=view==='org'&&unitId!==null;
  const relevant=['catalog','hierarchy'].includes(view)?records:['directory','org','program'].includes(view)?people:view==='bulletins'?news:['home','monitor'].includes(view)?[...people,...news,...records]:[];
  const dates=relevant.map(r=>r.recorded_at||r.issued).filter(Boolean).map(v=>Date.parse(v)).filter(Number.isFinite);
  const orgDate=Date.parse(model.published.get(orgSlug)?.issued);
  if(view==='org'&&Number.isFinite(orgDate))dates.push(orgDate);
  stamp.textContent='Sayfa güncelleme tarihi · '+date(new Date(Math.max(Date.parse(workspaceViews.includes(view)||['home','monitor','performance','goals','program','org','publicActions','hierarchy'].includes(view)||model.groups.some(g=>g.pages.includes(view))?'2026-12-21':'2026-12-20'),...dates,...model.dates(view).map(v=>Date.parse(v)).filter(Number.isFinite))));

  if(session&&['control','org','risk'].includes(view)){
   if(assignment){
    const card=box(notice,'block workshopTask');
    el(card,'strong','Atölye görevim');el(card,'p',assignmentText(assignment));
    const links=box(card,'tabs');
    button(links,'Müdürlüğüm',()=>go('org',assignment.unit));
    button(links,'Bileşenimi aç',()=>go('control'));
    if(enabled)button(links,'Mevcut durum analizi',()=>go('controlEntry'),'primary');
    button(links,enabled?'Risk tespiti':'Örnek risk analizi',()=>go(enabled?'riskEntry':'risk'));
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
   for(const p of [...people].sort((a,b)=>a.name.localeCompare(b.name,'tr'))){
    const b=button(list,'',()=>go('org',p.id),'taskCard');
    el(b,'b',p.name+' Müdürlüğü');el(b,'small',p.director||'Müdürlüğü aç →');
   }
   return;
  }
  if(view==='guide'){
   heading('TBB STR · ATÖLYE','Kullanım kılavuzu','Adımları ayrı sekmede açarak uygulama ile yan yana takip edebilirsiniz.');
   const link=el(root,'a','Kılavuzu ayrı sekmede aç ↗');link.href='./kilavuz.html?v=str41';link.target='_blank';link.rel='noopener';
   const frame=el(root,'iframe');frame.src=link.href;frame.title='TBB STR kullanım kılavuzu';frame.style.cssText='display:block;width:100%;height:72vh;margin-top:14px;border:none;border-radius:16px;background:white';
   return;
  }
  if(manager&&view==='editorial'){
   const current=bridge;
   return editorial(root,request,session,v=>{if(bridge===current&&view==='editorial')dirty=v});
  }
  if(!session&&['home','about','monitor','bulletins','directory'].includes(view)){
   publicPage({view,root,go,icon,people,goals,results,summary,news,records,report:report(),panel,modal:dialog,tab,sample});return;
  }
  if(session&&Object.hasOwn(reports,view)){
   const host=box(root,'strategyReportHost');
   return Promise.resolve(strategyReports(host,strategyContext(host))).catch(()=>{
    if(host.isConnected){host.replaceChildren();el(host,'p','Rapor alınamadı.');button(host,'Tekrar dene',render)}
    return false
   });
  }
  extra();if(view==='home')home();
  if(view==='org')unitId===null?org():profile(people[unitId]);
  if(view==='goals')strategy();
  if(view==='program')program();
  if(view==='catalog')catalog();
  if(isMonth(view)||view==='publicActions'){
   const host=box(root,'monthly-host');
   host.textContent='İzleme ekranı yükleniyor.';
   return import('./monthly.js?v=str41').then(module=>{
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
   button(actions,'Şemayı düzenle',()=>openChart(),'primary').setAttribute('aria-haspopup','dialog');
   button(actions,'Metni düzenle',()=>openText(),'plain editPageText');
  }else if(manager)button(top,'Metni düzenle',()=>openText(),'primary editPageText');
  el(root,'p',read(view+'Intro'),'muted pageIntro');
  if(view==='performance'&&title==='Yayımlanan aylık göstergeler')el(root,'p',subtitle,'muted');
  if(view==='goals')identity(root,read);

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
 function setup(){
  tools.replaceChildren();
  const quick=(key,label,fn)=>{const b=button(tools,'',fn,'topIcon');icon(b,key);b.title=label;b.setAttribute('aria-label',label);return b};
  const s=picker(tools,'',[[0,'Plan yılı'],...[2025,2026,2027,2028,2029].map(y=>[y,y+' · Hedefler'])],view==='annual'?year:0,v=>{if(+v){go('annual',null,undefined,{year:+v})}});
  s.setAttribute('aria-label','Plan yılı');
  quick('search','Genel arama',()=>{
   panel('Platformda ara');const input=el(dialog,'input');input.placeholder='Modül, müdürlük, hedef veya süreç';input.type='search';
   const list=box(dialog,'finder');
   const entries=[...pages.map(([k,t])=>[t,()=>visit(k)]),...people.map(d=>[d.name+' Müdürlüğü',()=>go('org',d.id)]),...goals.map(g=>[g.code+' · '+g.title,()=>{go('catalog',null,undefined,{track:g.code})}]),...records.map(r=>[r.data.ref+' · '+r.data.name,()=>{go('catalog');const f=root.querySelector('input[type=search]');if(f){f.value=r.data.ref;f.dispatchEvent(new Event('input'))}}])];
   input.oninput=()=>{list.replaceChildren();for(const [label,fn] of entries)if(label.toLocaleLowerCase('tr').includes(input.value.trim().toLocaleLowerCase('tr')))button(list,label,()=>{dialog.close();fn()});if(!list.children.length)el(list,'p','Eşleşme bulunamadı.')};
   input.oninput();input.focus();
  }).append('Ara');
  quick('alert','Bildirimler',()=>{
   panel('Bildirimler');
   el(dialog,'p','Yayımlanan stratejik gösterge sonucu · '+(live?.strategy.count??0));
   el(dialog,'p','Yayımlanan aylık birim özeti · '+summary.length);
   if(session){el(dialog,'p','Aylık giriş dönemi ayın ilk beş günüdür. Beşinci gün tatilse süre ilk iş günü sonuna kadar uzar.');
    button(dialog,'Görevlerim',()=>{dialog.close();go('tasks')});button(dialog,'Onay kutusunu aç',()=>{dialog.close();go('monthly',null,'queue')})}
   else button(dialog,'Yayımlanan eylemleri incele',()=>{dialog.close();go('publicActions')});
  });
  if(session)quick('guide','Kullanım kılavuzu',()=>go('guide'));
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
 function extra(){
  if(view==='annual'){
   heading('STRATEJİK PLAN',year+' hedefleri','Performans programı · Planlanan değerler');
   table(box(root),['Kod','Hedef','Gösterge',year],goals.map(g=>[g.code,c=>button(c,g.title,()=>{go('catalog',null,undefined,{track:g.code})}),g.kpi,fmt(g.annual[year])+' '+g.unit]));
  }
  if(view==='performance'){
   const activeMonthly=summary.some(r=>r.area==='plan'||r.area==='process');
   heading('PERFORMANS PROGRAMI','Birim performansı','İş ilerlemesi, ölçülen göstergelerin hedefe ulaşma yüzdelerinin ortalamasıdır. Tam hedefe ulaşan gösterge sayısı ayrıca verilir.');
   planner();
   if(live){
    const c=box(root);
    el(c,'h2','Performans gerçekleşmeleri');
    periodPicker(box(c,'planTools'));monthlyPerformance(c);
    return;
   }
   const data=report();
   stats(root,[['İş ilerlemesi',pct(data.program.average),'Kasım 2026 · Temsili'],['Göstergeler',data.program.count+' / '+data.program.total,coverage(data.program)],['Hedefe ulaşan',String(data.program.hits),'Kasım 2026 · Temsili']]);
   const acts=disclosure(root,'Müdürlüklerin program faaliyetleri');
   for(const d of people){
    el(acts,'h3',d.name);el(acts,'p',activity(d));
    if(manager)button(acts,'Faaliyetleri düzenle',()=>openText('act'+d.id+'-0'),'plain');
   }
   if(activeMonthly){

    const card=box(root),tools=box(card,'tabs'),list=box(card,'');
    el(card,'h2','Yayımlanan aylık sonuçlar');
    el(card,'p','Aylık yayın yalnızca tam hedefe ulaşanların sayısını içerir. Aşağıdaki yıllık eğitim örneği ayrı gösterilir.');
    const rows=summary.filter(r=>r.area==='plan'||r.area==='process');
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
   const units=box(root);el(units,'h2','Kasım 2026 · Temsili birim hedefleri');
   table(units,['Müdürlük','İş ilerlemesi','Tam hedefe ulaşan','Gösterge sayısı'],people.map(d=>{
    const p=scores(d);
    return [c=>button(c,d.name,()=>go('org',d.id,'Hedefler')),rateCell(p.average,'physical'),coverage(p),p.total];
   }));
  }
  if(view==='risk'){
   if(session&&enabled)button(root,'Risk tespitine geç →',()=>go('riskEntry'),'primary');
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
   heading('KAMU İÇ KONTROL STANDARTLARI','İç kontrol','5 bileşen · 18 standart · 79 genel şart');
   const cards=box(root,'gauges'),card=box(root),controls=box(card,'tabs'),rows=Object.entries(rules),names={KOS:'Kontrol ortamı',RDS:'Risk değerlendirme',KFS:'Kontrol faaliyetleri','BİS':'Bilgi ve iletişim','İS':'İzleme'};
   const group=picker(controls,'Bileşen',[['','Tümü'],...Object.entries(names)],assignment?.part||'',()=>paint());
   const search=el(controls,'input');search.type='search';search.placeholder='Şart kodu veya metni';search.oninput=()=>paint();
   if(session){
    if(enabled)button(controls,'Mevcut durum analizine geç →',()=>go('controlEntry'),'primary');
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
     ringCard(cards,name,session?100*n/all.length:100*all.length/rows.length,session?n+' / '+all.length+' tamamlandı':all.length+' şart · pay',i,()=>{group.value=key;search.value='';paint()});
    });
   }
   function paint(){
    list.replaceChildren();const selected=rows.filter(([k,t])=>k.startsWith(group.value)&&(k+' '+t).toLocaleLowerCase('tr').includes(search.value.toLocaleLowerCase('tr')));
    if(!selected.length)el(list,'p','Eşleşen şart yok.');
    else table(list,['Kod','Genel şart',...(session?['Mevcut durum','Ölçüt','Kanıt']:[])],selected.map(([k,t])=>{
     if(!session)return [k,t];
     const data=draft[k]??={};
     return [k,c=>{c.append(t);if(enabled&&(manager||k.startsWith(assignment?.part+' ')))button(c,'Değerlendir →',()=>go('controlEntry',null,undefined,{track:k}),'plain')},c=>{const f=el(c,'textarea');f.setAttribute('aria-label',k+' mevcut durum');f.value=data.text||'';f.oninput=()=>{data.text=f.value;gauges()}},
     ...[['score','01234'],['proof','ABCD']].map(([field,values])=>c=>picker(c,'',[['','—'],...[...values].map(v=>[v,v])],data[field]||'',v=>{data[field]=v;gauges()}).setAttribute('aria-label',k+' '+field))];
    }));
   }
   gauges();paint();
   const actions=box(root);el(actions,'h2','Uyum eylemleri · Eğitim örneği');actionTable(actions,sample.filter(r=>r.area==='control'));
  }
 }
 function currentChart(){
  const data=model.published.get(orgSlug)?.values;
  return data&&!chartError(data,directory.length)?data:initialChart(directory,deputies,history);
 }
 function openChart(focusUnit=null){
  if(!session||!manager||view!=='org'||editing)return;
  const current=bridge;
  panel('Şemayı düzenle');dialog.scrollTop=0;
  editChart({dialog,units:people,initial:initialChart(directory,deputies,history),focusUnit,
   request,token:session,mark:value=>{if(current===bridge)dirty=value},
   commit:row=>{
    if(current!==bridge)return;
    if(row.approved)applyTexts([...model.published.values(),row]);
    render();
    el(notice,'p',row.approved?'Organizasyon şeması yayımlandı.':'Şema taslağı kaydedildi. Düzenlemeye devam etmek için “Şemayı düzenle”yi açın.','block').setAttribute('role','status');
   }});
 }
 function chartStamp(host){
  const saved=model.published.get(orgSlug);
  el(host,'small','OŞ-STR · '+revisionInfo({revision:saved?.revision,recorded_at:saved?.issued||'2026-12-21'}),'recordStamp');
 }
 function org(){
  heading('KURUMSAL YAPI','Organizasyon şeması','Görevleri, hizmetleri ve göstergeleri incelemek için bir müdürlük seçin.');
  chartStamp(root);
  const chart=currentChart(),groups=orgGroups(chart);
  const head=box(root,'chief');el(head,'b',chart.mayor);
  if(chart.mayorName)el(head,'span',chart.mayorName);
  if(chart.direct)el(head,'span','Doğrudan bağlı · '+chart.direct,'orgDirect');
  const columns=box(root,'treegrid orgGrid'+(groups.length>3?' orgMany':''));
  columns.style.setProperty('--org-columns',Math.min(3,groups.length));
  for(const g of groups){
   const col=box(columns);
   el(col,'small',g.title,'kicker');el(col,'h3',g.name);
   if(g.person)el(col,'p',g.person,'orgPerson');
   if(!g.units.length)el(col,'p','Bağlı müdürlük yok.','muted');
   for(const id of g.units){
    const d=people[id],b=button(col,d.name,()=>go('org',d.id),'unitLink');
    el(b,'small',d.ref+'  ↗');el(b,'small',revisionInfo(d));
   }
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
  el(card,'div','TBB STR Belediye Başkanlığı · '+d.name+' Müdürlüğü','kicker');
  el(card,'h2','Hizmet Standartları Tablosu');documentRef(card,d,'HST');
  el(card,'p','Eğitim örneği · Süreler TBB STR için belirlenen temsili hizmet taahhütleridir. Başvuru ve iletişim bilgileri ders amaçlıdır.');
  if(d.id!==0)el(card,'small','Bu örnek tablo seçili hizmetleri kapsar.');
  table(card,['Sıra no','Hizmetin adı','Başvuruda istenen belgeler','Hizmetin tamamlanma süresi (en geç)'],standards[d.id].map((row,i)=>[i+1,...row]));
  el(card,'p','Bildirimler iletişim merkezine, e-posta ile veya yazılı olarak yapılabilir. Eksiklerin başvuru sahibi tarafından tamamlanması için geçen süre hesaba katılmaz. Gün olarak ifade edilen süreler takvim günüdür.');
  if(!d.id)el(card,'p','4, 5, 7 ve 8 numaralı hizmetler gerekçeli yanıtın iletilmesiyle tamamlanır. 12–14 numaralı yapım süreleri, onay ve izinler tamamlandıktan sonra yer teslimiyle başlar. Başvurunun yanıtlanması, yapımın tamamlandığı anlamına gelmez.');
  el(card,'p','Listede bulunmayan bir belge istenirse, eksiksiz başvuruya rağmen hizmet süresinde tamamlanmazsa veya bir hizmetin tabloda yer almadığını tespit ederseniz aşağıdaki ilk ya da ikinci müracaat yerine başvurabilirsiniz. Olumsuz sonuçların gerekçesi ve varsa itiraz mercii ile süresi bildirilir.');
  const c=contact(d),pair=box(card,'two');
  const parent=superior(currentChart(),d.id),direct=parent.id===-1;
  const parentRole=direct?parent.name:'Belediye Başkan Yardımcısı · '+parent.name;
  for(const [title,name,role,address,phone,fax,mail] of [
   ['İlk müracaat yeri',c.director,d.name+' Müdürü','B Blok, Kat 2',c.phone,2100+d.id,c.mail],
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
  el(dialog,'small',d.name+' Müdürlüğü · '+staff.length+' kişi · Kurgu personel ve temsili iş iletişim bilgileri','recordStamp');
  if(!staff.length){el(dialog,'p','Bu şeflik için henüz personel kaydı yayımlanmadı.');return}
  el(dialog,'p','Görev tanımını incelemek için personelin adına tıklayın.');
  const group=box(dialog,'teamRoster');
  for(const [j,p] of staff.entries()){
   const detail=el(group,'details'),head=el(detail,'summary');
   el(head,'strong',p.person);
   el(head,'span',p.position+' · '+p.profession);
   el(head,'small',p.unit);
   el(head,'span','İş telefonu · '+p.phone);
   el(head,'span',p.mail);
   const duty=box(detail,'jobDescription');
   el(duty,'strong','Görev tanımı');
   el(duty,'small',p.ref+' · Revizyon No. '+(p.unit.endsWith(' Sorumluluğu')?'02':'01')+' · 21.12.2026','recordStamp');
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
  button(root,'← Tüm müdürlükler',()=>go('org'));
  const parent=superior(currentChart(),d.id);
  heading(d.ref+'   /   '+parent.name+(parent.person?' · '+parent.person:''),d.name+' Müdürlüğü','İlk yayın 30.11.2026 · '+(d.revision?'Sürüm '+d.revision+' · '+date(d.recorded_at)+(d.approved?' · Yayımlandı':' · Taslak'):'Eğitim modeli'));
  documentRef(root,d,'MD');
  if(editing)return editor(d);
  const linked=records.filter(r=>r.data.units.includes(d.key));
  const goalList=goals.filter(g=>g.owner===d.id||g.partners?.includes(d.id)||linked.some(r=>r.data.targets.includes(g.code)));
  if(live){
   const data=live.totals(d.id);
   stats(root,[['Dönem planı',tlValue(data.budget),live.label],['Bütçe kullanımı',rateLabel(data.cash),tlValue(data.spent)],['İş ilerlemesi',rateLabel(data.program.average),live.period+' · '+coverage(data.program)],['Stratejik plan',goalList.length+' hedef',linked.length+' bağlı süreç']]);
  }else stats(root,[['Ödenek',money(d.budget),'2026 · Temsili'],['Bütçe kullanımı',rateLabel(attainment(d.spent,d.budget)),money(d.spent)],['İş ilerlemesi',rateLabel(unitAttainment(d,records,measure)),'Kasım 2026 · '+coverage(scores(d))],['Stratejik plan',goalList.length+' hedef',linked.length+' bağlı süreç']]);
  const tabs=box(root,'tabs');
  for(const label of ['Genel bakış','Alt organizasyon','Görevler','Yönetmelik','Hizmet standartları','Hedefler','Süreçler','Bütçe','Belgeler',...(session?['Birim planları']:[]),...(manager?['Yönetim']:[])]){
   button(tabs,label,()=>go('org',d.id,label),label===tab?'chosen':'plain');
  }
  if(tab==='Genel bakış'){
   contactCard(root,d);documentRef(root.lastElementChild,d,'İLT');
   if(d.id===0&&contact(d).director==='Selin Yalın'){
    const bio=box(root);
    el(bio,'h2','Kurgu özgeçmiş · Selin Yalın');documentRef(bio,d,'ÖZ');
    el(bio,'p','Bu özgeçmiş eğitim amacıyla oluşturulmuştur. Selin Yalın, 2005 yılında inşaat mühendisliği bölümünden mezun oldu. Mesleğe yol ve altyapı projelerinde saha mühendisi olarak başladı. 2010 yılında belediyede yapım kontrol mühendisi olarak göreve başladı. Kaldırım yenileme, yağmur suyu hatları ve kamu binalarının onarımında çalıştı.');
    el(bio,'p','2016 yılında Yol Bakım, Altyapı ve Ulaşım Şefliğini üstlendi. Aynı noktaya gelen başvuruların tek iş emrinde birleştirilmesi ve tamamlanan işlerin sahada doğrulanması çalışmalarını yönetti. 2022 yılından bu yana TBB STR Belediyesi Fen İşleri Müdürü olarak görev yapıyor.');
   }
   const card=box(root);el(card,'h2','Görev alanı');documentRef(card,d,'GA');el(card,'p',d.mission);
   if(live)monthlyBudget(card,d.id);else{budget(card,d);expenses(card,d);}
   if(session){el(card,'h3','Atölye incelemesi');el(card,'p',d.evidence)}
   unitPerformance(card,d);
  }
  if(tab==='Alt organizasyon'){
   const card=box(root);el(card,'h2','Müdürlük organizasyon şeması');
   documentRef(card,d,'OŞ');
   el(card,'h3',d.name+' Müdürü','fenBoss');
   const branches=d.id===0?structure(d):d.teams.split('/').map(t=>[t.trim(),'',[]]);
   el(card,'p',d.id===0?'Şeflik başlığından ekip listesine, alt birim adından görev tanımına ulaşabilirsiniz. İsimler ve iletişim bilgileri kurgudur.':'Personel bilgileri için şeflik başlığını seçin.','muted');
   const tree=box(card,'fenTree');
   tree.style.gridTemplateColumns='repeat('+Math.min(4,branches.length)+',minmax(0,1fr))';
   for(const [team,,roles] of branches){
    const staff=d.id===0?staffFor(team):[];
    const branch=el(tree,'article');
    const open=button(branch,team+' Şefliği',()=>rosterPanel(d,team,staff),'staffTeam');
    open.setAttribute('aria-haspopup','dialog');
    el(open,'small',staff.length?staff.length+' kişi · Ekibi gör →':'Personel listesi →');
    for(const [i,[unit,role]] of roles.entries()){
     const item=el(branch,'section');
     const link=button(item,unit,()=>rosterPanel(d,team,staff,i+1),'staffUnit');
     link.setAttribute('aria-haspopup','dialog');
     el(link,'small',role);
     if(staff[i+1])el(link,'span',staff[i+1].person+' ↗');
    }
   }
   button(card,'Görev ve sorumlulukları incele',()=>go('org',d.id,'Görevler'));
  }
  if(tab==='Görevler'){
   const card=box(root);el(card,'h2',d.name+' Müdürü');documentRef(card,d,'GT');
   if(d.id===0){
    el(card,'p',managerDuty);
    for(const [i,[team,description,roles]] of structure(d).entries()){
     el(card,'h3',(i+1)+' · '+team+' Şefliği');el(card,'p',description);
     if(roles.length)table(card,['Alt birim','Pozisyon','Görev ve kontrol','Dayanak kayıt'],roles);
    }
   }else{
   el(card,'p','İş programını onaylar, görev dağılımını yapar ve hedef sapmalarını bağlı olduğu makama raporlar.');
   const teams=box(card,'two');
   for(const team of d.teams.split('/')){
    const item=box(teams);el(item,'h3',team.trim()+' Şefliği');
    el(item,'p','Şef iş emirlerini dağıtır, teslimleri kontrol eder ve istisnaları müdüre iletir.');
   }
   }
   if(d.id!==0){el(card,'h3',d.role);el(card,'p',d.duty)}
   if(session){el(card,'h3','Hassas görev önlemi');el(card,'p',d.sensitive)}
   table(card,['Süreç','Müdürlüğün faaliyetleri'],linked.map(({data:p})=>[p.name,sequence(p).filter(n=>n.k===1&&n.unit===d.key).map(n=>n.label).join(' → ')]));
  }
  if(tab==='Yönetmelik'){
   const card=box(root);el(card,'h2','Görev ve çalışma yönetmeliği taslağı');documentRef(card,d,'YÖN');
   if(d.id===0){
    el(card,'p','TBB STR eğitim taslağı · Şeflikler, birim sorumlulukları ve kontrol düzeni atölye için uyarlanmıştır.');
   }
   const articles=d.id===0?fenArticles(d):[['Amaç ve kapsam',d.mission],['Dayanak','5393 sayılı Belediye Kanunu ve 5018 sayılı Kamu Mali Yönetimi ve Kontrol Kanunu.'],['Teşkilat',d.teams.split('/').join(' ve ')+' servisleri müdüre bağlıdır.'],['Görevler',d.role+' · '+d.duty],['İşleyiş','İş emirleri sorumlu personele iletilir. Şef sonucu dayanak belgeleriyle inceler. Müdür aylık performans ve harcama sonuçlarını değerlendirir.'],['Yürürlük ve yürütme','Yetkili organ kararı ve ilan sonrasında yürürlüğe girer. Hükümleri Belediye Başkanı yürütür.']];
   for(const [i,[name,text]] of articles.entries()){el(card,'h3','Madde '+(i+1)+' · '+name);el(card,'p',text)}

  }
  if(tab==='Hizmet standartları')serviceStandards(d);
  if(tab==='Hedefler'){
   const summary=box(root);unitPerformance(summary,d);
   if(session)button(summary,'Aylık göstergeleri aç',()=>go('monthly',d.id,'plan'));
   goalTable(box(root),goalList);
  }
  if(tab==='Süreçler'){documentRef(root,d,'SÜL');for(const r of linked)service(root,r,d.key)}
  if(tab==='Bütçe'){
   const card=box(root);
   if(live){periodPicker(box(card,'planTools'));monthlyBudget(card,d.id)}
   else{budget(card,d);expenses(card,d);programRows(card,[d]);goalBudget(box(root),[d])}
   if(session)button(card,'Bütçe gerçekleşmelerine git',()=>go('budgetEntry',d.id));
  }
  if(tab==='Belgeler'){
   const card=box(root);el(card,'h2','Belge ve revizyon kaydı');
   documentRef(card,d,'BL');
   el(card,'p','Bilgi ve belgeler müdürlük kaydının revizyonunu paylaşır. İş akışları kendi sürümleriyle izlenir. İlk yayında revizyon 01 olarak başlar.');
   for(const [k,l,dest=l] of [['İLT','İletişim','Genel bakış'],['GA','Görev alanı','Genel bakış'],['OŞ','Alt organizasyon'],...(!d.id&&contact(d).director==='Selin Yalın'?[['ÖZ','Müdür özgeçmişi','Genel bakış']]:[]),['YÖN','Yönetmelik'],['GT','Görevler'],['HST','Hizmet standartları'],['HG','Hedefler'],['BÜT','Bütçe'],['SÜL','Süreçler'],...(session?[['İK','İç kontrol uyum planı','Birim planları'],['RK','Risk kontrol planı','Birim planları']]:[])]){
    const line=box(card,'recordIndex');button(line,l,()=>go('org',d.id,dest));documentRef(line,d,k)
   }
   for(const r of linked)el(card,'small',r.data.ref+' · '+r.data.name+' · '+revisionInfo(r),'recordStamp');
   for(const r of history.filter(r=>r.unit_no===d.id))el(card,'p','Sürüm '+r.revision+' · '+revisionInfo(r)+(r.approved!==false?' · Yayımlandı':' · Taslak'));
  }
  if(tab==='Birim planları'){
   for(const [title,code,action] of [['Birim iç kontrol uyum planı','İK',d.control],['Birim risk kontrol planı','RK',d.risk]]){
    const card=box(root);
    el(card,'h2',title);el(card,'small','Eğitim için örnek birim kaydı · İdare planına aktarılmadı.');
    table(card,['Eylem','Sorumlu','İzleme','Çıktı'],[[action,d.role,'Her ayın 5. günü',code==='İK'?'Kontrol tutanağı':'Yeniden kontrol formu']]);
    documentRef(card,d,code);
    button(card,'Aylık ilerlemeyi aç',()=>go('monthly',d.id,code==='İK'?'control':'risk'));
   }
  }
  if(tab==='Yönetim'){
   const card=box(root);el(card,'h2','Sürüm yönetimi');
   el(card,'p','Bağlı olduğu makam · '+parent.name+(parent.person?' · '+parent.person:''));
   chartStamp(card);
   const actions=box(card,'orgActions');
   button(actions,'Müdürlüğü düzenle',()=>{editing=true;render()},'primary');
   button(actions,'Şemayı düzenle',()=>openChart(d.id)).setAttribute('aria-haspopup','dialog');
   for(const row of [...history].reverse().filter(r=>r.unit_no===d.id)){
    const details=disclosure(card,'Sürüm '+row.revision+' · '+revisionInfo(row)+(row.approved?' · Yayında / yayın geçmişi':' · Taslak'));
    for(const [key,label] of fields)el(details,'p',label+' · '+(key==='branch'?(row.data.branchLabel||deputies[row.data.branch]):row.data[key]??'—'));
   }
  }
 }
 function revisionInfo(r){
  return 'Revizyon No. '+String(1+Number(r.revision||0)).padStart(2,'0')+' · Son güncelleme '+date(r.recorded_at||'2026-12-20')+(r.approved===false?' · Taslak':'');
 }
 function documentRef(card,d,type){
  const info=type==='OŞ'||(d.id===0&&['GT','YÖN'].includes(type))?{...d,revision:(d.revision||0)+(d.id===0?(type==='OŞ'||type==='GT'?2:1):0),recorded_at:Math.max(Date.parse(d.recorded_at||'2026-12-21'),Date.parse('2026-12-21'))}:d;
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
 const fields=[['name','Müdürlük adı'],['director','Müdür adı ve soyadı'],['mail','Kurumsal e-posta'],['phone','Telefon'],['phone2','İkinci telefon'],['branch','Kayıt tarihindeki üst makam'],['teams','Şeflikler (/ ile ayırın)'],['role','Pozisyon'],['mission','Görev alanı'],['duty','Görev tanımı'],['budget','Eğitim örneği ödeneği (TL)'],['spent','Eğitim örneği harcaması (TL)'],['sensitive','Hassas görev'],['control','Birim uyum eylemi'],['risk','Birim risk eylemi']];
 function editor(d){
  const form=el(root,'form','','block editor');
  el(form,'h2','Müdürlük bilgileri');
  for(const [key,label] of fields){
   if(key==='branch'){
    const group=box(form,'orgHint');
    el(group,'strong','Üst makam · '+superior(currentChart(),d.id).name);
    el(group,'p','Bağlılığı değiştirmek için Yönetim sekmesinde “Şemayı düzenle”yi seçin.');
    continue;
   }
   const l=el(form,'label',label);
   const input=el(l,['role','name','budget','spent','director','mail','phone','phone2'].includes(key)?'input':'textarea');
   if(['budget','spent'].includes(key)){input.type='number';input.min='0';input.max='99999999999';input.step='0.01'}
   input.name=key;input.value=d[key]??contact(d)[key]??'';input.required=true;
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
   if(data.teams.split('/').some(t=>!t.trim())){msg.textContent='Şeflik adlarını kontrol edin.';return}
   if(people.some(u=>u.id!==d.id&&u.name.toLocaleLowerCase('tr')===data.name.toLocaleLowerCase('tr'))){msg.textContent='Bu müdürlük adı kullanımda.';return}
   for(const key of ['budget','spent'])data[key]=+data[key];
   // Retain the legacy 0..2 code for old clients. The chart revision owns all affiliations.
   const parent=superior(currentChart(),d.id);
   data.branch=parent.id>=0&&parent.id<deputies.length?parent.id:Number(d.branch);
   data.branchLabel=parent.name;
   if(data.spent+(d.id===0?9400000:0)>data.budget){msg.textContent='Harcama ve taahhüt toplamı ödeneği aşamaz.';return}
   const approved=e.submitter?.value==='publish';
   if(approved&&!confirm('Müdür adı, kurumsal iletişim bilgileri, şeflikler, görev tanımı, pozisyon ve bütçe kamuya açılsın mı?'))return;
   const body={unit_no:d.id,revision:(d.revision||0)+1,approved,data};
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
  heading('2025 – 2029','Stratejik plan','Hedefi seçerek ilgili süreçlere ve görev alan müdürlüklere ulaşabilirsiniz.');
  const controls=box(root,'tabs');
  if(manager)button(controls,'Misyon, vizyon ve değerleri düzenle',()=>openText('mission'),'plain');
  planner();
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
   table(details,['Kod',2025,2026,2027,2028,2029],list.map(g=>[g.code,...Object.values(g.annual).map(v=>fmt(v)+' '+g.unit)]));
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
  details.ontoggle=()=>{
   if(!details.open||details.childElementCount>1)return;
   el(details,'p','Süreç sahibi · '+unitName(p.owner)+'   /   '+p.targets.join(', ')+'   /   Sürüm '+r.revision+' · '+revisionInfo(r));
   el(details,'small','Eğitim modeli · Sahada uygulandığına ilişkin kanıt oluşturmaz.');
   const tags=box(details,'tabs');
   for(const u of p.units)button(tags,unitName(u),()=>go('org',people.find(x=>x.key===u).id,'Süreçler'));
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
    table(steps,['Adım','Müdürlük','Görevli','Üretilen kayıt'],sequence(p).filter(n=>![0,4].includes(n.k)).map((n,i)=>[(i+1)+' · '+n.label,unitName(n.unit),n.position||people.find(d=>d.key===n.unit)?.role,n.record||'—']));
   }else table(steps,['Adım','Müdürlük','Görevli'],p.nodes.filter(n=>![0,4].includes(n.k)).map(n=>[n.label,unitName(n.unit),n.k===2?'Şef':people.find(d=>d.key===n.unit)?.role]));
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
  if(session)button(root,'Süreç hiyerarşisi ve raporlama',()=>go('hierarchy'),'primary');
  const controls=box(root,'filters');
  let unit='',category='';
  picker(controls,'Hedef',[['','Tümü'],...goals.map(g=>[g.code,g.code+' · '+g.title])],track,x=>{track=x;list()});
  picker(controls,'Birim',[['','Tümü'],...people.map(d=>[d.key,d.name])],unit,x=>{unit=x;list()});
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
  const released=directory.map(d=>({...d,...history.findLast(v=>v.approved&&v.unit_no===d.id)?.data,key:d.key}));
  const unit=(key,approved)=>(approved?released:people).find(p=>p.key===key);
  hierarchy(host,{records,published,goals,objectives,state:refreshState,
   display:(u,a)=>unit(u,a)?.name||u,roleFor:(u,a)=>unit(u,a)?.role||'',
   openFlow:id=>{if(go('flows'))current.show(id)}
  });
  return published!==null;
 }
 function merge(){
  people=directory.map(d=>{
   const r=history.filter(h=>h.unit_no===d.id).at(-1);
   return r?{...d,...r.data,id:d.id,key:d.key,ref:d.ref,revision:r.revision,approved:r.approved??true,recorded_at:r.recorded_at}:d;
  });
 }
 async function readPublic(){
  return Promise.all(['published_units','published_results','published_flows','str_monthly_public','str_public_bulletins','str_indicator_public','str_strategy_public'].map(k=>request('/rest/v1/rpc/'+k)));
 }
 function applyPublic(data){
  const [rows,pub,published,monthly,articles]=data;registry=data[6]||{};
  history=rows;results=pub;records=latest(published);summary=[...(monthly||[]),...(data[5]||[])];applyTexts(articles||[]);news=(articles||[]).filter(n=>!isPageText(n));merge();
  lastPublic=JSON.stringify(data);
 }
 async function syncPublic(){
  if(session||syncing||updating||!ready||document.hidden||document.querySelector('dialog[open]')||!['home','org','directory','monitor','bulletins','program','performance','goals','publicActions'].includes(view))return;
  const current=bridge;
  syncing=true;
  try{
   const id=loadId,data=await readPublic();
   if(id!==loadId||current!==bridge||session||document.querySelector('dialog[open]')||(!failed&&lastPublic===JSON.stringify(data)))return;
   const restore=preserveScreen(root,view);
   applyPublic(data);failed=false;await render();restore();
  }catch{if(current===bridge&&!session&&!updating&&!failed){failed=true;el(notice,'span','Güncelleme alınamadı. Son alınan veriler gösteriliyor.')}}
  finally{syncing=false}
 }
 setInterval(syncPublic,60000);
 document.addEventListener('visibilitychange',syncPublic);
 async function readPanel(manual){
  const optional=(promise,otherwise)=>manual?promise:promise.catch(()=>otherwise);
  const [rows,pub,mine,texts,actions,indicators,publication,state]=await Promise.all([
   request('/rest/v1/unit_versions?select=unit_no,revision,recorded_at,data,approved&order=revision.asc,unit_no.asc',{token:session}),
   request('/rest/v1/rpc/published_results'),
   tasks(request,session,{op:'mine'}).catch(()=>false),
   optional(request('/rest/v1/rpc/str_public_bulletins'),[]),
   optional(request('/rest/v1/rpc/str_monthly_public'),[]),
   optional(request('/rest/v1/rpc/str_indicator_public'),[]),
   optional(request('/rest/v1/rpc/str_strategy_public'),{}),
   request('/rest/v1/rpc/str_workspace',{method:'POST',token:session,body:{op:'list',p:{mode:space}}}).catch(()=>null)
  ]);
  const available=!!state?.me&&Array.isArray(state.rows)&&!!state.session;
  if(manual&&enabled&&!available&&workspaceViews.includes(view))throw Error('Atölye verisi yenilenemedi.');
  return ()=>{
   if(!manual||available)enabled=available;
   initialState=available&&(workspaceViews.includes(view)||view==='home')?state:null;
   registry=publication||{};summary=[...actions,...indicators];applyTexts(texts||[]);assignmentFailed=mine===false;assignment=mine||null;
   history=rows;results=pub;merge();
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
  refreshState={};refreshUI.clear();space='training';role=member?.role;transfer=initialState=null;enabled=false;help.modal.close();
  registry={};live=null;applyTexts([]);news=[];lastPublic='';assignment=null;assignmentFailed=false;trail.length=0;dialog.close();dialog.replaceChildren();draft={};summary=[];year=2026;filter='';hide();session=token;manager=member?.role==='manager';
  unitId=null;editing=dirty=false;view='home';track='';period='auto';
  records=examples();history=[];people=directory;results=[];
  const current={context:()=>({people,records,view,unitId,track,assignment,flow:view==="flows"?current.flow:null}),name:unitName,goals:()=>goals,openHierarchy:()=>go('hierarchy'),refresh(rows){if(current===bridge){records=rows;if(!updating&&ready&&!dirty&&!editing&&!workspaceViews.includes(view)&&!isMonth(view)&&!Object.hasOwn(reports,view)&&!special.includes(view))render()}}};
  removeGuide?.();removeGuide=session?null:publicGuide(()=>!session&&bridge===current&&ready?{people,records,unitId:view==='org'?unitId:null}:null,go);
  bridge=current;load(current);if(!session&&new URLSearchParams(location.search).get('birim')==='fen-isleri')go('org',0);return current;
 }
 document.querySelector('#home').onclick=()=>go('home');
 return {start,canLeave,resumeLogin:()=>!!pending?.panel,home:()=>go('home')};
}
