import {panels} from './hierarchy-layout.js?v=route65';
let serial=0;
// Keep the on-screen swimlanes and the two export formats on one geometry.
export function lanes(parent,p,display){
 parent.replaceChildren();
 const zoom=document.createElement('button');
 zoom.type='button';zoom.textContent='Şemanın tamamını göster';parent.append(zoom);
 const frame=document.createElement('div');frame.className='fenFrame';frame.tabIndex=0;parent.append(frame);
 const drawings=[];
 function svg(at,tag,attrs,text=''){
  const n=document.createElementNS('http://www.w3.org/2000/svg',tag);
  for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);
  n.textContent=text;at.append(n);return n;
 }
 if(!p.nodes.length)return;
 for(const {width,height,ops} of panels(p,u=>u?display(u):'Birim seçin')){
  const id='route'+(++serial);
  const s=svg(frame,'svg',{role:'img',viewBox:[0,0,width,height].join(' '),'aria-label':p.name+' · Müdürlükler arası iş akışı',width:width*1.8,height:height*1.8,'font-family':'Arial, sans-serif'});
  drawings.push(s);
  const defs=svg(s,'defs',{}),markers=new Map();
  for(const op of ops){
   const {type,kind,x,y,w,h,fill,stroke,weight,color}=op;
   if(type==='text'){
    const t=svg(s,'text',{x:x+w/2,y:y+h/2+.34*op.size,'font-size':op.size,'font-weight':op.bold?700:400,'text-anchor':'middle',fill:color},op.text);
    if(t.getComputedTextLength()>w){t.setAttribute('textLength',w);t.setAttribute('lengthAdjust','spacingAndGlyphs')}
   }else if(type==='line'){
    const attributes={points:op.points.map(a=>a.join(',')).join(' '),stroke:color,'stroke-width':weight,fill:'none','stroke-linejoin':'round'};
    if(op.arrow){
     if(!markers.has(color)){
      const mark=id+'a'+markers.size;markers.set(color,mark);
      const m=svg(defs,'marker',{id:mark,markerWidth:6,markerHeight:6,refX:5,refY:3,orient:'auto'});
      svg(m,'path',{d:'M0 0 L5 3 L0 6 Z',fill:color});
     }
     attributes['marker-end']='url(#'+markers.get(color)+')';
    }
    svg(s,'polyline',attributes);
   }else{
    const attrs={fill,stroke:stroke||'none','stroke-width':weight};
    if(kind==='diamond')svg(s,'polygon',{...attrs,points:[x+w/2,y,x+w,y+h/2,x+w/2,y+h,x,y+h/2].join(' ')});
    else if(kind==='document')svg(s,'path',{...attrs,d:['M',x,y,'h',w,'v',h-6,'c',-.32*w,-9,-.67*w,12,-w,2,'Z'].join(' ')});
    else svg(s,'rect',{...attrs,x,y,width:w,height:h,rx:kind==='pill'?h/2:kind==='roundRect'?4:0});
   }
  }
 }
 zoom.onclick=()=>{
  const fit=frame.classList.toggle('fit');
  for(const s of drawings){s.style.width=fit?'100%':'';s.style.height=fit?'auto':''}
  zoom.textContent=fit?'Normal boyuta dön':'Şemanın tamamını göster';
 };
}
