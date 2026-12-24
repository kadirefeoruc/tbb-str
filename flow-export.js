import {sequence} from './fen.js?v=route65';
import {kinds} from './flow-model.js?v=route65';
import {workbook} from './monthly-export.js?v=risk55';

export function sections(groups,view,goals,display){
 const names=new Map(goals);
 return groups.flatMap(([key,title,rows])=>rows.map(({data:p,revision,recorded_at})=>{
  const nodes=sequence(p),numbers=new Map(nodes.map((n,i)=>[n.id,i+1]));
  const partners=p.units.filter(u=>u!==p.owner).map(display);
  const info=[
   ['Kategori',p.category],['Sorumlu birim',display(p.owner)],
   ['İş birliği yapılan birimler',partners.join(' • ')||'Yok'],
   ...p.targets.map(code=>['Stratejik hedef',names.get(code)||code])
  ];
  const steps=nodes.map((n,i)=>{
   const next=p.edges.filter(e=>e.a===n.id).map(e=>[e.label,numbers.get(e.b)].filter(Boolean).join(' ')).join(' / ');
   return [String(i+1).padStart(2,'0')+' · '+kinds[n.k],n.label,n.unit?display(n.unit):'',n.position||'',n.record||'',next];
  });
  const date=new Date(recorded_at||'2026-12-20').toLocaleDateString('tr-TR',{timeZone:'Europe/Istanbul'});
  return {group:'TBB STR Belediyesi   /   '+view+(view==='Süreç'?'':'   /   '+title),
   name:p.ref+' · '+p.name,info,steps,
   footer:'Revizyon No. '+String(1+Number(revision||0)).padStart(2,'0')+'     ·     Son güncelleme '+date};
 }));
}

const heads=['Adım','İşlem','Birim','Görevli','Üretilen kayıt','Sonraki adım'];
export function excel(parts){
 const rows=[],bands=[],breaks=[];
 function line(style,...cells){bands.push(style);rows.push(cells)}
 for(const p of parts){
  line(1,p.group);line(2,p.name);
  for(const pair of p.info)line(0,...pair);
  line(1,...heads);
  for(const step of p.steps)line(0,...step);
  line(1,p.footer);breaks.push(rows.length);
 }
 return workbook([['Süreç hiyerarşisi',rows]],{bands,breaks:breaks.slice(0,-1),widths:[27,48,27,23,33,19]});
}

