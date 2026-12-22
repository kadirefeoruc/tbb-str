import {workbook,escapeXml as esc} from './monthly-export.js?v=risk55';
import {levels,colors,ranges,band} from './risk-insights-model.js?v=risk55';
const xdr='http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing';
const art='http://schemas.openxmlformats.org/drawingml/2006/main';
const chartNs='http://schemas.openxmlformats.org/drawingml/2006/chart';
const rel='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const letter=i=>String.fromCharCode(65+i);
const color=v=>'<c:spPr><a:solidFill><a:srgbClr val="'+v.slice(1)+'"/></a:solidFill></c:spPr>';
const extraStyles={
 fills:colors.map(c=>'<fill><patternFill patternType="solid"><fgColor rgb="FF'+c.slice(1)+'"/></patternFill></fill>'),
 xfs:colors.map((_,i)=>'<xf numFmtId="0" fontId="'+(i<2?1:0)+'" fillId="'+(4+i)+'" borderId="0" xfId="0" applyFill="1" applyFont="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>')
};
function chart(title,ring){
 const series=(name,column,values,index)=>{
  const ref=(key,col,point)=>'<c:'+key+'Ref><c:f>\'Risk cetveli\'!$'+col+'$5:$'+col+'$9</c:f><c:'+key+'Cache><c:ptCount val="5"/>'+point.map((v,j)=>'<c:pt idx="'+j+'"><c:v>'+esc(v)+'</c:v></c:pt>').join('')+'</c:'+key+'Cache></c:'+key+'Ref>';
  return '<c:ser><c:idx val="'+index+'"/><c:order val="'+index+'"/><c:tx><c:v>'+name+'</c:v></c:tx>'+
   (ring?colors.map((c,j)=>'<c:dPt><c:idx val="'+j+'"/>'+color(c)+'</c:dPt>').join(''):color(index?'#137e73':'#5c52bb'))+
   '<c:cat>'+ref('str','A',levels)+'</c:cat><c:val>'+ref('num',column,values)+'</c:val></c:ser>';
 };
 return m=>{
  const data=ring?'<c:doughnutChart><c:varyColors val="1"/>'+series('Kalıntı','C',m.residual.counts,0)+'<c:holeSize val="62"/></c:doughnutChart>':
   '<c:barChart><c:barDir val="col"/><c:grouping val="clustered"/>'+series('Doğal','B',m.natural.counts,0)+series('Kalıntı','C',m.residual.counts,1)+
   '<c:axId val="1"/><c:axId val="2"/></c:barChart><c:catAx><c:axId val="1"/><c:scaling><c:orientation val="minMax"/></c:scaling><c:axPos val="b"/><c:crossAx val="2"/></c:catAx><c:valAx><c:axId val="2"/><c:scaling><c:orientation val="minMax"/><c:min val="0"/></c:scaling><c:axPos val="l"/><c:majorGridlines/><c:crossAx val="1"/></c:valAx>';
  return '<c:chartSpace xmlns:c="'+chartNs+'" xmlns:a="'+art+'"><c:lang val="tr-TR"/><c:chart><c:title><c:tx><c:rich><a:bodyPr/><a:lstStyle/><a:p><a:r><a:rPr sz="1200" b="1"/><a:t>'+esc(title)+'</a:t></a:r></a:p></c:rich></c:tx></c:title><c:plotArea><c:layout/>'+data+'</c:plotArea><c:legend><c:legendPos val="b"/></c:legend></c:chart></c:chartSpace>';
 };
}
function drawing(charts){
 const anchor=(key,col,row)=>'<xdr:'+key+'><xdr:col>'+col+'</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>'+row+'</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:'+key+'>';
 return '<xdr:wsDr xmlns:xdr="'+xdr+'" xmlns:a="'+art+'">'+charts.map((_,i)=>
  '<xdr:twoCellAnchor>'+anchor('from',7,3+i*10)+anchor('to',14,13+i*10)+
  '<xdr:graphicFrame macro=""><xdr:nvGraphicFramePr><xdr:cNvPr id="'+(i+2)+'" name="Grafik '+(i+1)+'"/><xdr:cNvGraphicFramePr/></xdr:nvGraphicFramePr><xdr:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/></xdr:xfrm><a:graphic><a:graphicData uri="'+chartNs+'"><c:chart xmlns:c="'+chartNs+'" xmlns:r="'+rel+'" r:id="r'+i+'"/></a:graphicData></a:graphic></xdr:graphicFrame><xdr:clientData/></xdr:twoCellAnchor>').join('')+'</xdr:wsDr>';
}
function sheet(widths){
 const rows=[],merges=[],bars=[];
 function add(values,style=0,height=23){
  const index=rows.length+1;
  if(values.length===1)merges.push('<mergeCell ref="A'+index+':'+letter(widths.length-1)+index+'"/>');
  const cells=values.map((value,i)=>{
   const s=Array.isArray(style)?style[i]:style;
   const begin='<c r="'+letter(i)+index+'" s="'+s+'"';
   return Number.isFinite(value)?begin+'><v>'+value+'</v></c>':begin+' t="inlineStr"><is><t xml:space="preserve">'+esc(value??'')+'</t></is></c>';
  }).join('');
  rows.push('<row r="'+index+'" ht="'+height+'" customHeight="1">'+cells+'</row>');
  return index;
 }
 function bar(col,first,last,tone){
  if(last<first)return;
  bars.push('<conditionalFormatting sqref="'+col+first+':'+col+last+'"><cfRule type="dataBar" priority="'+(bars.length+1)+'"><dataBar><cfvo type="num" val="0"/><cfvo type="max"/><color rgb="FF'+tone+'"/></dataBar></cfRule></conditionalFormatting>');
 }
 function finish(charts=[]){
  const xml='<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="'+rel+'"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView workbookViewId="0" showGridLines="0"/></sheetViews><cols>'+
   widths.map((w,i)=>'<col min="'+(i+1)+'" max="'+(i+1)+'" width="'+w+'" customWidth="1"/>').join('')+
   '</cols><sheetData>'+rows.join('')+'</sheetData><mergeCells count="'+merges.length+'">'+merges.join('')+'</mergeCells>'+bars.join('')+
   '<pageSetup paperSize="9" orientation="landscape" fitToWidth="1" fitToHeight="'+(charts.length?1:0)+'"/>'+(charts.length?'<drawing r:id="r0"/>':'')+'</worksheet>';
  return {xml,drawing:charts.length?drawing(charts):undefined,charts,printArea:'$A$1:$'+letter(widths.length-1)+'$'+rows.length};
 }
 return {add,bar,finish};
}
function summary(m,stamp){
 const {add,finish}=sheet([28,13,13,13,13,13,2,11,11,11,11,11,11,11]);
 add([m.title],2,29);add([stamp],1,21);add([m.summary],0,52);
 add(['Düzey','Doğal','Kalıntı','Puan'],1);
 levels.forEach((name,i)=>add([name,m.natural.counts[i],m.residual.counts[i],ranges[i]],3+i));
 for(const [name,dist] of [['Kalıntı',m.residual],['Doğal',m.natural]]){
  add([name+' risk matrisi',1,2,3,4,5],1);
  dist.matrix.forEach((row,i)=>add([(5-i)+' · Olasılık',...row.map(r=>r.length)],[1,...row.map((_,j)=>3+band((5-i)*(j+1)))]));
 }
 add(['Sütunlar etkiyi, satırlar olasılığı gösterir. Hücrelerde puanlı risk sayısı yer alır.'],0);
 add(['Aynı risk birden çok hedefi, birimi veya süreci etkileyebilir. Toplam risk ve eylem sayıları tekil kayıtlar üzerinden hesaplanır.'],0);
 const charts=[];
 if(m.residual.total)charts.push(chart('Kalıntı risk dağılımı',true)(m));
 if(m.residual.total||m.natural.total)charts.push(chart('Doğal ve kalıntı riskler',false)(m));
 return finish(charts);
}
function groups(m,stamp){
 const {add,bar,finish}=sheet([62,24,24,18]);
 add(['Risk dağılımları'],2);add([stamp],1);
 for(const [title,pairs] of m.dimensions){
  const first=add([title,'Adet','',''],1)+1;
  for(const [name,n] of pairs)add([name,n],0,Math.max(23,17*Math.ceil(name.length/42)));
  if(!pairs.length)add(['Kayıt bulunmuyor.']);
  bar('B',first,first+pairs.length-1,'7B73CD');
 }
 const start=add(['Aylık risk değişimi','Önceki ortalama','Güncel ortalama','Eylem sayısı'],1)+1;
 m.trend.forEach(v=>add(v));
 if(!m.trend.length)add(['Karşılaştırılabilir izleme kaydı bulunmuyor.']);
 for(const c of ['B','C'])bar(c,start,start+m.trend.length-1,c==='B'?'7B73CD':'219E8F');
 return finish();
}
export function excel(m,stamp,sections){
 const tables=[['Risk cetveli',[]],['Dağılımlar',[]]];
 const sheets=[summary(m,stamp),groups(m,stamp)];
 for(const section of sections){
  const {headers,title}=section;
  const widths=section.widths.map(w=>Math.max(15,Math.round(w*1.7)));
  const rows=[[title],[stamp],headers];
  for(const row of section.rows){
   // Leave room for wrapped lines below Excel's row-height limit.
   const segments=row.map((v,i)=>{
    if(typeof v!=='string')return [v??'—'];
    const size=Math.floor(widths[i]*.64*14);
    return v.replace(/\s+/g,' ').match(new RegExp('.{1,'+size+'}','gu'))||[''];
   });
   for(let i=0;i<Math.max(...segments.map(a=>a.length));i++)rows.push(segments.map((a,j)=>a[i]??(j===0&&a.length===1?a[0]:'')));
  }
  if(rows.length===3)rows.push(['Kayıt bulunmuyor.']);
  tables.push([title,rows]);
  sheets.push({widths,bands:rows.map((_,i)=>i===0?2:i<3?1:0),freeze:3,filter:!!section.rows.length,printTitles:'$1:$3'});
 }
 return workbook(tables,{sheets,extraStyles});
}
