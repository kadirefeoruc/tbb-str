import {panels} from './hierarchy-layout.js?v=har44';
import {hierarchyWorkbook} from './hierarchy-xlsx.js?v=har44';
import {hierarchyPDF} from './hierarchy-pdf.js?v=har44';

const town='TBB STR Belediyesi',title='Kurumsal süreç envanteri';
const tips='Bir süreç, bağlı olduğu her hedef veya birim altında yer alabilir. Envanter toplamında her süreç bir kez sayılır.';
const maxDate=rows=>rows.reduce((last,r)=>Math.max(last,Date.parse(r.recorded_at||'2026-12-20')),0);
const trDate=value=>new Date(value).toLocaleDateString('tr-TR',{timeZone:'Europe/Istanbul'});
const views={Hedef:'Stratejik hedef',Birim:'Müdürlük',Kategori:'Kategori',Süreç:'Süreç'};
function report(model){
 const {rows,groups,view,detailed,approved,unit,search,display,objectives,stats}=model;
 const issued=trDate(new Date());
 const counters=[['Tekil süreç',stats.processes],['Hedef',stats.goals],['Müdürlük',stats.units],['Süreç ve hedef bağı',stats.goalLinks],['Süreç ve birim bağı',stats.unitLinks]];
 const counts=new Map(),states=new Map();
 for(const {status} of rows)if(status)states.set(status,(states.get(status)||0)+1);
 for(const {data} of rows)counts.set(data.category,(counts.get(data.category)||0)+1);
 const distribution=[...counts].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'tr'));
 const kind=views[view]+' bazlı · '+(detailed?'Ayrıntılı':'Özet');
 const filters=[['Kapsam',unit?display(unit):'Tüm kurum'],['Sürümler',approved?'Yalnız onaylanmış süreçler':'Görüntüleme yetkiniz olan en son sürümler'],['Arama',search?.trim()||'Tümü']];
 const summary=[['Rapor',kind],...filters,['Rapor tarihi',issued],[approved?'Son süreç yayını':'Son süreç güncellemesi',trDate(maxDate(rows))],['Sürüm dağılımı',[...states].map(([name,n])=>name+' · '+n).join('     /     ')]];
 const charts=new Map();
 const buckets=groups.map(g=>{
  const n=view==='Hedef'&&/^H(\d+)\./.exec(g.key)?.[1];
  const aim=n?'A'+n+' · '+(objectives[n-1]||'Amaç adı girilmemiş'):'';
  const label=view==='Süreç'?'Süreçler':g.title;
  const items=g.rows.map(row=>{
   const {data,status}=row;
   const revision=String(1+Number(row.revision||0)).padStart(2,'0');
   const date=trDate(row.recorded_at||'2026-12-20');
   const footer='Revizyon No. '+revision+'   ·   '+(approved?'Yayın tarihi ':'Son güncelleme ')+date;
   if(detailed&&!charts.has(row))charts.set(row,panels(data,display));
   return {ref:data.ref,name:data.name,category:data.category,owner:display(data.owner),
    partners:data.units.filter(k=>k!==data.owner).map(display).join(' • ')||'Yok',
    codes:data.targets.join(', '),revision,date,status,footer,diagrams:charts.get(row)||[]};
  });
  return {aim,label,items};
 });
 return {issued,view,approved,summary,kind,counters,distribution,buckets,detailed,total:rows.length};
}
function spreadsheet(r){
 const sheets=[],tables=[];
 function sheet(name,widths,extra={}){
  const rows=[],bands=[];
  tables.push([name,rows]);sheets.push({widths,bands,...extra});
  return (style,...values)=>{rows.push(values);bands.push(style);return rows.length};
 }
 const cover=sheet('Envanter özeti',[32,62],{portrait:true});
 cover(1,town);cover(2,title);
 for(const pair of r.summary)cover(0,...pair);
 cover(1,'Envanter','Adet');
 for(const pair of r.counters)cover(0,...pair);
 cover(1,'Kategori','Tekil süreç sayısı');
 for(const pair of r.distribution)cover(0,...pair);
 cover(0,tips);cover(1,'Rapor tarihi · '+r.issued);
 const group=r.view==='Hedef'?[36,38]:r.view==='Birim'?[33]:[];
 const hierarchy=sheet('Süreç listesi',[...group,15,42,19,28,40,27,21,13,19],{freeze:1,filter:true});
 hierarchy(1,...['Stratejik amaç',views[r.view]].slice(2-group.length),'Referans','Süreç adı','Kategori','Sorumlu birim','İş birliği yapılan birimler','Hedefler','Yayın durumu','Revizyon',r.approved?'Yayın tarihi':'Güncelleme');
 for(const b of r.buckets)for(const p of b.items){
  hierarchy(0,...[b.aim,b.label].slice(2-group.length),p.ref,p.name,p.category,p.owner,p.partners,p.codes,p.status,p.revision,p.date);
 }
 return hierarchyWorkbook(r,tables,sheets);
}
export function hierarchyFile(format,model){
 if(!model.rows.length)throw Error('Raporlanacak süreç bulunamadı.');
 const data=report(model);
 if(format==='pdf')return hierarchyPDF(data);
 if(format==='xlsx')return spreadsheet(data);
 throw Error('Geçersiz rapor biçimi.');
}
