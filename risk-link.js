import {riskEventKey} from './risk-tasks.js?v=workshop67';
import {staleRisk,stepKey} from './flow-risk.js?v=route66';
export const duties={lead:'Birim koordinatörü',head:'Harcama yetkilisi',finance:'Mali Hizmetler',board:'İç Kontrol İzleme ve Yönlendirme Kurulu',mayor:'Belediye Başkanı'};
export function roleFor(ctx,role,unit=-1){
 return ctx.space==='training'&&ctx.manager||ctx.riskState?.roles?.some(r=>r.role===role&&r.unit===unit&&r.user===ctx.state.me);
}
const query=(c,op,p={})=>c.request('/rest/v1/rpc/str_risk',{token:c.token,method:'POST',body:{op,p:{...p,mode:c.space,session:c.state.session}}});
export function linkRows(state,extra){
 const rows=new Map(state.rows.filter(r=>r.kind==='risk').map(r=>[r.id,r]));
 for(const r of extra.rows||[])if(!rows.has(r.id)||r.rev>rows.get(r.id).rev)rows.set(r.id,r);
 const linked=new Set();
 for(const b of extra.books||[])for(const r of b.published||[]){
  if(b.unit===-1){for(const id of r.sources||[])linked.add(id);continue}
  const source=rows.get(r.id);
  if(source&&source.rev>r.rev)continue;
  rows.set(r.id,{...source,...r,data:{...source?.data,...r.data}});
 }
 return Array.from(rows.values(),r=>({...r,admin:linked.has(r.id)}));
}
export function riskBridge({request,token,go,get}){
 const fetchRows=async()=>{
  const {space,enabled,active}=get();
  if(!enabled||!active)throw Error('Risk verileri kullanılamıyor.');
  const state=await request('/rest/v1/rpc/str_workspace',{token,method:'POST',body:{op:'list',p:{mode:space}}});
  const extra=await query({request,token,state,space},'state');
  if(!get().active||get().space!==space||!extra)throw Error('Çalışma alanı değişti.');
  return {state,extra};
 };
 return {
  async published(unit){const {extra}=await fetchRows();return extra.books.find(b=>b.unit===unit)?.published||[]},
  async rows(){const {state,extra}=await fetchRows();return linkRows(state,extra)},
  async enabled(){return (await fetchRows()).extra.allowAI===true},
  open(record,node){
   if(!get().active||!get().enabled)return;
   go('riskEntry',null,undefined,{riskFocus:{process:record.process_id,unit:get().people.find(p=>p.key===node?.unit)?.id,
    activity:node?.id,stepKey:node?stepKey(node):undefined}});
  }
 };
}
export async function loadRisk(ctx){
 ctx.riskRpc=(op,p)=>query(ctx,op,p);
 const s=await ctx.riskRpc('state');
 if(!s||!Array.isArray(s.books))throw Error('Risk çalışma alanı yüklenemedi.');
 ctx.riskState=s;
 const rows=linkRows(ctx.state,s);
 s.changed=rows.filter(r=>r.data.process&&staleRisk(ctx.records.find(f=>f.process_id===r.data.process),r)).map(r=>r.id);
 ctx.state.rows=[...ctx.state.rows.filter(r=>r.kind!=='risk'),...rows];
 ctx.notifyRisk=r=>ctx.riskRpc('alert',{id:r.id});
}
function el(p,tag,t='',cl=''){
 const n=document.createElement(tag);n.className=cl;n.textContent=t;p.append(n);return n;
}
function button(p,t,fn){
 const b=el(p,'button',t,'plain');b.type='button';b.onclick=fn;return b;
}
function select(p,t,options){
 const s=el(el(p,'label',t),'select');
 for(const [v,label] of options)s.add(new Option(label,v));
 return s;
}
export function accessPanel(host,c){
 const block=el(host,'details','','block rpSettings');
 el(block,'summary','Risk planı yetkileri ve TBBSTR');
 const section=el(block,'div');
 const users=c.state.users;
 function paint(){
  section.replaceChildren();
  const msg=el(section,'small');msg.role='status';
  async function change(op,p){
   section.inert=true;
   try{await c.riskRpc(op,p);await loadRisk(c);paint()}
   catch{msg.textContent='İşlem tamamlanamadı. Oturumu ve yetkinizi kontrol edin.'}
   finally{section.inert=false}
  }
  if(c.space==='training'){
   const lab=c.riskState.lab;
   if(lab){
    el(section,'h3','Risk atölyesi · Oturum '+c.state.session);
    el(section,'p','1. tur için Atölye yönetiminde risk tespiti, grup değerlendirmesi, yönetici onayı ve birim planını sırayla açın.');
    const line=el(section,'div','','rpBar');
    const phase=select(line,'2. tur · İdare planı',[['0','Kapalı'],['1','Açık']]);
    phase.value=lab.strategic?'1':'0';
    const limit=select(line,'Risk iştahı',[['','Belirlenmedi'],...Array.from({length:25},(_,i)=>[String(i+1),String(i+1)])]);
    limit.value=lab.appetite??'';
    button(line,'Risk ayarlarını kaydet',()=>change('labSettings',{strategic:phase.value==='1',appetite:limit.value?Number(limit.value):null}));
    el(section,'small','Kalıntı puanı seçilen sınırı aşarsa onaya sunmadan önce eylem girilir. Kritik risk eşiği 12 olarak kalır.');
    const jobs=el(section,'details');
    el(jobs,'summary','Süreç görevlendirmeleri · '+new Set(lab.jobs.map(j=>j.pid)).size+' süreç');
    const loads=new Map();
    for(const j of lab.jobs)loads.set(j.person,(loads.get(j.person)||0)+1);
    if(lab.minimumRisks===3){
     const counters=lab.coverage||[],min=lab.minimumRisks;
     const done=counters.reduce((n,r)=>n+r.sent,0);
     const sent=counters.reduce((n,r)=>n+r.risks,0);
     const userName=id=>users.find(u=>u.id===id)?.username||'Atama yok';
     el(jobs,'p',loads.size+' katılımcı · Kişi başına 1 süreç ve en az '+min+' farklı risk · Süreç başına 2 katılımcı');
     el(jobs,'strong',done+' / '+loads.size+' katılımcı tamamladı · '+sent+' risk gönderildi · En az '+min*loads.size+' öneri bekleniyor');
     el(jobs,'p','Her katılımcının en az 3 farklı risk göndermesi gerekir. Taslaklar ve iade edilenler sayılmaz. Güncel sayıları görmek için sayfayı yenileyin.');
     const leaders=new Map();
     for(const a of [...counters].sort((a,b)=>a.goal.localeCompare(b.goal))){
      const id=c.state.leaders?.[a.goal];
      if(!leaders.has(id)){
       const box=el(jobs,'details','','rpItem');
       el(box,'summary','Grup yöneticisi · '+userName(id));
       leaders.set(id,box);
      }
      const r=c.records.find(r=>r.process_id===a.pid)?.data,box=leaders.get(id);
      el(box,'b',[a.goal,r?.ref,r?.name||'Süreç yüklenemedi'].filter(Boolean).join(' · '));
      const counts=lab.jobs.filter(j=>j.pid===a.pid&&j.goal===a.goal).map(j=>{
       const events=c.state.rows.filter(r=>r.kind==='risk'&&r.author===j.person&&!r.sources?.length&&r.code===j.goal&&r.data.process===j.pid&&['included','submitted'].includes(r.status));
       return userName(j.person)+' ('+new Set(events.map(e=>riskEventKey(e.data.risk))).size+' / '+min+')';
      });
      el(box,'p',counts.join(' · '));
     }
    }else{
     if(loads.size)el(jobs,'p',loads.size+' katılımcı · '+lab.jobs.length+' görev · Kişi başına '+Math.min(...loads.values())+'–'+Math.max(...loads.values())+' süreç');
     for(const r of c.records){
      const group=lab.jobs.filter(j=>j.pid===r.process_id);
      if(group.length)el(jobs,'p',r.data.owner+' · '+r.data.name+' · '+group[0].goal+' · '+group.map(j=>users.find(x=>x.id===j.person)?.username||'Pasif').join(', '));
     }
    }
   }
   const line=el(section,'p');
   el(line,'strong','Bu oturumda risk analizi desteği '+(c.riskState.allowAI?'açık. ':'kapalı. '));
   button(line,c.riskState.allowAI?'TBBSTR desteğini kapat':'TBBSTR desteğini aç',()=>change('ai',{allow:!c.riskState.allowAI}));
  }
  el(section,'p',c.space==='training'?'Eğitimde yönetici onay rollerini canlandırabilir. Aşağıdaki görevler bu çalışma alanında geçerlidir.':'Kurumsal onaylar yalnızca görevlendirilen hesaplarla verilebilir. Görevleri resmî yetkilendirmeye göre tanımlayın.');
  const grid=el(section,'div','','rpBar');
  const role=select(grid,'Görev',Object.entries(duties));
  const unit=select(grid,'Müdürlük',c.allUnits.filter(u=>u.active!==false).map(u=>[u.id,u.name]));
  const person=select(grid,'Kullanıcı',[['','Seçin'],...users.map(u=>[u.id,u.username])]);
  role.onchange=()=>unit.parentNode.hidden=!['head','lead'].includes(role.value);
  button(grid,'Görev ver',()=>person.value?change('assign',{role:role.value,unit:unit.parentNode.hidden?-1:+unit.value,user:person.value}):msg.textContent='Kullanıcı seçin.');
  for(const r of c.riskState.roles){
   const t=[duties[r.role],c.allUnits[r.unit]?.name,users.find(u=>u.id===r.user)?.username||'Pasif hesap'].filter(Boolean).join(' · ');
   const line=el(section,'div',t,'rpBar');
   button(line,'Görevi kaldır',()=>{if(confirm(t+' görevi kaldırılsın mı?'))change('assign',{...r,remove:true})});
  }
 }
 paint();
}
export async function riskInbox(host,c){
 host.textContent='Acil bildirimler yükleniyor…';
 try{
  const call=(op,p)=>c.request('/rest/v1/rpc/str_workspace',{token:c.token,method:'POST',body:{op,p}});
  const state=await call('list',{mode:c.space});c.state=state;
  const rpc=(op,p={})=>query(c,op,p);
  const s=await rpc('state');if(!host.isConnected)return;
  c.riskState=s;
  const urgent=s.alerts.filter(a=>!a.ack);
  host.replaceChildren();
  const title=el(host,'h3');
  function count(){
   const n=urgent.filter(a=>!a.ack).length;
   title.textContent=n?'Acil risk bildirimleri ('+n+')':'Bekleyen acil bildirim yok.';
   if(host.isConnected)c.updateBell(n);
  }
  count();
  for(const a of urgent){
   const row=el(host,'div');row.style.cssText='border-bottom:1px solid #ccd3e0;padding:12px 0;overflow-wrap:anywhere';
   el(row,'b',a.code);el(row,'p',a.risk);
   const lead=[state.leaders?.[a.code],state.deputies?.[a.code]].includes(state.me);
   if(c.manager||lead||roleFor(c,'finance')||roleFor(c,'head',a.unit)||roleFor(c,'lead',a.unit)){
    const ack=button(row,'Gördüm',async()=>{
     ack.disabled=true;
     try{await rpc('ack',{id:a.id});a.ack=true;row.remove();count()}
     catch{ack.disabled=false;ack.textContent='Tekrar dene'}
    });
   }
  }
 }catch{host.textContent='Acil bildirimler alınamadı. Bildirimleri yeniden açın.'}
}
export function alertPanel(host,c){
 const s=c.riskState;if(!s)return;
 c.updateBell?.(s.alerts.filter(a=>!a.ack).length);
 if(c.view==='riskEntry'){
  const stale=c.state.rows.filter(r=>r.kind==='risk'&&s.changed.includes(r.id)&&!['draft','included','rejected'].includes(r.status));
  if(stale.length){
   const wrap=el(host,'details','','rpAlert');
   el(wrap,'summary','Süreç adımı değişen riskler ('+stale.length+')');
   for(const r of stale){
    const row=el(wrap,'div');row.style.cssText='padding:12px 0;border-bottom:1px solid #ccd3e0;overflow-wrap:anywhere';
    el(row,'b',r.code+' · '+(r.data.processName||'Süreç'));el(row,'p',r.data.risk);
    button(row,'Yeniden değerlendir',()=>c.go('riskEntry',null,undefined,{riskFocus:{id:r.id}}));
   }
  }
 }
 const pending=s.books.filter(b=>b.status==='waiting'&&roleFor(c,'head',b.unit)||b.status==='board'&&roleFor(c,'board')||b.status==='mayor'&&roleFor(c,'mayor'));
 if(!pending.length)return;
 const wrap=el(host,'details','','rpAlert');el(wrap,'summary',pending.length+' plan onayda');
 for(const b of pending)button(wrap,(c.allUnits[b.unit]?.name||'İdare')+' · Planı incele',()=>c.go('riskPlan',null,undefined,{riskFocus:{unit:b.unit}}));
}
