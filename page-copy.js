// Ayrılmış yayın anahtarları normal haber listesine girmez. Her bölüm tek sürümde saklanır.
const prefix='20252029-5018-4bb0-8100-';
export const isPageText=row=>row.slug?.startsWith(prefix);
const sections={
 goals:[1,'Stratejik plan','Hedefi seçerek ilgili süreçlere ve görev alan müdürlüklere ulaşabilirsiniz.'],
 performance:[2,'Performans programı','Yıllık hedefleri, faaliyetleri ve sorumlu müdürlükleri inceleyin.'],
 program:[3,'Program bütçe','Program, alt program ve faaliyetlere ayrılan ödenekleri inceleyin.'],
 control:[4,'İç kontrol','5 bileşen · 18 standart · 79 genel şart'],
 risk:[5,'Risk haritası','Eğitim örneği · Risk puanı, olasılık ile etkinin çarpımıdır. Renkler A–E düzeylerini gösterir.'],
 catalog:[6,'Hizmetler ve iş akışları','Hedef → Süreç → Birim → Faaliyet · Temsili eğitim modeli'],
 org:[7,'Organizasyon şeması','Görevleri, hizmetleri ve göstergeleri incelemek için bir müdürlük seçin.']
};
export function pageModel(goals,objectives,directory){
 const groups=[],fields=new Map();
 function add(id,pages,title,items){
  const group={slug:prefix+String(id).padStart(12,'0'),pages,title,items};
  groups.push(group);
  for(const [key,,value] of items)fields.set(key,{group,value});
 }
 for(const [page,[id,title,intro]] of Object.entries(sections)){
  add(id,[page],title+' · Sayfa metni',[[page+'Title','Sayfa başlığı',title,120],[page+'Intro','Açıklama',intro,950]]);
 }
 add(10,['goals'],'Misyon, vizyon ve temel değerler',[
  ['mission','Misyonumuz','Her mahallede güvenli yollar, erişilebilir kamusal alanlar ve temiz bir çevre sağlamak, sosyal desteği ihtiyaç sahiplerine zamanında ulaştırmak ve kamu kaynaklarının hesabını hemşehrilerimize vermek.',900],
  ['vision','Vizyonumuz','2029’da mahalleler arasındaki hizmet farkını azaltmış, çocukların, yaşlıların ve engelli bireylerin kentte güvenle hareket ettiği, kararların hemşehrilerle birlikte alındığı bir belediye olmak.',900],
  ['values','Temel değerlerimiz (her satıra bir değer)','Adalet ve eşitlik\nErişilebilirlik\nSaydamlık ve hesap verebilirlik\nKatılımcılık\nKamu kaynaklarında verimlilik\nÇevreye duyarlılık\nEtik davranış',850]
 ]);
 add(11,['goals'],'Stratejik amaçlar',objectives.map((o,i)=>['A'+(i+1),'A'+(i+1)+' · Amaç',o,420]));
 for(const [i,g] of goals.entries())add(100+i,['goals','performance','program'],g.code+' · '+g.title,[
  [g.code,'Stratejik hedef',g.title,260],[g.code+'K','Performans göstergesi',g.kpi,520]
 ]);
 add(12,['program'],'Bütçe açıklamaları',[
  ['allocTitle','Tablo başlığı','Stratejik hedeflere göre bütçe',140],
  ['allocation','Dağılım açıklaması','2026 eğitim dağılımı · Her sürecin ödeneği ve harcaması ilk hedefinde bir kez sayılır. İş ilerlemesi, kurumun ilgili performans göstergesine göre hesaplanır.',650],
  ['capacity','Program başlığı','2027 · Kurumsal Kapasite Geliştirme',140],
  ['reserve','Ödenek açıklaması','İç kontrol ve risk kontrol eylemleri için ayrılan 100.000.000 TL program düzeyindedir. Birimlere ve alt programlara pay verilmedi.',650]
 ]);
 for(const d of directory)add(200+d.id,['performance','program'],d.ref+' · '+d.name+' faaliyetleri',d.activities.map((v,i)=>['act'+d.id+'-'+i,'Faaliyet '+(i+1),v,300]));
 const published=new Map();
 function apply(rows){
  published.clear();
  for(const row of rows)if(isPageText(row)&&row.approved!==false&&row.revision>(published.get(row.slug)?.revision||0)){
   try{published.set(row.slug,{...row,values:JSON.parse(row.body)})}catch{}
  }
 }
 function read(key){
  const f=fields.get(key);if(!f)return '';
  const val=published.get(f.group.slug)?.values?.[key];
  return typeof val==='string'&&val.trim()?val:f.value;
 }
 function dates(page){
  return groups.filter(g=>g.pages.includes(page)).map(g=>published.get(g.slug)?.issued).filter(Boolean);
 }
 return {groups,apply,read,dates,published};
}
function node(parent,tag,text=''){
 const n=document.createElement(tag);n.textContent=text;parent.append(n);return n;
}
export function identity(root,read){
 const card=node(root,'section');card.className='block civicIdentity';
 for(const [key,title] of [['mission','Misyonumuz'],['vision','Vizyonumuz'],['values','Temel değerlerimiz']]){
  const part=node(card,'div');node(part,'h2',title);
  if(key==='values'){
   const list=node(part,'ul');
   for(const v of read(key).split('\n').map(s=>s.trim()).filter(Boolean))node(list,'li',v);
  }else node(part,'p',read(key));
 }
 node(card,'small','TBB STR Belediyesi · 2025–2029 eğitim senaryosu · Temsili kurum bilgileri');
}
export function editCopy({dialog,model,page,request,token,mark,commit,initial}){
 const groups=model.groups.filter(g=>g.pages.includes(page)&&!g.items.some(([key])=>/^(A\d+|H\d+\.\d+)$/.test(key)));
 const host=node(dialog,'div');host.className='copyEditor';
 const select=node(node(host,'label','Düzenlenecek bölüm'),'select');
 for(const g of groups)select.add(new Option(g.title,g.slug));
 if(initial)select.value=groups.find(g=>g.items.some(([key])=>key===initial))?.slug||select.value;
 const info=node(host,'small','Her bölümü ayrı kaydedin. Kodlar, tutarlar ve hesaplama kuralları değişmez.');
 const form=node(host,'form'),status=node(host,'p');status.setAttribute('role','status');
 let changed=false,busy=false,active='',epoch=0;
 const close=dialog.querySelector('.closePanel');
 function clean(){changed=false;mark(false)}
 function leave(){return !busy&&(!changed||confirm('Kaydedilmemiş metinlerden vazgeçilsin mi?'))}
 close.onclick=()=>{if(leave()){clean();dialog.close()}};
 dialog.oncancel=e=>{if(!leave())e.preventDefault();else clean()};
 dialog.addEventListener('close',()=>{dialog.oncancel=null;epoch++},{once:true});
 select.onchange=()=>{if(!leave()){select.value=active;return}clean();load()};
 async function load(){
  const id=++epoch;active=select.value;
  const g=groups.find(x=>x.slug===active);
  form.replaceChildren();status.textContent='Sürüm yükleniyor…';
  try{
   const rows=await request('/rest/v1/str_bulletins?select=*&slug=eq.'+active+'&order=revision.desc&limit=1',{token});
   if(!host.isConnected||id!==epoch||!dialog.open)return;
   const last=rows.filter(r=>r.slug===active).sort((a,b)=>b.revision-a.revision)[0];
   const saved=last?JSON.parse(last.body):{};
   status.textContent='';
   node(form,'small',last?'Revizyon '+last.revision+' · '+(last.approved?'Yayında':'Taslak')+' · '+last.issued.split('-').reverse().join('.'):'İlk sürüm · Eğitim metni');
   for(const [key,label,,max] of g.items){
    const area=node(node(form,'label',label),'textarea');area.name=key;area.rows=key==='values'?7:max>500?4:2;
    area.required=true;area.maxLength=max;area.value=saved[key]??model.read(key);
   }
   const tools=node(form,'div');tools.className='tabs';
   node(tools,'button','Taslağı kaydet').value='draft';
   node(tools,'button','Onayla ve yayımla').value='publish';
   const cancel=node(tools,'button','Vazgeç');cancel.type='button';cancel.className='plain';cancel.onclick=close.onclick;
   form.oninput=()=>{changed=true;mark(true)};
   form.onsubmit=async e=>{
    e.preventDefault();if(busy)return;
    const approved=e.submitter?.value==='publish';
    const values=Object.fromEntries([...new FormData(form)].map(([key,v])=>[key,v.trim()]));
    if(Object.values(values).some(v=>!v)){status.textContent='Alanları boş bırakmayın.';return}
    const body=JSON.stringify(values);
    if(body.length>4000){status.textContent='Bölüm metni çok uzun. Lütfen kısaltın.';return}
    if(approved&&!confirm(g.title+' bölümündeki metinler kamuya açılsın mı?'))return;
    const row={slug:g.slug,revision:(last?.revision||0)+1,kind:'Yayınlar',title:g.title.slice(0,130),body,issued:new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Istanbul'}),approved};
    busy=true;form.inert=true;select.disabled=true;status.textContent='Kaydediliyor…';
    try{
     await request('/rest/v1/str_bulletins',{method:'POST',body:row,token,prefer:'return=minimal'});
     if(!host.isConnected||!dialog.open||epoch!==id)return;
     clean();if(approved)commit(row);
     await load();if(host.isConnected&&form.childElementCount)status.textContent=approved?'Metin yayımlandı.':'Taslak kaydedildi. Kamuoyu önceki metni görmeye devam eder.';
    }catch{status.textContent='Kayıt yapılamadı. Metninizi kopyalayıp oturumu ve son revizyonu kontrol edin.'}
    finally{busy=false;form.inert=false;select.disabled=false}
   };
  }catch{if(id===epoch){status.textContent='Sürüm yüklenemedi. ';node(status,'button','Tekrar dene').onclick=load}}
 }
 load();
}
