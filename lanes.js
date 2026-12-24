import {panels} from './hierarchy-layout.js?v=route66';
import {sequence} from './fen.js?v=route65';
let serial=0;
// Keep the on-screen swimlanes and the two export formats on one geometry.
export function lanes(parent,p,display){
 const last=parent.querySelector('.fenFrame');
 const fit=last?.classList.contains('fit')||false,top=last?.scrollTop||0,left=last?.scrollLeft||0;
 parent.replaceChildren();
 if(!p.nodes.length)return;
 const zoom=document.createElement('button');
 zoom.type='button';parent.append(zoom);
 const frame=document.createElement('div');frame.className='fenFrame';frame.tabIndex=0;parent.append(frame);
 frame.id='flowFrame'+(++serial);frame.setAttribute('role','region');
 frame.setAttribute('aria-label',p.name+' · İş akışı');
 zoom.setAttribute('aria-controls',frame.id);
 const drawings=[],texts=[],order=sequence(p),numbers=new Map(order.map((n,i)=>[n.id,i+1]));
 const unit=u=>u?display(u):'Birim seçin';
 const plans=panels(p,unit);
 function svg(at,tag,attrs,text=''){
  const n=document.createElementNS('http://www.w3.org/2000/svg',tag);
  for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);
  n.textContent=text;at.append(n);return n;
 }
 let step=0;
 for(const [i,{width,height,ops,stepCount}] of plans.entries()){
  const id='route'+(++serial);
  const name=p.name+' · Birimler arası iş akışı'+(plans.length>1?' · Bölüm '+(i+1)+' / '+plans.length:'');
  const s=svg(frame,'svg',{role:'img',viewBox:[0,0,width,height].join(' '),'aria-label':name,'aria-describedby':id+'desc',width:width*1.8,height:height*1.8,'font-family':'Arial, sans-serif'});
  const desc=order.slice(step,step+stepCount).map(n=>{
   const next=p.edges.filter(e=>e.a===n.id).map(e=>(e.label?e.label+', ':'')+'adım '+numbers.get(e.b));
   return [numbers.get(n.id)+'. '+n.label,unit(n.unit),...next].join('. ');
  });
  svg(s,'desc',{id:id+'desc'},desc.join('. '));step+=stepCount;
  drawings.push(s);
  const defs=svg(s,'defs',{}),markers=new Map();
  for(const op of ops){
   const {type,kind,x,y,w,h,fill,stroke,weight,color}=op;
   if(type==='text'){
    const t=svg(s,'text',{x:x+w/2,y:y+h/2+.34*op.size,'font-size':op.size,'font-weight':op.bold?700:400,'text-anchor':'middle',fill:color},op.text);
    texts.push([t,w]);
   }else if(type==='line'){
    const attributes={points:op.points.map(a=>a.join(',')).join(' '),stroke:color,'stroke-width':weight,fill:'none','stroke-linejoin':'round'};
    if(op.arrow){
     const [x1,y1]=op.points.at(-2),[x2,y2]=op.points.at(-1);
     const length=Math.min(5.2,Math.hypot(x2-x1,y2-y1)),key=color+length;
     if(!markers.has(key)){
      const mark=id+'a'+markers.size;markers.set(key,mark);
      const m=svg(defs,'marker',{id:mark,markerUnits:'userSpaceOnUse',markerWidth:length,markerHeight:length*1.06,viewBox:'0 0 10 10.6',refX:10,refY:5.3,orient:'auto'});
      svg(m,'path',{d:'M0 0 L10 5.3 L0 10.6 Z',fill:color});
     }
     attributes['marker-end']='url(#'+markers.get(key)+')';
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
 function resize(full){
  frame.classList.toggle('fit',full);
  for(const s of drawings){s.style.width=full?'100%':'clamp(900px,100%,1062px)';s.style.height='auto'}
  zoom.textContent=full?'Normal boyuta dön':'Şemanın tamamını göster';
  zoom.setAttribute('aria-pressed',String(full));
 }
 resize(fit);
 // Read font metrics together after the full SVG has been mounted.
 const overflow=texts.filter(([t,w])=>t.getComputedTextLength()>w);
 for(const [t,w] of overflow){t.setAttribute('textLength',w);t.setAttribute('lengthAdjust','spacingAndGlyphs')}
 frame.scrollTop=top;frame.scrollLeft=left;
 zoom.onclick=()=>{
  resize(!frame.classList.contains('fit'));
  frame.scrollTop=frame.scrollLeft=0;
 };
}
