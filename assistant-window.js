// The window lives outside the view that the portal replaces on navigation.
// Keep drafts in this session's DOM only. Logout disposes the whole window.
const symbol=`<svg class="aiMark" viewBox="0 0 44 40" aria-hidden="true" fill="none" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
 <path stroke="#17546d" d="M11 10 22 5l11 5M22 5v10M11 10l5 6m17-6-5 6"/>
 <g stroke="#a7450b" fill="#ff9d52"><circle cx="11" cy="10" r="2.5"/><circle cx="22" cy="5" r="3.1"/><circle cx="33" cy="10" r="2.5"/></g>
 <rect x="3" y="21" width="38" height="8" rx="4" fill="#ffa562" stroke="#a7450b"/>
 <rect x="7" y="15" width="30" height="21" rx="9" fill="#f7fdff" stroke="#164664"/>
 <rect x="10.5" y="18.5" width="23" height="14" rx="6" fill="#174862" stroke="none"/>
 <path stroke="#bdedff" stroke-width="2.7" d="M17 23v2m10-2v2"/><path stroke="#ffb171" d="M19 28q3 2 6 0"/>
</svg>`;

export function assistantWindow({id,label,subtitle,content}){
 const root=document.createElement('div');
 root.id=id;
 root.className='assistantWindow';
 root.innerHTML=`<button class="aiLaunch" type="button" aria-haspopup="dialog" aria-expanded="false" aria-controls="${id}-window" aria-label="${label}">${symbol}<span>TBBStr</span></button>
  <dialog id="${id}-window" aria-label="${label}" aria-modal="false">
   <header>${symbol}<div><strong>TBBStr</strong><span>${subtitle}</span></div>
    <button type="button" title="Küçült" aria-label="TBBStr’yi küçült"><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M3 10h12" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button>
   </header>
   ${content}
  </dialog>`;
 const launcher=root.firstElementChild,dialog=root.querySelector('dialog'),form=root.querySelector('form');
 const minimize=dialog.querySelector('header button'),input=form.querySelector('textarea,input');
 const viewport=window.visualViewport;
 function position(){
  if(!viewport||!dialog.open)return;
  root.style.setProperty('--aiViewport',viewport.height+'px');
  root.style.setProperty('--aiLift',Math.max(0,window.innerHeight-viewport.height-viewport.offsetTop)+'px');
 }
 function sync(){
  launcher.hidden=dialog.open;
  launcher.setAttribute('aria-expanded',String(dialog.open));
  position();
 }
 function show(){
  if(!dialog.open)dialog.show();
  sync();
 }
 function focus(){
  if(!dialog.open)return;
  form.scrollTop=0;
  if(!input.matches(':disabled'))input.focus({preventScroll:true});
 }
 function close(){
  const inside=dialog.contains(document.activeElement);
  dialog.close();sync();
  if(inside)launcher.focus({preventScroll:true});
 }
 minimize.onclick=close;
 dialog.onclose=sync;
 dialog.onkeydown=e=>{
  if(e.key==='Escape'&&!e.isComposing){e.preventDefault();e.stopPropagation();close()}
 };
 viewport?.addEventListener('resize',position);
 viewport?.addEventListener('scroll',position);
 function dispose(){
  viewport?.removeEventListener('resize',position);
  viewport?.removeEventListener('scroll',position);
  dialog.close();root.remove();
 }
 document.body.append(root);
 return {root,dialog,launcher,form,input,show,focus,close,dispose};
}
