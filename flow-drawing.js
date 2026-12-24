const rx=90,ry=60;
export const decisionMinY=ry+6;
function distance(n,dx,dy){
 return n.k===2?Math.abs(dx)/rx+Math.abs(dy)/ry:Math.max(Math.abs(dx)/90,Math.abs(dy)/32);
}
export const contains=(n,x,y)=>distance(n,x-n.x,y-n.y)<=1;
// Clip arrows to the actual border of each symbol.
function port(n,dx,dy){
 const scale=distance(n,dx,dy)||1;
 let x=dx/scale,y=dy/scale;
 if(n.k===3&&y>0){
  // Intersect the ray with the same Bézier wave used to draw the document.
  let lo=0,hi=1;
  for(let i=0;i<16;i++){
   const t=(lo+hi)/2,s=1-t;
   const px=90*s*s*s+120*s*s*t-120*s*t*t-90*t*t*t;
   const py=27*s*s*s+15*s*s*t+150*s*t*t+27*t*t*t;
   if(px*dy>py*dx)lo=t;else hi=t;
   if(i===15&&Math.abs(py*dx/dy)<=90){x=py*dx/dy;y=py}
  }
 }else if((n.k===0||n.k===4)&&Math.abs(x)>58){
  // The two ends of the start and finish pills are semicircles.
  const den=x*x+y*y,a=58*Math.abs(x);
  const t=(a+Math.sqrt(Math.max(0,a*a-den*(58*58-32*32))))/den;
  x*=t;y*=t;
 }
 return [n.x+x,n.y+y];
}
export function draw(canvas,p,selected,display=u=>u){
 const ctx=canvas.getContext('2d');
 canvas.width=Math.max(880,...p.nodes.map(n=>n.x+105));
 canvas.height=Math.max(460,...p.nodes.map(n=>n.y+96));
 ctx.textAlign='center';ctx.font='bold 13px system-ui';ctx.lineWidth=2;ctx.lineJoin='round';
 for(const e of p.edges){
  const a=p.nodes.find(n=>n.id===e.a), b=p.nodes.find(n=>n.id===e.b);
  const dx=b.x-a.x,dy=b.y-a.y;
  const bend=p.edges.some(r=>r.b===e.a&&r.a===e.b)?65:0;
  const length=Math.hypot(dx,dy)||1;
  const X=a.x+dx/2-dy*bend/length,Y=a.y+dy/2+dx*bend/length;
  const [x,y]=port(a,X-a.x,Y-a.y),[u,v]=port(b,X-b.x,Y-b.y);
  ctx.strokeStyle=ctx.fillStyle=e.label==='Hayır'?'#b0432e':e.label?'#00745e':'#42647b';
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.lineTo(u,v);ctx.stroke();
  ctx.save();ctx.translate(u,v);ctx.rotate(Math.atan2(v-Y,u-X));ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-11,5);ctx.lineTo(-11,-5);ctx.fill();ctx.restore();
  if(e.label){
   // Keep the branch name beside its line, without erasing its arrowhead.
   const mx=bend?X:(x+u)/2,my=bend?Y:(y+v)/2;
   const nx=-dy/length,ny=dx/length,offset=24*Math.abs(nx)+12*Math.abs(ny)+4;
   const [lx,ly]=[1,-1].map(sign=>[mx+sign*nx*offset,my+sign*ny*offset]).find(([cx,cy])=>
    cx>23&&cy>11&&cx<canvas.width-23&&cy<canvas.height-11&&
    !p.nodes.some(n=>distance(n,Math.max(0,Math.abs(n.x-cx)-25),Math.max(0,Math.abs(n.y-cy)-13))<=1))||[mx,my];
   ctx.save();ctx.fillStyle='white';ctx.fillRect(lx-23,ly-11,46,22);ctx.restore();ctx.fillText(e.label,lx,ly+4);
  }
 }
 for(const n of p.nodes){
  ctx.save();ctx.translate(n.x,n.y);
  const decision=n.k===2,end=n.k===0||n.k===4,doc=n.k===3;
  ctx.strokeStyle=selected===n?'#1964df':end?'#493F99':decision?'#BC791B':doc?'#348577':'#858AC8';
  ctx.lineWidth=selected===n?4:1.7;
  ctx.fillStyle=end?'#493F99':decision?'#FFF2D0':doc?'#E2F5F3':'#EAF0FF';
  ctx.beginPath();
  if(n.k===2){ctx.moveTo(0,-ry);ctx.lineTo(rx,0);ctx.lineTo(0,ry);ctx.lineTo(-rx,0);ctx.closePath()}
  else if(n.k===3){ctx.moveTo(-90,-32);ctx.lineTo(90,-32);ctx.lineTo(90,27);ctx.bezierCurveTo(40,5,-40,50,-90,27);ctx.closePath()}
  else ctx.roundRect(-90,-32,180,64,n.k===1?5:32);
  ctx.fill();ctx.stroke();ctx.fillStyle=end?'white':decision?'#693C07':'#1E2D4D';
  ctx.font='600 12px system-ui';
  const lines=[''],w=decision?121:161;
  for(const word of n.label.split(/\s+/)){
   const line=lines.at(-1),next=(line+' '+word).trim();
   if(line&&lines.length<3&&(ctx.measureText(next)?.width??next.length*7)>w)lines.push(word);
   else lines[lines.length-1]=next;
  }
  const baseline=end?4:doc?-7:decision?3:-5;
  lines.forEach((t,i)=>ctx.fillText(t,0,baseline+13*(i-(lines.length-1)/2),decision?(lines.length===3&&i!==1?111:126):w));
  if(!end&&!decision){ctx.font='11px system-ui';ctx.fillStyle='#30566c';ctx.fillText(display(n.unit),0,doc?17:24,160)}
  ctx.restore();
 }
}
