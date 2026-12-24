// The three formats share the same snapshot and the same ordered rows as the screen.
import {pdfDocument,wrap} from './flow-export.js?v=route65';
import {pack,workbook} from './monthly-export.js?v=risk55';

const town='TBB STR Belediyesi';
const violet='.32 .27 .65',white='1 1 1';
const formatter=new Intl.NumberFormat('tr-TR',{maximumFractionDigits:4});
export const displayValue=v=>v==null?'—':typeof v==='number'?formatter.format(v):String(v);
const pct=(widths,total)=>widths.map(v=>v*total/widths.reduce((s,x)=>s+x,0));
const caption=r=>[r.scope,r.period,r.status].filter(Boolean).join('   ·   ');
const footer=r=>[r.ref,'Rapor tarihi '+r.date].filter(Boolean).join('   ·   ');

function excel(r){
 const tables=[],sheets=[];
 for(const [i,s] of r.sections.entries()){
  const rows=[[town],[r.title],[caption(r)],[footer(r)]],bands=[1,2,0,0];
  for(const note of i===0?r.notes:[]){rows.push([note]);bands.push(0)}
  rows.push([s.title],s.heads);bands.push(2,1);
  const freeze=rows.length;
  // Excel limits row height. Split long evaluation text so it remains readable in print.
  const widths=pct(s.widths,146).map(x=>Math.max(14,Math.round(x)));
  for(const row of s.rows){
   const chunks=row.map((v,j)=>{
    if(typeof v!=='string')return [v??''];
    const width=Math.floor(widths[j]*.64);
    if(v.length<=width*16&&v.split('\n').length<=12)return [v];
    const groups=[''];let lines=0;
    for(const char of v){
     const current=groups.length-1;
     if(char==='\n'||groups[current].length%width===0)lines++;
     if(lines>16){groups.push('');lines=1}
     groups[groups.length-1]+=char;
    }
    return groups;
   });
   const count=Math.max(...chunks.map(c=>c.length));
   for(let j=0;j<count;j++){
    rows.push(chunks.map((c,k)=>c[j]??(k===0&&c.length===1?c[0]:'')));bands.push(0);
   }
  }
  if(!s.rows.length){rows.push(['Bu kapsamda kayıt yok.']);bands.push(0)}
  tables.push([String(i+1)+' '+s.title.replace(/[\[\]:*?/\\]/g,' ').slice(0,27),rows]);
  sheets.push({widths,freeze,bands,filter:!!s.rows.length});
 }
 return workbook(tables,{sheets});
}

