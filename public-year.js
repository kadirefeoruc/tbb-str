import {attainment} from './budget-progress.js?v=plan69';
import {publicYear} from './public-year-model.js?v=plan69';
import {yearDocuments} from './year-documents.js?v=annual59';
import {strategyFile} from './strategy-exports.js?v=route66';

const years=[2025,2026,2027,2028,2029];
const topics=[
 ['summary','Faaliyetlerin özeti'],['assessment','Sonuçlar ve sapma nedenleri'],
 ['measures','Öneriler ve tedbirler'],['debts','Borçlar ve diğer mali bilgiler'],
 ['subsidiaries','Bağlı idareler, işletmeler ve ortaklıklar']
];
const num=new Intl.NumberFormat('tr-TR',{maximumFractionDigits:4});
const percent=n=>n==null?'—':'%'+n.toLocaleString('tr-TR',{maximumFractionDigits:2});
const amount=(n,measure)=>n==null?'—':measure==='%'?'%'+num.format(n):[num.format(n),measure].filter(Boolean).join(' ');
const tl=n=>amount(n,'TL');
const rate=(n,d)=>n!=null&&d>0?percent(n*100/d):'—';
const target=r=>r.target==null?'—':(r.lower?'En çok ':'')+amount(r.target,r.measure);
const status=r=>r.sample?'Kasım':r.complete?'Tamamlandı':r.count?'Ara sonuç · '+r.count+'/'+r.expected:'Yayımlanmadı';
const sum=(rows,k)=>rows.length&&rows.every(r=>Number.isFinite(r[k]))?rows.reduce((s,r)=>s+r[k],0):null;
const unavailable='Henüz yayımlanmadı.';
const group=(title,heads,widths,rows)=>({title,heads,widths,rows});

export function preferredYear(view,news,registry){
 // Open the most recent annual publication, keeping the education year as the fallback.
 return years.findLast(y=>yearDocuments(news,y)[view]||view==='annualReport'&&
   registry.docs?.some(d=>d.published===true&&d.kind==='activity'&&d.key==='FR-'+y+'-all'&&d.data?.unit===null&&+d.data.year===y))??2026;
}

