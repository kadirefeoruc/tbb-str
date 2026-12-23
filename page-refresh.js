// Only the route survives a full browser reload. Authentication and form contents
// stay in memory and are never copied into storage.
const storageKey='str:last-screen:1';
export function takeRoute(){
 try{
  const saved=sessionStorage.getItem(storageKey);
  sessionStorage.removeItem(storageKey);
  if(saved&&performance.getEntriesByType('navigation')[0]?.type==='reload')return JSON.parse(saved);
 }catch{}
 return null;
}
export function leaveRoute({panel,view,unitId,tab,year,space}){
 try{
  sessionStorage.setItem(storageKey,JSON.stringify({panel,view,unitId,tab,year,space}));
 }catch{}
}
export function profileTabs(panel,manager){
 return ['Genel bakış','Alt organizasyon','Personel','Görevler','Yönetmelik','Hizmet standartları','Hedefler','Süreçler',
  ...(panel?['Kontrol listeleri']:[]),'Bütçe','Belgeler',...(panel?['Birim planları']:[]),...(manager&&panel?['Revizyon arşivi','Yönetim']:[])];
}
export function restoreRoute(saved,allowed,manager,units){
 if(!saved||!allowed.includes(saved.view))return null;
 const view=saved.view;
 const id=saved.unitId;
 // Published unit numbers remain permanent when an older unit is inactive.
 const exists=Array.isArray(units)?units.some(d=>d?.id===id&&d.active!==false):id<units;
 const unitId=Number.isInteger(id)&&id>=0&&id<512&&exists?id:null;
 const tabs=view==='org'?profileTabs(saved.panel,manager):['queue','control','risk','plan','process','budget'];
 const tab=tabs.includes(saved.tab)?saved.tab:'Genel bakış';
 const year=[2025,2026,2027,2028,2029].includes(saved.year)?saved.year:2026;
 return {view,unitId,tab,year,space:saved.panel&&saved.space==='corporate'?'corporate':'training'};
}
export function refreshControls(line,onRefresh){
 const button=document.createElement('button'),note=document.createElement('div');
 button.type='button';button.className='pageRefresh';button.title='Sayfayı yenile';
 button.setAttribute('aria-label',button.title);
 button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 10a8 8 0 1 0-.8 6.2M20 4v6h-6"/></svg>';
 line.prepend(button);line.after(note);
 note.className='pageFeedback';note.setAttribute('role','status');
 let timer;
 function clear(){clearTimeout(timer);note.textContent=''}
 function message(text,error=false){
  clear();note.dataset.error=String(error);note.textContent=text;
  timer=setTimeout(clear,error?6500:2300);
 }
 button.onclick=async()=>{
  if(button.disabled)return;
  clear();button.disabled=true;button.setAttribute('aria-busy','true');
  try{await onRefresh(message)}
  catch{message('Sayfa yenilenemedi. Bağlantınızı kontrol edip yeniden deneyin.',true)}
  finally{button.disabled=false;button.removeAttribute('aria-busy')}
 };
 return {button,clear};
}
// Save only visible filter controls. Do not replay writes, form fields or private notes.
export function preserveScreen(root,view){
 const fields=({catalog:'.filters select,.filters input',control:'.tabs select,.tabs input[type=search]',performance:'.tabs select',directory:'input',program:'.budgetPanel select',org:'.budgetPanel select'})[view];
 const values=fields?[...root.querySelectorAll(fields)].map(n=>n.value):[];
 const open=new Set();
 const details=()=>[...root.querySelectorAll('details')].map((d,i)=>[d,d.dataset.processId||[i,d.firstElementChild?.textContent].join(':')]);
 const keep=['catalog','org','performance','goals','program','about','control','annual'].includes(view);
 if(keep)for(const [d,id] of details())if(d.open)open.add(id);
 const top=window.scrollY;
 return ()=>{
  if(fields)for(const [i,v] of values.entries()){
   const f=root.querySelectorAll(fields)[i];
   if(!f||f.value===v||f.options&&![...f.options].some(o=>o.value===v))continue;
   f.value=v;
   if(f.options)f.onchange?.();else f.oninput?.();
  }
  if(open.size)for(const [d,id] of details())if(open.has(id)){
   d.open=true;d.ontoggle?.();
  }
  window.scrollTo(0,top);
 };
}
