import {sequence} from './fen.js?v=route65';

// Coordinates use points from the top left. Both exporters consume the same paths.
const width=531,height=600,rail=24;
const navy='#1E2D4D',purple='#493F99',rule='#DCE2F3',white='#FFFFFF';
const lineColor='#657799',yes='#01765F',no='#B13A32';
const plain=s=>String(s??'').normalize('NFC').replaceAll('₺','TL').replace(/\s+/gu,' ').trim();
const alphabet=' !"#$%&\'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~';
const helvetica=[
 278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,
 556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,
 667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,
 556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584
];
const bold=[
 278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,
 556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,
 722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,
 556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584
];
export function measure(text,size,heavy=true){
 let w=0;
 for(const c of String(text).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ı','i')){
  w+=(heavy?bold:helvetica)[alphabet.indexOf(c)]??(c==='·'?290:750);
 }
 return w*size/1000;
}
export function fitLines(text,max,size,heavy=true){
 const lines=[];let line='';
 for(const word of plain(text).split(' ')){
  let next=(line?line+' ':'')+word;
  if(line&&measure(next,size,heavy)>max){lines.push(line);next=word}
  line='';
  for(const ch of next){
   if(line&&measure(line+ch,size,heavy)>max){lines.push(line);line=''}
   line+=ch;
  }
 }
 return [...lines,line];
}
const pad=i=>String(i+1).padStart(2,'0');
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const cacheKey=n=>n.unit!==null&&n.unit!==undefined&&n.unit!=='';

function processSteps(p){
 const nodes=sequence(p),byId=new Map(nodes.map(n=>[n.id,n]));
 return nodes.map((n,index)=>{
  const adjacent=p.edges.find(e=>n.k===4?e.b===n.id:e.a===n.id);
  const neighbor=adjacent&&byId.get(n.k===4?adjacent.a:adjacent.b);
  const unit=cacheKey(n)?n.unit:neighbor&&cacheKey(neighbor)?neighbor.unit:p.owner;
  return {...n,index,unit};
 });
}
function configure(nodes,columns,display,dense){
 const colWidth=(width-rail)/columns.length;
 const font=Math.min(dense?8.1:10.4,colWidth*.075);
 const headFont=Math.min(10,Math.max(6.4,font*.99));
 const titles=columns.map(k=>fitLines(display(k)||k,(colWidth-8)*.93,headFont));
 const header=Math.max(30,12+Math.max(...titles.map(t=>t.length))*headFont*1.18);
 const steps=nodes.map(n=>{
  const pill=n.k===0||n.k===4,diamond=n.k===2;
  const w=Math.min(pill?110:diamond?181:211,colWidth-Math.min(42,colWidth*.225));
  const size=Math.min(font,diamond?w*.088:w*.11);
  const labels=fitLines(n.label,diamond?w*.55:(w-7)*.94,size);
  const leading=size*1.18;
  const h=diamond?Math.max(dense?48:63,(labels.length*leading+1)*2.04):Math.max(pill?(dense?19:28):dense?25:40,labels.length*leading+(n.k===3?13:dense?6:10));
  return {...n,w,h,labels,size,leading,lane:columns.indexOf(n.unit)};
 });
 return {steps,header,titles,headFont,colWidth,columns};
}

// Use continuation panels for unusual diagrams with many steps or many units.
// Every cross-panel arrow is identified by its source or destination step.
export function panels(p,display,risks){
 const nodes=processSteps(p);
 if(!nodes.length)throw Error('Akış adımı bulunamadı.');
 const columns=[...new Set([...p.units,...nodes.map(n=>n.unit)])];
 const groups=[];let current=[];
 for(const n of nodes){
  if(current.length>=14||(columns.length>6&&new Set([...current,n].map(k=>k.unit)).size>6)){
   groups.push(current);current=[];
  }
  current.push(n);
 }
 if(current.length)groups.push(current);
 const configs=[];
 function layout(group){
  const cols=columns.length<=6?columns:columns.filter(k=>group.some(n=>n.unit===k));
  const dense=group.length>9||cols.length>3;
  const c=configure(group,cols,display,dense);
  const bodies=c.header+c.steps.reduce((h,s)=>h+s.h,0);
  const need=bodies+Math.max(0,group.length-1)*13+18;
  if(need>height*1.27&&group.length>1){
   const half=Math.ceil(group.length/2);
   layout(group.slice(0,half));layout(group.slice(half));return;
  }
  // Keep room for the arrowhead after a 90° turn, including on 14-step routes.
  const ratio=Math.min(1,(height-(group.length+.25)*10.8)/bodies);
  if(ratio<1){
   c.header*=ratio;c.headFont*=ratio;
   for(const n of c.steps){n.h*=ratio;n.size*=ratio;n.leading*=ratio}
  }
  configs.push(c);
 }
 groups.forEach(layout);
 const index=new Map(nodes.map(n=>[n.id,n.index]));
 return configs.map(c=>draw(c,p.edges,index,risks));
}

