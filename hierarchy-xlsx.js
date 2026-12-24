// The map and all links are native cells. Each drawing is a single anchored
// group of vector shapes, using the same coordinates and layer order as PDF.
import {workbook,escapeXml as esc} from './monthly-export.js?v=risk55';

const mapName='Hiyerarşi haritası',flowName='Süreç akışları',town='TBB STR Belediyesi';
const fonts=[
 ['FFFFFF',15,true],['332D72',11,true],['283650',11],['5146A6',10,true,true],
 ['536179',10],['203454',14,true]
].map(([color,size,bold,underline])=>`<font>${bold?'<b/>':''}${underline?'<u/>':''}<sz val="${size}"/><color rgb="FF${color}"/><name val="Calibri"/></font>`);
const fills=['F7F8FD','E3F5F1'].map(color=>`<fill><patternFill patternType="solid"><fgColor rgb="FF${color}"/></patternFill></fill>`);
const xfs=[];
function style(font,fill,indent=1,align='left'){
 xfs.push(`<xf numFmtId="0" fontId="${font}" fillId="${fill}" borderId="0" xfId="0" applyFill="1" applyFont="1" applyAlignment="1"><alignment horizontal="${align}" vertical="center" wrapText="1" indent="${indent}"/></xf>`);
 return xfs.length+2; // base workbook already has three cell styles
}
const title=style(3,2),badge=style(1,2,0,'center'),intro=style(7,4),
 aim=style(1,2),goal=style(4,3,2),plain=style(4,3),process=style(8,0),
 meta=style(7,3),back=style(6,5,0,'center'),band=style(7,5),
 labels=[style(5,0,4),style(5,4,4)],links=[style(6,0,0,'center'),style(6,4,0,'center')];
const xmlCell=(addr,value,s)=>`<c r="${addr}" s="${s}" t="inlineStr"><is><t xml:space="preserve">${esc(value)}</t></is></c>`;
const height=(value,capacity,min=21)=>Math.min(402,min+18*(String(value).split('\n')
 .reduce((n,line)=>n+Math.max(1,Math.ceil(line.length/capacity)),0)-1));
function sheet(index){
 const rows=[],merged=[],hyperlinks=[],breaks=[];
 let offset=0,pageHeight=0;
 function add(value,s,h,depth=0,right,rs){
  const row=rows.length+1;
  const first=value==null?'':xmlCell('A'+row,value,s);
  const second=right==null?'':xmlCell('B'+row,right,rs);
  if(first&&!second)merged.push(`<mergeCell ref="A${row}:B${row}"/>`);
  rows.push(`<row r="${row}" ht="${h}" customHeight="1" outlineLevel="${depth}">${first}${second}</row>`);
  offset+=h;pageHeight+=h;
  return row;
 }
 function nextPage(){
  if(rows.length&&pageHeight)breaks.push(`<brk id="${rows.length}" max="16383" man="1"/>`);
  pageHeight=0;
 }
 function link(addr,to,row){
  hyperlinks.push(`<hyperlink ref="${addr}" location="'${to}'!A${row}"/>`);
 }
 function finish(drawing){
  const pane=index?'<pane ySplit="2" topLeftCell="A3" activePane="bottomLeft" state="frozen"/>':'';
  // Explicit scale keeps Excel from ignoring manual page breaks in fit-to-page mode.
  const xml=`<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
   <sheetPr><outlinePr summaryBelow="0"/><pageSetUpPr fitToPage="0"/></sheetPr>
   <sheetViews><sheetView workbookViewId="0" showGridLines="0" zoomScale="90">${pane}</sheetView></sheetViews>
   <sheetFormatPr defaultRowHeight="15" outlineLevelRow="${index?2:0}"/>
   <cols><col min="1" max="1" width="86" customWidth="1"/><col min="2" max="2" width="20" customWidth="1"/></cols>
   <sheetData>${rows.join('')}</sheetData>
   ${merged.length?`<mergeCells count="${merged.length}">${merged.join('')}</mergeCells>`:''}
   ${hyperlinks.length?`<hyperlinks>${hyperlinks.join('')}</hyperlinks>`:''}
   <printOptions horizontalCentered="1"/>
   <pageMargins left="0.30" right="0.30" top="0.35" bottom="0.35" header="0.14" footer="0.14"/>
   <pageSetup paperSize="9" orientation="portrait" scale="87"/>
   <headerFooter><oddFooter>&amp;L${town}&amp;RSayfa &amp;P / &amp;N</oddFooter></headerFooter>
   ${breaks.length?`<rowBreaks count="${breaks.length}" manualBreakCount="${breaks.length}">${breaks.join('')}</rowBreaks>`:''}
   ${drawing?'<drawing r:id="r0"/>':''}</worksheet>`;
  return {xml,drawing,printArea:'$A$1:$B$'+rows.length,printTitles:index?'$1:$2':undefined};
 }
 return {add,link,nextPage,finish,get count(){return rows.length},get top(){return offset},get used(){return pageHeight}};
}

