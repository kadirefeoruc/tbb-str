import {structure,articles,managerDuty} from './fen.js?v=route65';
import {staffFor} from './fen-staff.js?v=role30';
import {standards} from './standards.js?v=rev26';

const biography='Bu özgeçmiş eğitim amacıyla oluşturulmuştur. Selin Yalın, 2005 yılında inşaat mühendisliği bölümünden mezun oldu. Mesleğe yol ve altyapı projelerinde saha mühendisi olarak başladı. Kaldırım yenileme, yağmur suyu hatları ve kamu binalarının onarımında çalıştı.\n\n2016 yılında Yol Bakım, Altyapı ve Ulaşım Şefliğini üstlendi. Aynı noktaya gelen başvuruların tek iş emrinde birleştirilmesi ve tamamlanan işlerin sahada doğrulanması çalışmalarını yönetti. 2022 yılından bu yana TBB STR Belediyesi Fen İşleri Müdürü olarak görev yapıyor.';
const timings='Bildirimler iletişim merkezine, e-posta ile veya yazılı olarak yapılabilir. Eksiklerin başvuru sahibi tarafından tamamlanması için geçen süre hesaba katılmaz. Gün olarak ifade edilen süreler takvim günüdür.';
const construction='4, 5, 7 ve 8 numaralı hizmetler gerekçeli yanıtın iletilmesiyle tamamlanır. 12–14 numaralı yapım süreleri, onay ve izinler tamamlandıktan sonra yer teslimiyle başlar. Başvurunun yanıtlanması, yapımın tamamlandığı anlamına gelmez.';
const auditMission='Belediyenin risk yönetimi, iç kontrol ve yönetişim süreçlerini bağımsız ve nesnel biçimde değerlendirmek, güvence ve danışmanlık faaliyetleriyle bu süreçlerin gelişimine katkıda bulunmak.';
const auditDuties={
 manager:'Risk esaslı iç denetim planı ve yıllık programın hazırlanmasını koordine eder. Görevlendirmeleri yapar, denetimin kalitesini gözetir, sonuçları ve izleme çalışmalarını üst yöneticiye raporlar.',
 role:'İç denetçi',
 duty:'Görev kapsamındaki riskleri ve kontrolleri değerlendirir. Bulgularını yeterli ve güvenilir kanıta dayandırır. İlgili birimle görüşerek önerilerini raporlar ve kararlaştırılan eylemlerin uygulanmasını izler.'
};
const auditArticles=[
 ['Amaç ve kapsam','Bu eğitim yönergesi taslağı iç denetim faaliyetinin yürütülmesini, sorumlulukları ve raporlama esaslarını düzenler.'],
 ['Dayanak','5018 sayılı Kamu Malî Yönetimi ve Kontrol Kanununun 63, 64 ve 65 inci maddeleri, İç Denetçilerin Çalışma Usul ve Esasları Hakkında Yönetmelik ve Kamu İç Denetim Standartları esas alınır.'],
 ['Bağlılık ve bağımsızlık','Birim doğrudan üst yöneticiye bağlıdır. İç denetçiler görevlerinde bağımsızdır. Denetledikleri faaliyetlerin yürütülmesi ve kontrolü için idari sorumluluk üstlenmezler.'],
 ['Planlama ve yürütme','İç denetim planı ve yıllık program risk değerlendirmesine dayanır. Üst yöneticinin onayıyla yürürlüğe girer. Görevlerin kapsamı, çalışma programı ve elde edilen kanıtlar belgelenir.'],
 ['Raporlama ve izleme','Denetim sonuçları üst yöneticiye sunulur. Birimlerle kararlaştırılan eylemler ile sorumluları ve tamamlanma tarihleri kayıt altına alınır. Uygulama sonuçları izlenir.'],
 ['Gizlilik','Denetim sırasında elde edilen bilgi ve belgeler görev amacıyla kullanılır. Çalışma kâğıtları yetkisiz erişime karşı korunur.']
];
const named=s=>typeof s==='string'&&s.trim()!=='';
const key=s=>s.trim().replace(/\s+/gu,' ').toLocaleLowerCase('tr');
const teamLabel=t=>t.name+' Şefliği';
const memberKeys=['person','team','profession','role','unit','ref','phone','mail','task','control','record','supervisor'];
const generalKeys=['name','director','mail','phone','phone2','mission','bio','title'];
const sampleStructure=d=>{
 const list=d.id===0?structure(d):(d.teams||'').split('/').map(t=>t.trim()).filter(Boolean).map(t=>[t,'Şef iş emirlerini dağıtır, teslimleri kontrol eder ve istisnaları müdüre iletir.',[]]);
 return list.map(([name,description,roles],i)=>({id:'t'+i,name,description,roles:structuredClone(roles)}));
};
function originalRegulation(d){
 if(d.id===0)return articles(d);
 if(d.id===16)return structuredClone(auditArticles);
 if(d.id>16)return [];
 return [
  ['Amaç ve kapsam',d.mission],['Dayanak','5393 sayılı Belediye Kanunu ve 5018 sayılı Kamu Mali Yönetimi ve Kontrol Kanunu.'],
  ['Teşkilat',(d.teams||'').split('/').join(' ve ')+' servisleri müdüre bağlıdır.'],['Görevler',d.role+' · '+d.duty],
  ['İşleyiş','İş emirleri sorumlu personele iletilir. Şef sonucu dayanak belgeleriyle inceler. Müdür aylık performans ve harcama sonuçlarını değerlendirir.'],
  ['Yürürlük ve yürütme','Yetkili organ kararı ve ilan sonrasında yürürlüğe girer. Hükümleri Belediye Başkanı yürütür.']
 ];
}

