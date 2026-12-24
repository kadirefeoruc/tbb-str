import {directory,deputies} from './directorates.js?v=route66';
import {initialChart,chartError} from './organization.js?v=org39';
import {upgradeChart,padChart,validateChart} from './org-tree.js?v=org42';
import {seedDoc,docError} from './unit-docs.js?v=route65';

// Order is presentation only. Neither a rename nor a move may change a unit key.
export const types={
 general:['MD','Genel bilgiler','Genel bilgileri düzenle','Genel bakış'],
 regulation:['YÖN','Yönetmelik','Yönetmeliği düzenle','Yönetmelik'],
 duties:['GT','Görev tanımları','Görev tanımlarını düzenle','Görevler'],
 structure:['OŞ','Alt organizasyon','Alt organizasyonu düzenle','Alt organizasyon'],
 staff:['PRS','Personel','Personeli düzenle','Personel'],
 services:['HST','Hizmet standartları','Hizmet standartlarını düzenle','Hizmet standartları']
};
const kinds=Object.keys(types);
export const reference=(d,k)=>k==='general'?d.ref:types[k][0]+'-'+d.ref;
export const firstDay='2026-12-21';
export const isoDay=v=>new Date(v).toLocaleDateString('sv-SE',{timeZone:'Europe/Istanbul'});
const key=s=>s.trim().normalize('NFC').replace(/\s+/gu,' ').toLocaleLowerCase('tr');
const base=(d,row,contact)=>{
 const model={...d,...row?.data,id:d.id,key:d.key,ref:d.ref,kind:'department',revision:row?.revision||0,
  recorded_at:row?.recorded_at||d.recorded_at,approved:row?.approved!==false};
 if(row?.data?.trainingOnly){
  model.revision=Number(row.data.profileRevision)||0;
  model.recorded_at=row.data.profileDate||'2026-12-20';
 }
 return {...model,...contact(model)};
};
const firstRev=(id,k)=>1+(!id?({structure:2,duties:2,regulation:1,staff:1}[k]||0):0);
const chartMeta=(row,data)=>({unit_no:-1,kind:'chart',revision:(row?.revision||0)+1,approved:row?.approved!==false,
 data,first_published:firstDay,recorded_at:row?.issued||firstDay,reason:row?'Önceki şema kaydı':'İlk eğitim şeması'});
function origin(d,kind,data){
 const offset=firstRev(d.id,kind);
 return {unit_no:d.id,kind,data,revision:offset+(d.revision||0),approved:d.approved!==false,
  recorded_at:d.recorded_at||((d.id>=16||offset>1)?firstDay:'2026-12-20'),
  first_published:d.id>=16?isoDay(d.recorded_at||firstDay):'2026-11-30',reason:d.revision?'Eski birim kaydı':'İlk eğitim kaydı'};
}
export function buildInstitution({history=[],oldChart,rows=[],contact}){
 const latest=new Map();
 for(const row of rows){
  const k=row.unit_no+'/'+row.kind;
  if(row.approved===true&&!row.baseline&&row.revision>(latest.get(k)?.revision||0))latest.set(k,row);
 }
 const oldUnits=directory.map(d=>base(d,history.findLast(row=>row.unit_no===d.id&&row.approved!==false),contact));
 const original=initialChart(directory,deputies,history);
 const old=oldChart?.values&&!chartError(oldChart.values,directory.length)?oldChart.values:original;
 const fallback=upgradeChart(old,oldUnits);
 const saved=latest.get('-1/chart');
 const chart=structuredClone(saved?.data||fallback);
 if(validateChart(chart))throw Error('Geçersiz organizasyon kaydı');
 const units=chart.units.map((slot,id)=>{
  const d=oldUnits[id]||{...slot,id,key:'MD-'+String(id+1).padStart(2,'0'),ref:'MD-'+String(id+1).padStart(2,'0'),
   recorded_at:id<fallback.units.length?(oldChart?.issued||firstDay):saved?.recorded_at,branch:chart.parents[id],teams:''};
  const docs={},versions={};
  for(const kind of kinds){
   const record=latest.get(id+'/'+kind);
   docs[kind]=record?.data||seedDoc(d,kind);
   versions[kind]=record||origin(d,kind,docs[kind]);
   if(!record&&id===0&&firstRev(0,kind)>1&&versions[kind].recorded_at<firstDay)versions[kind].recorded_at=firstDay;
  }
  slot.name=docs.general.name;slot.director=docs.general.director;
  const newest=Object.values(versions).sort((a,b)=>Date.parse(b.recorded_at)-Date.parse(a.recorded_at))[0];
  return {...d,...slot,...docs.general,versions,docs,trainingVersion:history.findLast(h=>h.unit_no===id&&h.approved!==false),role:docs.duties.role||d.role||docs.general.title,
   duty:docs.duties.duty||docs.duties.manager,recorded_at:newest.recorded_at,revision:versions.general.revision-1,
   teams:docs.structure.teams.map(t=>t.name).join(' / ')};
 });
 const active=units.filter(d=>d.active);
 function legacyDocs(d,kind){
  if(!directory[d.id]||!history.some(r=>r.unit_no===d.id))return [];
  const make=r=>{const item=base(directory[d.id],r,contact);return origin(item,kind,seedDoc(item,kind))};
  return [make(null),...history.filter(r=>r.unit_no===d.id&&!r.data.trainingOnly).map(make)];
 }
 function legacyCharts(list){
  const result=[chartMeta(null,upgradeChart(original,oldUnits))];
  for(const row of list){
   try{
    const c=JSON.parse(row.body);
    if(!chartError(c,directory.length))result.push(chartMeta(row,upgradeChart(c,oldUnits)));
   }catch{/* Invalid legacy page copy cannot be promoted to an organization chart. */}
  }
  return result;
 }
 return {units,active,chart,oldUnits,legacyDocs,legacyCharts,chartVersion:saved||chartMeta(oldChart,fallback)};
}
export function restoredTree(previous,latest,published){
 const c=padChart(padChart(previous,latest),published);
 for(const [i,u] of published.units.entries()){
  // Identity is managed on the unit profile. A historical tree restores its placement.
  Object.assign(c.units[i],{name:u.name,director:u.director,kind:u.kind});
 }
 return c;
}
export function checkDocument(data,kind,d,units){
 const error=docError(data,kind,d);
 if(error)return error;
 if(kind==='general'&&units.some(u=>u.active&&u.id!==d.id&&key(u.name)===key(data.name)))return 'Bu ad başka bir birimde kullanılıyor.';
 return '';
}
