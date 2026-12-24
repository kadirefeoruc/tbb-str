import {insightModel,levels,ranges,colors,num,percent,band} from './risk-insights-model.js?v=risk55';
import {pdfDocument,wrap} from './flow-export.js?v=route66';
import {excel} from './risk-insights-xlsx.js?v=risk55';

const mark='TBB STR Belediyesi';
const stamp=m=>[mark,m.space,m.asOf].filter(Boolean).join(' · ');
const sourceNames=a=>a.refs.join(', ');
const assessment=r=>[r.ref,r.name,r.goal,r.unit,r.natural?.n??'—',r.residual?.n??'—'];
function sections(m){
 const part=(title,headers,widths,rows)=>({title,headers,widths,rows});
 return [
  part('Öncelikli riskler',['No','Risk','Hedef','Müdürlük','Doğal','Kalıntı'],[8,36,15,23,9,9],m.critical.map(assessment)),
  part('Stratejik hedefler',['Kod','Hedef','Risk','Gösterge',m.year+' hedefi','Gerçekleşen'],[10,23,8,34,12,13],m.affected),
  part('Eylem planı',['Risk','Eylem','Sorumlu','İş birliği','Çıktı','Gösterge','Bitiş'],[9,24,15,14,13,14,11],m.acts.map(a=>[sourceNames(a),a.text,a.owner,a.partners.join(', '),a.output,a.indicator,a.due])),
  part('Eylem izleme',['Risk','Eylem','Durum','İlerleme (%)','Etkinlik','İnceleme'],[9,36,15,11,14,15],m.acts.map(a=>[sourceNames(a),a.text,a.state,a.progress,a.effectLabel,a.review?'Risk azalmadı':a.late?'Süre doldu':'—'])),
  part('Aylık puanlar',['Dönem','Önceki ortalama','Güncel ortalama','Eylem sayısı'],[25,25,25,25],m.trend),
  part('Risk kayıtları',['No','Risk','Hedef','Müdürlük','Doğal','Kalıntı'],[8,36,15,23,9,9],m.risks.map(assessment)),
  part('Risk değerlendirmeleri',['No','Doğal olasılık','Doğal etki','Kalıntı olasılık','Kalıntı etki','Kategori','Risk cevabı','Mevcut kontrol etkinliği'],[7,10,10,10,10,17,17,19],
   m.risks.map(r=>[r.ref,r.natural?.p,r.natural?.s,r.residual?.p,r.residual?.s,r.category,r.response,r.raw.data.controlEffect])),
  part('Neden ve kontroller',['No','Süreç ve faaliyet','Neden','Hedefe etkisi','Kontroller ve kanıtları'],[7,22,21,23,27],
   m.risks.map(r=>[r.ref,[...r.processes,r.activity].join(' · '),r.cause,r.impact,r.controls])),
  part('Aylık gerçekleşmeler',['Dönem','Eylem','İlerleme (%)','Önceki puan','Güncel puan','Kanıt referansı'],[12,32,12,12,12,20],
   m.acts.flatMap(a=>a.log.map(v=>[v.period,a.text,v.amount,v.before,v.after,v.proof])))
 ];
}

