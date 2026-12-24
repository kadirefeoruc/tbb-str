import {conditions} from './conditions.js';
import {actionCheck,renderActions} from './control-entry.js?v=metrics63';

const status={empty:'Başlanmadı',draft:'Taslak',returned:'İade edildi',submitted:'Grupta',
 included:'Yönetici onayında',approved:'Onaylandı',unassigned:'Atama bekliyor',closed:'Kapalı'};
const finalized=r=>!!(r.data.actions?.length||r.data.reason?.trim());

function el(parent,tag,text='',cls=''){
 const n=document.createElement(tag);n.textContent=text;n.className=cls;parent.append(n);return n;
}
function button(parent,text,fn,cls=''){
 const n=el(parent,'button',text,cls);n.type='button';n.onclick=fn;return n;
}
function field(parent,title,value){
 const p=el(parent,'p','','wr-note');el(p,'b',title+' · ');p.append(value||'Belirtilmemiş');
}
function assessment(parent,r){
 const panel=el(parent,'div','','roundAssessment');
 el(panel,'b',r.code+' · '+conditions[r.code]);
 field(panel,'Onaylı mevcut durum',r.data.text);
 field(panel,'Tespit edilen eksiklik',r.data.gap);
}
function note(parent,title){
 const input=el(el(parent,'label',title),'textarea');
 input.setAttribute('aria-label',title);input.rows=2;input.maxLength=3000;return input;
}

