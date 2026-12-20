import {isPageText} from './page-copy.js?v=copy29';
import {goals} from './plan-data.js';
const kinds=['Haberler','Duyurular','Projeler','Yayınlar'];
const samples=[
 ['Parklarda bakım takvimi yenilendi','Park ve Bahçeler Müdürlüğü, çim biçme ve ağaç bakım çalışmalarını mahalle bazında planlıyor. Tamamlanan işlerin süresi ve bakım yapılan alan süreç göstergeleriyle izleniyor.','catalog'],
 ['Yol onarımlarında ortak takip başladı','Fen İşleri, Destek Hizmetleri ve Park ve Bahçeler ekiplerinin yol bakımındaki sorumlulukları aynı akış şemasında gösteriliyor. Süreçler bölümünde görev dağılımını inceleyebilirsiniz.','catalog'],
 ['Müdürlüklerin iletişim rehberi','Müdürlüğünüzü seçerek görev alanına, yönetici bilgilerine ve birim iletişim kanallarına ulaşabilirsiniz.','directory'],
 ['Bütçe gerçekleşmeleri erişime açıldı','Ödenekleri, harcamaları ve kalan tutarları müdürlük bazında karşılaştırabilirsiniz.','program'],
 ['Erişilebilir kaldırımlar','Kaldırım onarımlarında ilk bildirimden sonra 48 saat içinde tamamlanan işlerin oranını takip ediyoruz. Hedefin yıllara göre değişimini stratejik planda inceleyebilirsiniz.','goals'],
 ['Mahalle parklarında düzenli bakım','Bakım ekiplerinin çalışma süreleri ve çıktı miktarları hizmetlerin planlanmasında kullanılıyor. Park ve Bahçeler Müdürlüğünün ilgili iş akışlarını inceleyin.','catalog'],
 ['2025–2029 Stratejik Planı','Beş yıllık amaçları, hedefleri ve performans göstergelerini inceleyin. Hedef adından bağlı süreçlere ulaşabilirsiniz.','goals'],
 ['İç kontrol ve risk eylemleri','Kamuya açılan eylem sayıları ve ilerleme ortalamaları dönem ve müdürlük bazında yayımlanır.','publicActions']
].map(([title,body,link],i)=>({slug:'00000000-0000-4000-8000-00000000000'+i,revision:0,title,body,link,kind:kinds[Math.floor(i/2)],issued:'2026-12-'+(18-i),sample:true}));
function list(rows){
 const m=new Map(samples.map(x=>[x.slug,x]));
 for(const x of rows)if(!isPageText(x)&&(!m.has(x.slug)||m.get(x.slug).revision<x.revision))m.set(x.slug,x);
 return [...m.values()].sort((a,b)=>b.issued.localeCompare(a.issued));
}
const el=(p,tag,text='',cls='')=>{const n=document.createElement(tag);n.textContent=text;n.className=cls;p.append(n);return n};
const div=(p,c)=>el(p,'div','',c);
const btn=(p,label,fn,cls='')=>{const b=el(p,'button',label,cls);b.type='button';b.onclick=fn;return b};
const directors=['Selin Yalın','Emre Aksoy','Derya Ergin','Onur Tekin','Gül Aydın','Ekin Çetin','Murat Kılıç','Pelin Duru','Deniz Kaya','Elif Önder','Kerem Güneş','Ayça Tunç','Bora Deniz','Nihan Özen','Arda Şen','İpek Yüce'];
const mails='fen destek park temizlik mali insankaynaklari yazi bilgi basin sosyal imar emlak kultur ruhsat zabita hukuk'.split(' ');
export function contact(d){
 const i=d.id;
 return {director:d.director||directors[i],mail:d.mail||mails[i]+'@tbbstr.example.org',phone:d.phone||'Dahili '+(1101+i*10),phone2:d.phone2||'Dahili '+(1102+i*10)};
}
export function contactCard(root,d){
 const data=contact(d),c=div(root,'block civicContact');
 el(c,'h2','Müdürlük iletişim bilgileri');
 const strip=div(c,'contactStrip');
 for(const [k,label] of [['director','Müdür'],['mail','Kurumsal e-posta'],['phone','Telefon'],['phone2','İkinci telefon']]){
  const n=div(strip,'');el(n,'small',label);const v=data[k];
  const mail=k==='mail'&&!v.endsWith('.example.org')&&/^[^@\s?]+@[^@\s?]+$/.test(v),tel=k.startsWith('phone')&&/^\+?[\d ()-]{10,24}$/.test(v);
  const b=el(n,mail||tel?'a':'strong',v);
  if(mail)b.href='mailto:'+v;if(tel)b.href='tel:'+v.replace(/[^+\d]/g,'');
 }
 if(data.mail.endsWith('.example.org')||data.director===directors[d.id]||data.phone.startsWith('Dahili '))el(c,'small','Eğitim örneği · Temsili isim ve iletişim bilgileri');
}
const shortcuts=[['org','Organizasyon','org'],['directory','Müdürlükler','user-admin'],['goals','Stratejik plan','goals'],['performance','Performans programı','program'],['program','Program bütçe','budget'],['catalog','Süreçler','catalog'],['control','İç kontrol','control'],['risk','Risk yönetimi','risk'],['publicActions','Eylem planları','publicActions']];
export function civicNav(go,view,people){
 const host=document.getElementById('civicNav');host.replaceChildren();
 const brand=btn(host,'',()=>go('home'),'civicBrand');
 brand.append(document.querySelector('#home svg').cloneNode(true));const label=el(brand,'span','TBB STR Belediyesi');el(label,'small','Kurumsal bilgi portalı');
 const nav=el(host,'nav');nav.setAttribute('aria-label','Belediye menüsü');
 const toggle=btn(host,'☰ Menü',()=>toggle.setAttribute('aria-expanded',String(nav.classList.toggle('open'))),'navToggle');toggle.setAttribute('aria-expanded','false');
 const group=(title,items)=>{
  const menu=el(nav,'details');el(menu,'summary',title);const pop=div(menu,'civicDrop');
  menu.ontoggle=()=>{if(menu.open)for(const d of nav.querySelectorAll('details'))if(d!==menu)d.open=false};
  for(const [k,t,id] of items)btn(pop,t,()=>go(k,id??null));
 };
 btn(nav,'Ana sayfa',()=>go('home'),view==='home'?'current':'');
 group('Kurumsal',[['about','Belediyemiz'],['org','Organizasyon şeması'],['catalog','Süreç haritası']]);
 group('Müdürlükler',[['directory','Tüm müdürlükler'],...people.map(d=>['org',d.name,d.id])]);
 btn(nav,'Stratejik yönetim',()=>go('monitor'),view==='monitor'?'current':'');
 btn(nav,'Haberler ve duyurular',()=>go('bulletins'),view==='bulletins'?'current':'');
}
document.addEventListener('click',e=>{if(!e.target.closest('#civicNav details'))for(const d of document.querySelectorAll('#civicNav details'))d.open=false});
document.addEventListener('keydown',e=>{if(e.key==='Escape')for(const d of document.querySelectorAll('#civicNav details'))d.open=false});
export function publicPage({view,root,go,icon,people,results,summary,news,records,progress,panel,modal,tab,sample}){
 const title=(label,heading)=>{el(root,'div',label,'kicker');el(root,'h1',heading)};
 const all=list(news);
 function read(n){
  panel(n.title);el(modal,'small',n.kind+' · Revizyon No. '+String(n.revision||1).padStart(2,'0')+' · Yayın '+n.issued.split('-').reverse().join('.')+(n.sample?' · Eğitim örneği':''));
  el(modal,'p',n.body,'newsBody');
  if(n.link)btn(modal,'İlgili bölüme git →',()=>{modal.close();go(n.link)});
 }
 function article(parent,n){
  const b=btn(parent,'',()=>read(n),'newsItem'),t=el(b,'time');
  const d=new Date(n.issued+'T12:00:00');t.dateTime=n.issued;
  el(t,'b',d.getDate());el(t,'span',d.toLocaleDateString('tr',{month:'short'}).toLocaleUpperCase('tr'));t.title=d.toLocaleDateString('tr');
  el(b,'span',n.title);
 }
 function dashboard(){
  const key=r=>r.report_year+'-'+r.quarter;
  const last=results.map(key).sort().at(-1);
  const matched=goals.flatMap(g=>{
   const r=results.find(x=>key(x)===last&&x.code==='PG'+g.code.slice(1)+'.1');
   if(!r&&last)return [];
   const v=r?+r.realized:g.value,t=r?+r.period_target:g.annual[2026];
   return [g.lower?v<=t:v>=t];
  });
  const metrics=people.flatMap(progress).filter(v=>v!==null);
  const grid=div(root,'publicMetrics');
  const rate=(a,b)=>b?100*a/b:null;
  const amount=v=>(v/1000000).toLocaleString('tr-TR',{maximumFractionDigits:1})+' milyon TL';
  function card(name,value,when,note,dest,section){
   const c=el(grid,'article','','metricBox');el(c,'small',when);el(c,'h3',name);
   const bar=div(c,'civicBar');const pr=el(bar,'progress');pr.max=100;pr.value=value??0;pr.setAttribute('aria-label',name);
   el(bar,'strong',value==null?'—':'%'+(+value.toFixed(1)).toLocaleString('tr'));
   el(c,'p',note);btn(c,'Ayrıntıları incele →',()=>go(dest,null,section),'plain');
  }
  function published(area,title){
   const data=summary.filter(r=>r.area===area);
   if(!data.length)return false;
   const month=data.map(r=>r.period).sort().at(-1);
   const rows=data.filter(r=>r.period===month),hits=rows.reduce((s,r)=>s+Number(r.hits),0),total=rows.reduce((s,r)=>s+Number(r.published),0);
   card(title,rate(hits,total),month+' · Yayımlanan sonuçlar',rows.length+' müdürlükte '+total+' göstergeden '+hits+' tanesi hedefini karşıladı. Hedefin gerisinde kalan gösterge sayısı '+(total-hits)+'.','performance',area);
   return true;
  }
  const hit=matched.filter(Boolean).length;
  card('Stratejik plan',rate(hit,matched.length),last?last.replace('-',' · ')+'. çeyrek':'2026 · Temsili izleme',matched.length+' göstergenin '+hit+' tanesi hedefini karşıladı. '+(last?(goals.length-matched.length)+' gösterge için bu dönemde sonuç yayımlanmadı.':'Yayımlanan ilk çeyrek sonuçları bu örneğin yerini alacak.'),'goals');
  const ok=metrics.filter(Boolean).length;
  if(!published('plan','Performans programı'))card('Performans programı',rate(ok,metrics.length),'2026 · Eğitim modeli',metrics.length+' ölçümün '+ok+' tanesi hedefe ulaştı. Kalan '+(metrics.length-ok)+' ölçüm için müdürlük bazında sonuçları inceleyebilirsiniz.','performance');
  const sum=k=>people.reduce((v,d)=>v+d[k],0);
  card('Program bütçe',rate(sum('spent'),sum('budget')),'2026 · Harcama oranı',amount(sum('budget'))+' ödeneğin '+amount(sum('spent'))+' tutarındaki kısmı harcandı. Kalan ödenek '+amount(sum('budget')-sum('spent'))+'.','program');
  const linked=records.filter(r=>r.data.targets.length&&r.data.units.length).length;
  if(!published('process','Süreç göstergeleri'))card('Süreç yönetimi',rate(linked,records.length),'Hedef ve birim bağlantısı · Eğitim modeli',records.length+' sürecin '+linked+' tanesi hem hedef hem müdürlükle eşleştirildi. İş akışında sorumlu birimleri ve ölçümleri görebilirsiniz.','catalog');
  for(const area of ['control','risk']){
   const rows=summary.filter(r=>r.area===area),month=rows.map(r=>r.period).sort().at(-1),current=rows.filter(r=>r.period===month);
   const count=current.reduce((s,r)=>s+Number(r.published),0);
   const example=sample.filter(x=>x.area===area);
   const val=count?current.reduce((s,r)=>s+r.average_progress*r.published,0)/count:example.reduce((s,r)=>s+r.score,0)/example.length;
   card(area==='control'?'İç kontrol uyum eylem planı':'Risk kontrol eylem planı',val,month||'2026 · Temsili izleme',count?current.length+' müdürlükte '+count+' eylem yayımlandı. Oran, yayımlanan eylemlerin ortalama ilerlemesini gösterir.':'Henüz aylık sonuç yayımlanmadı. Grafik '+example.length+' örnek eylemin ortalama ilerlemesini gösterir.','publicActions',area);
  }
 }
 if(view==='home'){
  const hero=div(root,'townIntro');el(hero,'span','2025 – 2029   /   EĞİTİM BELEDİYESİ');
  el(hero,'h1','TBB STR Belediyesi');el(hero,'p','Kent hizmetlerini, müdürlüklerin çalışmalarını ve bütçenin nasıl kullanıldığını takip edin.');
  btn(hero,'Belediyemizi tanıyın  →',()=>go('about'));
  const strip=div(root,'shortcuts');
  for(const [key,label,shape] of shortcuts)icon(btn(strip,label,()=>go(key)),shape);
  const grid=div(root,'newsGrid');
  for(const kind of kinds){
   const col=el(grid,'section'),h=div(col,'newsHead');el(h,'h2',kind);btn(h,'Tümü →',()=>go('bulletins',null,kind));
   const items=all.filter(n=>n.kind===kind).slice(0,3);
   items.forEach(n=>article(col,n));if(!items.length)el(col,'p','Henüz yayın yok.');
  }
  const head=div(root,'civicTitle');el(head,'h2','Stratejik yönetim');btn(head,'Tüm göstergeler →',()=>go('monitor'),'plain');
  dashboard();
 }
 if(view==='monitor'){
  title('KAMUOYU BİLGİLENDİRME','Stratejik yönetim');
  el(root,'p','Her grafik kendi dönemini gösterir. Eğitim verileri, ilgili sonuçlar kamuya açıldıkça güncellenir.','muted');
  const tools=div(root,'tabs');for(const [key,label] of shortcuts.slice(2))btn(tools,label,()=>go(key),'plain');
  dashboard();
 }
 if(view==='directory'){
  title('KURUMSAL','Müdürlükler');
  const search=el(root,'input');search.placeholder='Müdürlük veya müdür adı ara';search.setAttribute('aria-label',search.placeholder);
  const grid=div(root,'publicMetrics');
  search.oninput=()=>{
   grid.replaceChildren();
   for(const d of people.filter(d=>(d.name+' '+contact(d).director).toLocaleLowerCase('tr').includes(search.value.toLocaleLowerCase('tr').trim()))){
    const c=btn(grid,'',()=>go('org',d.id),'deptBtn');el(c,'small',d.ref+' · Revizyon No. '+String(1+Number(d.revision||0)).padStart(2,'0')+' · '+new Date(d.recorded_at||'2026-12-20').toLocaleDateString('tr-TR',{timeZone:'Europe/Istanbul'})+' ↗');el(c,'h3',d.name+' Müdürlüğü');el(c,'span',contact(d).director);
   }
   if(!grid.childElementCount)el(grid,'p','Eşleşen müdürlük bulunamadı.');
  };search.oninput();
 }
 if(view==='about'){
  title('KURUMSAL','Belediyemiz');
  const c=div(root,'block');el(c,'h2','Kent hizmetleri ve görev paylaşımı');
  el(c,'p','TBB STR Belediyesi, kamu iç kontrol eğitimlerinde kullanılan kurgusal bir belediyedir. Yol bakımından sosyal yardıma, ruhsat işlemlerinden çevre temizliğine kadar kent hizmetlerini '+people.length+' müdürlük yürütür.');
  el(c,'p','2025–2029 Stratejik Planı, belediyenin hizmet önceliklerini '+goals.length+' hedefle tanımlar. Bir hedef seçerek ilgili süreci, sorumlu birimleri ve yürütülen faaliyetleri izleyebilirsiniz.');
  for(const [k,l] of [['org','Organizasyon şeması'],['directory','Müdürlük rehberi'],['monitor','Stratejik yönetim']])btn(c,l+' →',()=>go(k),'plain');
 }
 if(view==='bulletins'){
  title('BELEDİYE GÜNDEMİ','Haberler ve duyurular');
  const filters=div(root,'tabs'),items=div(root,'block');
  for(const kind of ['Tümü',...kinds])btn(filters,kind,()=>go('bulletins',null,kind),(kinds.includes(tab)?tab:'Tümü')===kind?'chosen':'plain');
  for(const n of all.filter(n=>!kinds.includes(tab)||n.kind===tab))article(items,n);
  if(!items.childElementCount)el(items,'p','Henüz yayın yok.');
 }
}
export async function editorial(root,request,token,mark){
 const host=div(root,'block bulletinAdmin');
 el(host,'h1','Kamuoyu yayınları');
 const status=el(host,'p','Yayınlar yükleniyor…');status.setAttribute('role','status');
 const main=div(host,'');
 async function load(){
  try{
   const rows=await request('/rest/v1/str_bulletins?select=*&order=revision.desc',{token});
   if(!host.isConnected)return;
   main.replaceChildren();status.textContent='Taslaklar yalnızca yöneticilere görünür. Onaylanan sürüm ana sayfada yayımlanır.';
   btn(main,'Yeni yayın',()=>edit(null),'primary');
   for(const n of list(rows)){
    const row=div(main,'editRow');el(row,'span',n.kind+' · Revizyon No. '+String(n.revision||1).padStart(2,'0')+' · Yayın '+n.issued+' · '+(n.sample?'Eğitim örneği':n.approved?'Yayında':'Taslak'));
    el(row,'strong',n.title);btn(row,'Düzenle',()=>edit(n),'plain');
   }
  }catch{status.textContent='Yayınlar alınamadı.';main.replaceChildren();btn(main,'Yeniden dene',load)}
 }
 function edit(n){
  main.replaceChildren();const f=el(main,'form','','editor');
  for(const [k,t] of [['kind','Bölüm'],['issued','Yayın tarihi'],['title','Başlık'],['body','İçerik']]){
   const field=el(el(f,'label',t),k==='kind'?'select':k==='body'?'textarea':'input');
   if(k==='kind')for(const value of kinds)field.add(new Option(value,value));
   if(k==='issued')field.type='date';if(k==='body')field.rows=8;
   field.name=k;field.required=true;field.value=n?.[k]??(k==='issued'?new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Istanbul'}):k==='kind'?kinds[0]:'');
   field.maxLength=k==='body'?4000:130;
  }
  f.oninput=()=>mark(true);
  const tools=div(f,'tabs');
  for(const title of ['Taslağı kaydet','Onayla ve yayımla'])el(tools,'button',title).value=title;
  btn(tools,'Vazgeç',()=>{mark(false);load()},'plain');
  f.onsubmit=async e=>{
   e.preventDefault();if(f.inert)return;
   const data=Object.fromEntries(new FormData(f));data.title=data.title.trim();data.body=data.body.trim();
   if(!data.title||!data.body){status.textContent='Başlık ve içerik gereklidir.';return}
   const approved=e.submitter?.value==='Onayla ve yayımla';
   if(approved&&!confirm('Bu içerik kamuya açılsın mı?'))return;
   f.inert=true;
   try{
    await request('/rest/v1/str_bulletins',{method:'POST',token,body:{...data,slug:n?.slug||crypto.randomUUID(),revision:(n?.revision||0)+1,approved},prefer:'return=minimal'});
    if(!host.isConnected)return;
    mark(false);await load();status.textContent=approved?'Yayın güncellendi.':'Taslak kaydedildi.';
   }catch{status.textContent='Kayıt alınamadı. Oturumu ve sürümü kontrol edin.';f.inert=false}
  };
 }
 await load();
}