// Capture only fields intended for a public unit page. Never clone the internal unit object.
export function seedDoc(d,kind){
 const audit=d.id===16;
 if(kind==='general'){
  const title=d.title||(audit?'İç Denetim Birimi Başkanı':d.kind==='office'?'Birim Sorumlusu':d.name+' Müdürü');
  return {name:d.name,director:d.director||'',mail:d.mail||'',phone:d.phone||'',phone2:d.phone2||'',title,
   mission:d.mission||(audit?auditMission:''),bio:d.bio||(d.id===0&&d.director==='Selin Yalın'?biography:'')};
 }
 if(kind==='regulation')return {articles:originalRegulation(d)};
 if(kind==='duties'){
  if(audit)return {...auditDuties};
  if(d.id===0)return {manager:managerDuty,role:'',duty:''};
  return {manager:d.id<16?'İş programını onaylar, görev dağılımını yapar ve hedef sapmalarını bağlı olduğu makama raporlar.':'',role:d.role||'',duty:d.duty||''};
 }
 if(kind==='structure')return {teams:d.id<16?sampleStructure(d):[]};
 if(kind==='staff')return {members:d.id===0?sampleStructure(d).flatMap(t=>staffFor(t.name).map(({position,...p})=>({...p,team:t.id,role:position}))):[]};
 if(kind==='services')return {rows:structuredClone(standards[d.id]||[]),note:d.id===0?timings+'\n\n'+construction:d.id<16?timings:''};
 throw Error('Geçersiz belge türü.');
}

