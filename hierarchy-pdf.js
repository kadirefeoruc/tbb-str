import {pdfDocument} from './flow-export.js?v=route65';
import {measure,fitLines} from './hierarchy-layout.js?v=route65';

const round=x=>Number(x.toFixed(3));
const ink='.12 .18 .31',violet='.29 .25 .6',muted='.32 .38 .49',pale='.93 .94 .99',white='1 1 1';
const rgb=hex=>hex&&hex.slice(1).match(/../g).map(v=>round(parseInt(v,16)/255)).join(' ');
const width=531,left=32,right=left+width;

function outline({kind,x,y,w,h}){
 const X=x+w,Y=y+h;
 if(kind==='diamond')return [['m',x+w/2,y],['l',X,y+h/2],['l',x+w/2,Y],['l',x,y+h/2],['h']];
 if(kind==='document')return [['m',x,y],['l',X,y],['l',X,Y-6],['c',x+.68*w,Y-15,x+.33*w,Y+6,x,Y-4],['h']];
 const r=kind==='pill'?Math.min(w,h)/2:kind==='roundRect'?4:0;
 if(!r)return [['m',x,y],['l',X,y],['l',X,Y],['l',x,Y],['h']];
 const k=r*.552285;
 return [['m',x+r,y],['l',X-r,y],['c',X-r+k,y,X,y+r-k,X,y+r],
  ['l',X,Y-r],['c',X,Y-r+k,X-r+k,Y,X-r,Y],['l',x+r,Y],
  ['c',x+r-k,Y,x,Y-r+k,x,Y-r],['l',x,y+r],['c',x,y+r-k,x+r-k,y,x+r,y],['h']];
}

function diagram({print,trace},panel,top){
 const scale=Math.min(width/panel.width,(768-top)/panel.height);
 const dx=left+(width-panel.width*scale)/2;
 function path(ops,fill,stroke,weight=1){
  trace(ops.map(([cmd,...args])=>[cmd,...args.map((v,i)=>(i%2?top:dx)+scale*v)]),rgb(fill),rgb(stroke),weight*scale);
 }
 for(const op of panel.ops){
  if(op.type==='shape')path(outline(op),op.fill,op.stroke,op.weight);
  if(op.type==='text'){
   const pos=op.x+(op.w-measure(op.text,op.size,op.bold))/2;
   print(op.text,round(dx+scale*pos),round(top+scale*(op.y+op.h/2+.34*op.size)),round(scale*op.size),op.bold,rgb(op.color));
  }
  if(op.type==='line'){
   path(op.points.map((pt,i)=>[i?'l':'m',...pt]),null,op.color,op.weight);
   if(!op.arrow)continue;
   const [x,y]=op.points.at(-1),[a,b]=op.points.at(-2),angle=Math.atan2(y-b,x-a);
   const u=Math.cos(angle),v=Math.sin(angle),size=Math.min(5.2,Math.hypot(y-b,x-a));
   const wing=d=>['l',x-size*(u+d*v),y-size*(v-d*u)];
   path([['m',x,y],wing(.53),wing(-.53),['h']],op.color);
  }
 }
}

// Paginate whole rows before resolving destinations. A shared process has
// a distinct entry for each goal, including its own return link.
function paginate(r){
 const maps=[[]],flows=[];
 let at=103,prev='';
 function row(type,label,w,font,min,extra={}){
  const lines=fitLines(label,w,font,type!=='item');
  return {type,lines,font,h:min+(lines.length-1)*(font+3),...extra};
 }
 function add(entry){maps.at(-1).push({...entry,top:at});at+=entry.h}
 for(const bucket of r.buckets){
  const aim=bucket.aim&&row('aim',bucket.aim,503,11,26);
  const goal=r.view!=='Süreç'&&row('goal',bucket.label,485,10,23);
  let first=true;
  for(const p of bucket.items){
   const entry=row('item',p.name+(p.riskCount!=null?'  ·  '+p.riskCount+' risk':''),390,9.6,18,{p,offset:flows.length});
   let showAim=first&&aim&&prev!==bucket.aim,showGoal=first&&goal;
   const total=entry.h+(showAim?aim.h:0)+(showGoal?goal.h:0);
   if(at+total>772&&maps.at(-1).length){
    maps.push([]);at=103;showAim=aim;showGoal=goal;
   }
   if(showAim)add(aim);
   if(showGoal)add(goal);
   add(entry);
   p.diagrams.forEach((panel,part)=>flows.push({bucket,p,panel,part,back:maps.length-1}));
   first=false;prev=bucket.aim;
  }
 }
 return {maps,flows};
}

