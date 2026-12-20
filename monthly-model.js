import {directory} from './directorates.js?v=olcu33';
import {examples, measure} from './flow-model.js?v=olcu33';
import {goals} from './plan-data.js';
export const areas={plan:'Performans programı',control:'İç kontrol uyum eylemleri',risk:'Risk kontrol eylemleri',process:'Süreç göstergeleri'};
export const labels={draft:'Taslak',submit:'Müdür onayında',approve:'Strateji incelemesinde',return:'İade',accept:'Kesinleşti',publish:'Yayımlandı',ask:'Ek süre talebi',grant:'Ek süre onayı',deny:'Ek süre reddi',assign:'Atama',remove:'Görev sonu',plan:'Dağılım'};
export const modes={sum:'Toplam',percent:'Pay / payda (%)',rate:'Birim başına ortalama',last:'Son değer',progress:'Kümülatif ilerleme (%)'};
export const offices={entry:'Birim performans sorumlusu',director:'Müdür',strategy:'Strateji izleme sorumlusu',president:'Belediye başkanı'};
export const round=v=>Math.round(v*10000)/10000;
const owners=[0,0,0,2,3,3,2,9,12,12,8,10,13,11,4];
const refs=['KFS 10.2','KFS 9.1','KFS 7.3','KFS 11.3','KFS 9.1','KOS 3.4','BİS 15.6','KFS 12.2','BİS 13.3','BİS 15.3','KFS 8.3','KFS 10.2','KFS 7.2','BİS 13.3','KFS 10.1','KFS 11.2'];
export function catalogue(){
 const items=[];
 for(const [i,g] of goals.entries()){
  const mode=g.unit==='%'?'percent':g.unit==='mahalle'||g.unit==='puan'?'last':'sum';
  items.push({code:'PG'+g.code.slice(1)+'.1',unit:owners[i],area:'plan',mode,name:g.kpi,measure:g.unit,lower:g.lower,goals:[g.code],annual:g.annual});
 }
 const rows=examples();
 for(const d of directory){
  const first=rows[d.id*5].data;
  const base={unit:d.id,mode:'progress',measure:'%',example:true,start:'2026-01',end:'2026-12',annual:{2026:100}};
  items.push({...base,code:'IK-'+d.ref,area:'control',name:d.control,condition:refs[d.id]});
  items.push({...base,code:'RK-'+d.ref,area:'risk',name:d.risk,goals:first.targets,process:first.ref,risk:first.name+' faaliyetinde uygunluk eşiğinin altına düşülmesi'});
  for(const [i,k] of d.registered.entries()){
   const p=rows.find(r=>r.data.ref===k.ref).data;
   const m=p.metrics.find(m=>m.type===k.type&&m.step===3);
   items.push({code:'BH-'+d.ref+'-'+(i+1),area:'plan',unit:d.id,name:m.name,proof:k.proof,mode:['percent','rate','sum'][i],
    lower:k.lower,measure:m.unit+(i===1?'/'+m.baseUnit:''),base:m.baseUnit,process:p.ref,goals:p.targets,annual:{2026:k.target}});
  }
 }
 for(const {data:p} of rows){
  for(const [i,m] of p.metrics.entries()){
   const mode=m.unit==='%'?'percent':m.baseUnit?'rate':'sum';
   items.push({code:p.ref+'-'+(i+1),area:'process',unit:directory.find(d=>d.key===p.owner).id,process:p.ref,goals:p.targets,
    name:p.name+' · '+m.name,mode,measure:m.unit+(mode==='rate'?'/'+m.baseUnit:''),base:m.baseUnit,lower:m.type==='Verimlilik',
    reference:measure(m),type:m.type});
  }
 }
 for(const d of directory)for(const k of d.kpis){
  const item=items.find(i=>i.code===k.code);
  item.primary=true;item.proof=k.proof;item.annual={2026:k.target};
  if(item.area==='process')item.name=rows.find(r=>r.data.ref===k.ref).data.metrics.find(m=>m.type===k.type&&m.step===3).name;
 }
 return items;
}
export const baseItems=catalogue();
export function available(item,period){
 return (!item.start||item.start<=period)&&(!item.end||period<=item.end);
}
export function value(mode,v){
 if(v?.amount==null||v.amount===''||!Number.isFinite(+v.amount))return null;
 if(['percent','rate'].includes(mode))return +v.base>0?round(+v.amount/+v.base*(mode==='percent'?100:1)):null;
 return +v.amount;
}
export function deviation(item,v){
 const actual=value(item.mode,v);
 return actual==null||v.target==null||v.target===''?null:round(actual-v.target);
}
export function assessment(item,v){
 const diff=deviation(item,v);
 if(diff===null)return 'Ölçülmedi';
 if(item.mode==='progress'&&+v.amount===100&&item.area==='risk'&&v.after!==''&&v.before!==''&&+v.after>=+v.before)return 'Risk azalmadı';
 if(item.mode==='progress'&&v.effect==='ineffective')return 'Etkisiz';
 return (item.lower?diff<=0:diff>=0)?'Hedefe ulaşıldı':'Hedefin gerisinde';
}
export function validateEntry(item,v,submit){
 if(v.amount===''||v.amount==null||v.target===''||v.target==null||![v.amount,v.target].every(x=>Number.isFinite(+x)&&+x>=0))return 'Hedefi ve gerçekleşmeyi girin. Sıfır geçerli bir değerdir.';
 if(['rate','percent'].includes(item.mode)&&!(+v.base>0))return 'Payda sıfırdan büyük olmalı.';
 if(item.mode==='percent'&&(+v.amount>+v.base||+v.target>100))return 'Oran %100’ü aşamaz.';
 if(item.mode==='progress'&&(+v.amount>100||+v.target>100))return 'İlerleme %0 ile %100 arasında olmalı.';
 if(submit){
  if(deviation(item,v)!==0&&!v.reason?.trim())return 'Sapmanın nedenini yazın.';
  if(item.mode==='progress'&&!v.work?.trim())return 'Yapılan çalışmayı veya neden ilerleme olmadığını yazın.';
  if(item.mode==='progress'&&+v.amount>0&&!v.proof?.trim())return 'Çıktı veya kanıtın referansını girin.';
  if(item.mode==='progress'&&+v.amount===100&&!['effective','partial','ineffective'].includes(v.effect))return 'Tamamlanan eylemin etkinliğini değerlendirin.';
  if(item.area==='risk'&&![v.before,v.after].every(x=>x!==''&&x!=null&&Number.isFinite(+x)&&+x>=0))return 'Önceki ve güncel artık risk puanını girin.';
 }
 return '';
}
export function aggregate(item,entries){
 const byMonth=new Map(entries.filter(e=>['accept','publish'].includes(e.action)).map(e=>[e.period,e]));
 const vals=[...byMonth.values()].sort((a,b)=>a.period.localeCompare(b.period)).map(e=>e.data);
 if(!vals.length)return null;
 if(item.mode==='sum')return round(vals.reduce((s,v)=>s+Number(v.amount),0));
 if(['rate','percent'].includes(item.mode))return value(item.mode,{amount:vals.reduce((s,v)=>s+Number(v.amount),0),base:vals.reduce((s,v)=>s+Number(v.base),0)});
 return +vals.at(-1).amount;
}
export function stateAt(events,period){
 const result=new Map();
 for(const e of events)if(e.period===period)result.set(e.unit+'/'+e.code,e);
 return result;
}
export function totals(items,snapshot){
 let filled=0,submitted=0,review=0,final=0,hit=0,issues=0,returned=0;
 for(const i of items){
  const e=snapshot.get(i.unit+'/'+i.code);
  if(!e)continue;
  filled++;
  if(e.action==='return')returned++;
  if(e.action==='submit')submitted++;
  if(e.action==='approve')review++;
  if(['accept','publish'].includes(e.action)){
   final++;
   if(assessment(i,e.data)==='Hedefe ulaşıldı')hit++;else issues++;
  }
 }
 return {count:items.length,filled,submitted,review,final,hit,issues,returned};
}
// A UTC timestamp for 00.00 in Europe/Istanbul (UTC+3 throughout the pilot).
export function windowFor(period,now,extension,deadline){
 const [y,m]=period.split('-').map(Number);
 const start=Date.UTC(y,m,1,-3),normalEnd=Date.UTC(y,m,6,-3);
 // Online sessions receive the authoritative holiday-adjusted deadline from the database.
 const weekday=new Date(Date.UTC(y,m,5)).getUTCDay();
 const end=deadline?Date.parse(deadline):normalEnd+(weekday===6?2:weekday===0?1:0)*86400000;
 const until=extension?.action==='grant'?Date.parse(extension.at)+86400000:0;
 const open=now>=start&&(now<end||(now>=until-86400000&&now<until));
 return {start,end,extended:end>normalEnd,until,open,state:now<start?'Bekliyor':now<end?'Açık':open?'Ek süre':'Kilitli'};
}
export function planMonths(item,total,kind,indexes=Array.from({length:12},(_,k)=>k)){
 if(item.mode==='progress')return Array.from({length:12},(_,i)=>round(total*indexes.filter(x=>x<=i).length/indexes.length));
 if(item.mode!=='sum')return Array(12).fill(+total);
 const weights=kind==='season'?[2,2,4,8,12,16,16,16,12,8,2,2]:Array(12).fill(1);
 const divisor=indexes.reduce((sum,k)=>sum+weights[k],0);
 const scale=['adet','yapı','mahalle','başvuru','onarım','kişi','dosya'].includes(item.measure)?1:10000;
 let cumulative=0,assigned=0;
 return weights.map((w,i)=>{if(!indexes.includes(i))return 0;cumulative+=w;const amount=Math.round(total*scale*cumulative/divisor);const diff=(amount-assigned)/scale;assigned=amount;return diff});
}
