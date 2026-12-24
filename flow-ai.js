import {sequence} from './fen.js?v=route65';
import {units,categories,validate,latest} from './flow-model.js?v=route66';
import {lanes} from './lanes.js?v=route66';

export function compile(f,old,goals){
 if(!f?.name?.trim()||!categories.includes(f.category)||!units[f.owner]||!f.targets.every(c=>goals.some(g=>g[0]===c)))throw Error('Birim, kategori veya hedef eşleştirmesi yapılamadı.');
 const nodes=[],edges=[];
 for(const [i,s] of f.steps.entries()){
  const {id,label,position,record,next,no}=s;
  const k=no?2:s.k;
  if(!Number.isSafeInteger(id)||id<1||![0,1,2,3,4].includes(k)||!units[s.unit])throw Error('Adım veya birim eşleştirmesini kontrol edin.');
  if(!no&&(k===2||/\?|müdür.*(karar ver|onaylar|uygun gör)/iu.test(label)))throw Error('Kararın Evet ve Hayır yollarını belirtin.');
  const row=Math.floor(i/3),col=row%2?2-i%3:i%3;
  nodes.push({id,k,label,position,record,unit:units[s.unit],x:150+col*280,y:90+row*190});
  if(next)edges.push({a:id,b:next,label:no?'Evet':''});
  if(no)edges.push({a:id,b:no,label:'Hayır'});
 }
 const owner=units[f.owner];
 const data={...old,name:f.name,owner,category:f.category,units:[...new Set([owner,...nodes.map(n=>n.unit)])],targets:[...new Set(f.targets)],nodes,edges,metrics:old?.metrics||[]};
 for(const m of data.metrics){
  const before=old.nodes.find(n=>n.id===m.step),after=nodes.find(n=>n.id===m.step);
  if(!after||after.k!==1||before?.unit!==after.unit||before?.label!==after.label)throw Error('Gösterge bağlı faaliyeti aynı ad, birim ve kodla koruyarak yeniden deneyin.');
 }
 const error=validate(data);
 if(error)throw Error(error);
 return data;
}

