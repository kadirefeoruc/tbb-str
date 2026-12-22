import {conditions} from './conditions.js';

const stages={empty:'Başlanmadı',draft:'Çalışılıyor',submitted:'İnceleme bekliyor',returned:'Düzeltmeye gönderildi',merged:'Yönetici onayında',approved:'Onaylandı'};
const names={KOS:'Kontrol ortamı',RDS:'Risk değerlendirme',KFS:'Kontrol faaliyetleri',BİS:'Bilgi ve iletişim',İS:'İzleme'};
const part=code=>code.split(' ')[0];
const codes=Object.keys(conditions);

// Retain only the assignment and progress metadata. A new submission after
// approval is actionable again. A pending merge blocks further comparison.
export function progressRows(state,manager=false){
 const tasks=new Map((state.controlProgress||[]).map(r=>[r.code,r]));
 const pending=new Set(),approved=new Set();
 for(const r of state.rows||[]){
  if(r.kind!=='control')continue;
  if(r.status==='merged')pending.add(r.code);
  if(r.status==='approved')approved.add(r.code);
 }
 const list=[];
 for(const code of codes){
  if(!manager&&(!state.me||state.leaders?.[part(code)]!==state.me))continue;
  const task=tasks.get(code);
  if(!task)continue;
  const {author,username,status}=task;
  const stage=pending.has(code)?'merged':status==='included'?(approved.has(code)?'approved':'merged'):
   status==='empty'&&approved.has(code)?'approved':Object.hasOwn(stages,status)?status:'empty';
  list.push({code,author:author||'unassigned',username:author?(username||'Katılımcı'):'Atama bekliyor',stage});
 }
 return list;
}
function add(parent,tag,text='',css=''){
 const node=document.createElement(tag);node.className=css;node.textContent=text;parent.append(node);return node;
}
function choices(host,label,all,items){
 const select=add(add(host,'label',label),'select');
 select.add(new Option(all,''));
 for(const [k,v] of items)select.add(new Option(v,k));
 return select;
}
export function controlProgress(host,ctx){
 const {state,manager,go}=ctx;
 const rows=progressRows(state,manager);
 const panel=add(host,'section','','block controlProgress');
 const top=add(panel,'div','','cpTop');
 const groups=[...new Set(rows.map(r=>part(r.code)))];
 const name=groups.length===1?names[groups[0]]:'İç kontrol';
 add(top,'h2',name+' · Grup takibi');
 if(!rows.length){
  add(panel,'p','Görev dağılımı görüntülenemedi. Sayfayı yenileyin veya yöneticiyle iletişime geçin.','warning');
  return;
 }
 if(rows.some(r=>r.author==='unassigned'))add(panel,'p',manager?'Atama bekleyen şartlar için bileşene katılımcı ekleyin.':'Atama bekleyen şartları yöneticiye bildirin.','warning');
 const btn=add(top,'button','Grup değerlendirmesine git','primary');
 btn.type='button';btn.onclick=()=>go('controlReview');
 const open=state.phases?.controlReview===true;
 add(panel,'p',open?
  'Gönderilen mevcut durum ve eksiklik tespitlerini grup değerlendirmesinde inceleyin. Puanları ve kanıtları karşılaştırın. Gerekirse düzeltme isteyin veya ortak değerlendirmeyi yöneticiye gönderin.':
  'Katılımcıların ilerlemesini buradan takip edin. Grup değerlendirmesi açıldığında gönderilen kayıtları karşılaştırabilir, düzeltme isteyebilir ve birleştirebilirsiniz.','cpNote');
 const stats=add(panel,'div','','cpStats');
 const counts=new Map([['all','Toplam şart'],...Object.entries(stages)]);
 for(const [key,label] of counts){
  const card=add(stats,'div','','cpStatus cp-'+key);
  add(card,'strong',key==='all'?rows.length:rows.filter(r=>r.stage===key).length);
  add(card,'span',label);
 }
 const filters=add(panel,'div','','cpFilters');
 const group=groups.length>1?choices(filters,'Bileşen','Tüm bileşenler',groups.map(k=>[k,names[k]])):null;
 const people=[...new Map(rows.map(r=>[r.author,r.username])).entries()].sort((a,b)=>String(a[1]).localeCompare(String(b[1]),'tr'));
 const user=choices(filters,'Katılımcı','Tüm katılımcılar',people.map(([id,n])=>[id,n+' · '+rows.filter(r=>r.author===id).length+' şart']));
 const status=choices(filters,'Durum','Tüm durumlar',Object.entries(stages));
 const count=add(filters,'small');count.setAttribute('role','status');
 const wrap=add(panel,'div','','cpScroll');
 const table=add(wrap,'table');
 table.setAttribute('aria-label','Genel şartlara göre görev dağılımı');
 const tr=add(add(table,'thead'),'tr');
 for(const col of ['Genel şart','Katılımcı','Durum'])add(tr,'th',col).scope='col';
 const body=add(table,'tbody');
 function draw(){
  body.replaceChildren();
  const filtered=rows.filter(r=>(!group?.value||part(r.code)===group.value)&&(!user.value||user.value===r.author)&&(!status.value||status.value===r.stage));
  count.textContent=filtered.length?filtered.length+' / '+rows.length+' şart':'Filtrelere uygun şart yok.';
  table.hidden=!filtered.length;
  for(const r of filtered){
   const line=add(body,'tr');
   const cell=add(line,'td');
   add(cell,'b',r.code);
   add(cell,'span',conditions[r.code]);
   add(line,'td',r.username,'cpUser');
   add(add(line,'td'),'span',stages[r.stage],'cpStatus cp-'+r.stage);
  }
  wrap.scrollTop=0;
 }
 user.onchange=status.onchange=draw;
 if(group)group.onchange=draw;
 draw();
}
