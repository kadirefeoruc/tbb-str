// Local Open XML export. Cells containing user text are always literal strings.
const encoder=new TextEncoder();
const escapeXml=s=>String(s).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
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
function pack(files){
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
export function workbook(tables){
 const sheets=tables.map(([name],i)=>'<sheet name="'+escapeXml(name)+'" sheetId="'+(i+1)+'" r:id="r'+i+'"/>').join('');
 const files=[['_rels/.rels',relationships([['officeDocument','xl/workbook.xml']])],
  ['xl/workbook.xml','<workbook xmlns="'+ns+'" xmlns:r="'+rel+'"><sheets>'+sheets+'</sheets></workbook>'],
  ['xl/_rels/workbook.xml.rels',relationships(tables.map((_,i)=>['worksheet','worksheets/s'+i+'.xml']))]];
 const override=(path,type)=>'<Override PartName="/xl/'+path+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.'+type+'+xml"/>';
 let types='<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>'+override('workbook','sheet.main');
 tables.forEach(([name,rows],i)=>{
  const path='worksheets/s'+i;
  types+=override(path,'worksheet');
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