// Construct both the page and the printable version from the same public fields.
// The archive of quarterly observations is separate from the annual calculation.
import {goals as referenceGoals} from './plan-data.js?v=plan69';
export function yearSnapshot({view,year,news=[],registry={},results=[],goals=referenceGoals,people}){
 const report=view==='annualReport',docs=yearDocuments(news,year);
 const quarters=results.filter(r=>+r.report_year===year&&[1,2,3,4].includes(+r.quarter))
  .sort((a,b)=>a.quarter-b.quarter||String(a.code).localeCompare(b.code,'tr',{numeric:true}));
 const hasDeclaration=docs.declarations.some(d=>d.url||d.text);
 const model=publicYear({year,goals,people,registry,allowSample:!quarters.length&&!docs.annualReport&&!hasDeclaration});
 const {indicators,narrative,budget,sample}=model;
 const unit=r=>people.find(p=>p.id===r.unit)?.name||'—';
 const title=report?'İdare faaliyet raporu':'Performans programı';
 const goalName=r=>r.code+' · '+r.title;
 const values=model.goals.filter(g=>g.actual!=null);
 const sections=[],notes=[];
 let financeNote='';
 const measured=values.filter(r=>r.complete&&r.score!=null);
 const total=sum(budget,'budget'),spent=sum(budget,'spent');
 const items=model.goals.filter(g=>g.target!=null).length;
 let label;
 if(report){
  label=sample?'Kasım 2026 · Temsili ara sonuçlar':narrative?'Yayımlanan idare değerlendirmesi':
   values.length||budget.length||quarters.length?'Yayımlanan ölçümler':'Yıl sonu verisi yayımlanmadı';
  if(sample)notes.push('Eğitim örneği. Hedefler için kasım ayı değerleri, bütçe için ocak–kasım harcamaları gösterilir. Yıl sonu değerlendirmesi henüz yayımlanmadı.');
  else if(!values.length)notes.push('Bu yıl için hedef gerçekleşmeleri henüz yayımlanmadı. Tabloda yıllık hedefleri inceleyebilirsiniz.');
  else if(values.some(r=>!r.complete))notes.push('Ara sonuçların yanında yayımlanan ve beklenen ölçüm sayıları bulunur. Hedefe ulaşma oranı yalnızca tüm dönemleri tamamlanan göstergelerde hesaplanır.');
  if(measured.length)notes.push('Değerlendirilen '+measured.length+' göstergeden '+measured.filter(r=>r.score>=100).length+' tanesi hedefe ulaştı. Hedefe ulaşma oranı en fazla %100 gösterilir.');
  sections.push(group('Hedef gerçekleşmeleri',['Hedef','Gösterge','Yıllık hedef','Gerçekleşme','Hedefe ulaşma','Durum'],[24,26,12,16,11,11],
    model.goals.map(r=>[goalName(r),r.name,target(r),amount(r.actual,r.measure),percent(r.score),status(r)])));
  if(quarters.length)sections.push(group('Çeyrek dönem arşivi',['Çeyrek','Gösterge','Dönem hedefi','Gerçekleşme'],[15,35,25,25],
   quarters.map(r=>[r.quarter+'. çeyrek',r.code,r.period_target,r.realized])));
  const finance=group('Mali gerçekleşmeler',['Müdürlük ve faaliyet','Yıllık ödenek','Harcama','Kullanım','Kapsam'],[29,21,20,12,18],
    budget.map(r=>[r.sample?r.name:unit(r)+' · '+r.name,tl(r.budget),tl(r.spent),rate(r.spent,r.budget),r.sample?'Ocak–Kasım':status(r)]));
  if(budget.length){
   const partial=budget.some(r=>!r.complete);
   finance.rows.push([sample?'İdare toplamı · Temsili':'Yayımlanan kalemler toplamı',tl(total),tl(spent),rate(spent,total),sample?'Ocak–Kasım':partial?'Ara sonuç':'Tamamlandı']);
   if(!sample)financeNote='Mali toplamlar yalnızca yayımlanan bütçe kalemlerini kapsar.'+(partial?' Bazı kalemlerde tüm dönemler tamamlanmadı.':'');
  }
  sections.push(finance);
  sections.push(group('İdare değerlendirmesi',['Konu','Değerlendirme'],[28,72],
   topics.filter(([k])=>narrative?.[k]).map(([k,t])=>[t,narrative[k]])));
  // Keep the computed comparison distinct from the mayor's published narrative.
  const comparison=[];
  if(sample||measured.length){
   const comparable=sample?values.filter(r=>attainment(r.actual,r.target,r.lower)!=null):measured;
   const below=comparable.filter(r=>attainment(r.actual,r.target,r.lower)<100);
   if(comparable.length){
    const intro=sample?'Kasım ayı itibarıyla ':'Yıl sonunda ';
    comparison.push(['Hedefler',intro+comparable.length+' göstergeden '+(comparable.length-below.length)+' tanesi yıllık hedef değerini karşıladı.'+
     (below.length?' Hedef değerine ulaşmayan göstergeler '+below.map(r=>r.code).join(', ')+'.':'')+
     (sample?' Ara dönem verileri yıl sonu başarısını göstermez.':'')]);
   }
  }
  if(total!=null&&spent!=null)comparison.push(['Ödenek kullanımı',
   (sample?'Ocak–kasım döneminde ':'Yayımlanan kalemlerde ')+tl(total)+' ödeneğe karşılık '+tl(spent)+' harcandı.'+
   (total>=spent?' Kalan ödenek '+tl(total-spent)+'.':' Harcama ödeneği '+tl(spent-total)+' aştı.')]);
  if(comparison.length)sections.push(group(sample?'Hesaplanan ara dönem özeti · Temsili':'Yayımlanan verilerin sayısal özeti',['Konu','Sonuç'],[24,76],comparison));
  sections.push(group('İç kontrol güvence beyanları',['Beyan','Metin veya belge bağlantısı'],[32,68],
   docs.declarations.map(d=>[d.title,d.text||d.url||unavailable])));
 }else{
  label=docs.performance?'Yayımlanan program':'Yıllık hedefler';
  if(model.goals.some(r=>r.source==='Stratejik plan'))notes.push('Program hedefi yayımlanmayan göstergelerde stratejik planın '+year+' hedefi gösterilir.');
  sections.push(group('İdare hedefleri',['Stratejik hedef','Performans göstergesi','Sorumlu müdürlük',year+' hedefi','Kaynak'],[24,31,18,13,14],
   model.goals.flatMap(r=>{
    const g=goals.find(g=>g.code===r.code);
    return [[goalName(r),r.name,unit(r),target(r),r.source],...(g?.indicators?.slice(1)||[]).map(m=>[r.code+' · '+m.type,m.kpi,unit(r),target({...r,target:m.annual[year],measure:m.unit,lower:m.lower}),'Stratejik plan'])];
   })));
  if(indicators.length)sections.push(group('Birim göstergeleri',['Müdürlük','Kod','Gösterge',year+' hedefi','Kaynak'],[18,16,37,14,15],
   indicators.map(r=>[unit(r),r.code,r.name,target(r),r.source])));
 }
 const metrics=report?
  [['Gerçekleşme verisi',values.length+' / '+model.goals.length+' hedef'],['Harcama',tl(spent)],['Ödenek kullanımı',rate(spent,total)]]:
  [['İdare hedefi',items],['Sorumlu müdürlük',new Set(model.goals.filter(r=>r.target!=null).map(g=>g.unit)).size],['Birim göstergesi',indicators.length||'—']];
 return {title,report,year,original:docs[view],declarations:docs.declarations,sections,notes,financeNote,metrics,label,sample};
}

