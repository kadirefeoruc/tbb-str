// Local Open XML export. Cells containing user text are always literal strings.
const encoder=new TextEncoder();
export const escapeXml=s=>String(s).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const bytes=(n,w=4)=>Array.from({length:w},(_,i)=>n>>>(8*i)&255);
const short=n=>bytes(n,2);
function checksum(data){
 let n=-1;
 for(const b of data){
  n^=b;
  for(let i=0;i<8;i++)n=n&1?(n>>>1)^0xedb88320:n>>>1;
 }
 return ~n;
}
export function pack(files){
 const chunks=[],index=[];let position=0,size=0;
 for(const [key,content] of files){
  const name=encoder.encode(key),data=encoder.encode(content);
  const meta=[20,0,0,0,0,0,0,0,33,0,...bytes(checksum(data)),...bytes(data.length),...bytes(data.length),...short(name.length),0,0];
  const header=new Uint8Array([80,75,3,4,...meta,...name]);
  const record=new Uint8Array([80,75,1,2,20,0,...meta,...Array(10).fill(0),...bytes(position),...name]);
  chunks.push(header,data);index.push(record);size+=record.length;
  position+=header.length+data.length;
 }
 const end=new Uint8Array([80,75,5,6,0,0,0,0,...short(files.length),...short(files.length),...bytes(size),...bytes(position),0,0]);
 return new Blob([...chunks,...index,end],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
}
const ns='http://schemas.openxmlformats.org/spreadsheetml/2006/main';
const rel='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const relationships=rows=>'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+rows.map(([key,path],i)=>'<Relationship Id="r'+i+'" Type="'+rel+'/'+key+'" Target="'+path+'"/>').join('')+'</Relationships>';
export function workbook(tables,layout){
 const sheets=tables.map(([name],i)=>'<sheet name="'+escapeXml(name)+'" sheetId="'+(i+1)+'" r:id="r'+i+'"/>').join('');
 const names=tables.flatMap(([name],i)=>{
  const sheet=layout?.sheets?.[i];
  return [['Print_Titles',sheet?.printTitles],['Print_Area',sheet?.printArea]].filter(([,range])=>range)
   .map(([key,range])=>`<definedName name="_xlnm.${key}" localSheetId="${i}">'${escapeXml(name.replaceAll("'","''"))}'!${range}</definedName>`);
 });
 const files=[['_rels/.rels',relationships([['officeDocument','xl/workbook.xml']])],
  ['xl/workbook.xml','<workbook xmlns="'+ns+'" xmlns:r="'+rel+'"><sheets>'+sheets+'</sheets>'+(names.length?'<definedNames>'+names.join('')+'</definedNames>':'')+'</workbook>'],
  ['xl/_rels/workbook.xml.rels',relationships([...tables.map((_,i)=>['worksheet','worksheets/s'+i+'.xml']),...(layout?[['styles','styles.xml']]:[])])]];
 const override=(path,type)=>'<Override PartName="/xl/'+path+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.'+type+'+xml"/>';
 let types='<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>'+override('workbook','sheet.main');
 if(layout){
  types+=override('styles','styles');
  const {fonts=[],fills=[],xfs=[]}=layout.extraStyles||{};
  files.push(['xl/styles.xml',`<styleSheet xmlns="${ns}">
   <fonts count="${3+fonts.length}"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/></font><font><b/><sz val="14"/><color rgb="FF332D72"/></font>${fonts.join('')}</fonts>
   <fills count="${4+fills.length}"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF5146A6"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFEEF0FC"/></patternFill></fill>${fills.join('')}</fills>
   <borders count="1"><border/></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
   <cellXfs count="${3+xfs.length}">${[0,1,2].map(j=>`<xf numFmtId="0" fontId="${j}" fillId="${j?j+1:0}" borderId="0" xfId="0" applyFill="1" applyFont="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>`).join('')}${xfs.join('')}</cellXfs>
   <cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`]);
 }
 tables.forEach(([name,rows],i)=>{
  const path='worksheets/s'+i;
  types+=override(path,'worksheet');
  const custom=layout?.sheets?.[i];
  if(custom?.xml){
   files.push(['xl/'+path+'.xml',custom.xml]);
   if(custom.drawing){
    const file='drawing'+(i+1)+'.xml';
    types+='<Override PartName="/xl/drawings/'+file+'" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/>';
    files.push(['xl/drawings/'+file,custom.drawing],['xl/worksheets/_rels/s'+i+'.xml.rels',relationships([['drawing','../drawings/'+file]])]);
    if(custom.charts?.length){
     const charts=custom.charts.map((xml,j)=>{
      const chart='charts/chart'+(i+1)+'_'+j+'.xml';
      types+='<Override PartName="/xl/'+chart+'" ContentType="application/vnd.openxmlformats-officedocument.drawingml.chart+xml"/>';
      files.push(['xl/'+chart,xml]);
      return ['chart','../'+chart];
     });
     files.push(['xl/drawings/_rels/'+file+'.rels',relationships(charts)]);
    }
   }
   return;
  }
  if(layout){
   const {widths,bands,breaks=[],freeze=0,filter=false,portrait=false}=layout.sheets?.[i]||layout,merges=[];
   const letter=j=>String.fromCharCode(65+j),last=letter(widths.length-1);
   const pane=freeze?`<sheetViews><sheetView workbookViewId="0"><pane ySplit="${freeze}" topLeftCell="A${freeze+1}" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>`:'';
   const auto=filter?`<autoFilter ref="A${freeze||1}:${last}${rows.length}"/>`:'';
   const cols=widths.map((w,k)=>`<col min="${k+1}" max="${k+1}" width="${w}" customWidth="1"/>`).join('');
   const body=rows.map((r,k)=>{
    if(r.length<widths.length)merges.push(`<mergeCell ref="${letter(r.length-1)}${k+1}:${last}${k+1}"/>`);
    const lines=Math.max(...r.map((v,j)=>String(v).split('\n').reduce((n,t)=>n+Math.max(1,Math.ceil(t.length/((j===r.length-1?widths.slice(j).reduce((a,b)=>a+b):widths[j])*.7))),0)));
    return `<row r="${k+1}" ht="${Math.min(405,12+lines*19)}" customHeight="1">${r.map((v,j)=>Number.isFinite(v)?`<c r="${letter(j)}${k+1}" s="${bands[k]}"><v>${v}</v></c>`:`<c r="${letter(j)}${k+1}" s="${bands[k]}" t="inlineStr"><is><t xml:space="preserve">${escapeXml(v)}</t></is></c>`).join('')}</row>`;
   }).join('');
   const split=breaks.length?`<rowBreaks count="${breaks.length}" manualBreakCount="${breaks.length}">${breaks.map(id=>`<brk id="${id}" max="16383" man="1"/>`).join('')}</rowBreaks>`:'';
   files.push(['xl/'+path+'.xml',`<worksheet xmlns="${ns}"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>${pane}<cols>${cols}</cols><sheetData>${body}</sheetData>${auto}${merges.length?`<mergeCells count="${merges.length}">${merges.join('')}</mergeCells>`:''}<pageSetup paperSize="9" orientation="${portrait?'portrait':'landscape'}" fitToWidth="1" fitToHeight="0"/>${split}</worksheet>`]);
   return;
  }
  const headers=rows[0].length<rows[1]?.length?2:1;
  const cols=rows[headers-1].map((cell,j)=>{
   const width=Math.min(48,Math.max(14,...rows.slice(0,150).map(r=>String(r[j]??'').length+3)));
   return '<col min="'+(j+1)+'" max="'+(j+1)+'" width="'+width+'" customWidth="1"/>';
  }).join('');
  const body=rows.map(row=>'<row>'+row.map(v=>Number.isFinite(v)?'<c><v>'+v+'</v></c>':'<c t="inlineStr"><is><t xml:space="preserve">'+escapeXml(v??'')+'</t></is></c>').join('')+'</row>').join('');
  files.push(['xl/'+path+'.xml','<worksheet xmlns="'+ns+'"><sheetViews><sheetView workbookViewId="0"><pane ySplit="'+headers+'" topLeftCell="A'+(headers+1)+'" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>'+cols+'</cols><sheetData>'+body+'</sheetData></worksheet>']);
 });
 files.push(['[Content_Types].xml',types+'</Types>']);
 return pack(files);
}
export function exportTables(name,tables){
 const link=document.createElement('a');link.href=URL.createObjectURL(workbook(tables));link.download=name+'.xlsx';
 document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),30000);
}
