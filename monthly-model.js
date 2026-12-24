import {directory} from './directorates.js?v=route65';
import {examples, measure} from './flow-model.js?v=route65';
import {goals} from './plan-data.js';
export const areas={plan:'Performans programı',control:'İç kontrol uyum eylemleri',risk:'Risk kontrol eylemleri',process:'Süreç göstergeleri'};
// Budget lines are institution-defined, not part of the historical 496-item catalogue.
export const trackingAreas={...areas,budget:'Bütçe gerçekleşmeleri'};
export const frequencies={month:'Aylık',quarter:'Üç aylık',half:'Altı aylık',year:'Yıllık'};
const cadence={month:1,quarter:3,half:6,year:12};
export function dueMonth(period,frequency='month'){
 return /^202[5-9]-(0[1-9]|1[0-2])$/.test(period)&&Number(period.slice(-2))%cadence[frequency]===0;
}
export function planningIndexes(item,year,frequency='month'){
 return Array.from({length:12},(_,k)=>k).filter(index=>{
  const period=year+'-'+String(index+1).padStart(2,'0');
  return available(item,period)&&dueMonth(period,frequency);
 });
}
export const labels={draft:'Taslak',submit:'Müdür onayında',approve:'Strateji incelemesinde',return:'İade',accept:'Kesinleşti',publish:'Yayımlandı',ask:'Ek süre talebi',grant:'Ek süre onayı',deny:'Ek süre reddi',assign:'Atama',remove:'Görev sonu',plan:'Dağılım'};
export const modes={sum:'Toplam',percent:'Pay / payda (%)',rate:'Birim başına ortalama',last:'Son değer',progress:'Kümülatif ilerleme (%)'};
export const offices={entry:'Birim performans sorumlusu',director:'Müdür',strategy:'Strateji izleme sorumlusu',president:'Üst yönetici (Belediye Başkanı)',finance:'Mali Hizmetler bütçe sorumlusu'};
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
// The 48 registered departmental measures also exist under their source processes.
// Historical references never depend on user-editable labels or titles.
const aliases=new Map([
 ['BH-MD-01-3','PG1.3.1'],['BH-MD-03-3','PG2.3.1'],['BH-MD-04-1','PG2.1.1'],
 ['BH-MD-10-1','PG3.1.1'],['BH-MD-12-1','PG4.3.1']
]);
for(const i of baseItems.filter(i=>i.code.startsWith('BH-MD-'))){
 const slot=Number(i.code.slice(-1)),step=i.process==='SÜ-011'?6:[5,4,2][slot-1];
 aliases.set(i.process+'-'+step,aliases.get(i.code)||i.code);
}
export const canonicalCode=code=>aliases.get(code)||code;
export const canonicalFactor=code=>['BH-MD-01-3','SÜ-003-2'].includes(code)?1000:1;
export const displayArea=item=>item.area==='process'&&(item.primary||aliases.has(item.code))?'plan':item.area;
export const inputDuty=item=>item.area==='budget'?'finance':'entry';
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
 if(item.area==='budget')return diff===0?'Harcamalar plana uygun':diff<0?'Planlanan tutarın altında':'Planlanan tutarın üzerinde';
 if(item.mode==='progress'&&+v.amount===100&&item.area==='risk'&&v.after!==''&&v.before!==''&&+v.after>=+v.before)return 'Risk azalmadı';
 if(item.mode==='progress'&&v.effect==='ineffective')return 'Etkisiz';
 return (item.lower?diff<=0:diff>=0)?'Hedefe ulaşıldı':'Hedefin gerisinde';
}
export function validateEntry(item,v,submit){
 if(v.amount===''||v.amount==null||v.target===''||v.target==null||![v.amount,v.target].every(x=>Number.isFinite(+x)&&+x>=0))return 'Hedefi ve gerçekleşmeyi girin. Sıfır geçerli bir değerdir.';
 if(item.area==='budget'&&+v.amount!==Number(Number(v.amount).toFixed(2)))return 'Harcama en çok iki ondalık basamak içerebilir.';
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
   if(i.area==='budget'){if(deviation(i,e.data)!==0)issues++}
   else if(assessment(i,e.data)==='Hedefe ulaşıldı')hit++;else issues++;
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
 const scale=item.area==='budget'?100:['adet','yapı','mahalle','başvuru','onarım','kişi','dosya'].includes(item.measure)?1:10000;
 let cumulative=0,assigned=0;
 return weights.map((w,i)=>{if(!indexes.includes(i))return 0;cumulative+=w;const amount=Math.round(total*scale*cumulative/divisor);const diff=(amount-assigned)/scale;assigned=amount;return diff});
}
// Keep one input route per measure. Existing plans and observations continue
// using their original key, including any previously entered departmental units.
export function inputItems(items,events=[],year){
 const used=new Set(events.filter(e=>e.period?.slice(0,4)===String(year)&&!['assign','remove','new'].includes(e.action)).map(e=>e.code));
 const groups=new Map();
 for(const item of items){
  const key=canonicalCode(item.code);
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push(item);
 }
 return [...groups].map(([key,group])=>{
  const main=group.find(i=>i.code===key)||group[0];
  const item=used.has(key)?main:group.find(i=>used.has(i.code))||main;
  const unitIndicator=group.find(i=>i.primary);
  return {...item,area:displayArea(item),primary:!!unitIndicator,aliases:group.filter(i=>i!==item).map(i=>i.code),
   process:item.process||unitIndicator?.process,proof:item.proof||unitIndicator?.proof};
 });
}
export function canEnter(item,event,plan,period,access,open){
 return open&&access&&available(item,period)&&dueMonth(period,plan?.frequency)&&
  Number.isFinite(plan?.values?.[+period.slice(-2)-1])&&(!event||['draft','return'].includes(event.action));
}
export function timeLeft(end,now){
 const s=Math.max(0,Math.ceil((end-now)/1000));
 return [Math.floor(s/3600),Math.floor(s/60)%60,s%60].map(n=>String(n).padStart(2,'0')).join(':');
}
export function reportPeriods(period,span){
 const last=Number(period.slice(5));
 const start=span==='q'?Math.floor((last-1)/3)*3+1:span==='h'?Math.floor((last-1)/6)*6+1:
  span==='y'?1:Math.max(1,last-Number(span)+1);
 return Array.from({length:last-start+1},(_,i)=>period.slice(0,5)+String(start+i).padStart(2,'0'));
}
export function budgetLocks(item,year,plan,events,deadlines,now){
 if(item.area!=='budget'||!plan)return [];
 return planningIndexes(item,year).filter(index=>{
  const period=year+'-'+String(index+1).padStart(2,'0');
  const deadline=Date.parse(deadlines?.[period]);
  return !Number.isFinite(deadline)||now>=deadline||events.some(e=>e.unit===item.unit&&e.code===item.code&&
    e.period===period&&!['new','plan'].includes(e.action));
 });
}
export function revisedDistribution(item,total,kind,indexes,locked,previous){
 const open=indexes.filter(n=>!locked.includes(n));
 const reserved=locked.reduce((sum,n)=>sum+Number(previous[n]),0);
 const remaining=round(total-reserved);
 if(!open.length||remaining<0)return null;
 const parts=planMonths(item,remaining,kind,open);
 for(const k of locked)parts[k]=previous[k];
 return parts;
}