// Standard PDF fonts with a Turkish encoding and a Unicode map for copy/search.
const extra='ĞğİıŞş•–—’‘“”…';
const glyphs='Gbreve gbreve Idotaccent dotlessi Scedilla scedilla bullet endash emdash quoteright quoteleft quotedblleft quotedblright ellipsis';
const hex=n=>n.toString(16).padStart(2,'0');
function encode(s){
 return Array.from(s.normalize('NFC').replaceAll('₺','TL'),c=>{
  const n=c.codePointAt(0),i=extra.indexOf(c);
  return hex(i>=0?128+i:n>=32&&n<=255?n:63);
 }).join('');
}
const stream=s=>'<< /Length '+s.length+' >>\nstream\n'+s+'\nendstream';
export function wrap(text,width,size){
 const lines=[];let line='',used=0;
 for(const word of String(text).trim().split(/\s+/)){
  const weight=c=>size*('ilıİjt.,:;! '.includes(c)?.34:'MWmw%@'.includes(c)?.99:/[A-ZÜĞŞÖÇ]/.test(c)?.8:.61);
  if(line&&used+weight(' ')+Array.from(word).reduce((v,c)=>v+weight(c),0)>width){lines.push(line);line='';used=0}
  for(const c of (line?' ':'')+word){
   if(used+weight(c)>width){lines.push(line);line='';used=0}
   line+=c;used+=weight(c);
  }
 }
 return [...lines,line];
}
// Shared PDF primitives. Coordinates are points from the top left of A4.
export function pdfDocument(draw){
 const map=Array.from(extra,(c,i)=>'<'+hex(128+i)+'> <'+hex(c.charCodeAt(0)).padStart(4,'0')+'>').join('\n');
 const font=name=>'<< /Type /Font /Subtype /Type1 /BaseFont /'+name+' /Encoding << /Type /Encoding /BaseEncoding /WinAnsiEncoding /Differences [128 /'+glyphs.replaceAll(' ',' /')+'] >> /ToUnicode 5 0 R >>';
 const objects=['','<< /Type /Catalog /Pages 2 0 R >>','',font('Helvetica'),font('Helvetica-Bold'),
  stream('/CIDInit /ProcSet findresource begin 12 dict begin begincmap /CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def /CMapName /STR def /CMapType 2 def 1 begincodespacerange <00> <FF> endcodespacerange 2 beginbfrange <20> <7E> <0020> <A0> <FF> <00A0> endbfrange 14 beginbfchar\n'+map+'\nendbfchar endcmap CMapName currentdict /CMap defineresource pop end end')];
 const pages=[];
 let ops='',links=[];
 const annotations=[];
 const num=v=>Number(v.toFixed(3));
 function trace(path,fill,stroke,weight=1){
  ops+='q '+num(weight)+' w 1 j 1 J '+(stroke?stroke+' RG ':'')+(fill?fill+' rg ':'');
  for(const [cmd,...args] of path)ops+=args.map((v,j)=>num(j%2?842-v:v)).join(' ')+' '+cmd+' ';
  ops+=(stroke?(fill?'B':'S'):'f')+' Q\n';
 }
 function link(x,y,w,h,target){
  links.push({rect:[x,842-y-h,x+w,842-y].map(num),target});
 }
 function rectAt(x,top,w,h,color){ops+=color+' rg '+x+' '+(842-top-h)+' '+w+' '+h+' re f\n'}
 function print(s,x,top,size,bold=false,color='.13 .18 .27'){
  ops+='BT '+color+' rg /F'+(bold?2:1)+' '+size+' Tf '+x+' '+(842-top)+' Td <'+encode(s)+'> Tj ET\n';
 }
 function page(){
  const id=objects.length;pages.push(id+' 0 R');
  objects.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents '+(id+1)+' 0 R >>',stream(ops));
  if(links.length)annotations.push({id,links});
  ops='';links=[];
 }
 draw({print,rectAt,page,pages,trace,link});
 for(const {id,links} of annotations){
  const refs=links.map(({rect,target})=>{
   if(!pages[target])throw Error('Geçersiz rapor sayfası');
   const ref=objects.length+' 0 R';
   objects.push('<< /Type /Annot /Subtype /Link /Border [0 0 0] /Rect ['+rect.join(' ')+'] /Dest ['+pages[target]+' /Fit] >>');
   return ref;
  });
  objects[id]=objects[id].slice(0,-2)+'/Annots ['+refs.join(' ')+'] >>';
 }
 objects[2]='<< /Type /Pages /Count '+pages.length+' /Kids ['+pages.join(' ')+'] >>';
 let file='%PDF-1.4\n',xref='xref\n0 '+objects.length+'\n0000000000 65535 f \n';
 for(let i=1;i<objects.length;i++){
  xref+=String(file.length).padStart(10,'0')+' 00000 n \n';
  file+=i+' 0 obj\n'+objects[i]+'\nendobj\n';
 }
 return new Blob([file,xref,'trailer\n<< /Size '+objects.length+' /Root 1 0 R >>\nstartxref\n'+file.length+'\n%%EOF'],{type:'application/pdf'});
}

export function pdf(parts){
 return pdfDocument(({print,rectAt,page,pages})=>{
 const violet='.32 .27 .65',white='1 1 1';
 let y;
 function rect(top,h,color){rectAt(32,top,531,h,color)}
 for(const p of parts){
  function start(cont=false){
   y=30;
   const lines=wrap(p.group,500,10);
   rect(y,lines.length*14+16,violet);y+=18;
   for(const l of lines){print(l,43,y,10,true,white);y+=14}
   y+=21;
   for(const l of wrap(p.name+(cont?' (devam)':''),510,16)){print(l,38,y,16,true);y+=21}
   y+=6;
  }
  function finish(){
   rect(775,32,violet);print(p.footer,44,795,10,true,white);print('Sayfa '+(pages.length+1),492,795,10,false,white);
   page();
  }
  function row(label,body,shade){
   const left=wrap(label,134,10),right=wrap(body,356,10);
   let index=0,count=Math.max(left.length,right.length);
   while(index<count){
    if(y+Math.min(4,count-index)*14+12>764){finish();start(true)}
    const span=Math.min(count-index,Math.floor((764-y-12)/14));
    if(span<1)throw Error('Başlık çok uzun');
    if(shade)rect(y,span*14+12,'.94 .95 .99');
    y+=15;
    for(let j=0;j<span;j++,index++,y+=14){
     if(left[index])print(left[index],41,y,10,true,violet);
     if(right[index])print(right[index],187,y,10);
    }
    y-=3;
   }
  }
  start();
  p.info.forEach(([a,b],i)=>row(a,b,i%2===0));
  y+=10;
  p.steps.forEach(([a,b,u,pos,record,next],i)=>row(a,[b,u,pos,record&&'Kayıt: '+record,next&&'Sonraki adım: '+next].filter(Boolean).join('  ·  '),i%2===0));
  finish();
 }
 });
}