const rgb=c=>c.slice(1).match(/../g).map(v=>(parseInt(v,16)/255).toFixed(3)).join(' ');
const violet=rgb('#5146a6'),navy=rgb('#172e54'),pale=rgb('#edf1fc'),white='1 1 1';
function pdf(m){
 return pdfDocument(({print,rectAt,page,pages,trace})=>{
  let y;
  function start(){
   rectAt(30,28,535,28,navy);print(stamp(m),40,46,10,true,white);
   y=78;
   for(const line of wrap(m.title,530,15)){print(line,30,y,15,true,navy);y+=19}
   y+=5;
  }
  function finish(){
   rectAt(30,785,535,1,pale);
   print('Risk kontrol eylem planı   /   '+m.asOf,30,802,9,false,violet);
   print('Sayfa '+(pages.length+1),499,802,9,true,violet);page();
  }
  function space(n){
   if(y+n>765){finish();start();return true}
   return false;
  }
  function title(s){
   print(s,30,y+13,12,true,violet);y+=24;
  }
  function chart(){
   const total=m.residual.total;
   let offset=-Math.PI/2;
   if(!total)return;
   const point=(r,angle)=>[440+r*Math.cos(angle),y+69+r*Math.sin(angle)];
   m.residual.counts.forEach((count,i)=>{
    if(!count)return;
    const sweep=count*2*Math.PI/total,n=Math.ceil(sweep*24);
    const path=[['m',...point(58,offset)]];
    for(let j=1;j<=n;j++)path.push(['l',...point(58,offset+j*sweep/n)]);
    for(let j=n;j>=0;j--)path.push(['l',...point(41,offset+j*sweep/n)]);
    trace(path,rgb(colors[i]));offset+=sweep;
   });
   print(String(total),440-String(total).length*4.5,y+70,16,true,violet);
   print('Kalıntı risk',418,y+84,9);
  }
  function matrix(label,dist){
   space(164);title(label);
   const w=75,axes=['Olasılık / Etki','1','2','3','4','5'];
   rectAt(30,y,535,20,navy);
   axes.forEach((v,j)=>print(v,j?30+160+(j-.5)*w-3:40,y+14,9,true,white));y+=21;
   dist.matrix.forEach((row,i)=>{
    rectAt(30,y,159,21,navy);print((5-i)+' · '+['Neredeyse kesin','Yüksek','Olası','Zayıf','Çok zayıf'][i],40,y+15,9,true,white);
    row.forEach((a,j)=>{
     const tone=band((5-i)*(j+1)),x=190+j*w;
     rectAt(x,y,w-1,21,rgb(colors[tone]));print(a.length?String(a.length):'–',x+32,y+15,10,true,tone<2?white:navy);
    });y+=22;
   });
   y+=9;
  }
  start();
  for(const line of wrap(m.summary,530,10)){print(line,30,y+11,10);y+=14}
  y+=10;
  if(!m.risks.length){finish();return}
  title('Risk dağılımı');chart();
  rectAt(30,y,303,20,navy);
  ['Düzey','Doğal','Kalıntı','Kalıntı payı'].forEach((s,i)=>print(s,[38,165,217,265][i],y+14,9,true,white));
  y+=21;
  levels.forEach((label,i)=>{
   rectAt(30,y,303,21,pale);rectAt(30,y,5,21,rgb(colors[i]));
   print(label+'  ('+ranges[i]+')',40,y+14,9,true);
   print(String(m.natural.counts[i]),172,y+14,10);
   print(String(m.residual.counts[i]),224,y+14,10);
   print(percent(m.residual.counts[i],m.residual.total),272,y+14,10);y+=22;
  });
  y+=12;matrix('Kalıntı risk matrisi',m.residual);matrix('Doğal risk matrisi',m.natural);
  for(const line of wrap('Aynı risk ilişkili her hedef, süreç veya birimde gösterilebilir. Genel toplamda bir kez sayılır. Aylık ortalamalar yalnızca önceki ve güncel puanı birlikte kaydedilen eylemlere aittir.',530,9)){
   space(15);print(line,31,y+10,9,false,navy);y+=13;
  }
  for(const [heading,pairs] of m.dimensions){
   if(!pairs.length)continue;
   space(56);title(heading);
   const max=Math.max(1,...pairs.map(([,n])=>n));
   for(const [name,n] of pairs){
    const lines=wrap(name,273,9);
    const height=lines.length*11+8;
    if(space(height))title(heading+' (devam)');
    lines.forEach((line,i)=>print(line,32,y+12+i*11,9));
    rectAt(314,y+5,199,8,pale);rectAt(314,y+5,199*n/max,8,violet);
    print(String(n),524,y+12,9,true,navy);y+=height;
   }
   y+=8;
  }
  for(const s of sections(m)){
   if(!s.rows.length)continue;
   const widths=s.widths.map(w=>w*5.35);
   function layout(row){return row.map((v,j)=>wrap(typeof v==='number'?num(v):v??'—',widths[j]-9,8.5))}
   function draw(cols,start,n,head,shade){
    const h=n*11+9;
    rectAt(30,y,535,h-1,head?navy:shade?pale:white);
    let x=34;
    cols.forEach((lines,j)=>{
     lines.slice(start,start+n).forEach((v,i)=>print(v,x,y+12+i*11,8.5,head,head?white:navy));
     x+=widths[j];
    });y+=h;
   }
   function header(continued){
    title(s.title+(continued?' (devam)':''));
    const heads=layout(s.headers);draw(heads,0,Math.max(...heads.map(c=>c.length)),true);
   }
   space(97);header(false);
   for(const [i,row] of s.rows.entries()){
    const cols=layout(row),n=Math.max(...cols.map(col=>col.length));let from=0;
    while(from<n){
     if(space(Math.min(n-from,12)*11+10))header(true);
     const take=Math.min(n-from,Math.floor((765-y-9)/11));
     draw(cols,from,take,false,i%2===0);from+=take;
    }
   }
   y+=11;
  }
  finish();
 });
}

export function riskReportFile(format,opts){
 const m=insightModel(opts);
 if(format==='pdf')return pdf(m);
 if(format==='xlsx')return excel(m,stamp(m),sections(m));
 throw Error('Rapor biçimi desteklenmiyor.');
}
export function exportRiskReport(format,opts){
 const blob=riskReportFile(format,opts);
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);
 a.download='TBB-STR-'+(opts.scope==='admin'?'Idare':'Birim')+'-Risk-Kontrol-Eylem-Plani.'+format;
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