const xml=s=>String(s).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function word(r){
 const paragraph=(value,size=20,bold=false,color='23304A',spacing=100)=>
  '<w:p><w:pPr>'+(bold?'<w:keepNext/>':'')+'<w:spacing w:after="'+spacing+'" w:before="40"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/>'+
  (bold?'<w:b/>':'')+'<w:color w:val="'+color+'"/><w:sz w:val="'+size+'"/><w:lang w:val="tr-TR"/></w:rPr>'+
  String(value).split(/\r?\n/).map(t=>'<w:t xml:space="preserve">'+xml(t)+'</w:t>').join('<w:br/>')+'</w:r></w:p>';
 let body=paragraph(town,21,true,'52469D')+paragraph(r.title,34,true)+paragraph(caption(r),22,true,'52469D')+
  paragraph(footer(r),18,false,'637088',200)+r.notes.map(note=>paragraph(note)).join('');
 for(const section of r.sections){
  body+=paragraph(section.title,24,true,'52469D',130);
  if(!section.rows.length){body+=paragraph('Bu kapsamda kayıt yok.');continue}
  const widths=pct(section.widths,10400).map(Math.floor);
  body+='<w:tbl><w:tblPr><w:tblW w:w="10400" w:type="dxa"/><w:tblLayout w:type="fixed"/><w:tblCellMar>'+
   ['top','left','bottom','right'].map(k=>'<w:'+k+' w:w="75" w:type="dxa"/>').join('')+'</w:tblCellMar></w:tblPr>'+
   '<w:tblGrid>'+widths.map(w=>'<w:gridCol w:w="'+w+'"/>').join('')+'</w:tblGrid>';
  for(const [i,row] of [section.heads,...section.rows].entries()){
   body+='<w:tr><w:trPr>'+(!i?'<w:tblHeader/>':row.join('').length<600?'<w:cantSplit/>':'')+'</w:trPr>';
   row.forEach((v,j)=>{
    body+='<w:tc><w:tcPr><w:tcW w:w="'+widths[j]+'" w:type="dxa"/><w:shd w:fill="'+(!i?'5146A6':i%2?'F0F2FB':'FFFFFF')+'"/></w:tcPr>'+
     paragraph(displayValue(v),18,!i,i?'23304A':'FFFFFF',45)+'</w:tc>';
   });
   body+='</w:tr>';
  }
  body+='</w:tbl>'+paragraph('',8);
 }
 const ns='http://schemas.openxmlformats.org/';
 const main='<w:document xmlns:w="'+ns+'wordprocessingml/2006/main"><w:body>'+body+
  '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="850" w:right="750" w:bottom="850" w:left="750" w:header="420" w:footer="420" w:gutter="0"/></w:sectPr></w:body></w:document>';
 const mime='application/vnd.openxmlformats-officedocument.wordprocessingml.document';
 const data=pack([
  ['[Content_Types].xml','<Types xmlns="'+ns+'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="'+mime+'.main+xml"/></Types>'],
  ['_rels/.rels','<Relationships xmlns="'+ns+'package/2006/relationships"><Relationship Id="rId1" Type="'+ns+'officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'],
  ['word/document.xml',main]
 ]);
 return new Blob([data],{type:mime});
}
function pdf(r){
 return pdfDocument(({print,rectAt,page,pages})=>{
  let y=0;
  const band=(y,h,c)=>rectAt(30,y,535,h,c);
  function start(){
   band(30,27,violet);print(town,39,48,10,true,white);y=79;
   for(const line of wrap(r.title,520,15)){print(line,33,y,15,true);y+=19}
   for(const line of wrap(caption(r),520,9)){print(line,33,y,9,true,violet);y+=12}
   y+=6;
  }
  function finish(){
   band(781,27,violet);print(footer(r),39,798,9,false,white);print('Sayfa '+(pages.length+1),494,798,9,true,white);page();
  }
  const next=()=>{finish();start()};
  start();
  for(const note of r.notes){
   for(const line of wrap(note,520,9.5)){if(y>756)next();print(line,33,y,9.5);y+=13}
   y+=4;
  }
  for(const section of r.sections){
   const widths=pct(section.widths,535);
   const layout=row=>row.map((v,j)=>String(displayValue(v)).split(/\r?\n/).flatMap(l=>wrap(l,widths[j]-12,9)));
   const headings=layout(section.heads);
   const length=lines=>Math.max(...lines.map(l=>l.length));
   function draw(lines,k,n,bg,bold=false){
    const h=12*n+10;
    band(y,h,bg);
    let x=36;
    lines.forEach((col,j)=>{
     col.slice(k,k+n).forEach((line,i)=>print(line,x,y+14+i*12,9,bold,bold?white:'.13 .18 .27'));
     x+=widths[j];
    });
    y+=h;
   }
   function title(cont){
    y+=13;
    for(const line of wrap(section.title+(cont?' (devam)':''),520,11)){print(line,33,y,11,true,violet);y+=15}
    if(section.rows.length)draw(headings,0,length(headings),violet,true);
   }
   if(y+55+12*length(headings)+(section.rows.length?Math.min(6,length(layout(section.rows[0])))*12:20)>767)next();
   title(false);
   if(!section.rows.length){print('Bu kapsamda kayıt yok.',33,y+12,9);y+=22}
   section.rows.forEach((row,i)=>{
    const lines=layout(row),size=length(lines);
    for(let k=0;k<size;){
     if(y+10+Math.min(size-k,6)*12>767){next();title(true)}
     const count=Math.min(size-k,Math.floor((767-y-10)/12));
     if(count<1)throw Error('Rapor başlığı sığmıyor');
     draw(lines,k,count,i%2?white:'.94 .95 .99');k+=count;
    }
   });
   y+=15;
  }
  finish();
 });
}
export function strategyFile(format,report){
 if(format==='docx')return word(report);
 if(format==='xlsx')return excel(report);
 if(format==='pdf')return pdf(report);
 throw Error('Bilinmeyen dosya türü');
}
