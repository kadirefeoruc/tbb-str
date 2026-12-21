import {sections,pdfDocument,wrap} from './flow-export.js?v=rap40';
import {workbook} from './monthly-export.js?v=rap40';
import {sequence} from './fen.js?v=role30';

const town='TBB STR Belediyesi',title='Kurumsal süreç envanteri';
const stepHeaders=['Adım','Faaliyet ve işlem','Birim','Görevli','Üretilen kayıt','Sonraki adım'];
const tips='Bir süreç, bağlı olduğu her hedef veya birim altında yer alabilir. Envanter toplamında her süreç bir kez sayılır.';
const maxDate=rows=>rows.reduce((last,r)=>Math.max(last,Date.parse(r.recorded_at||'2026-12-20')),0);
const trDate=value=>new Date(value).toLocaleDateString('tr-TR',{timeZone:'Europe/Istanbul'});
const views={Hedef:'Stratejik hedef',Birim:'Müdürlük',Kategori:'Kategori',Süreç:'Süreç'};
function report(model){
 const {rows,groups,view,detailed,approved,unit,search,display,goals,objectives,stats}=model;
 const issued=trDate(new Date()),names=goals.map(g=>[g.code,g.code+' · '+g.title]);
 const counters=[['Tekil süreç',stats.processes],['Hedef',stats.goals],['Müdürlük',stats.units],['Süreç ve hedef bağı',stats.goalLinks],['Süreç ve birim bağı',stats.unitLinks]];
 const counts=new Map(),states=new Map();
 for(const {status} of rows)if(status)states.set(status,(states.get(status)||0)+1);
 for(const {data} of rows)counts.set(data.category,(counts.get(data.category)||0)+1);
 const distribution=[...counts].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'tr'));
 const kind=views[view]+' bazlı · '+(detailed?'Ayrıntılı':'Özet');
 const filters=[['Kapsam',unit?display(unit):'Tüm kurum'],['Sürümler',approved?'Yalnız onaylanmış süreçler':'Görüntüleme yetkiniz olan en son sürümler'],['Arama',search?.trim()||'Tümü']];
 const summary=[['Rapor',kind],...filters,['Rapor tarihi',issued],[approved?'Son süreç yayını':'Son süreç güncellemesi',trDate(maxDate(rows))],['Sürüm dağılımı',[...states].map(([name,n])=>name+' · '+n).join('     /     ')]];
 const buckets=groups.map(g=>{
  const n=view==='Hedef'&&/^H(\d+)\./.exec(g.key)?.[1];
  const aim=n?'A'+n+' · '+(objectives[n-1]||'Amaç adı girilmemiş'):'';
  const label=view==='Süreç'?'Süreçler':g.title;
  const items=sections([[g.key,g.title,g.rows]],view,names,display).map((p,i)=>{
   const r=g.rows[i],data=r.data;
   const status=r.status||(approved?'Onaylı':r.revision?'Kayıtlı':'Eğitim örneği');
   const units=view==='Birim'?[g.key]:data.units;
   const nodes=sequence(data);
   const branches=units.map(k=>{
    const steps=p.steps.filter((_,j)=>nodes[j].unit===k);
    return {name:display(k),steps};
   });
   if(view!=='Birim'){
    const other=p.steps.filter((_,j)=>!data.units.includes(nodes[j].unit));
    if(other.length)branches.push({name:'Ortak adımlar',steps:other});
   }
   return {footer:approved?p.footer.replace('Son güncelleme','Yayın tarihi'):p.footer,branches,ref:data.ref,name:data.name,category:data.category,owner:display(data.owner),
    partners:data.units.filter(k=>k!==data.owner).map(display).join(' • ')||'Yok',
    revision:String(1+Number(r.revision||0)).padStart(2,'0'),date:trDate(r.recorded_at||'2026-12-20'),
    status,codes:data.targets.join(', '),info:[['Yayın durumu',status],...p.info]};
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
 const breaks=[],detail=r.detailed&&sheet('Açık hiyerarşi',[24,47,29,24,33,20],{breaks});
 for(const b of r.buckets)for(const p of b.items){
  hierarchy(0,...[b.aim,b.label].slice(2-group.length),p.ref,p.name,p.category,p.owner,p.partners,p.codes,p.status,p.revision,p.date);
  if(!detail)continue;
  detail(1,[town,b.aim,b.label].filter(Boolean).join('   /   '));
  detail(2,p.ref+' · '+p.name);
  for(const pair of p.info)detail(0,...pair);
  for(const branch of p.branches){
   detail(2,branch.name);detail(1,...stepHeaders);
   for(const step of branch.steps)detail(0,...step);
  }
  breaks.push(detail(1,p.footer));
 }
 breaks.pop();
 return workbook(tables,{sheets});
}

function portable(r){
 return pdfDocument(({page,pages,print,rectAt:rect})=>{
  const purple='.30 .26 .63',navy='.13 .17 .31',gray='.29 .34 .45',light='.94 .95 .99',white='1 1 1';
  const left=32,w=531,edge=776;
  let y=0;
  function footer(text){
   rect(left,787,w,27,purple);print(text,43,804,9,true,white);print('Sayfa '+(pages.length+1),498,804,9,false,white);page();
  }
  function mast(){
   rect(left,28,w,27,purple);print(town,42,46,10,true,white);
   print('SÜREÇ YÖNETİMİ    /    '+r.kind,287,46,9,true,white);y=70;
  }
  function lines(text,size,color=navy,bold=true){
   for(const line of wrap(text,w-12,size)){print(line,33,y+size,size,bold,color);y+=size+5}
  }
  function row(a,b,shade){
   const lines=wrap(String(b),385,10);
   if(shade)rect(left,y,w,lines.length*13+10,light);
   print(a,39,y+14,9,true,purple);
   lines.forEach((t,i)=>print(t,171,y+14+i*13,10));
   y+=lines.length*13+10;
  }
  mast();lines(title,21);y+=9;
  for(const [i,[name,n]] of r.counters.entries()){
   const x=left+i*107;
   rect(x,y,103,62,light);print(String(n),x+8,y+27,19,true,purple);
   print(name,x+8,y+48,8.5,true,navy);
  }
  y+=81;lines('Rapor kapsamı',13);y+=7;
  r.summary.slice(1).forEach(([a,b],i)=>row(a,b,i%2===0));
  y+=19;lines('Kategorilere göre süreç sayısı',13);y+=8;
  for(const [name,n] of r.distribution){
   print(name,39,y+15,10,true,navy);
   rect(171,y+7,300,9,light);rect(171,y+7,300*n/r.total,9,purple);
   print(String(n),484,y+15,10,true,navy);print('%'+(100*n/r.total).toLocaleString('tr-TR',{maximumFractionDigits:1}),517,y+15,9,false,gray);
   y+=26;
  }
  y+=15;lines(tips,10,gray,false);
  if(r.view==='Birim'&&r.detailed){y+=5;lines('Her müdürlük altında yalnız o birimin adımları gösterilir. Sıra numaraları tüm iş akışındaki konumu belirtir.',10,gray,false)}
  footer('Envanter özeti   ·   Rapor tarihi '+r.issued);
  function context(b){
   if(b.aim){lines(b.aim,10,purple);y+=1}
   if(r.view!=='Süreç'){lines(b.label,12,gray);y+=5}
  }
  if(!r.detailed){
   const bottom='Süreç listesi   ·   Rapor tarihi '+r.issued;
   let started=false;
   for(const b of r.buckets){
    let first=true;
    for(const p of b.items){
     const heading=wrap(p.ref+' · '+p.name,w-26,11);
     const desc=wrap('Sorumlu birim · '+p.owner+'     /     '+p.category+'     /     '+p.status,w-30,9);
     const collab=wrap('İş birliği · '+p.partners+'     /     Hedefler · '+p.codes,w-30,9);
     const height=heading.length*14+(desc.length+collab.length)*12+32;
     const groupHeight=(b.aim?wrap(b.aim,w-12,10).length*15+1:0)+wrap(b.label,w-12,12).length*17+5;
     if(!started||y+height+(first&&r.view!=='Süreç'?groupHeight:0)>edge){
      if(started)footer(bottom);
      mast();started=first=true;
     }
     if(first){context(b);first=false}
     rect(left,y,w,height-8,light);y+=4;
     for(const line of heading){print(line,42,y+11,11,true,navy);y+=14}
     for(const line of [...desc,...collab]){print(line,42,y+10,9,false,gray);y+=12}
     print(p.footer,42,y+12,8.5,true,purple);y+=20;
    }
   }
   if(started)footer(bottom);
   return;
  }
  for(const b of r.buckets)for(const p of b.items){
   function start(cont=false){
    mast();context(b);
    lines(p.ref+' · '+p.name+(cont?' (devam)':''),16);y+=8;
   }
   function more(){footer(p.footer);start(true)}
   start();
   for(const [i,[key,val]] of p.info.entries()){
    if(y+wrap(val,385,10).length*13+10>edge)more();
    row(key,val,i%2===0);
   }
   for(const branch of p.branches){
    const header=wrap(branch.name,w-20,10),bh=header.length*13+7;
    function band(){
     y+=5;rect(left,y,w,bh,purple);header.forEach((line,j)=>print(line,40,y+14+j*13,10,true,white));y+=bh;
    }
    let first=true;
    for(const [i,[step,body,,position,record,next]] of branch.steps.entries()){
     const basic=wrap(body,393,10);
     const extra=wrap([position&&'Görevli · '+position,record&&'Kayıt · '+record].filter(Boolean).join('   /   '),393,9).filter(Boolean);
     const destination=next&&wrap(/^\d+$/.test(next)?'Sonraki adım · '+next:next,103,8.5);
     const h=Math.max(basic.length*13+extra.length*12,13+destination.length*11)+8;
     if(y+h+(first?bh+5:0)>edge){more();first=true}
     if(first){band();first=false}
     if(i%2===0)rect(left,y,w,h,light);
     const end=y+h;
     print(step,40,y+15,9,true,purple);
     if(destination)destination.forEach((s,j)=>print(s,40,y+26+j*11,8.5,false,gray));y+=5;
     for(const line of basic){print(line,155,y+10,10,false,navy);y+=13}
     for(const line of extra){print(line,155,y+9,9,false,gray);y+=12}
     y=end;
    }
   }
   footer(p.footer);
  }
 });
}
export function hierarchyFile(format,model){
 if(!model.rows.length)throw Error('Raporlanacak süreç bulunamadı.');
 const data=report(model);
 if(format==='pdf')return portable(data);
 if(format==='xlsx')return spreadsheet(data);
 throw Error('Geçersiz rapor biçimi.');
}
