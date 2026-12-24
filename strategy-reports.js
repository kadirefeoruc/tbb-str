import {strategyRows} from './strategy-model.js?v=route66';
import {strategyFile,displayValue as fmt} from './strategy-exports.js?v=route66';
import {activityEditor,activityKey} from './strategy-editor.js?v=route66';
import {value,modes,canonicalCode} from './monthly-model.js?v=route66';

const titles={goals:'Stratejik plan izleme',performance:'Performans programı izleme',budget:'Bütçe izleme',comparison:'Performans ve bütçe karşılaştırması',annual:'Faaliyet raporu'};
const months='Ocak Şubat Mart Nisan Mayıs Haziran Temmuz Ağustos Eylül Ekim Kasım Aralık'.split(' ');
const periods={month:'Aylık',quarter:'Çeyrek',half:'Yarıyıl',nine:'İlk dokuz ay',ytd:'Yıl başından',year:'Yıllık'};
const narratives={summary:'Genel bilgiler',assessment:'Sonuçların değerlendirilmesi ve sapmalar',measures:'Öneri ve tedbirler',debts:'Borç durumu ve diğer mali bilgiler',subsidiaries:'Bağlı idareler, işletmeler ve ortaklıklar'};
const round=n=>Number.isFinite(n)?Math.round(100*n)/100:null;
const pad=v=>String(v).padStart(2,'0');
const dates=d=>new Date(d).toLocaleDateString('tr-TR',{timeZone:'Europe/Istanbul'});
const signed=v=>v==null?'—':(v>0?'+':'')+fmt(v);
const percentage=v=>v==null?'—':'%'+fmt(round(v));
const coverage=r=>r.expected?r.count+' / '+r.expected:'Ölçüm yok';
const finalEntries=r=>(r.entries||[]).filter(e=>['accept','publish'].includes(e.action));
const complete=r=>r.expected>0&&r.count===r.expected;
const sum=(items,key)=>items.length&&items.every(i=>Number.isFinite(i[key]))?Math.round(items.reduce((s,i)=>s+i[key],0)*10000)/10000:null;
const money=x=>x==null?'—':fmt(x)+' TL';
export function reportSpan(type,month){
 const m=Math.max(1,Math.min(12,Number(month)||1));
 if(type==='nine')return [1,9];
 if(type==='ytd')return [1,m];
 const length={month:1,quarter:3,half:6,year:12}[type]||12;
 const first=Math.floor((m-1)/length)*length+1;
 return [first,first+length-1];
}
function unitTitle(people,id){return people.find(p=>p.id===id)?.name||'Birim '+id}
function recordStatus(row){
 return row?'Revizyon '+pad(row.revision)+' · '+(row.published?'Yayımlanmış metin':'Taslak metin')+(row.at?' · '+dates(row.at):''):'Metin bekleniyor';
}
function activityRows(records,year,unit,people,units){
 const rows=[];
 function add(id,doc){
  const label=id==null?'İdare':unitTitle(people,id);
  if(!doc){rows.push([label,'Değerlendirme',id===unit?'Henüz metin kaydedilmedi.':'Yayımlanmış birim değerlendirmesi bekleniyor.']);return}
  rows.push([label,'Sürüm',recordStatus(doc)]);
  for(const [k,name] of Object.entries(narratives)){
   const text=doc.data?.[k]?.trim();
   if(text||id===unit)rows.push([label,name,text||'Bilgi girilmedi.']);
  }
 }
 const latest=id=>records.filter(d=>d.key===activityKey(id,year)&&(id===unit||d.published)).sort((a,b)=>b.revision-a.revision)[0];
 add(unit,latest(unit));
 if(unit==null)for(const u of units)add(u,latest(u));
 return rows;
}
// Each amount appears only once, even if the activity contributes to several goals.
function activityGroups(rows){
 const groups=new Map();
 for(const item of rows){
  const key=JSON.stringify([item.unit,item.program,item.subprogram,item.activity,canonicalCode(item.performanceCode)]);
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push(item);
 }
 return [...groups.values()].map(items=>{
  const target=sum(items,'target');
  const actual=items.every(complete)?sum(items,'actual'):null;
  const cash=actual!=null&&target>0?100*actual/target:null;
  const job=items.every(i=>i.job===items[0].job)?items[0].job:null;
  const gap=Number.isFinite(job)&&cash!=null?round(job-cash):null;
  return {...items[0],job,cash,gap,target,actual,items};
 });
}
export function reportSnapshot({mode,year,from,to,unit,people,units,goals,docs=[],data}){
 const name=id=>unitTitle(people,id);
 const scope=unit==null?'Tüm kurum':name(unit);
 const annual=mode==='annual';
 const title=annual?(unit==null?'İdare':'Birim')+' faaliyet raporu':titles[mode];
 const period=(from===to?months[to-1]:months[from-1]+' – '+months[to-1])+' '+year;
 const sections=[],section=(title,heads,widths,rows,links=[])=>sections.push({title,heads,widths,rows,links});
 const strategic=data.strategy,performance=data.performance,budget=data.budget;
 const indicatorName=(i,goal)=>[i.code,goal&&goals.find(g=>g.code===i.code)?.title,i.name].filter(Boolean).join(' · ');
 const compared=activityGroups(budget);
 const items=mode==='goals'?strategic:mode==='performance'?performance:mode==='annual'?[...performance,...budget]:budget;
 const eligible=items.filter(i=>i.expected>0),done=eligible.filter(complete);
 const cards=[['Ölçümü tamamlanan kayıt',eligible.length?done.length+' / '+eligible.length:'—'],['Ölçümü eksik kayıt',eligible.length?eligible.length-done.length:'—']];
 const notes=['Yalnızca kesinleşen ve yayımlanan ölçümler kullanılır. Eksik aylar sıfır sayılmaz.'];
 if(mode==='comparison'){
  const comparable=compared.filter(i=>i.gap!=null);
  cards.splice(0,cards.length,['Faaliyet grubu',compared.length],['Karşılaştırılabilen',comparable.length],['Harcama oranı daha yüksek',comparable.filter(i=>i.gap<0).length]);
  notes.push('Fark, iş ilerlemesinden aynı dönemin harcama oranı çıkarılarak hesaplanır. Negatif fark inceleme gerektirir. Eşleşme veya ölçüm eksikse fark hesaplanmaz.');
 }else if(mode==='budget'||annual){
  const spent=budget.length&&budget.every(complete)?sum(budget,'actual'):null;
  cards.push(['Dönem harcaması',money(spent)]);
  notes.push('Ödenek yıllıktır. Dönem harcama oranı, gerçekleşen tutarın o dönem için planlanan tutara oranıdır.');
 }else{
  cards.push(['Hedefe ulaşan',done.filter(i=>i.score>=100).length]);
 }
 if(+year===2027&&unit==null&&(annual||mode==='budget'||mode==='comparison')){
  notes.push('Eğitim örneği · Kurumsal Kapasite Geliştirme Programı için program düzeyinde ayrılan 100.000.000 TL henüz birimlere dağıtılmadı. Bu tutar rapor toplamlarına dahil edilmez.');
 }
 if(annual)notes.push('Taslak rapor, kaydedilen değerlendirmelerle oluşturulur.'+(unit==null?' Birimlerden yalnızca yayımlanmış değerlendirme metinleri alınır.':''));
 if(mode!=='comparison')notes.push('Ölçüm sütunu kesinleşen kayıt sayısını beklenen sayıyla karşılaştırır. Eksik dönemlerde ara toplam gösterilir, oran hesaplanmaz.');
 if(annual){
  section('Faaliyet sonuçları ve değerlendirmeler',['Kapsam','Başlık','Açıklama'],[21,26,53],activityRows(docs,year,unit,people,units));
 }
 function metrics(title,rows,isGoal){
  if(isGoal&&rows.some(i=>i.annualTarget==null&&i.referenceTarget!=null))notes.push('Dönem dağılımı eksikse yıllık hedef stratejik plandan gösterilir. Bu değer eksik dönemlerin yerine kullanılmaz.');
  section(title,['Gösterge','Müdürlük','Ölçü','Yıllık hedef','Dönem hedefi','Gerçekleşen','Ölçüm','Başarı (%)'],[30,15,8,9,10,11,9,8],
   rows.map(i=>[indicatorName(i,isGoal),name(i.unit),i.measure,i.annualTarget??(isGoal?i.referenceTarget:null),i.target,i.actual,coverage(i),round(i.score)]),rows);
 }
 if(annual||mode==='goals')metrics('Stratejik hedefler',strategic,true);
 if(annual||mode==='performance')metrics('Performans göstergeleri',performance,false);
 if(annual||mode==='budget'){
  section('Ödenek ve harcamalar (TL)',['Faaliyet ve ekonomik kod','Müdürlük','İlk ödenek','Değişim','Güncel ödenek','Dönem planı','Harcama','Ölçüm','Oran (%)'],[24,12,10,8,10,10,10,8,8],
   budget.map(i=>[[i.program,i.subprogram,i.activity,i.economic,i.code].filter(Boolean).join(' · '),name(i.unit),i.initialBudget,i.change,i.annualTarget,i.target,i.actual,coverage(i),round(i.cash)]),budget);
 }
 if(mode==='comparison'||annual){
  section('İş ilerlemesi ve bütçe kullanımı',['Faaliyet','Müdürlük','Gösterge','İş (%)','Harcama (%)','Fark (puan)'],[28,20,18,10,13,11],
   compared.map(i=>[[i.program,i.subprogram,i.activity].filter(Boolean).join(' · '),name(i.unit),i.performanceCode,round(i.job),round(i.cash),i.gap]),compared);
 }
 const deviations=[];
 for(const row of items)for(const {period:p,data:v} of finalEntries(row)){
  if(v.reason||v.correction)deviations.push([name(row.unit),row.code,p,v.reason||'—',v.correction||'—']);
 }
 if(annual||deviations.length)section('Sapma nedenleri ve tedbirler',['Müdürlük','Kod','Dönem','Gerekçe','Düzeltici faaliyet'],[18,14,12,28,28],deviations);
 return {title,scope,period,ref:['STR',mode.toUpperCase(),year,pad(from),pad(to),unit==null?'KURUM':'MD'+pad(unit+1)].join('-'),date:dates(Date.now()),notes,sections,cards,
  status:annual?'Taslak · '+recordStatus(docs.find(d=>d.key===activityKey(unit,year))):'Kesinleşen ölçümler'};
}

