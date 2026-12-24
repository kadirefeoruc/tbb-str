import {pdfDocument} from './flow-export.js?v=route65';
import {fitLines,measure} from './hierarchy-layout.js?v=route65';

const navy='.12 .18 .31',muted='.29 .36 .46',violet='.32 .27 .65',green='.01 .39 .31',
      orange='.65 .22 .06',line='.79 .83 .9',white='1 1 1';
const options=['Evet','Hayır','Uygulanamaz'];

export function checklistFilename(unit,list,day){
 const name=['TBB-STR',unit.ref||'MD-'+String(unit.id+1).padStart(2,'0'),list.ref,list.title,day].filter(Boolean).join('-');
 return name.normalize('NFC').replace(/[^\p{L}\d.-]+/gu,'-').slice(0,135)+'.pdf';
}

// Layout in A4 points. The blank version leaves room for handwritten answers.
// A continuation page repeats the identification and column headings.
export function checklistPDF({list,draft,label,space,date,summary}){
 const heading=(list.ref?list.ref+' · ':'')+list.title;
 const mode=space==='public'?'Boş form':space==='training'?'Eğitim':'Kurumsal';
 if(space==='public'){
  draft={ref:'',rows:list.items.map(()=>({result:'',note:''}))};
  summary=list.items.length+' kontrol sorusu';
 }
 const lines=(s,w,pt,bold=false)=>fitLines(s,w,pt,bold);
 const rows=list.items.map(([question,proof],i)=>{
  const {result,note}=draft.rows[i];
  const notes=note.trim()||((result==='Hayır'||result==='Uygulanamaz')?'Açıklama bekliyor':'');
  return {
   question:lines((i+1)+'. '+question,260,10,true),
   proof:lines('Örnek kanıt · '+proof,260,9),result,
   notes:notes.split(/\r?\n/).flatMap(t=>lines(t,147,9.5))
  };
 });
 return pdfDocument(({print,rectAt,page,pages})=>{
  let y;
  const right=(text,at,size,bold,color)=>print(text,563-measure(text,size,bold),at,size,bold,color);
  function header(){
   print('TBB STR Belediyesi',32,37,11,true,violet);
   right(mode+'   ·   '+date,37,10,false,muted);
   rectAt(32,47,531,1.2,violet);
   y=70;
   for(const s of lines(heading,520,16,true)){print(s,32,y,16,true,navy);y+=19}
   const unit=label+(list.partner?'   ·   Birimin katkısı':'');
   for(const s of lines(unit,522,10,true)){print(s,32,y,10,true,navy);y+=14}
   for(const s of lines('İşlem / dosya no   '+(draft.ref.trim()||'__________________________'),522,9.5)){
    print(s,32,y,9.5,false,muted);y+=13;
   }
   print('Kontrol listesi',32,y+2,10,true,violet);
   right(summary,y+2,9,true,violet);y+=12;
   rectAt(32,y,531,24,violet);
   print('Kontrol sorusu ve örnek kanıt',40,y+16,9.5,true,white);
   print('Sonuç',318,y+16,9.5,true,white);
   print('Kanıt referansı / açıklama',407,y+16,9.5,true,white);
   y+=24;
  }
  function finish(){
   rectAt(32,785,531,.8,line);
   print('“Hayır” için eksikliği ve yapılacak işlemi, “Uygulanamaz” için gerekçeyi yazın.',32,802,9,false,muted);
   right('Sayfa '+(pages.length+1),802,9,true,navy);
   page();
  }
  header();
  rows.forEach(({question,proof,result,notes},i)=>{
   let q=0,p=0,n=0;
   const height=()=>Math.max(63,18+12*(question.length-q)+11*(proof.length-p),16+12*(notes.length-n));
   // Keep normal rows intact. Split even an unusually long, multi-line note safely.
   if(y+height()>773&&y>200){finish();header()}
   do{
    const h=Math.min(height(),773-y);
    if(h<63)throw Error('Kontrol listesi başlığı sayfaya sığmıyor.');
    rectAt(32,y,531,h,result==='Hayır'?'1 .965 .936':i%2?white:'.965 .972 .992');
    rectAt(32,y+h-.6,531,.6,line);
    for(const x of [32,310,399,563])rectAt(x,y,.6,h,line);
    let baseline=y+16;
    if(q===question.length&&p===proof.length){
     print((i+1)+'. madde (devam)',40,baseline,9.5,true,muted);
    }
    while(q<question.length&&baseline<=y+h-6){print(question[q++],40,baseline,10,true,navy);baseline+=12}
    baseline+=2;
    while(p<proof.length&&baseline<=y+h-6){print(proof[p++],40,baseline,9,false,muted);baseline+=11}
    if(result){
     const color=result==='Hayır'?orange:result==='Evet'?green:muted;
     print(result,318,y+17,9.5,true,color);
    }else{
     options.forEach((text,j)=>{
      rectAt(318,y+9+j*16,8,8,muted);rectAt(319,y+10+j*16,6,6,white);
      print(text,331,y+16+j*16,8.5,false,navy);
     });
    }
    for(let b=y+16;n<notes.length&&b<=y+h-6;b+=12)print(notes[n++],407,b,9.5,false,navy);
    y+=h;
    if(q===question.length&&p===proof.length&&n===notes.length)break;
    finish();header();
   }while(true);
  });
  finish();
 });
}