export function printYear(s){
 const {report,year,label,title}=s;
 const notes=['Kamuya açık tablolardan oluşturulan bilgi çıktısı. '+(s.original?'Asıl belge için belediyenin yıllık arşivine bakın.':'Asıl PDF henüz yayımlanmadı.'),...s.notes];
 if(s.financeNote)notes.push(s.financeNote);
 return strategyFile('pdf',{title:year+' · '+title,scope:'İdare geneli',period:String(year),status:label,
  date:new Date().toLocaleDateString('tr-TR',{timeZone:'Europe/Istanbul'}),ref:(report?'FR':'PP')+'-'+year+' · Bilgi çıktısı',
  sections:s.sections.map(t=>t.rows.length?t:group(t.title,['Yayın durumu'],[100],[[unavailable]])),notes});
}

function add(p,tag,text='',cls=''){
 const n=document.createElement(tag);n.className=cls;n.textContent=text;p.append(n);return n;
}
function action(p,title,fn,cls='plain'){
 const b=add(p,'button',title,cls);b.type='button';b.onclick=fn;return b;
}
function link(p,title,url){
 const a=add(p,'a',title,'yearLink');a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a;
}
function download(s,host){
 const feedback=add(host,'span');feedback.setAttribute('role','status');
 try{
  const a=add(host,'a');a.hidden=true;a.download='TBB_STR_'+s.year+'_'+(s.report?'Faaliyet_Raporu':'Performans_Programi')+'_Tablolar.pdf';
  const url=URL.createObjectURL(printYear(s));a.href=url;a.click();a.remove();feedback.remove();
  setTimeout(()=>URL.revokeObjectURL(url),60000);
 }catch{feedback.textContent='PDF hazırlanamadı. Lütfen yeniden deneyin.'}
}

