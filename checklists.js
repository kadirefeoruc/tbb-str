import {commonChecklists} from './checklist-common.js?v=checks57';
import {operations} from './checklist-operations.js?v=route66';
import {serviceControls} from './checklist-services.js?v=route66';
import {contributions} from './checklist-contributions.js?v=checks57';
import {examples} from './flow-model.js?v=route66';
import {checklistPDF,checklistFilename} from './checklist-pdf.js?v=route66';

const controls={...operations,...serviceControls};
const original=new Map(examples().map(({process_id,data})=>[process_id,{ref:data.ref,name:data.name}]));
const auditLists=[
 {id:'audit-program',title:'Denetim görevinin planlanması',items:[
  ['Görevin kapsamı ve süresi onaylı programla uyumlu mu?','Denetim programı ve görevlendirme'],
  ['Denetçinin tarafsızlığını etkileyebilecek durumlar değerlendirildi mi?','Bağımsızlık ve tarafsızlık beyanı'],
  ['Ön inceleme sonucunda önemli riskler ve ilgili kontroller belirlendi mi?','Risk ve kontrol matrisi'],
  ['Her test için veri kaynağı, örneklem ve değerlendirme ölçütü belirlendi mi?','Çalışma planı ve test programı']
 ]},
 {id:'audit-tracking',title:'Bulgu ve eylem takibi',items:[
  ['Bulgudaki tespitler çalışma kâğıtlarındaki kanıtlarla doğrulanıyor mu?','Bulgu formu ve çalışma kâğıdı'],
  ['İlgili birimin yanıtı ve varsa görüş ayrılığı kayda alındı mı?','Birim görüşü ve değerlendirme kaydı'],
  ['Eylem için sorumlu birim ve tamamlanma tarihi belirlendi mi?','Mutabık kalınan eylem planı'],
  ['Kapanış öncesi uygulamanın riski azalttığı doğrulandı mı?','İzleme testi ve kapanış değerlendirmesi']
 ]}
];

// Reuse a prepared list only for its original process. Custom workflows and
// partner units get checks for their own steps, even after a responsibility transfer.
function processList(unit,{data:p,process_id,revision}){
 const own=p.owner===unit.key;
 const seed=original.get(process_id);
 const ref=seed&&seed.name===p.name?seed.ref:null;
 const steps=p.nodes.filter(n=>n.unit===unit.key&&[1,3].includes(n.k));
 const items=own&&ref&&controls[ref]||steps.map(step=>{
  const linked=ref&&contributions[ref];
  if(linked&&Object.hasOwn(linked,step.label))return linked[step.label];
  if(ref&&!revision)return ['«'+step.label+'» adımı tamamlanıp ilgili birime bildirildi mi?',step.record||'İşlem kaydı'];
  return ['“'+step.label+'” adımının tamamlandığı kayıtla doğrulandı mı?',step.record||'İşlem kaydı veya onaylı belge'];
 });
 if(!items.length)return null;
 return {id:'flow-'+process_id+'-'+(revision||'catalog65'),ref:p.ref,title:p.name,items,partner:!own};
}

export function listsFor(unit,linked){
 const local=unit.id===16?[...auditLists]:[];
 const partners=[];
 for(const row of linked){
  if(!row.data.units.includes(unit.key))continue;
  const list=processList(unit,row);
  if(list)(list.partner?partners:local).push(list);
 }
 return {specific:[...local,...partners],common:commonChecklists};
}

export function checkSummary(entries){
 const answered=entries.filter(e=>e.result);
 const issues=answered.filter(e=>e.result==='Hayır').length;
 const skipped=answered.filter(e=>e.result==='Uygulanamaz').length;
 const missing=answered.filter(e=>e.result!=='Evet'&&!e.note.trim()).length;
 const parts=[answered.length+' / '+entries.length+' yanıtlandı'];
 if(issues)parts.push(issues+' eksik');
 if(skipped)parts.push(skipped+' uygulanamaz');
 if(missing)parts.push(missing+' açıklama bekliyor');
 return parts.join(' · ');
}