const hasStrings=(obj,keys)=>keys.every(k=>typeof obj?.[k]==='string');
const invalidMail=v=>!!v.trim()&&!/^[^\s@?<>]+@[^\s@?<>]+\.[^\s@?<>]+$/u.test(v.trim());
const badRow=(rows,n)=>rows.findIndex(row=>!Array.isArray(row)||row.length!==n||!row.every(named));
const currentTeams=d=>d.docs?.structure?.teams??seedDoc(d,'structure').teams;
const currentMembers=d=>d.docs?.staff?.members??seedDoc(d,'staff').members;
export function docError(data,kind,d){
 if(!data||typeof data!=='object')return 'Belge okunamadı.';
 if(kind==='general'){
  if(!hasStrings(data,generalKeys)||!named(data.name)||!named(data.title))return 'Birim adını ve yönetici unvanını yazın.';
  if(data.name.length>160||data.director.length>160)return 'Birim ve yönetici adları en fazla 160 karakter olabilir.';
  if(invalidMail(data.mail))return 'Kurumsal e-posta adresini kontrol edin.';
  const previous=d?.docs?.general;
  if(previous&&named(previous.bio)&&previous.bio===data.bio&&key(previous.director)!==key(data.director))return 'Yönetici değişti. Önceki yöneticinin özgeçmişini güncelleyin veya temizleyin.';
 }else if(kind==='duties'){
  if(!hasStrings(data,['manager','role','duty']))return 'Görev alanlarını kontrol edin.';
  if(named(data.role)!==named(data.duty))return 'Pozisyonu ve görev tanımını birlikte yazın.';
 }else if(kind==='regulation'||kind==='services'){
  const article=kind==='regulation',rows=article?data.articles:data.rows;
  if(!Array.isArray(rows)||(!article&&typeof data.note!=='string'))return 'Belge satırlarını kontrol edin.';
  const i=badRow(rows,article?2:3);
  if(i!==-1)return (i+1)+(article?'. maddenin başlığını ve metnini yazın.':'. hizmetin adını, belgelerini ve süresini yazın.');
 }else if(kind==='structure'){
  if(!Array.isArray(data.teams))return 'Şeflikleri kontrol edin.';
  const ids=new Set(),names=new Set();
  for(const [i,t] of data.teams.entries()){
   if(!named(t?.id)||!named(t?.name)||!Array.isArray(t.roles)||typeof t.description!=='string')return (i+1)+'. şefliğin adını ve kayıtlarını kontrol edin.';
   if(ids.has(t.id)||names.has(key(t.name)))return 'Aynı şeflik iki kez tanımlanamaz.';
   if(/(^|\s)şefliği$/u.test(key(t.name)))return 'Şeflik adına “Şefliği” eklemeyin. Bu ifade ekranda otomatik görünür.';
   ids.add(t.id);names.add(key(t.name));
   const j=badRow(t.roles,4);
   if(j!==-1)return t.name+' şefliğinde '+(j+1)+'. alt birimin dört alanını da doldurun.';
  }
  const orphan=currentMembers(d).find(m=>!ids.has(m.team));
  if(orphan)return orphan.person+' için önce Personel bölümünde başka bir şeflik seçin ve değişikliği yayımlayın.';
 }else if(kind==='staff'){
  if(!Array.isArray(data.members))return 'Personel listesini kontrol edin.';
  const teams=new Set(currentTeams(d).map(t=>t.id)),refs=new Set();
  for(const [i,m] of data.members.entries()){
   if(!hasStrings(m,memberKeys)||!named(m.person)||!named(m.ref)||!named(m.role)||!named(m.task))return (i+1)+'. personelin adını, pozisyonunu, görev tanımını ve belge kodunu kontrol edin.';
   if(!teams.has(m.team))return m.person+' için yayımlanmış bir şeflik seçin.';
   if(invalidMail(m.mail))return m.person+' için iş e-postasını kontrol edin.';
   if(refs.has(key(m.ref)))return 'Her görev tanımı farklı bir belge kodu taşımalı. Tekrarlanan kod · '+m.ref;
   refs.add(key(m.ref));
  }
 }else return 'Belge türü bulunamadı.';
 return '';
}

function node(parent,tag,text='',cls=''){
 const n=document.createElement(tag);n.textContent=text;
 if(cls)n.className=cls;
 parent.append(n);return n;
}
const box=(p,cls)=>node(p,'div','',cls);
const hint=(p,text)=>node(p,'p',text,'udHint');
function button(p,text,fn,aria){
 const b=node(p,'button',text,'plain');
 b.type='button';b.onclick=fn;
 if(aria){b.title=aria;b.setAttribute('aria-label',aria)}
 return b;
}
function nextReference(members,d){
 const refs=new Set([...currentMembers(d),...members].map(m=>key(m.ref)));
 let n=1;
 const next=()=>'GT-'+(d.ref||'B'+d.id)+'-P'+String(n).padStart(2,'0');
 while(refs.has(key(next())))n++;
 return next();
}
const generalFields=[['name','Birim adı'],['title','Yönetici unvanı'],['director','Yönetici adı ve soyadı'],['mail','Kurumsal e-posta','email'],['phone','İş telefonu','tel'],['phone2','İkinci telefon','tel'],['mission','Görev alanı',4],['bio','Yönetici özgeçmişi',6]];
const dutyFields=[['manager','Yöneticinin görev ve sorumlulukları',6],['role','Pozisyon'],['duty','Pozisyonun görev tanımı',5]];
const staffFields=[['person','Adı ve soyadı'],['team','Şeflik','select'],['role','Pozisyon'],['profession','Meslek'],['unit','Alt birim'],['ref','Görev tanımı belge kodu'],['phone','İş telefonu','tel'],['mail','İş e-postası','email'],['task','Görev tanımı',4],['control','Kontrol sorumluluğu',3],['record','Hazırladığı kayıtlar',2],['supervisor','Bağlı olduğu yönetici']];
const roleFields=[['unit','Sorumluluk veya büro'],['role','Pozisyon'],['duty','Görev ve kontrol',3],['record','Dayanak kayıt',2]];
const articleFields=[['title','Madde başlığı'],['text','Madde metni',4]];
const serviceFields=[['name','Hizmetin adı',2],['documents','Başvuruda istenen belgeler',3],['duration','En geç tamamlanma süresi']];