// The server supplies eligibility, including any optional assignments. Never infer
// permission from a visible assessment or from the absence of a first-round row.
export function actionRound(host,ctx,approved,helpers){
 const {state,position={}}=ctx,{actionRound:round,me}=state;
 if(!round||ctx.manager||ctx.space!=='training')return false;
 const open=state.phases?.controlPlan===true,units=ctx.allUnits??ctx.people;
 const pending=r=>!!(r.data.planProposal&&!r.data.planProposal.note||!finalized(r)&&round.locked?.includes(r.code));
 const primary=r=>round.tasks?.[r.code]===me;
 const rows=r=>(round.rows||[]).filter(a=>a.entry_id===r.id&&a.code===r.code);
 const mine=r=>rows(r).find(a=>a.author===me);
 const incoming=r=>rows(r).filter(a=>a.status==='submitted');
 const progress=r=>round.progress?.find(a=>a.code===r.code);
 const statusOf=r=>status[mine(r)?.status]||(finalized(r)?status.approved:pending(r)?status.included:status.empty);
 const members=approved.filter(r=>me&&round.eligible?.includes(r.code))
  .sort((a,b)=>Number(primary(b))-Number(primary(a)));
 const reviews=approved.filter(r=>{
  const k=r.code.split(' ')[0];
  return me&&(state.leaders?.[k]===me||state.deputies?.[k]===me);
 });
 const root=el(host,'div','','actionRound wr-no-print');
 el(root,'style',`
 .actionRound{margin-top:14px;overflow-wrap:anywhere}
 .actionRound .roundAssessment{background:#f5f6ff;border-left:3px solid #6b61cc;border-radius:7px;padding:14px;margin:14px 0}
 .actionRound .roundAssessment p:last-child{margin-bottom:0}
 .actionRound .roundCards{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(min(340px,100%),1fr));align-items:start}
 .actionRound .roundContribution{border:1px solid #d7dce7;border-radius:9px;padding:14px;min-width:0}
 .actionRound .roundItem{padding:9px 0;border-top:1px solid #e3e7f3}
 .actionRound .roundItem p{margin:.25em 0;font-size:.94em}
 .actionRound .roundMember [hidden]{display:none}
 .actionRound .roundSelection{flex:1 1 320px;min-width:0}
 .actionRound .roundSelection select{max-width:100%;width:100%;text-overflow:ellipsis}
 .actionRound .roundMember .performance-form{margin:10px 0}
 .actionRound .roundReview .wr-check{align-items:baseline}
 .actionRound .roundReview .wr-check input{flex-shrink:0;width:auto}
 `);
 if(!open)el(root,'p','Eylem geliştirme aşaması kapalı. Kayıtları inceleyebilirsiniz.','warning');
 if(!members.length&&!reviews.length){
  el(root,'p','Henüz size uygun onaylı bir şart yok. İlk turda değerlendirdiğiniz şartlara eylem öneremezsiniz.');
  return true;
 }
 let dirty=false;
 function mark(v){dirty=v;helpers.mark(v)}
 function leave(){
  if(dirty&&!confirm('Kaydedilmemiş değişikliklerden vazgeçilsin mi?'))return false;
  mark(false);return true;
 }
 function select(parent,title,name,list,label,current,draw){
  const input=el(el(parent,'label',title,'roundSelection'),'select');input.name=name;
  input.setAttribute('aria-label',title);
  for(const r of list)input.add(new Option(label(r),r.code));
  input.value=current.code;
  input.onchange=()=>{
   if(!leave()){input.value=current.code;return}
   current=list.find(r=>r.code===input.value);position[name]=current.code;draw(current);
  };
 }
 function showActions(parent,data,picked){
  const unit=i=>units[i]?.name||'—';
  for(const a of data.actions||[]){
   const section=el(parent,'div','','roundItem');
   if(picked){
    const title=el(section,'label','','wr-check'),box=el(title,'input');
    box.type='checkbox';box.checked=true;title.append(a.text);
    box.onchange=()=>mark(true);picked.push({box,a});
   }else el(section,'b',a.text);
   field(section,'Sorumlu müdürlük',unit(a.unit));
   if(a.partners?.length)field(section,'İş birliği',a.partners.map(unit).join(', '));
   field(section,'Beklenen çıktı',a.output);
   field(section,'Performans göstergeleri ve hedef değerleri',a.indicator);
   field(section,'Tamamlanma tarihi',a.due?.split('-').reverse().join('.'));
  }
  if(data.reason)field(parent,'Eylem önerilmeme gerekçesi',data.reason);
 }
 function participant(parent){
  const box=el(parent,'section','','roundMember');
  el(box,'h3','2. tur · Eylem önerilerim');
  const tasks=members.filter(primary);
  const done=tasks.filter(r=>['submitted','included','approved'].includes(mine(r)?.status)).length;
  el(box,'p',(tasks.length?done+' / '+tasks.length+' görev gruba gönderildi. ':'')+
   'İlk turda başkalarının değerlendirdiği şartlar için eksikliği giderecek eylemler geliştirin.');
  const initial=members.find(r=>r.code===position.actionCode)||members.find(r=>mine(r)?.status==='returned')||
   members.find(r=>!finalized(r)&&!pending(r)&&(!mine(r)||mine(r).status==='draft'))||members[0];
  position.actionCode=initial.code;
  select(box,'Genel şart','actionCode',members,r=>r.code+' · '+(primary(r)?'Görevim':'Ek katkı')+' · '+statusOf(r),initial,draw);
  const content=el(box,'div');
  function draw(r){
   content.replaceChildren();assessment(content,r);
   const own=mine(r);
   if(own?.note)el(content,'p','İade gerekçesi · '+own.note,'warning');
   if(!open||pending(r)||finalized(r)||own&&!['draft','returned'].includes(own.status)){
    if(own){el(content,'h4','Önerim · '+statusOf(r));showActions(content,own)}
    else if(open)el(content,'p','Bu şart için öneri girişi kapandı.');
    return;
   }
   const actions=structuredClone(own?.actions||[]);
   const form=el(content,'div');
   const reason=note(content,'Eylem gerekmiyorsa gerekçesi');reason.value=own?.reason||'';
   const alert=el(content,'p');alert.setAttribute('role','alert');
   function changed(){mark(true);alert.textContent='';reason.parentElement.hidden=!!actions.length}
   reason.oninput=changed;reason.parentElement.hidden=!!actions.length;
   renderActions(form,actions,{people:units,unit:r.unit,multiIndicators:true},changed);
   function persist(op){
    const why=actions.length?'':reason.value.trim();
    if(op==='submitAction'){
     const error=actions.length?actionCheck(actions):!why&&'Eylem ekleyin veya eylem gerekmiyorsa gerekçe yazın.';
     if(error){alert.textContent=error;return}
    }
    helpers.save(op,{entry:r.id,entryRev:r.rev,rev:own?.rev??0,actions,reason:why});
   }
   const bar=el(content,'div','','wr-tools');
   button(bar,'Taslağı kaydet',()=>persist('saveAction'),'plain');
   button(bar,'Gruba gönder',()=>persist('submitAction'));
  }
  draw(initial);
 }
 function reviewer(parent){
  const box=el(parent,'section','','roundReview');
  el(box,'h3','2. tur · Grup değerlendirmesi');
  const total=reviews.reduce((n,r)=>n+incoming(r).length,0);
  el(box,'p',reviews.length+' onaylı şart · '+total+' öneri grupta');
  const detail=el(box,'details');el(detail,'summary','Şart bazında görev takibi');
  for(const r of reviews){
   const p=progress(r);
   const line=el(detail,'div','','taskLine');el(line,'b',r.code+' · '+(p?.username||'Atama yok'));
   el(line,'span',(status[p?.status]||'—')+' · '+incoming(r).length+' öneri');
  }
  const initial=reviews.find(r=>r.code===position.reviewCode)||reviews.find(r=>r.data.planProposal?.note)||
   reviews.find(r=>incoming(r).length)||reviews[0];
  position.reviewCode=initial.code;
  const tools=el(box,'div','','wr-tools');
  select(tools,'Onaylı genel şart','reviewCode',reviews,r=>r.code+' · '+(r.data.planProposal?.note?'Yönetici iadesi':
   pending(r)?status.included:finalized(r)?status.approved:incoming(r).length+' öneri'),initial,draw);
  const content=el(box,'div');
  function draw(r){
   content.replaceChildren();assessment(content,r);
   const proposal=r.data.planProposal,sources=incoming(r);
   if(proposal?.note)el(content,'p','Yöneticinin iade gerekçesi · '+proposal.note,'warning');
   if(pending(r)){el(content,'h4','Grup önerisi yönetici onayında');showActions(content,proposal);return}
   if(finalized(r)){el(content,'p','Bu şart için plan onaylandı.');return}
   if(!sources.length){el(content,'p','Bu şart için henüz gruba gönderilmiş öneri yok.');return}
   if(sources.some(a=>a.author===me)){
    el(content,'p','Bu şarta siz de katkı verdiniz. Değerlendirmeyi diğer grup sorumlusu yapmalıdır.','warning');return;
   }
   const launch=button(content,'Karşılaştır',()=>{
    launch.remove();compare(content,r,sources);
   });
  }
  draw(initial);
 }
 function compare(parent,r,sources){
  const picked=[],notes=[];
  if(open)el(parent,'p','Ortak metne alacağınız eylemleri işaretleyin. Tüm öneriler birlikte işleme alınır. Düzeltme gereken öneriyi önce katılımcıya iade edin.');
  const cards=el(parent,'div','','roundCards');
  for(const row of sources){
   const card=el(cards,'article','','roundContribution');
   el(card,'h4',row.username+' · Rev. '+row.rev);
   showActions(card,row,open?picked:null);
   if(!open)continue;
   const back=el(card,'details');el(back,'summary','Katılımcıya iade et');
   const why=note(back,'İade gerekçesi');why.required=true;why.oninput=()=>mark(true);notes.push(why);
   button(back,'İade et',()=>{
    const text=why.value.trim();
    if(!text){why.value='';why.reportValidity();return}
    if(notes.some(n=>n!==why&&n.value.trim())&&!confirm('Diğer iade gerekçeleri kaydedilmeyecek. Devam edilsin mi?'))return;
    helpers.save('returnAction',{entry:r.id,entryRev:r.rev,id:row.id,rev:row.rev,note:text});
   },'reject');
  }
  if(!open)return;
  const alert=el(parent,'p');alert.setAttribute('role','alert');
  const bar=el(parent,'div','','wr-tools');
  function edit(actions,reason){
   if(notes.some(n=>n.value.trim())&&!confirm('Yazılan iade gerekçeleri gönderilmeden ortak öneriye geçilsin mi?'))return;
   mark(false);helpers.edit(r,sources,helpers.combineActions(actions),reason);
  }
  const prior=r.data.planProposal;
  if(prior?.note)button(bar,'İade edilen grup önerisini düzelt',()=>edit(prior.actions||[],prior.reason||''),'plain');
  button(bar,'Seçilen önerileri birleştir',()=>{
   const actions=picked.filter(x=>x.box.checked).map(x=>x.a);
   const why=actions.length?'':[...new Set(sources.map(row=>row.reason?.trim()).filter(Boolean))].join('\n');
   if(!actions.length&&!why){alert.textContent='Birleştirmek için en az bir eylem seçin.';return}
   edit(actions,why);
  });
 }
 const tabs=el(root,'div','','wr-tools'),panel=el(root,'div');
 const dual=reviews.length&&members.length;
 function switchTo(role){
  if(role===position.actionRole&&panel.childElementCount||!leave())return;
  position.actionRole=role;panel.replaceChildren();
  for(const tab of tabs.children){
   const active=tab.value===role;tab.className=active?'':'plain';tab.setAttribute('aria-pressed',String(active));
  }
  if(role==='review')reviewer(panel);else participant(panel);
 }
 if(dual){
  button(tabs,'Grup değerlendirmesi',()=>switchTo('review')).value='review';
  button(tabs,'Eylem önerilerim',()=>switchTo('member')).value='member';
 }
 switchTo(!reviews.length||dual&&(position.actionRole==='member'||!position.actionRole&&position.actionCode)?'member':'review');
 return true;
}