function el(p,tag,t='',c=''){const n=document.createElement(tag);n.className=c;n.textContent=t;p.append(n);return n}
function button(p,t,fn,c='plain'){const n=el(p,'button',t,c);n.type='button';n.onclick=fn;return n}
function select(p,title,choices,selected,onchange){
 const lab=el(p,'label',title),s=el(lab,'select');
 for(const [key,v] of choices)s.add(new Option(v,key));
 s.value=String(selected);s.onchange=()=>onchange(s.value);return s;
}
function table(host,section,open){
 const {heads,rows,links=[]}=section;
 if(!rows.length){el(host,'p','Bu kapsamda kayıt yok.','muted');return}
 const box=el(host,'div','','srScroll'),t=el(box,'table'),h=el(el(t,'thead'),'tr');
 for(const v of heads)el(h,'th',v).scope='col';
 const body=el(t,'tbody');
 rows.forEach((row,i)=>{
  const tr=el(body,'tr');
  row.forEach((v,j)=>{
   const cell=el(tr,'td');
   if(!j&&links[i]&&open)button(cell,v,()=>open(links[i]),'srLink');
   else if(heads[j]==='Fark (puan)'){
    cell.textContent=signed(v);
    if(v<0)cell.classList.add('srAlert');
   }else if(heads[j].endsWith('(%)'))cell.textContent=percentage(v);
   else cell.textContent=fmt(v);
   if(typeof v==='number')cell.classList.add('srNumber');
  });
 });
}
function detailDialog(host,row,ctx){
 const d=el(host,'dialog','','srDialog'),head=el(d,'div','','srTools');
 const title=row.activity||row.name;
 d.setAttribute('aria-label',title);el(head,'h2',title);
 button(head,'Kapat',()=>d.close());
 d.onclose=()=>d.remove();
 const {data,people}=ctx;
 const entries=item=>{
  el(d,'h3',item.code+' · '+item.name);
  el(d,'p',[unitTitle(people,item.unit),item.measure,modes[item.mode],item.lower?'Düşük değer daha iyi':'',item.goals?.join(', '),item.process].filter(Boolean).join(' · '),'muted');
  const rows=finalEntries(item).map(({period,data:v})=>[period,v.target,value(item.mode,v),[v.work,v.notes].filter(Boolean).join(' · ')||'—',v.reason||'—',v.correction||'—',v.proof||'—']);
  if(rows.length)table(d,{heads:['Ay','Hedef','Gerçekleşen','Çalışma','Sapma nedeni','Tedbir','Kanıt'],rows});
  else el(d,'p','Dönemde kesinleşen ölçüm bulunmuyor.');
 };
 const linked=row.area==='budget'?data.performance.find(i=>i.unit===row.unit&&i.canonicalCode===canonicalCode(row.performanceCode)):null;
 if(linked)entries(linked);
 for(const item of row.items||[row])entries(item);
 const codes=new Set([...(row.goals||[]),...(linked?.goals||[])]);
 const process=linked?.process||row.process;
 const risks=data.risk.filter(r=>r.unit===row.unit&&(process&&r.process===process||r.goals?.some(c=>codes.has(c)))&&r.count);
 if(risks.length){
  el(d,'h3','Bağlantılı riskler');
  table(d,{heads:['Risk','Süreç','Son ölçüm','Artık risk puanı'],rows:risks.map(r=>[r.risk||r.name,r.process,r.entries.at(-1).period,r.entries.at(-1).data.after])});
 }
 d.showModal();
}
function renderSnapshot(host,ctx){
 const report=reportSnapshot(ctx);
 host.replaceChildren();
 const bar=el(host,'section','','block');
 el(bar,'h2',(ctx.mode==='annual'?report.title+' · ':'')+report.scope);
 el(bar,'p',report.period+' · '+report.status,'muted');
 const cards=el(bar,'div','','srCards');
 for(const [label,v] of report.cards){const card=el(cards,'div');el(card,'span',label);el(card,'strong',v)}
 const notes=el(bar,'ul','','srNotes');
 for(const t of report.notes)el(notes,'li',t);
 const tools=el(bar,'div','','srTools');
 const note=el(bar,'p','','muted');note.setAttribute('role','status');
 for(const [format,label] of [['docx','Word'],['xlsx','Excel'],['pdf','PDF']]){
  button(tools,label+' indir',()=>{
   try{
    const url=URL.createObjectURL(strategyFile(format,report));
    const a=el(host,'a');a.download=report.ref+'.'+format;a.href=url;a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),60000);note.textContent=label+' dosyası hazır.';
   }catch{note.textContent='Dosya oluşturulamadı. Sayfayı yenileyip yeniden deneyin.'}
  },format==='pdf'?'primary':'plain');
 }
 for(const section of report.sections){
  // Individual report text is already shown in the live revision editor.
  if(ctx.mode==='annual'&&section===report.sections[0]){
   if(ctx.unit==null){
    const details=el(host,'details','','block');el(details,'summary','Müdürlüklerin faaliyet değerlendirmeleri');
    table(details,{...section,rows:section.rows.filter(r=>r[0]!=='İdare')});
   }
   continue;
  }
  const block=el(host,'section','','block');
  el(block,'h2',section.title);
  if(section.links.length)el(block,'p','Aylık kayıtlar, sapmalar ve kanıtlar için ilk sütundaki bağlantıyı açın.','muted');
  table(block,section,row=>detailDialog(host,row,ctx));
 }
}