const emu=points=>Math.round(points*12700);
const color=value=>value?`<a:solidFill><a:srgbClr val="${value.slice(1)}"/></a:solidFill>`:'<a:noFill/>';
const box=(x,y,w,h)=>`<a:off x="${emu(x)}" y="${emu(y)}"/><a:ext cx="${Math.max(1,emu(w))}" cy="${Math.max(1,emu(h))}"/>`;
const presets={rect:'rect',roundRect:'roundRect',pill:'flowChartTerminator',diamond:'diamond',document:'flowChartDocument'};
function path(points){
 const xs=points.map(pt=>pt[0]),ys=points.map(pt=>pt[1]);
 const x=Math.min(...xs),y=Math.min(...ys),w=Math.max(...xs)-x,h=Math.max(...ys)-y;
 const segments=points.map(([px,py],i)=>{
  const tag=i?'a:lnTo':'a:moveTo';
  return `<${tag}><a:pt x="${emu(px-x)}" y="${emu(py-y)}"/></${tag}>`;
 }).join('');
 return {x,y,w,h,geom:`<a:custGeom><a:avLst/><a:gdLst/><a:ahLst/><a:cxnLst/><a:rect l="l" t="t" r="r" b="b"/><a:pathLst><a:path w="${Math.max(1,emu(w))}" h="${Math.max(1,emu(h))}" fill="none">${segments}</a:path></a:pathLst></a:custGeom>`};
}
function textBody(op){
 const align={left:'l',right:'r',center:'ctr'}[op.align]||'ctr';
 return `<xdr:txBody><a:bodyPr wrap="none" lIns="0" rIns="0" tIns="0" bIns="0" anchor="ctr"><a:noAutofit/></a:bodyPr><a:lstStyle/><a:p><a:pPr algn="${align}"/><a:r><a:rPr lang="tr-TR" sz="${Math.round(op.size*100)}" b="${op.bold?1:0}">${color(op.color)}<a:latin typeface="Arial"/></a:rPr><a:t>${esc(op.text)}</a:t></a:r></a:p></xdr:txBody>`;
}
function shape(op,id){
 const line=op.type==='line',text=op.type==='text';
 const {x,y,w,h,geom}=line?path(op.points):op;
 const geometry=geom||`<a:prstGeom prst="${presets[op.kind]||'rect'}"><a:avLst/></a:prstGeom>`;
 const stroke=line?op.color:op.stroke;
 const outline=stroke?`<a:ln w="${emu(op.weight||1)}">${color(stroke)}<a:round/>${op.arrow?'<a:tailEnd type="triangle" w="med" len="med"/>':''}</a:ln>`:'<a:ln><a:noFill/></a:ln>';
 return `<xdr:sp><xdr:nvSpPr><xdr:cNvPr id="${id}" name="${text?'Metin':line?'Bağlantı':'Şekil'} ${id}"/><xdr:cNvSpPr${text?' txBox="1"':''}/></xdr:nvSpPr><xdr:spPr><a:xfrm>${box(x,y,w,h)}</a:xfrm>${geometry}${color(op.fill)}${outline}</xdr:spPr>${text?textBody(op):''}</xdr:sp>`;
}
function drawing(){
 const groups=[];
 let id=1;
 function place(panel,flow,name){
  const {width,height,ops}=panel,left=12;
  // The group is anchored to the first diagram row. Child positions are local,
  // so row-height rounding on large workbooks never shifts individual arrows.
  const size=`cx="${emu(width)}" cy="${emu(height)}"`;
  groups.push(`<xdr:oneCellAnchor><xdr:from><xdr:col>0</xdr:col><xdr:colOff>${emu(left)}</xdr:colOff><xdr:row>${flow.count}</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:from>
   <xdr:ext ${size}/><xdr:grpSp><xdr:nvGrpSpPr><xdr:cNvPr id="${++id}" name="${esc(name)}"/><xdr:cNvGrpSpPr/></xdr:nvGrpSpPr>
   <xdr:grpSpPr><a:xfrm>${box(left,flow.top,width,height)}<a:chOff x="0" y="0"/><a:chExt ${size}/></a:xfrm></xdr:grpSpPr>
   ${ops.map(op=>shape(op,++id)).join('')}</xdr:grpSp><xdr:clientData fPrintsWithSheet="1"/></xdr:oneCellAnchor>`);
  for(let remaining=height;remaining>0;remaining-=75)flow.add(null,0,Math.min(remaining,75));
 }
 return {place,finish:()=>groups.length?`<xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">${groups.join('')}</xdr:wsDr>`:undefined};
}

