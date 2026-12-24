import {insightModel,riskBrief,levels,ranges,colors,num,percent,band} from './risk-insights-model.js?v=risk55';
export {riskReportFile,exportRiskReport} from './risk-insights-export.js?v=route65';

function el(host,tag,label='',cl=''){
 const n=document.createElement(tag);
 if(cl)n.className=cl;
 if(label!==''&&label!=null)n.textContent=String(label);
 host.append(n);return n;
}
const div=(h,c='')=>el(h,'div','',c);
function btn(h,text,click,cl=''){
 const b=el(h,'button',text,cl);b.type='button';b.onclick=click;return b;
}
function heading(h,title,note){
 const p=div(h,'ri-heading');el(p,'h3',title);if(note)el(p,'small',note);return p;
}
function table(parent,heads,items){
 const h=div(parent,'ri-table'),t=el(h,'table'),head=t.createTHead().insertRow();
 heads.forEach(s=>{el(head,'th',s).scope='col'});
 const body=t.createTBody();
 for(const item of items){
  const row=body.insertRow();
  for(const v of item){const td=row.insertCell();if(typeof v==='function')v(td);else td.textContent=v??'—'}
 }
}
function color(box,i){
 if(i>=0){box.style.setProperty('--level',colors[i]);box.dataset.level='ABCDE'[i]}
 return box;
}
function grade(td,g){
 if(!g)return el(td,'span','—');
 color(el(td,'span',g.n+' · '+'ABCDE'[g.level],'ri-score'),g.level).title=levels[g.level];
}
function rowsTable(h,list,open){
 table(h,['Risk','Sorumlu müdürlük','Hedef','Doğal','Kalıntı'],list.map(r=>[td=>{
  if(open)btn(td,r.name,()=>open(r.raw),'ri-link');else el(td,'span',r.name);
  el(td,'small',r.processes.join(', '));
 },r.unit,r.goal,td=>grade(td,r.natural),td=>grade(td,r.residual)]));
}
function drawMatrix(h,model,open){
 let kind='residual',picked='';
 const panel=div(h,'ri-card');
 const line=div(panel,'ri-line');
 heading(line,'Risk dağılımı','Olasılık satırlarda, etki sütunlarda gösterilir. Bir hücre seçerek riskleri inceleyin.');
 const tabs=div(line,'ri-toggle');
 tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Risk puanı türü');
 const switchers=['natural','residual'].map((k,i)=>btn(tabs,i?'Kalıntı risk':'Doğal risk',()=>{picked='';kind=k;paint()}));
 const box=div(panel,'ri-matrix-box'),chart=div(box,'ri-chart'),map=div(box,'ri-map'),list=div(panel,'ri-selection');
 list.setAttribute('aria-live','polite');
 function paint(){
  switchers.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===+(kind==='residual'))));
  chart.replaceChildren();map.replaceChildren();list.replaceChildren();
  const {matrix,total,counts}=model[kind];let angle=0;
  const ring=div(chart,'ri-donut');
  if(total)ring.style.background='conic-gradient('+counts.map((n,i)=>{
   const start=angle;angle+=n/total*360;
   return colors[i]+' '+start+'deg '+angle+'deg';
  }).join(',')+')';
  const center=div(ring);el(center,'b',total);el(center,'span','Puanlı risk');
  const legend=div(chart,'ri-legend');
  const filters=[];
  function select(id,items,label){
   picked=picked===id?'':id;
   for(const [k,f] of filters)f.setAttribute('aria-pressed',String(k===picked));
   list.replaceChildren();if(!picked)return;
   const header=div(list,'ri-line');heading(header,label,items.length+' risk');
   btn(header,'Seçimi temizle',()=>select(id,items,label),'ri-link');
   rowsTable(list,items,open);
  }
  levels.forEach((label,i)=>{
   const key='level'+i;
   const b=color(btn(legend,'',()=>select(key,model.risks.filter(r=>r[kind]?.level===i),label)),i);
   b.disabled=!counts[i];b.setAttribute('aria-pressed','false');filters.push([key,b]);
   el(b,'i');el(b,'span',label);el(b,'small',ranges[i]);el(b,'strong',counts[i]);el(b,'span',percent(counts[i],total));
  });
  if(total!==model.risks.length)el(legend,'small',(model.risks.length-total)+' riskte puan eksik.');
  const labels=['Çok düşük','Düşük','Orta','Yüksek','Çok yüksek'];
  const odds=['Çok zayıf','Zayıf','Olası','Yüksek','Neredeyse kesin'];
  el(map,'span','Olasılık ↑\nEtki →');
  labels.forEach((l,i)=>{const s=el(map,'span',i+1);el(s,'span',' · '+l)});
  matrix.forEach((row,y)=>{
   const p=5-y;const axis=el(map,'span',p);el(axis,'span',' · '+odds[p-1]);
   row.forEach((items,x)=>{
    const s=x+1,idx=band(s*p),title='Olasılık '+p+' × etki '+s+' = '+p*s+' · '+levels[idx],id=p+'-'+s;
    const b=color(btn(map,items.length||'–',()=>select(id,items,title)),idx);
    b.title=title+' · '+items.length+' risk';b.setAttribute('aria-label',b.title);b.disabled=!items.length;
    b.setAttribute('aria-pressed','false');filters.push([id,b]);
   });
  });
 }
 paint();
}
function bars(root,caption,pairs){
 const card=div(root,'ri-card');
 heading(card,caption);
 if(!pairs.length){el(card,'small','Henüz kayıt yok.');return}
 const box=div(card,'ri-bars');
 const max=Math.max(...pairs.map(([,n])=>n),1);
 for(const [name,n] of pairs){
  const row=div(box);el(row,'span',name);
  const track=div(row,'ri-track');el(track,'i').style.width=n/max*100+'%';
  el(row,'strong',num(n));
 }
}
function monthly(h,m){
 const card=div(h,'ri-card');
 heading(card,'Aylık risk değişimi','Aynı ayda önceki ve güncel puanı bulunan eylemlerin ortalaması');
 if(!m.trend.some(t=>t[3])){el(card,'p','Karşılaştırılabilir aylık izleme kaydı bulunmuyor.');return}
 const max=Math.max(25,...m.trend.flatMap(t=>t.slice(1,3)));
 const score=n=>td=>{
  const line=div(td,'ri-trend');
  const track=div(line,'ri-track');el(track,'i').style.width=(n||0)/max*100+'%';el(line,'span',num(n));
 };
 table(card,['Dönem','Önceki','Güncel','Değişim','Eylem'],m.trend.map(([p,b,a,n])=>[p,score(b),score(a),n?(a>b?'+':'')+num(a-b):'—',n]));
}
export function renderInsights(host,opts){
 const m=insightModel(opts),root=div(host,'risk-insights');
 if(!m.risks.length){
  heading(div(root,'ri-card'),'Risk göstergeleri','Bu seçimde risk kaydı yok. Kayıtlar eklendikçe göstergeler oluşur.');return root;
 }
 const stats=div(root,'ri-stats');
 for(const [name,count,details] of [
  ['Toplam risk',m.risks.length,m.residual.total+' riskin kalıntı puanı var'],
  ['Yüksek ve çok yüksek',m.critical.length,percent(m.critical.length,m.residual.total)+' · Kalıntı'],
  ['Tamamlanan eylem',m.completed.length+' / '+m.acts.length,'Tamamlanma '+percent(m.completed.length,m.acts.length)],
  ['Süresi geçen eylem',m.overdue.length,m.review.length+' kontrolde risk düşmedi']
 ]){
  const stat=div(stats);el(stat,'span',name);el(stat,'strong',count);el(stat,'small',details);
 }
 drawMatrix(root,m,opts.openRow);
 const note=div(root,'ri-card ri-brief'),line=div(note,'ri-line');heading(line,'Yönetici özeti');
 if(opts.ai)btn(line,'TBBSTR ile değerlendir',()=>opts.ai(riskBrief(m)),'ri-link');
 el(note,'p',m.summary);
 const compare=div(root,'ri-card');
 heading(compare,'Doğal risk ve kalıntı risk','Risk sayıları, düzey ve puan aralığına göre karşılaştırılır.');
 const grid=div(compare,'ri-compare');
 levels.forEach((name,i)=>{
  const cell=color(div(grid),i);
  el(cell,'small',name);el(cell,'strong',m.natural.counts[i]+' → '+m.residual.counts[i]);
  const max=Math.max(m.natural.total,m.residual.total,1);
  for(const n of [m.natural.counts[i],m.residual.counts[i]])el(div(cell,'ri-track'),'i').style.width=n/max*100+'%';
 });
 const critical=div(root,'ri-card');
 heading(critical,'Öncelikli riskler','Kalıntı puanı 12 ve üzeri olan riskler, en yüksekten en düşüğe sıralanır.');
 if(m.critical.length)rowsTable(critical,m.critical,opts.openRow);else el(critical,'small','Bu seçimde yüksek veya çok yüksek puanlı risk yok.');
 if(m.overdue.length||m.review.length){
  const flag=div(root,'ri-card');
  heading(flag,'İnceleme bekleyen eylemler','Yeni izleme verisi yoksa tamamlanması doğrulanmayan eylemler açık sayılır.');
  table(flag,['Eylem','Sorumlu müdürlük','Bitiş','İlerleme','Uyarı'],[...m.overdue,...m.review].map(a=>[a.text,a.owner,a.due,percent(a.progress,a.progress==null?0:100),a.late?'Süre doldu':'Risk azalmadı']));
 }
 const dist=div(root,'ri-grid');
 for(const [title,pairs] of m.dimensions)bars(dist,title,pairs);
 el(root,'small','Birden fazla hedef, süreç veya birimle ilişkili risk her ilgili grupta bir kez sayılır. Toplam risk ve eylemlerde aynı kayıt yalnızca bir kez yer alır.');
 if(m.affected.length){
  const targets=div(root,'ri-card');
  heading(targets,'Etkilenebilecek göstergeler · '+m.year,'Gerçekleşme verisi olmayan alanlar boş bırakılır. Risk kaydı tek başına hedef sapmasını kanıtlamaz.');
  table(targets,['Kod','Hedef','Risk','Gösterge','Planlanan','Gerçekleşen'],m.affected);
 }
 monthly(root,m);
 return root;
}
