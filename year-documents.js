// Yıl ve belge türü başına tek yayın geçmişi. Haberler ve sayfa metinlerinden ayrıdır.
const prefix='20252029-5018-4bb0-8200-';
const types=[
 {id:1,title:'Performans programı',pdf:true},
 {id:2,title:'İdare faaliyet raporu',pdf:true},
 {id:3,title:'Üst yöneticinin iç kontrol güvence beyanı'},
 {id:4,title:'Harcama yetkililerinin iç kontrol güvence beyanları'},
 {id:5,title:'Mali hizmetler birim yöneticisinin beyanı'}
];
const years=[2025,2026,2027,2028,2029];
const slug=(year,type)=>prefix+year+String(type.id).padStart(8,'0');
export const isYearDocument=row=>!!row?.slug?.startsWith(prefix);

// Yetki anahtarı taşıyan geçici bağlantılar kamuoyu arşivine yazılmaz.
function publicPDF(text){
 if(!/^https:\/\//i.test(text)||/[\s\\]/.test(text))return null;
 try{
  const url=new URL(text);
  if(url.username||url.password||url.search||url.hash||!url.hostname.includes('.')||
   /(?:\.(?:local|internal|localhost|lan)|\.\d+)\.?$/i.test(url.hostname)||
   !/\/[^/]+\.pdf$/i.test(url.pathname))return null;
  return url.href;
 }catch{return null}
}
function content(type,value){
 const raw=typeof value==='string'?value.trim():'';
 const url=publicPDF(raw);
 const text=!type.pdf&&!url&&raw&&!/^(?:[a-z][\w+.-]*:\S|\/\/|www\.)/i.test(raw)?raw:null;
 return {title:type.title,text,url};
}
function latest(rows,key,publicOnly){
 // str_public_bulletins yalnızca onaylı kayıtları döndürür ve approved alanını içermez.
 return rows.reduce((last,row)=>row?.slug===key&&row.kind==='Yayınlar'&&
  (!publicOnly||row.approved===true||row.approved===undefined)&&
  +row.revision>(last?.revision??0)?row:last,null);
}
export function yearDocuments(news,year){
 const rows=years.includes(Number(year))&&Array.isArray(news)?news:[];
 const [program,report,...declarations]=types.map(type=>
  content(type,latest(rows,slug(year,type),true)?.body));
 return {performance:program.url,annualReport:report.url,declarations};
}

function node(parent,tag,text=''){
 const n=document.createElement(tag);n.textContent=text;parent.append(n);return n;
}
export function editYearDocuments(parent,{rows,request,token,mark,done,status}){
 const form=node(parent,'form');form.className='editor';
 node(form,'h2','Yıllık belgeler');
 const year=node(node(form,'label','Belge yılı'),'select');
 const kind=node(node(form,'label','Belge türü'),'select');
 year.name='documentYear';kind.name='documentType';
 for(const y of years)year.add(new Option(y,y));
 year.value='2026';
 for(const t of types)kind.add(new Option(t.title,t.id));
 const version=node(form,'small');version.style.gridColumn='1 / -1';
 const field=node(form,'label');field.style.gridColumn='1 / -1';
 const caption=node(field,'span'),input=node(field,'textarea');
 input.name='body';input.required=true;input.maxLength=4000;
 const help=node(form,'small','PDF için oturum açmadan erişilebilen, .pdf ile biten kalıcı HTTPS bağlantısı kullanın. Kişisel verileri ve imzaları yayımdan önce kontrol edin.');
 help.style.gridColumn='1 / -1';
 const tools=node(form,'div');tools.className='tabs';
 node(tools,'button','Taslağı kaydet').value='draft';
 const publish=node(tools,'button','Onayla ve yayımla');publish.value='publish';publish.className='primary';
 const back=node(tools,'button','Yayınlara dön');back.type='button';back.className='plain';
 let activeYear,type,key,last,busy=false;
 const changed=()=>input.value!==(last?.body??'');
 const leave=()=>!busy&&(!changed()||confirm('Kaydedilmemiş değişikliklerden vazgeçilsin mi?'));
 function show(){
  activeYear=year.value;type=types.find(t=>t.id===+kind.value);key=slug(activeYear,type);
  last=latest(rows,key,false);
  const approved=latest(rows,key,true);
  version.textContent=last?'Sürüm '+last.revision+' · '+(last.approved?'Yayında':'Taslak')+
   (!last.approved&&approved?' · Kamuya açık sürüm '+approved.revision:''):'Henüz kayıt yok.';
  caption.textContent=type.pdf?'PDF bağlantısı':'Beyan metni veya PDF bağlantısı';
  input.rows=type.pdf?2:8;input.value=last?.body??'';
  status.textContent='Her yıl ve belgeyi ayrı kaydedin. Yeni bir taslak, yayındaki sürümü değiştirmez.';
  mark(false);
 }
 year.onchange=kind.onchange=()=>{
  if(leave())show();else{year.value=activeYear;kind.value=type.id}
 };
 input.oninput=()=>mark(changed());
 back.onclick=()=>{if(leave()){mark(false);done()}};
 form.onsubmit=async e=>{
  e.preventDefault();if(busy||!e.submitter)return;
  const {text,url}=content(type,input.value),body=url||text;
  if(!body||body.length>4000){
   status.textContent=type.pdf?'Sorgu veya oturum bilgisi içermeyen bir HTTPS PDF bağlantısı girin.':'Geçerli bir beyan metni veya kalıcı HTTPS PDF bağlantısı girin.';
   input.focus();return;
  }
  const approved=e.submitter===publish,title=activeYear+' · '+type.title;
  if(approved&&!confirm(title+' kamuya açılsın mı?'))return;
  const row={slug:key,revision:(last?.revision??0)+1,kind:'Yayınlar',title,body,approved,
   issued:new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Istanbul'})};
  busy=true;form.inert=true;status.textContent='Kaydediliyor…';
  try{
   await request('/rest/v1/str_bulletins',{method:'POST',token,body:row,prefer:'return=minimal'});
   if(!form.isConnected)return;
   rows=[row,...rows];show();status.textContent=approved?'Belge yayımlandı.':'Taslak kaydedildi.';
  }catch{
   status.textContent='Belge kaydedilemedi. İçeriği kopyalayın ve oturumunuzla son sürümü kontrol edin.';
  }finally{busy=false;form.inert=false}
 };
 show();
}