// The parent dialog owns the transaction. Field changes update only its working copy.
export function editDoc(host,data,change,kind,d){
 const root=box(host,'udEditor');
 const teams=currentTeams(d);
 function fields(slot,record,schema,prefix='',updated=()=>{}){
  const grid=box(slot,'udFields');
  for(const [i,[k,label,type]] of schema.entries()){
   const prop=Array.isArray(record)?i:k;
   const lines=Number.isInteger(type);
   const l=node(grid,'label',label,lines||schema.length<4?'udWide':'');
   const f=node(l,lines?'textarea':type==='select'?'select':'input');
   f.name=prefix+k;
   if(lines)f.rows=type;
   else if(type==='select'){
    f.add(new Option('Şeflik seçin',''));
    for(const t of teams)f.add(new Option(teamLabel(t),t.id));
    if(record[prop]&&!teams.some(t=>t.id===record[prop]))f.add(new Option('Arşivdeki şeflik · Yeni şeflik seçin',record[prop]));
   }else{
    f.type=type||'text';f.autocomplete='off';
    if(kind==='general'&&['name','director'].includes(k))f.maxLength=160;
   }
   f.value=record[prop]??'';
   const update=()=>{
    if(record[prop]===f.value)return;
    const previous=record[prop];
    record[prop]=f.value;
    if(kind==='general'&&k==='name'&&record.title===previous+' Müdürü'){
     record.title=f.value+' Müdürü';
     grid.querySelector('[name=title]').value=record.title;
    }
    if(kind==='staff'&&k==='team'){
     const old=teams.find(t=>t.id===previous);
     const current=teams.find(t=>t.id===f.value);
     if(current&&(!record.unit||old&&record.unit===teamLabel(old)))record.unit=teamLabel(current);
     else if(current&&old?.roles.some(r=>r[0]===record.unit))record.unit='';
     grid.querySelector('[name$="-unit"]').value=record.unit;
     listUnits();
    }
    updated();change();
   };
   f.oninput=update;f.onchange=update;
  }
  function listUnits(){
   const list=grid.querySelector('datalist'),team=teams.find(t=>t.id===record.team);
   list.replaceChildren();
   if(team)for(const name of [teamLabel(team),...team.roles.map(r=>r[0])])list.append(new Option(name,name));
  }
  if(kind==='staff'){
   const list=node(grid,'datalist');list.id='ud-choice-'+prefix;
   grid.querySelector('[name$="-unit"]').setAttribute('list',list.id);
   listUnits();
  }
 }
 // Keep expanded rows open while reordering. Nested lists update independently.
 function list(slot,items,tag,name,title,make,edit,guard){
  const area=box(slot,'udCollection'),header=box(area,'udHead'),count=node(header,'strong');
  const add=button(header,'+ '+name+' ekle',()=>{
   const item=make();items.push(item);change();draw(item);
  });
  const feedback=node(area,'div','','udFeedback');feedback.setAttribute('role','status');
  const rows=box(area,'udRows');
  const opened=new Set(items.slice(0,1));
  const keyName=name.toLocaleLowerCase('tr');
  function draw(focus){
   count.textContent=items.length+' '+keyName;
   feedback.textContent='';rows.replaceChildren();
   if(!items.length)hint(rows,'Henüz kayıt yok.');
   for(const [i,item] of items.entries()){
    const line=node(rows,'details','','udRow');
    const summary=node(line,'summary');
    const update=()=>{summary.textContent=(i+1)+' · '+(title(item).trim()||'Yeni '+keyName)};
    update();
    line.open=opened.has(item)||item===focus;
    line.ontoggle=()=>{if(line.open)opened.add(item);else opened.delete(item)};
    const tools=box(line,'udTools');
    const label=name+' '+(i+1);
    for(const [delta,glyph,description] of [[-1,'↑','yukarı taşı'],[1,'↓','aşağı taşı']]){
     const target=i+delta;
     button(tools,glyph,()=>{
      items.splice(i,1);items.splice(target,0,item);change();draw(item);
     },label+' · '+description).disabled=target<0||target>=items.length;
    }
    button(tools,'Kaldır',()=>{
     const blocked=guard?.(item);
     if(blocked){feedback.textContent=blocked;feedback.scrollIntoView({block:'nearest'});return}
     if(!confirm('“'+summary.textContent+'” bu sürümden kaldırılsın mı?'))return;
     opened.delete(item);items.splice(i,1);change();draw(items[Math.min(i,items.length-1)]);if(!items.length)add.focus();
    },label+' · Kaldır').classList.add('udRemove');
    edit(line,item,tag+'-'+i+'-',update);
    if(item===focus)line.querySelector('input,textarea,select')?.focus();
   }
  }
  draw();return add;
 }
 if(kind==='general'){
  hint(root,d.kind==='office'?'Birim adını şemada yer alacağı biçimde yazın. Yalnızca yayımlanabilir kurumsal iletişim bilgilerini kullanın.':'Birim adını “Müdürlüğü” eklemeden yazın. Yalnızca yayımlanabilir kurumsal iletişim bilgilerini kullanın.');
  fields(root,data,generalFields);
 }else if(kind==='duties'){
  hint(root,'Şeflikler ve alt birimler için Alt organizasyon bölümünü, kişiye özgü görevler için Personel bölümünü kullanın.');
  fields(root,data,dutyFields);
 }else if(kind==='regulation'){
  hint(root,'Madde başlığını seçerek metni düzenleyin. Sıra değişince madde numaraları güncellenir.');
  list(root,data.articles,'articles','Madde',a=>a[0],()=>['',''],(p,a,k,u)=>fields(p,a,articleFields,k,u));
 }else if(kind==='structure'){
  hint(root,'Şeflik adını “Şefliği” eklemeden yazın. Ad ve sıra değişse de personel aynı şefliğe bağlı kalır.');
  list(root,data.teams,'teams','Şeflik',t=>t.name,()=>({id:crypto.randomUUID(),name:'',description:'',roles:[]}),(p,t,k,u)=>{
   fields(p,t,[['name','Şeflik adı'],['description','Şefliğin görevleri',3]],k,u);
   list(p,t.roles,k+'roles','Alt birim',r=>r[0],()=>['','','',''],(s,r,n,v)=>fields(s,r,roleFields,n,v));
  },t=>currentMembers(d).some(m=>m.team===t.id)?'Önce bu şefliğin personelini başka bir şefliğe taşıyın ve değişikliği yayımlayın.':'');
 }else if(kind==='staff'){
  hint(root,teams.length?'Görev tanımı kodu personele özgüdür. Yalnızca yayımlanabilir iş iletişim bilgilerini girin.':'Personel eklemek için önce Alt organizasyon bölümünde bir şeflik oluşturun ve yayımlayın.');
  const add=list(root,data.members,'members','Personel',m=>[m.person,m.role].filter(Boolean).join(' · '),()=>{
   const team=teams.length===1?teams[0]:null;
   return {...Object.fromEntries(memberKeys.map(k=>[k,''])),team:team?.id||'',unit:team?teamLabel(team):'',ref:nextReference(data.members,d)};
  },(p,m,k,u)=>fields(p,m,staffFields,k,u));
  add.disabled=!teams.length;
 }else if(kind==='services'){
  hint(root,'Hizmet sırası değiştiğinde açıklama içindeki sıra numaralarını da gözden geçirin.');
  list(root,data.rows,'rows','Hizmet',r=>r[0],()=>['','',''],(p,r,k,u)=>fields(p,r,serviceFields,k,u));
  fields(root,data,[['note','Başvuru ve süre açıklamaları',4]]);
 }
}