function outline(p){
 return p&&{name:p.name,category:p.category,owner:units.indexOf(p.owner),targets:p.targets,steps:sequence(p).map(n=>({
  id:n.id,k:n.k,label:n.label,unit:units.indexOf(n.unit),position:n.position,record:n.record,
  next:p.edges.find(e=>e.a===n.id&&e.label!=='Hayır')?.b||0,no:p.edges.find(e=>e.a===n.id&&e.label==='Hayır')?.b||0
 })),fixed:[...new Set(p.metrics.map(m=>m.step))]};
}
export function assistant(parent,{p,display,goals,request,token,apply,toolbar,riskBridge}){
 const make=(tag,text='',at=parent)=>{const node=document.createElement(tag);node.textContent=text;at.append(node);return node};
 const bar=toolbar||make('div');if(!toolbar)bar.className='row';
 const action=(at,title,fn)=>{const b=make('button',title,at);b.type='button';b.onclick=fn;return b};
 const panel=make('section');panel.hidden=true;
 panel.style.cssText='background:#f4f3ff;border:1px solid #dcd9fb;border-radius:14px;padding:16px;margin:12px 0';
 panel.oninput=e=>e.stopPropagation();
 const label=make('label','Süreç anlatımı',panel);
 const input=make('textarea','',label);input.rows=5;input.maxLength=3000;
 input.style.cssText='width:100%;box-sizing:border-box;font:inherit;padding:12px;border-radius:8px;border:1px solid #bbb8d6';
 input.placeholder=p?'Değişikliği ve varsa iki karar yolunu belirtin.':'Hangi müdürlük başlıyor? Müdür uygun bulursa ve bulmazsa ne yapılacak?';
 const note=make('p','',panel),tools=make('div','',panel);tools.className='row';
 const status=make('p','',panel);status.setAttribute('role','status');
 const output=make('div','',panel);
 let busy=false,review=false;
 const trigger=action(tools,'Taslak oluştur',run);
 const example=action(tools,'Örnek metin',()=>{
  input.value='Halkla İlişkiler yol hasarı bildirimini kaydeder ve Fen İşlerine iletir. Fen İşleri hasarı yerinde inceler. Müdür uygun görürse bakım ekibi yolu onarır. Uygun görmezse gerekçeli ret yazısı hazırlanır. Her iki durumda Halkla İlişkiler sonucu vatandaşa bildirir ve kayıt kapanır.';
  output.replaceChildren();status.textContent='';input.focus();
 });
 function close(){
  panel.hidden=true;
  if(toolbar){launch.setAttribute('aria-expanded','false');launch.focus()}
 }
 action(tools,'Kapat',close);
 function show(check){
  if(toolbar)launch.setAttribute('aria-expanded','true');
  if(busy){panel.hidden=false;return}
  review=check;output.replaceChildren();panel.hidden=false;label.hidden=check;input.hidden=check;
  example.hidden=check||!!p;
  trigger.textContent=check?'İncelemeyi başlat':p?'Revizyon öner':'Taslak oluştur';
  note.textContent=(check?'1 asistan sorgusu · 5018 ve bağlı kaynaklarla risk ve kontrol incelemesi.':'1 çizim hakkı · Kararları ve iki sonucu da yazın. Önizleme otomatik kaydedilmez.')+' Kişisel veya gizli bilgi girmeyin.';
  status.textContent='';
  if(!check)input.focus();
  else trigger.focus();
 }
 const launch=(apply||!p)&&action(bar,p?'Yapay zekâ ile revize et':'Yapay zekâ ile çiz',()=>show(false));
 if(toolbar){
  panel.id='flowDraft';launch.setAttribute('aria-controls',panel.id);
  launch.setAttribute('aria-expanded','false');
 }
 if(p)action(bar,'İç kontrol ve risk analizi',()=>show(true));
 input.oninput=()=>{output.replaceChildren();status.textContent=''};
 const call=(name,body)=>request('/functions/v1/'+name,{token,method:'POST',body});
 async function analyse(p,output){
    if(riskBridge?.enabled&&!await riskBridge.enabled())throw Error('TBBSTR ile risk incelemesi henüz açılmadı. Eğitim yöneticinizden destek isteyin.');
    const context={surec:p.name,adimlar:p.nodes.map(n=>[n.id,n.label,display(n.unit),n.position,n.record]),oklar:p.edges.map(e=>[e.a,e.b,e.label])};
    if(JSON.stringify(context).length>3000)throw Error('Bu akış inceleme sınırını aşıyor. TBBStr üzerinden adım bazında inceleyin.');
    const r=await call('tbbstr',{question:'Bu örnek süreci 5018 ve Kamu İç Kontrol Standartlarına göre incele. Adım numarasıyla risk, görevler ayrılığı, onay, kanıt eksikleri ve ölçülebilir kontrol önerilerini belirt. Uygulama hakkında kesin hüküm verme.',context});
    if(!r.answer||!r.sources?.length)throw Error(r.error||'Kaynak doğrulanamadı.');
    output.replaceChildren();make('h4','İnceleme önerileri · Eğitim amaçlı',output);
    make('p',r.answer,output).style.whiteSpace='pre-wrap';
    for(const s of r.sources)if(/^https:\/\/(www\.mevzuat\.gov\.tr|ms\.hmb\.gov\.tr)\//.test(s.url)){
     const a=make('a',s.title,output);a.href=s.url;a.target='_blank';a.rel='noopener';a.style.display='block';
    }
 }
 async function run(){
  if(busy)return;
  if(!review&&!input.value.trim()){status.textContent='Önce süreç metnini girin.';return}
  busy=trigger.disabled=input.disabled=example.disabled=true;
  const snapshot=JSON.stringify(p);
  output.replaceChildren();status.textContent=review?'Kontroller inceleniyor…':'Akış hazırlanıyor…';
  try{
   if(review){
    await analyse(p,output);
    status.textContent='';
    return;
   }
   const positions=units.map(()=>new Set());
   for(const {data} of latest([]))for(const n of data.nodes)if(n.position)positions[units.indexOf(n.unit)]?.add(n.position);
   const r=await call('flow-ai',{text:input.value.trim(),units:units.map((u,i)=>[i,display(u),[...positions[i]].slice(0,10)]),categories,goals,current:outline(p),rule:'Birimlerin görev listelerini kullan. fixed adımların kod, ad ve birimlerini koru.'});
   if(!r.flow)throw Error(r.error||'Taslak alınamadı.');
   const draft=compile(r.flow,p,goals);
   status.textContent='Önizleme · '+draft.name+' · Kalan çizim hakkı '+(r.q.cap-r.q.used);
   make('p',[display(draft.owner),draft.category,...draft.targets].join(' · '),output);
   make('p','Gösterge önerisi · '+r.flow.indicator,output);
   const check=action(output,'Taslağı iç kontrol açısından incele',async()=>{
    check.disabled=true;
    const result=make('div','İnceleniyor…',output);
    try{await analyse(draft,result)}
    catch(e){result.textContent=e.message==='Request failed'?'İnceleme alınamadı.':e.message}
    finally{check.disabled=false}
   });
   check.title='1 asistan sorgusu';
   if(!apply)make('p','Önizleme · Kayıt için yönetici yetkisi gerekir.',output);
   else action(output,'Taslağı editöre aktar',()=>{
    if(snapshot!==JSON.stringify(p)){status.textContent='Akış değişti. Güncel sürüm için tekrar deneyin.';return}
    apply(draft);
   });
   action(output,'Vazgeç',()=>{output.replaceChildren();close()});
   lanes(make('div','',output),draft,display);
  }catch(e){status.textContent=e.message==='Request failed'?'Oturumu ve bağlantıyı kontrol edin.':e.message}
  finally{busy=trigger.disabled=input.disabled=example.disabled=false}
 }
 return launch;
}