function element(parent,tag,text='',cls=''){
 const node=document.createElement(tag);
 node.className=cls;node.textContent=text;parent.append(node);
 return node;
}
function action(parent,title,fn,cls='plain'){
 const button=element(parent,'button',title,cls);
 button.type='button';button.onclick=fn;return button;
}
function field(parent,tag,name){
 const node=element(parent,tag);
 node.setAttribute('aria-label',name);
 node.setAttribute('autocomplete','off');
 return node;
}
function option(parent,value,label){
 const node=element(parent,'option',label);
 node.value=value;
}

// A public visit keeps list choices only. Staff drafts belong to a separate sign-in.
export function showChecklists(root,{unit,label,linked,space,memory}){
 const groups=listsFor(unit,linked);
 const preview=space==='public';
 const scope=space+'/'+unit.id;
 if(!memory.has(scope))memory.set(scope,{group:groups.specific.length?'specific':'common',choices:{},drafts:preview?null:new Map()});
 const state=memory.get(scope);
 if(!groups.specific.length)state.group='common';
 const card=element(root,'section','','block unitChecks');
 if(preview)card.classList.add('ckPreview');
 const head=element(card,'div','','ckHeading');
 element(head,'h2','Kontrol listeleri');
 const tools=element(head,'div','','ckTools');
 const clear=preview?null:action(tools,'Yeni işlem',()=>{
  if(!confirm('Yalnızca seçili listedeki yanıtlar ve notlar silinecek. Yeni işleme başlansın mı?'))return;
  state.drafts.delete(picker.value);draw();ref.focus();
 });
 action(tools,'Yazdır',()=>window.print());
 const download=action(tools,'PDF indir',null,'primary');
 const message=element(card,'small','','ckDownload');
 message.setAttribute('role','status');
 const filters=element(card,'div','','ckFilters');
 const groupBar=element(filters,'div','','ckGroups');
 groupBar.setAttribute('role','group');groupBar.setAttribute('aria-label','Liste türü');
 const buttons={};
 for(const [key,name] of [['specific',unit.kind==='office'?'Birime özel':'Müdürlüğe özel'],['common','Ortak işlemler']]){
  if(!groups[key].length)continue;
  buttons[key]=action(groupBar,name+' ('+groups[key].length+')',()=>{
   state.group=key;populate();
  },'ckGroup');
 }
 const picker=field(filters,'select','Kontrol listesi');
 const ref=preview?null:field(filters,'input','İşlem veya dosya numarası');
 if(ref){ref.placeholder='İşlem / dosya no (isteğe bağlı)';ref.maxLength=60}
 element(card,'small',preview?'Örnek kontrol sorularını ve kanıtları inceleyebilir, seçtiğiniz listeyi boş form olarak indirebilirsiniz.':'Yanıtlar yalnızca bu oturumda kalır. Sayfayı yeniden yüklemeden önce PDF’yi indirin. Kişisel veri yazmayın.','ckHint');
 const sheet=element(card,'div','','ckSheet');
 const date=()=>new Date().toLocaleDateString('tr-TR',{timeZone:'Europe/Istanbul'});
 function populate(){
  for(const [key,button] of Object.entries(buttons))button.setAttribute('aria-pressed',String(state.group===key));
  picker.replaceChildren();
  const lists=groups[state.group];
  const grouped=lists.some(l=>l.partner);
  for(const partner of [false,true]){
   const options=lists.filter(l=>!!l.partner===partner);
   if(!options.length)continue;
   const parent=grouped?element(picker,'optgroup'):picker;
   if(grouped)parent.label=partner?'Katkı verilen süreçler':'Birimin yürüttüğü işler';
   for(const list of options)option(parent,list.id,(list.ref?list.ref+' · ':'')+list.title);
  }
  if(lists.some(l=>l.id===state.choices[state.group]))picker.value=state.choices[state.group];
  draw();
 }
 function draw(){
  sheet.replaceChildren();
  const list=groups[state.group].find(v=>v.id===picker.value);
  if(!list)return;
  state.choices[state.group]=list.id;
  if(!preview&&!state.drafts.has(list.id))state.drafts.set(list.id,{ref:'',rows:list.items.map(()=>({result:'',note:''}))});
  const draft=preview?null:state.drafts.get(list.id);
  message.textContent='';
  download.onclick=()=>{
   message.textContent='';
   try{
    const day=date();
    const pdf=checklistPDF({list,draft,label,space,date:day,summary:preview?null:checkSummary(draft.rows)});
    const a=document.createElement('a');
    a.download=checklistFilename(unit,list,day);
    a.href=URL.createObjectURL(pdf);
    document.body.append(a);
    try{a.click()}finally{a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
   }catch{
    message.textContent='PDF oluşturulamadı. Yazdır seçeneğinden PDF olarak kaydedebilirsiniz.';
   }
  };
  if(ref)ref.value=draft.ref;
  const printInfo=element(sheet,'div','','ckPaper');
  element(printInfo,'strong',label+' · '+(preview?'Boş form':space==='training'?'Eğitim':'Kurumsal')+' · '+date());
  const file=element(printInfo,'div');
  const status=element(sheet,'div','','ckStatus');
  element(status,'strong',(list.ref?list.ref+' · ':'')+list.title+(list.partner?' · Birimin katkısı':''));
  const progress=element(status,'span');
  progress.setAttribute('role','status');
  if(preview){
   file.textContent='İşlem / dosya no     _________________________';
   progress.textContent=list.items.length+' kontrol sorusu';
   const header=element(sheet,'div','','ckRow ckHeader');
   for(const text of ['Kontrol sorusu','Örnek kanıt'])element(header,'span',text);
   for(const text of ['Sonuç','Açıklama'])element(header,'span',text,'ckPaper');
   list.items.forEach(([question,proof],i)=>{
    const row=element(sheet,'div','','ckRow');
    const title=element(row,'div','','ckQuestion');
    element(title,'span',(i+1)+'. '+question);
    const evidence=element(row,'div','','ckProof');
    element(evidence,'span','Örnek kanıt · ','ckCaption');
    evidence.append(proof);
    for(let col=0;col<2;col++)element(row,'span','________','ckPaper');
   });
   return;
  }
  const update=()=>{
   file.textContent='İşlem / dosya no     '+(draft.ref.trim()||'_________________________');
   progress.textContent=checkSummary(draft.rows);
   clear.disabled=!draft.ref&&!draft.rows.some(r=>r.result||r.note);
  };
  ref.oninput=()=>{draft.ref=ref.value;update()};
  const header=element(sheet,'div','','ckRow ckHeader');
  for(const col of ['Kontrol sorusu ve örnek kanıt','Sonuç','Kanıt referansı / açıklama'])element(header,'span',col);
  list.items.forEach(([question,evidence],i)=>{
   const row=element(sheet,'div','','ckRow');
   const title=element(row,'div','','ckQuestion');
   element(title,'span',(i+1)+'. '+question);
   element(title,'small',evidence);
   const resultCell=element(row,'div');
   const result=field(resultCell,'select',(i+1)+'. Sonuç · '+question);
   for(const text of ['','Evet','Hayır','Uygulanamaz'])option(result,text,text||'Seçin');
   const printResult=element(resultCell,'span','','ckPaper');
   const noteCell=element(row,'div');
   const note=field(noteCell,'textarea',(i+1)+'. Kanıt referansı veya açıklama');
   note.rows=2;note.maxLength=600;
   const printed=element(noteCell,'span','','ckPaper');
   const data=draft.rows[i];
   result.value=data.result;note.value=data.note;
   const sync=()=>{
    data.result=result.value;data.note=note.value;
    const no=data.result==='Hayır',na=data.result==='Uygulanamaz';
    row.dataset.answer=data.result;
    note.placeholder=no?'Eksiklik ve yapılacak işlem':na?'Uygulanmama gerekçesi':'Belge no veya kısa not';
    note.required=no||na;
    printResult.textContent=data.result||'________';
    printed.textContent=data.note.trim()||(note.required?'Açıklama bekliyor':'________________');
    update();
   };
   result.onchange=note.oninput=sync;sync();
  });
  element(sheet,'small','Örnek kontrol sorularını işlemin türüne ve kurumunuzun güncel kurallarına göre değerlendirin.','ckLegal');
  update();
 }
 picker.onchange=draw;
 populate();
}