export function hierarchyWorkbook(r,tables,sheets){
 const map=sheet(true),flow=sheet(false),art=drawing();
 const descriptors=[[mapName,[]]],pages=[];
 map.add('Hiyerarşi haritası   /   '+town,title,33,0,r.issued,badge);
 map.add(`${r.kind}    ·    ${r.total} tekil süreç${r.detailed?'    ·    Çizimi açmak için süreç adını seçin.':''}`,intro,24);
 let lastAim='',n=0;
 for(const bucket of r.buckets){
  const {aim:heading,label,items}=bucket;
  let showAim=heading&&heading!==lastAim;
  const level=heading?1:0;
  const aimHeight=height(heading,76,27),goalHeight=height(label,76,24);
  const first=items[0],min=first?height(first.ref+' · '+first.name,63):0;
  if(map.used+(showAim?aimHeight:0)+goalHeight+min>790){
   map.nextPage();showAim=!!heading;
  }
  if(showAim)map.add(heading,aim,aimHeight);
  if(r.view!=='Süreç')map.add(label,heading?goal:plain,goalHeight,level);
  lastAim=heading;
  for(const p of items){
   const name=p.ref+' · '+p.name+(p.riskCount!=null?'  ·  '+p.riskCount+' risk':''),tag='Akış '+String(++n).padStart(3,'0');
   const rowHeight=height(name,63);
   if(map.used+rowHeight>790){
    map.nextPage();
    if(heading)map.add(heading,aim,aimHeight);
    if(r.view!=='Süreç')map.add(label,heading?goal:plain,goalHeight,level);
   }
   const hasFlow=r.detailed&&p.diagrams.length;
   const index=map.add(name,labels[n%2],rowHeight,level+1,hasFlow?tag:null,links[n%2]);
   if(!hasFlow)continue;
   for(const col of ['A','B'])map.link(col+index,flowName,flow.count+1);
   p.diagrams.forEach((panel,i)=>{
    flow.nextPage();
    const part=p.diagrams.length>1?' · '+(i+1)+'/'+p.diagrams.length:'';
    flow.add(town+'    /    SÜREÇ AKIŞLARI',aim,24,0,tag+part,badge);
    if(heading)flow.add(heading,plain,height(heading,76));
    if(r.view!=='Süreç')flow.add(label,goal,height(label,76));
    flow.add(name,process,height(name,60,30));
    const owner='Süreç sorumlusu · '+p.owner;
    flow.add(owner,plain,height(owner,78));
    const info=p.footer+'    ·    '+p.status;
    flow.add(info,meta,height(info,89));
    flow.add(null,0,6);
    art.place(panel,flow,tag+part+' · '+p.ref);
    flow.add(null,0,6);
    const row=flow.add(p.footer,band,24,0,'Haritaya dön',back);
    flow.link('B'+row,mapName,index);
   });
  }
 }
 pages.push(map.finish());
 if(flow.count){
  descriptors.push([flowName,[]]);
  pages.push(flow.finish(art.finish()));
 }
 return workbook([...descriptors,...tables],{sheets:[...pages,...sheets],extraStyles:{fonts,fills,xfs}});
}
