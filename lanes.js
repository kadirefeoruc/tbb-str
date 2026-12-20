import {sequence} from './fen.js?v=fen24';
let count=0;
export function lanes(parent,p,display){
 parent.replaceChildren();
 const order=sequence(p),cols=[...new Set([...p.units,...order.map(n=>n.unit)])];
 const width=244,W=width*cols.length,H=order.length*114+10;
 const id='lane'+(++count);
 const zoom=document.createElement('button');zoom.type='button';zoom.textContent='Şemanın tamamını göster';parent.append(zoom);
 const frame=document.createElement('div');frame.className='fenFrame';frame.tabIndex=0;parent.append(frame);
 const head=document.createElement('div');head.className='fenHead';head.style.width=W+'px';frame.append(head);
 for(const u of cols){const tag=document.createElement('strong');tag.textContent=u?display(u):'Birim seçin';head.append(tag)}
 function svg(tag,attrs={},text='',at=frame){
  const el=document.createElementNS('http://www.w3.org/2000/svg',tag);
  for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
  el.textContent=text;at.append(el);return el;
 }
 const s=svg('svg',{width:W,height:H,viewBox:'0 0 '+W+' '+H,role:'img','aria-label':p.name+' · Müdürlükler arası iş akışı'});
 zoom.onclick=()=>{
  const fit=frame.classList.toggle('fit');
  const scale=fit?Math.min(1,(frame.clientWidth-4)/W):1;
  s.setAttribute('width',W*scale);s.setAttribute('height',H*scale);
  head.style.width=W*scale+'px';head.style.fontSize=Math.max(9,14*scale)+'px';
  zoom.textContent=fit?'Normal boyuta dön':'Şemanın tamamını göster';
 };
 const add=(tag,attrs,text)=>svg(tag,attrs,text,s);
 const colors=['#536096','#08715e','#b03538'];
 colors.forEach((fill,i)=>{
  const m=add('marker',{id:id+'a'+i,markerWidth:7,markerHeight:7,refX:6,refY:3,orient:'auto'});
  svg('path',{d:'M0 0 L6 3 L0 6 Z',fill},'',m);
 });
 cols.forEach((u,i)=>add('rect',{x:i*width,y:0,width,height:H,fill:i%2?'#f5f6ff':'#fff',stroke:'#d9dff5'}));
 const pts=order.map((n,j)=>({...n,x:width*(cols.indexOf(n.unit)+.5),y:58+j*114,h:n.k===2?41:30}));
 function txt(x,y,value,fill='#243455',size=13){
  const t=add('text',{x,y,fill,'text-anchor':'middle','font-weight':600,'font-size':size},value);
  if(t.getComputedTextLength()>184){t.setAttribute('textLength',184);t.setAttribute('lengthAdjust','spacingAndGlyphs')}
 }
 for(const e of p.edges){
  const a=pts.find(n=>n.id===e.a),b=pts.find(n=>n.id===e.b);
  if(!a||!b)continue;
  const i=e.label==='Hayır'?2:e.label?1:0,stroke=colors[i],mid=a.y+57;
  const back=b.y<a.y,via=back?(a.x===b.x?a.x+113:W-10):10;
  const d=b.y===a.y+114?'M'+a.x+' '+(a.y+a.h)+' V'+mid+' H'+b.x+' V'+(b.y-b.h):
    'M'+(a.x+(via===10?-99:99))+' '+a.y+' H'+via+' V'+b.y+' H'+(b.x+(via===10?-99:99));
  add('path',{d,stroke,fill:'none','stroke-width':1.8,'marker-end':'url(#'+id+'a'+i+')'});
  if(e.label)txt(a.x+(e.label==='Hayır'?29:-77),e.label==='Hayır'?mid-3:a.y-12,e.label,stroke);
 }
 pts.forEach((n,j)=>{
  const {x,y}=n;
  if(n.k===2)add('polygon',{points:[x,y-41,x+99,y,x,y+41,x-99,y].join(' '),fill:'#fff1cb',stroke:'#b97917'});
  else add('rect',{x:x-99,y:y-30,width:198,height:60,rx:[0,4].includes(n.k)?30:9,fill:[0,4].includes(n.k)?'#5047a4':'#ecf0ff',stroke:'#7873ce'});
  const words=n.label.split(' '),lines=[''];
  for(const word of words){if(lines.at(-1).length+word.length> (n.k===2?13:24)&&lines.at(-1)&&lines.length<3)lines.push('');lines[lines.length-1]=(lines.at(-1)+' '+word).trim()}
  lines.forEach((l,k)=>txt(x,y+4+16*(k-(lines.length-1)/2),l,[0,4].includes(n.k)?'#fff':'#243455'));
  if(n.k===1)txt(x-87,y-33,String(j).padStart(2,'0'),'#5d57a6',11);
 });
}