// Keep the map/diagram destinations unchanged. Additional risk sheets are
// appended once per process even if the map has several references to it.
function riskAppendix(rows){
 if(!rows)return [];
 const pages=[[]];
 let y=106;
 function next(){pages.push([]);y=106}
 function line(label,text,color=violet){
  const lines=fitLines(text,382,9.5,false);
  let i=0;
  while(i<lines.length){
   if(y+29>766)next();
   const count=Math.min(Math.floor((766-y-10)/13),lines.length-i);
   pages.at(-1).push({y,label:i?'Devam':label,lines:lines.slice(i,i+count),color});
   y+=count*13+10;i+=count;
  }
 }
 if(!rows.length)line('Kapsam','Seçili süreçler için görüntülenebilen onaylı risk yok.');
 rows.forEach((r,i)=>{
  if(y>590)next();
  line('Risk '+(i+1),r.ref+' · '+r.name+' · '+r.goal+' · '+r.unit);
  line('Adım',r.activity+(r.stale?' · Adım değişti, yeniden değerlendirin.':''));
  line('Risk olayı',r.text);
  line('Doğal / kalıntı',(r.natural||'—')+' / '+(r.residual||'—')+' · '+r.grade.code+' · '+r.grade.name+(r.admin?' · İdare planına bağlı':''),r.grade.color);
  line('Mevcut kontroller',r.controls);
  line('Eylem veya gerekçe',r.actions);
  y+=13;
 });
 return pages;
}
export function hierarchyPDF(r){
 const appendix=riskAppendix(r.risks);
 const {maps,flows}=paginate(r),total=maps.length+flows.length+appendix.length;
 return pdfDocument(api=>{
  const {print,rectAt,page,pages,link}=api;
  function end(s,x,y,size,bold=true,color=violet){
   print(s,round(x-measure(s,size,bold)),y,size,bold,color);
  }
  function mast(label){
   rectAt(left,27,width,26,violet);
   print('TBB STR Belediyesi',left+10,44,11,true,white);
   end(label,right-10,44,9,true,white);
  }
  function finish(note,back){
   rectAt(left,784,width,.9,'.8 .81 .91');
   print(note,left,801,8.3,false,muted);
   if(back!=null){
    print('Haritaya dön',378,801,9,true,violet);
    link(371,788,77,20,back);
   }
   end('Sayfa '+(pages.length+1)+' / '+total,right,801,9);
   page();
  }
  for(const rows of maps){
   mast(r.kind);
   print('Hiyerarşi haritası',left,76,17,true,ink);
   const count=r.total+' tekil süreç'+(r.view==='Hedef'?'    ·    '+r.buckets.length+' hedef':'')+(flows.length?'    ·    '+flows.length+' akış sayfası':'');
   end(count,right,75,9.5);
   print(flows.length?'Akış çizimine gitmek için süreç adını veya sayfa numarasını seçin.':'Her süreç bağlı olduğu başlıkların altında yer alır.',left,93,9,false,muted);
   if(flows.length)end('Sayfa',right-10,93,9,true,muted);
   for(const {type,lines,font,h,top,p,offset} of rows){
    const item=type==='item',aim=type==='aim';
    const x=aim?left+10:item?left+85:left+24;
    const y=top+(h-(lines.length-1)*(font+3))/2+font*.34;
    if(item){
     rectAt(left+17,top,1,h,'.79 .8 .91');
     rectAt(left+18,top+h/2,9,.8,'.79 .8 .91');
     print(p.ref,left+33,round(y),9,true,violet);
     rectAt(left+30,top+h-.5,width-30,.5,'.91 .92 .97');
     if(flows.length){
      end(String(maps.length+offset+1),right-10,round(y),9.4);
      link(left+26,top,width-26,h,maps.length+offset);
     }
    }else{
     rectAt(left,top,width,h,aim?violet:pale);
     if(!aim)rectAt(left+16,top+6,3,h-12,violet);
    }
    lines.forEach((s,i)=>print(s,x,round(y+i*(font+3)),font,!item,aim?white:item?ink:violet));
   }
   finish('Rapor tarihi '+r.issued+'    ·    '+r.summary[1][1]);
  }
  for(const {bucket,p,panel,part,back} of flows){
   mast('SÜREÇ AKIŞI    /    '+p.status+(p.diagrams.length>1?'    ·    '+(part+1)+' / '+p.diagrams.length:''));
   let y=60;
   function label(text,size,color){
    for(const line of fitLines(text,width-4,size)){
     print(line,left,y+size,size,true,color);y+=size+4;
    }
   }
   if(bucket.aim)label(bucket.aim,10,violet);
   if(r.view!=='Süreç')label(bucket.label,10,muted);
   y+=3;
   label(p.ref+' · '+p.name,16,ink);
   y+=3;
   label('Süreç sorumlusu · '+p.owner,10,violet);
   label(p.footer,9,muted);
   if(r.risks)label('Adım sütunu · Harf en yüksek kalıntı risk düzeyini, sayı onaylı risk adedini gösterir.',8.5,muted);
   diagram(api,panel,y+8);
   finish(p.footer,back);
  }
  for(const rows of appendix){
   mast('RİSKLER VE KONTROLLER');
   print('Onaylı birim riskleri',left,76,16,true,ink);
   print('Her risk bir kez listelenir. Adım numaraları süreç çizimindeki sırayı gösterir.',left,94,9,false,muted);
   for(const item of rows){
    const {y,label,color,lines}=item;
    rectAt(left,y,width,lines.length*13+9,label.startsWith('Risk ')?pale:'.97 .98 1');
    rectAt(left,y,3,lines.length*13+9,color[0]==='#'?rgb(color):color);
    print(label,left+11,y+15,9.5,true,violet);
    lines.forEach((s,k)=>print(s,left+134,y+15+13*k,9.5,false,ink));
   }
   finish('Rapor tarihi '+r.issued+'    ·    '+r.summary[1][1],0);
  }
 });
}