function draw({steps,header,titles,headFont,colWidth,columns},edges,index,risks){
 const ops=[];
 const shape=(kind,x,y,w,h,fill,stroke=null,weight=.8)=>ops.push({type:'shape',kind,x,y,w,h,fill,stroke,weight});
 const line=(points,color=rule,weight=.65,arrow=false)=>ops.push({type:'line',points,color,weight,arrow});
 const text=(value,x,cy,w,size,color=navy,bold=true,h=size*1.24)=>ops.push({type:'text',x,y:cy-h/2,w,h,text:value,size,bold,color,align:'center'});
 const center=(lines,x,cy,w,size,leading,color)=>lines.forEach((s,i)=>text(s,x,cy+(i-(lines.length-1)/2)*leading,w,size,color,true,leading));
 const free=height-header-steps.reduce((v,s)=>v+s.h,0);
 const space=free/(steps.length+.25),margin=space*.625;
 let y=header+margin;
 for(const n of steps){
  n.cx=rail+(n.lane+.5)*colWidth;n.cy=y+n.h/2;
  n.left=n.cx-n.w/2;n.right=n.cx+n.w/2;n.top=y;n.bottom=y+n.h;
  y+=n.h+space;
 }
 shape('rect',0,0,width,height,'#F1F3FB');
 shape('rect',0,0,rail,header,'#343064');
 text('No.',0,header/2,rail,7.4,white);
 columns.forEach((_,i)=>{
  const x=rail+i*colWidth;
  shape('rect',x,header,colWidth,height-header,i%2?'#F6F8FE':white,rule,.55);
  shape('rect',x,0,colWidth,header,i%2?'#564CA6':purple);
  center(titles[i],x+2,header/2,colWidth-4,headFont,headFont*1.18,white);
 });
 const local=new Map(steps.map(n=>[n.id,n])),tags=[];
 const stepCode=i=>'Adım '+pad(i);
 function tag(s,cx,cy,color,size=8){
  const w=measure(s,size)+6;
  tags.push({s,x:clamp(cx-w/2,rail,width-w),y:cy,w,color,size});
 }
 const track=new Map();
 for(const e of edges){
  const a=local.get(e.a),b=local.get(e.b);
  if(!a&&!b)continue;
  const pen=e.label==='Hayır'?no:e.label==='Evet'?yes:lineColor;
  const forward=index.get(e.a)<index.get(e.b);
  if(!a||!b){
   const d=a||b;
   const sign=(a?forward:!forward)?1:-1;
   const x=d.cx+sign*d.w/2,tip=d.cx+sign*(colWidth/2-3);
   const ends=[[x,d.cy],[tip,d.cy]];
   line(a?ends:ends.reverse(),pen,1,true);
   const offset=(a?1:-1)*(d.h/2+Math.min(space*.42,7));
   tag([e.label,stepCode(index.get(a?e.b:e.a))].filter(Boolean).join(' · '),d.cx,d.cy+offset,pen,6.5);
   continue;
  }
  const route=[];
  if(b.index===a.index+1){
   const mid=(a.bottom+b.top)/2;
   // The wave of the document symbol sits above its bounding box. Start
   // just inside the fill, which is painted over the shaft in every format.
   route.push([a.cx,a.bottom-(a.k===3?5.25:0)]);
   if(a.lane!==b.lane)route.push([a.cx,mid],[b.cx,mid]);
   route.push([b.cx,b.top]);
   if(e.label){
    const dx=b.cx>a.cx?-1:1;
    tag(e.label,a.cx+dx*18,mid,pen,Math.min(9,a.size,(space-1.5)/1.3));
   }
  }else{
   const side=forward?-1:1;
   const key=a.lane+'_'+side;
   const used=track.get(key)||0;track.set(key,used+1);
   const gutter=a.cx+side*(colWidth/2-3-(used%3)*1.8);
   route.push([a.cx+side*a.w/2,a.cy],[gutter,a.cy]);
   if(a.lane===b.lane)route.push([gutter,b.cy],[b.cx+side*b.w/2,b.cy]);
   else{
    const end=forward?b.top:b.bottom;
    const via=end+side*space*.68;
    const fromRight=a.lane>b.lane?1:-1;
    const x=b.cx+fromRight*(colWidth/2-4);
    route.push([gutter,via],[x,via],[x,b.cy],[b.cx+fromRight*b.w/2,b.cy]);
   }
   if(e.label)tag(e.label,a.cx+side*(a.w/2-6),a.cy+(forward?1:-1)*(a.h*.38+2),pen,Math.min(9,a.size));
  }
  line(route,pen,1.3,true);
 }
 for(const d of steps){
  const s=risks?.get(d.id);
  text(pad(d.index),0,d.cy-(s?.count?5:0),rail,7.5,'#675F95');
  if(s?.count){
   const badge=s.grade.code+'·'+s.count;
   shape('roundRect',1,d.cy+.5,rail-2,10.5,s.grade.color);
   text(badge,1,d.cy+5.7,rail-2,Math.min(7.1,20/measure(badge,1)),s.grade.ink);
  }
  const end=d.k===0||d.k===4,decision=d.k===2;
  const kind=end?'pill':decision?'diamond':d.k===3?'document':'roundRect';
  shape(kind,d.left,d.top,d.w,d.h,end?purple:decision?'#FFF2D0':d.k===3?'#E2F5F3':'#EAF0FF',end?purple:decision?'#BC791B':d.k===3?'#348577':'#858AC8',.95);
  center(d.labels,d.left+(decision?d.w*.17:1),d.cy-(d.k===3?2:0),decision?d.w*.66:d.w-2,d.size,d.leading,end?white:decision?'#693C07':navy);
 }
 for(const t of tags){
  shape('rect',t.x,t.y-t.size*.65,t.w,t.size*1.3,white);
  text(t.s,t.x,t.y,t.w,t.size,t.color);
 }
 return {width,height,ops,stepCount:steps.length};
}