// Render every value as text. The same preview is used for drafts and immutable revisions.
export function previewDoc(host,data,kind,d){
 const root=box(host,'udPreview');
 function show(slot,record,schema){
  const dl=node(slot,'dl');
  for(const [i,[key,label]] of schema.entries()){
   const value=record[Array.isArray(record)?i:key];
   if(!named(value))continue;
   node(dl,'dt',label);
   node(dl,'dd',value);
  }
 }
 function entries(rows,title,body){
  if(!rows.length)hint(root,'Kayıt yok.');
  rows.forEach((item,i)=>{
   const article=node(root,'section');
   node(article,'h4',(i+1)+' · '+title(item));
   body(article,item);
  });
 }
 if(kind==='general')show(root,data,generalFields);
 if(kind==='duties'){
  show(root,data,dutyFields);
  if(!dutyFields.some(([k])=>named(data[k])))hint(root,'Görev tanımı kaydedilmemiş.');
 }
 if(kind==='regulation')entries(data.articles,r=>r[0],(p,r)=>node(p,'p',r[1]));
 if(kind==='services'){
  entries(data.rows,r=>r[0],(p,r)=>show(p,r.slice(1),serviceFields.slice(1)));
  if(data.note)node(root,'p',data.note);
 }
 if(kind==='structure')entries(data.teams,teamLabel,(p,t)=>{
  if(t.description)node(p,'p',t.description);
  for(const role of t.roles)show(p,role,roleFields);
 });
 if(kind==='staff'){
  const teams=currentTeams(d);
  entries(data.members,m=>m.person,(p,m)=>{
   const team=teams.find(t=>t.id===m.team);
   show(p,{...m,team:team?teamLabel(team):'Arşivdeki şeflik'},staffFields.slice(1));
  });
 }
}