export async function strategyReports(root,options){
 const {mode,request,token,manager,people,goals,mark,commit,refreshState={}}=options;
 const annual=mode==='annual',main=el(root,'div','','strategyReports');
 const now=new Date(Date.now()+10800000);
 const fallbackYear=options.year??now.getUTCFullYear();
 const filters=refreshState.strategyReport??={year:fallbackYear,unit:options.unit??null,kind:annual?'year':'ytd',month:fallbackYear===now.getUTCFullYear()?Math.max(1,now.getUTCMonth()):12};
 const docs=[...(options.docs||[])];
 let generation=0,session;
 function paint(){
  const {year,kind,month}=filters;
  const units=session.units;
  const all=units.length===people.length&&people.every(p=>units.includes(p.id));
  if(!units.includes(filters.unit))filters.unit=all?null:units[0];
  const {unit}=filters;
  const [from,to]=reportSpan(kind,month);
  main.replaceChildren();
  el(main,'div',annual?'STRATEJİK YÖNETİM':'YÖNETİM RAPORLARI','kicker');
  el(main,'h1',titles[mode]);
  const bar=el(main,'div','','block srTools');
  select(bar,'Yıl',[2025,2026,2027,2028,2029].map(y=>[y,y]),year,y=>{filters.year=+y;load()});
  if(!units.length){el(main,'p','Bu rapor için yetkili olduğunuz bir müdürlük bulunmuyor.','block');return}
  const choices=units.map(id=>[id,unitTitle(people,id)]).sort((a,b)=>a[1].localeCompare(b[1],'tr'));
  if(all)choices.unshift(['','Tüm kurum']);
  select(bar,'Müdürlük',choices,unit??'',v=>{filters.unit=v===''?null:+v;paint()});
  if(!annual){
   select(bar,'Dönem',Object.entries(periods),kind,v=>{filters.kind=v;paint()});
   if(['month','ytd'].includes(kind))select(bar,kind==='ytd'?'Son ay':'Ay',months.map((v,j)=>[j+1,v]),month,v=>{filters.month=+v;paint()});
   if(kind==='quarter'||kind==='half'){
    const count=kind==='quarter'?4:2;
    select(bar,kind==='quarter'?'Çeyrek seçimi':'Yarıyıl seçimi',Array.from({length:count},(_,j)=>[(j+1)*12/count,(j+1)+'. '+periods[kind].toLocaleLowerCase('tr')]),to,v=>{filters.month=+v;paint()});
   }
  }
  const data=strategyRows({year,unit,from,to,goals,units,custom:session.custom,events:session.events});
  const ctx={data,year,unit,from,to,goals,units,mode,people,docs};
  const editor=annual?el(main,'div'):null,output=el(main,'div');
  const show=()=>renderSnapshot(output,ctx);
  if(!annual){show();return}
  if(annual){
   el(output,'p','Değerlendirme ve rapor hazırlanıyor.','block');
   activityEditor(editor,{request,token,manager,year,unit,people,mark,commit(row,saved){
    if(!editor.isConnected||!row)return;
    const idx=docs.findIndex(d=>d.key===row.key&&d.published===row.published);
    if(idx!==-1)docs.splice(idx,1);
    docs.unshift(row);
    if(saved&&row.published)commit?.(row);
    show();
   }}).then(row=>{if(editor.isConnected&&!row)show()}).catch(()=>{
    if(editor.isConnected)el(output,'p','Değerlendirme metni alınamadı. Sayfayı yenileyin.','block');
   });
  }
 }
 async function load(){
  const v=++generation;
  main.replaceChildren();el(main,'p','Dönem kayıtları alınıyor.','block');
  try{
   const data=await request('/rest/v1/rpc/str_monthly',{method:'POST',token,body:{cmd:'read',p:{year:String(filters.year)}}});
   if(v!==generation||!main.isConnected)return false;
   if(!Array.isArray(data?.events)||!Array.isArray(data?.units))throw Error('Eksik dönem verisi');
   session=data;paint();return true;
  }catch{
   if(v!==generation||!main.isConnected)return false;
   main.replaceChildren();const card=el(main,'section','','block');el(card,'h2',titles[mode]);
   el(card,'p','Rapor verisi yüklenemedi. Bağlantınızı ve oturumunuzu kontrol edin.');
   button(card,'Yeniden dene',load);return false;
  }
 }
 return load();
}
