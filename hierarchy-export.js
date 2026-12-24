import {sequence} from './fen.js?v=route65';
import {riskGrade} from './flow-risk.js?v=route66';
import {panels} from './hierarchy-layout.js?v=route66';
import {hierarchyWorkbook} from './hierarchy-xlsx.js?v=risk55';
import {hierarchyPDF} from './hierarchy-pdf.js?v=route66';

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
 const risks=[];
 if(model.flowRisks){
  for(const row of rows){
   const steps=sequence(row.data);
   for(const item of model.flowRisks.get(row.process_id)?.items||[]){
    const {row:source,node,natural,residual,stale}=item;
    const d=source.data,step=steps.findIndex(n=>n.id===node?.id);
    risks.push({
     ref:row.data.ref,name:row.data.name,goal:source.code||d.goal,
     activity:(step<0?'Eski adım':String(step+1).padStart(2,'0'))+' · '+(d.activityName||node?.label||'Adım değişti'),
     unit:d.unitName||(node?display(node.unit):'—'),text:d.risk,controls:d.controls||'—',
     actions:(d.actions||[]).map(a=>a.text).filter(Boolean).join(' • ')||d.reason||'—',
     natural,residual,grade:riskGrade(residual),admin:!!source.admin,stale
    });
   }
  }
  counters.push(['Onaylı risk',risks.length],['Kritik kalıntı risk (12–25)',risks.filter(r=>r.residual>=12).length]);
  summary.push(['Riskler','Onaylı birim kayıtları · A–E en yüksek kalıntı risk düzeyi, yanındaki sayı adımın risk adedidir.']);
 }
 const buckets=groups.map(g=>{
  const n=view==='Hedef'&&/^H(\d+)\./.exec(g.key)?.[1];
  const aim=n?'A'+n+' · '+(objectives[n-1]||'Amaç adı girilmemiş'):'';
  const label=view==='Süreç'?'Süreçler':g.title;
  const items=g.rows.map(row=>{
   const {data,status}=row;
   const revision=String(1+Number(row.revision||0)).padStart(2,'0');
   const date=trDate(row.recorded_at||'2026-12-20');
   const footer='Revizyon No. '+revision+'   ·   '+(approved?'Yayın tarihi ':'Son güncelleme ')+date;
   const riskInfo=model.flowRisks?.get(row.process_id);
   if(detailed&&!charts.has(row))charts.set(row,panels(data,display,riskInfo?.steps));
   return {ref:data.ref,name:data.name,category:data.category,owner:display(data.owner),riskCount:riskInfo?.count,
    partners:data.units.filter(k=>k!==data.owner).map(display).join(' • ')||'Yok',
    codes:data.targets.join(', '),revision,date,status,footer,diagrams:charts.get(row)||[]};
  });
  return {aim,label,items};
 });
 return {issued,view,approved,summary,kind,counters,risks:model.flowRisks?risks:null,distribution,buckets,detailed,total:rows.length};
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
 if(r.risks){
  const list=sheet('Riskler ve kontroller',[14,26,30,26,12,40,11,11,17,38,40,16,18],{freeze:1,filter:true});
  list(1,'Kod','Süreç','Akış adımı','Müdürlük','Hedef','Onaylı risk','Doğal','Kalıntı','Düzey','Mevcut kontroller','Eylem veya gerekçe','İdare planı','Adım bağı');
  for(const i of r.risks)list(0,i.ref,i.name,i.activity,i.unit,i.goal,i.text,i.natural||'—',i.residual||'—',i.grade.code+' · '+i.grade.name,i.controls,i.actions,i.admin?'Bağlı':'—',i.stale?'İnceleyin':'Güncel');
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