export function publicYearPage(ctx){
 const {root,year,view,read,icon,table,go,setYear,monthly,summary,registry,news}=ctx;
 const s=yearSnapshot(ctx),{report,label,original,metrics}=s;
 const page=add(root,'section','','yearPage'),top=add(page,'div','','yearTop'),head=add(top,'div');
 add(head,'div','İDARE GENELİ  /  '+year,'kicker');
 add(head,'h1',report?'Faaliyet raporu':read('performanceTitle')||s.title);
 const controls=add(top,'div','','yearTools'),field=add(controls,'label',report?'Rapor yılı':'Program yılı');
 const select=add(field,'select','','yearSelect');
 for(const y of years)select.add(new Option(y+(yearDocuments(news,y)[view]?' · PDF':''),y));
 select.value=year;select.onchange=()=>setYear(+select.value);
 if(original)link(controls,'Asıl PDF’yi aç ↗',original);
 const tools=add(page,'div','','yearNote');
 const pdf=action(controls,'Tabloları PDF olarak indir',()=>download(s,tools),'primary');
 icon(pdf,'report');
 add(tools,'strong',label);
 add(tools,'span',original?'Asıl belge ayrı sekmede açılır.':'Asıl PDF henüz yayımlanmadı.');
 action(tools,report?'Performans programına git →':'Faaliyet raporuna git →',()=>go(report?'performance':'annualReport',null,undefined,{year}));
 const numbers=add(page,'div','','yearNumbers');
 for(const [k,v] of metrics){
  const item=add(numbers,'div');add(item,'span',k);add(item,'strong',v);
 }
 const tabs=add(page,'div','','yearTabs');tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Yıllık bilgiler');
 const body=add(page,'div','','yearBody');body.id='yearBody';
 const choices=report?[['goals','Hedef gerçekleşmeleri'],['budget','Mali gerçekleşmeler'],['assessment','Değerlendirme'],['assurance','Güvence beyanları']]:[['goals','İdare hedefleri']];
 if(!report){
  if(s.sections.length>1)choices.push(['units','Birim göstergeleri']);
  const inYear=r=>String(r.period).startsWith(year+'-');
  if(s.sample||summary.some(r=>inYear(r)&&['plan','process'].includes(r.area))||
    registry.events?.some(r=>inYear(r)&&r.action==='publish'))choices.push(['monthly','Aylık izleme']);
 }
 if(choices.length===1)tabs.hidden=true;
 const buttons=new Map();
 for(const [key,title] of choices){
  const button=action(tabs,title,()=>show(key));button.setAttribute('aria-controls',body.id);buttons.set(key,button);
 }
 function show(key){
  ctx.setSection(key);
  for(const [id,b] of buttons)b.setAttribute('aria-pressed',String(id===key));
  body.replaceChildren();
  if(key==='monthly'){monthly(body,s.sample);return}
  const section=add(body,'section','','block yearBlock'+(key==='budget'?' finance':''));
  const name={goals:report?'Hedef gerçekleşmeleri':'İdare hedefleri',units:'Birim göstergeleri',budget:'Mali gerçekleşmeler',
    assessment:'İdare değerlendirmesi',assurance:'İç kontrol güvence beyanları'}[key];
  const data=s.sections.find(t=>t.title===name);
  add(section,'h2',year+' · '+name);
  if(key==='assurance'){
   s.declarations.forEach(d=>{
    const article=add(section,'article');add(article,'h3',d.title);
    if(d.url)link(article,'Beyan PDF’sini aç ↗',d.url);
    else add(article,'p',d.text||unavailable,d.text?'newsBody':'muted');
   });
  }else if(key==='assessment'){
   if(!data.rows.length)add(section,'p','Bu yıl için idare değerlendirmesi henüz yayımlanmadı.','muted');
   for(const [title,text] of data.rows){
    const article=add(section,'article');add(article,'h3',title);add(article,'p',text,'newsBody');
   }
   const summary=s.sections.find(t=>t.heads[1]==='Sonuç');
   if(summary){
    const article=add(section,'article');add(article,'h3',summary.title);
    for(const [,text] of summary.rows)add(article,'p',text);
   }
  }else{
   if(key==='goals'&&!report&&read('performanceIntro'))add(section,'p',read('performanceIntro'),'muted');
   if(key==='goals'||key==='budget'&&s.sample)for(const note of s.notes)add(section,'p',note,'muted');
   if(key==='budget'&&s.financeNote)add(section,'p',s.financeNote,'muted');
   if(data.rows.length)table(section,data.heads,data.rows);
   else add(section,'p','Bu yıl için henüz veri yayımlanmadı.','muted');
   if(report&&key==='goals'){
    const archive=s.sections.find(t=>t.title==='Çeyrek dönem arşivi');
    if(archive){
     const details=add(section,'details');add(details,'summary',archive.title);
     table(details,archive.heads,archive.rows);
    }
   }
  }
 }
 show(buttons.has(ctx.section)?ctx.section:'goals');
}
