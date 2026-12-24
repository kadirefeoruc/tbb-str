// Store each period as one atomic batch of versioned page sections.
const prefix='20252029-5018-4bb0-8100-';
const key=(start,i)=>prefix+start+String(i).padStart(8,'0');
export function periods(rows){
 const plans=[];
 for(const r of rows.values()){
  const v=r.values;
  if(!v?.planStart||r.slug!==key(v.planStart,0)||!Number.isInteger(v.parts)||v.parts<1||v.parts>500)continue;
  try{
   let body='';
   for(let i=1;i<=v.parts;i++){
    const part=rows.get(key(v.planStart,i));
    if(part?.revision!==r.revision)throw Error();
    body+=part.values.chunk;
   }
   const plan=JSON.parse(body);
   if(plan.start===v.planStart&&Array.isArray(plan.aims))plans.push(plan);
  }catch{ /* Never show an incomplete period. */ }
 }
 return plans.sort((a,b)=>b.start-a.start);
}
export function sections(plan){
 const chunks=JSON.stringify(plan).match(/[\s\S]{1,950}/gu);
 if(chunks.length>500)throw Error();
 return [{planStart:plan.start,parts:chunks.length},...chunks.map(chunk=>({chunk}))].map((data,i)=>({
  slug:key(plan.start,i),revision:1,kind:'Yayınlar',title:'Stratejik plan '+plan.start+'–'+(plan.start+4),
  body:JSON.stringify(data),issued:new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Istanbul'}),approved:true
 }));
}
function put(p,t,label='',css=''){
 const e=document.createElement(t);e.textContent=label;e.className=css;p.append(e);return e;
}
function btn(p,label,fn){
 const e=put(p,'button',label,'plain');e.type='button';e.onclick=fn;return e;
}
export function showPeriod(root,p){
 const panel=put(root,'section','','block strEditor');
 put(panel,'h2',p.start+'–'+(p.start+4)+' Stratejik Planı');
 for(const k of ['Misyon','Vizyon','Temel değerler'])put(panel,'p',k+' · '+p[k]);
 p.aims.forEach((a,i)=>{
  put(panel,'h3','A'+(i+1)+' · '+a.title);
  a.goals.forEach((g,j)=>{
   put(panel,'strong','H'+(i+1)+'.'+(j+1)+' · '+g.title);
   put(panel,'p',g.owner+' · '+g.kpi);
   put(panel,'small',g.values.map((v,n)=>(p.start+n)+' · '+v+' '+g.unit).join('   /   '));
  });
 });
}
export function newPeriod(root,ctx,start,done){
 const f=put(root,'form','','block strEditor');
 put(f,'h3',start+'–'+(start+4)+' Yeni stratejik plan');
 const input=(p,label,num=false)=>{
  const e=put(put(p,'label',label),'input');e.required=true;e.maxLength=900;
  if(num){e.type='number';e.step='any';e.min='0'}else e.pattern='.*\\S.*';
  return e;
 };
 const identity=['Misyon','Vizyon','Temel değerler'].map(k=>[k,input(f,k)]);
 const aims=put(f,'div');
 function addAim(){
  const a=put(aims,'section','','block'),name=input(a,'Stratejik amaç'),list=put(a,'div');
  function addGoal(){
   const g=put(list,'section','','block'),title=input(g,'Hedef'),kpi=input(g,'Performans göstergesi');
   const pair=put(g,'div','','sePair'),unit=input(pair,'Ölçü birimi'),owner=put(put(pair,'label','Sorumlu müdürlük'),'select');
   owner.required=true;owner.add(new Option('Seçin',''));for(const d of ctx.people)owner.add(new Option(d.name,d.name));
   const grid=put(g,'div','','seYears'),values=Array.from({length:5},(_,i)=>input(grid,start+i,true));
   g.read=()=>({title:title.value.trim(),kpi:kpi.value.trim(),unit:unit.value.trim(),owner:owner.value,values:values.map(e=>+e.value)});
   btn(g,'Hedefi kaldır',()=>{if(list.children.length>1&&confirm('Hedef kaldırılsın mı?'))g.remove()});
  }
  addGoal();btn(a,'Hedef ekle',addGoal);
  btn(a,'Amacı kaldır',()=>{if(aims.children.length>1&&confirm('Amaç ve bağlı hedefler kaldırılsın mı?'))a.remove()});
  a.read=()=>({title:name.value.trim(),goals:Array.from(list.children,g=>g.read())});
 }
 addAim();btn(f,'Amaç ekle',addAim);
 put(f,'button','Yeni planı kaydet ve yayımla','primary').type='submit';
 const status=put(f,'p');status.setAttribute('role','status');
 f.oninput=()=>ctx.mark(true);
 f.onsubmit=async e=>{
  e.preventDefault();
  if(f.inert||!ctx.manager||!ctx.token||!confirm('Yeni plan ayrı bir dönem olarak yayımlansın mı?'))return;
  f.inert=true;
  try{
   const rows=sections({start,...Object.fromEntries(identity.map(([k,v])=>[k,v.value.trim()])),aims:Array.from(aims.children,a=>a.read())});
   await ctx.request('/rest/v1/str_bulletins',{method:'POST',token:ctx.token,body:rows,prefer:'return=minimal'});
   if(f.isConnected){ctx.mark(false);done(rows)}
  }catch{f.inert=false;status.textContent='Kaydedilemedi. Oturumu ve aynı dönemin daha önce girilip girilmediğini kontrol edin.'}
 };
}
