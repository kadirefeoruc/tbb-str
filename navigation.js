import {pageInfo} from './page-info.js?v=task74';
export const workspaceViews=['tasks','controlEntry','controlReview','controlResults','controlPlan','riskEntry','riskReview','riskMatrix','riskPlan','riskReport','riskStrategy','entryStatus','workSettings'];
const groups=[
 ['home','Yönetim paneli',[['home','Genel bakış'],['tasks','Görevlerim']]],
 ['org','Kurumsal yapı',[['org','Organizasyon'],['units','Müdürlükler']]],
 ['goals','Stratejik yönetim',[['goals','Stratejik plan'],['performance','Performans programı'],['program','Program bütçe'],['annualReport','Faaliyet raporu']]],
 ['catalog','Süreç yönetimi',[['catalog','Süreçler'],['hierarchy','Süreç hiyerarşisi ve raporlama'],['flows','Akış panosu']]],
 ['control','İç kontrol',[['controlEntry','Mevcut durum analizi'],['control','Şart kataloğu'],['controlReview','Grup değerlendirmesi'],['controlResults','Değerlendirme sonuçları'],['controlPlan','Uyum eylem planı']]],
 ['risk','Risk yönetimi',[['riskEntry','Risk analizi'],['riskPlan','Risk kontrol eylem planı'],['riskReport','İzleme ve raporlama']]],
 ['monthly','Veri girişi ve izleme',[['entryStatus','Veri girişi durum bilgisi'],['monthly','Performans gerçekleşmeleri'],['budgetEntry','Bütçe gerçekleşmeleri'],['controlMonth','İç kontrol eylem gerçekleşmeleri'],['riskMonth','Risk eylem gerçekleşmeleri'],['processMonth','Süreç göstergeleri'],['queue','Onay bekleyen işlemler'],['extraTime','Ek süre talepleri']]],
 ['report','Yönetim raporları',[['goalReport','Stratejik plan izleme'],['performanceReport','Performans programı izleme'],['budgetReport','Bütçe izleme'],['comparison','Performans ve bütçe karşılaştırması'],['report','Aylık izleme ve eylem raporları'],['publicActions','Yayımlanan eylem planları']]],
 ['settings','Sistem yönetimi',[['user-admin','Kullanıcılar'],['workSettings','Çalışma grupları'],['settings','Aylık izleme yetkileri'],['editorial','Kamuoyu yayınları']]]
];
export function reviewAccess(state){
 const allowed=new Set([state?.leaders,state?.deputies].flatMap(group=>Object.entries(group||{}).filter(([,id])=>id&&id===state.me).map(([scope])=>scope)));
 return {entryStatus:!!state?.me&&Object.entries(state.leaders||{}).some(([k,id])=>k.startsWith('H')&&id===state.me),controlLead:!!state?.me&&Object.entries(state.leaders||{}).some(([k,id])=>id===state.me&&!k.startsWith('H')),controlReview:[...allowed].some(key=>!key.startsWith('H')),riskReview:[...allowed].some(key=>key.startsWith('H'))};
}
export const menuGroups=(manager,enabled=true,access)=>groups.filter(([key])=>manager||key!=='settings').map(([key,name,links])=>[key,name,links.filter(([id])=>{
 if(id==='entryStatus'&&!manager&&!access?.entryStatus)return false;
 if(!enabled&&id!=='tasks'&&workspaceViews.includes(id))return false;
 return manager||access?.[id]!==false;
})]).map(g=>g[0]==='risk'&&!enabled?[g[0],g[1],[['risk','Örnek risk analizi']]]:g);
export function navigation(nav,manager,current,visit,icon,enabled=true,access){
 nav.classList.add('groupMenu');
 for(const [key,title,pages] of menuGroups(manager,enabled,access)){
  const group=document.createElement('details'),head=document.createElement('summary');
  const active=pages.some(([id])=>id===current);
  head.title=title;head.setAttribute('aria-label',title);
  const name=document.createElement('span');name.textContent=title;head.append(name);icon(head,key);
  group.name='workspace-menu';group.append(head);nav.append(group);
  if(active){group.open=true;group.className='current'}
  for(const [id,label] of pages){
   const b=document.createElement('button');b.type='button';b.textContent=label;b.dataset.route=id;
   if(id===current)b.setAttribute('aria-current','page');
   b.onclick=()=>visit(id);
   group.append(b);
  }
 }
}
const riskGuidePages=new Map([['riskEntry',7],['riskPlan',17],['riskReport',29]]);
export function helpBar(root,context,guide){
 const line=document.createElement('div');line.className='pageTools';
 const group=document.createElement('div');group.className='pageHelp';line.append(group);
 const info=document.createElement('button');info.type='button';info.textContent='Sayfa bilgisi';
 info.setAttribute('aria-haspopup','dialog');group.append(info);
 const manual=document.createElement('a');manual.textContent='Kullanım Kılavuzu';
 manual.className='riskManual';manual.target='_blank';manual.rel='noopener';manual.hidden=true;
 group.append(manual);
 function update(){
  const {session,view}=context();
  const page=session&&riskGuidePages.get(view);
  manual.hidden=!page;
  if(!page){manual.removeAttribute('href');return}
  manual.href='./TBB_STR_Risk_Yonetimi_Kullanici_El_Kitabi.pdf#page='+page+'&view=FitH';
  manual.title='Risk yönetimi ve aylık izleme · PDF · Sayfa '+page+' · Yeni sekmede açılır';
  manual.setAttribute('aria-label','Kullanım Kılavuzu (PDF, yeni sekmede açılır)');
 }
 const modal=document.createElement('dialog');modal.className='infoDialog';modal.setAttribute('aria-labelledby','infoTitle');
 document.body.append(modal);root.before(line);
 const add=(tag,text,host=modal)=>{const el=document.createElement(tag);el.textContent=text;host.append(el);return el};
 const show=c=>{
  const data=pageInfo(c.view,c);
  modal.replaceChildren();
  const close=add('button','×');close.className='infoClose';close.setAttribute('aria-label','Kapat');close.onclick=()=>modal.close();
  add('small','SAYFA BİLGİSİ');add('h2',data.title).id='infoTitle';
  const list=add('ul','');for(const item of data.bullets)add('li',item,list);
  if(c.session&&riskGuidePages.has(c.view))add('button','Örnek risk analizi').onclick=()=>{modal.close();c.sample()};
  else if(c.session&&c.view!=='guide')add('button','Kullanım kılavuzu').onclick=()=>{modal.close();guide()};
  modal.showModal();
 };
 info.onclick=()=>show(context());
 const sign=document.getElementById('dismiss');
 if(sign){
  const login=info.cloneNode(true);
  login.className='loginInfo';
  login.onclick=()=>show({view:document.getElementById('change-password').hidden?'login':'password'});
  sign.before(login);
 }
 modal.onclick=e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}};
 return {line,group,manual,modal,update};
}
