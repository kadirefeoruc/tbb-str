// Clip arrows to the actual border of each symbol.
function port(n,dx,dy){
 const scale=n.k===2?Math.max(-dy/104+Math.abs(dx)/60,dy/52):Math.max(Math.abs(dx)/90,Math.abs(dy)/32);
 return [n.x+dx/(scale||1),n.y+dy/(scale||1)];
}
export function draw(canvas,p,selected,display=u=>u){
 const ctx=canvas.getContext('2d');
 canvas.width=Math.max(880,...p.nodes.map(n=>n.x+105));
 canvas.height=Math.max(460,...p.nodes.map(n=>n.y+96));
 ctx.textAlign='center';ctx.font='bold 13px system-ui';ctx.lineWidth=2;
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
  if(e.label){ctx.save();ctx.fillStyle='white';ctx.fillRect(X-23,Y-11,46,22);ctx.restore();ctx.fillText(e.label,X,Y+4)}
 }
 for(const n of p.nodes){
  ctx.save();ctx.translate(n.x,n.y);
  ctx.strokeStyle=selected===n?'#1964df':'#146c69';
  ctx.lineWidth=selected===n?4:1.7;
  ctx.fillStyle=n.k===2?'#fff0ca':n.k===1?'#e5f6f2':'#eaf0fb';
  ctx.beginPath();
  if(n.k===2){ctx.moveTo(0,-103.8846);ctx.lineTo(90,52);ctx.lineTo(-90,52);ctx.closePath()}
  else if(n.k===3){ctx.moveTo(-90,-32);ctx.lineTo(90,-32);ctx.lineTo(90,27);ctx.bezierCurveTo(40,5,-40,50,-90,27);ctx.closePath()}
  else ctx.roundRect(-90,-32,180,64,n.k===1?5:32);
  ctx.fill();ctx.stroke();ctx.fillStyle='#143749';
  ctx.fillText(n.label,0,n.k===2?12:[0,4].includes(n.k)?4:-4,n.k===2?108:168);
  if(n.k!==0&&n.k!==4){ctx.font='12px system-ui';ctx.fillText(display(n.unit),0,n.k===2?35:15,n.k===2?132:164)}
  ctx.restore();
 }
}
