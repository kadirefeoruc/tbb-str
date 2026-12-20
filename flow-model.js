import {enrich} from './fen.js?v=role30';
import {outcomes,outputs,resultNames,metricTitle} from './outcomes.js?v=olcu33';
import {services} from './services.js';
export const categories=['Stratejik','Temel','Destek','Finansal','Operasyonel'];
export const units=['Fen İşleri','Destek Hizmetleri','Park ve Bahçeler','Temizlik İşleri','Mali Hizmetler','İnsan Kaynakları ve Eğitim','Yazı İşleri','Bilgi İşlem','Basın Yayın ve Halkla İlişkiler','Sosyal Yardım İşleri','İmar ve Şehircilik','Emlak ve İstimlak','Kültür ve Sosyal İşler','Ruhsat ve Denetim','Zabıta','Hukuk İşleri'];
export const kinds=['Başlangıç','Faaliyet','Karar','Belge','Bitiş'];
export function measure(m){
 if(m.total==null||m.total===''||!Number.isFinite(+m.total))return '—';
 if(!m.baseUnit)return Number(m.total);
 if(!(Number(m.base)>0))return '—';
 return Number(m.total)/Number(m.base)*(m.unit==='%'?100:1);
}
export function validate(p){
 if(!p.name.trim()||!p.targets.length||!p.units.length)return 'Ad, hedef ve birim seçimini tamamlayın.';
 if(!categories.includes(p.category)||new Set(p.nodes.map(n=>n.id)).size!==p.nodes.length)return 'Kategori veya adım kodu hatalı.';
 const byId=id=>p.nodes.find(n=>n.id===id);
 if(p.edges.some(e=>!byId(e.a)||!byId(e.b)||e.a===e.b||byId(e.b).k===0||byId(e.a).k===4))return 'Bağlantı uçlarını kontrol edin.';
 if(![0,4].every(k=>p.nodes.some(n=>n.k===k)))return 'Başlangıç ve bitiş ekleyin.';
 for(const u of p.units)if(!p.nodes.some(n=>n.unit===u&&n.k===1))return u+' için faaliyet ekleyin.';
 for(const n of p.nodes){
  if(!n.label.trim()||(![0,4].includes(n.k)&&!p.units.includes(n.unit)))return 'Adım adını ve bağlı birimini kontrol edin.';
  const out=p.edges.filter(e=>e.a===n.id);
  if(n.k===2&&(out.length!==2||!['Evet','Hayır'].every(x=>out.some(e=>e.label===x))||new Set(out.map(e=>e.b)).size!==2))return n.label+' için farklı Evet ve Hayır yolları seçin.';
  if(n.k!==4&&!out.length)return n.label+' için çıkış oku ekleyin.';
 }
 for(const reverse of [false,true]){
  const seen=new Set(p.nodes.filter(n=>n.k===(reverse?4:0)).map(n=>n.id));
  for(let i=0;i<p.nodes.length;i++)for(const e of p.edges)if(seen.has(reverse?e.b:e.a))seen.add(reverse?e.a:e.b);
  if(p.nodes.some(n=>!seen.has(n.id)))return 'Her adım başlangıçtan erişilebilir olmalı ve bitişe ulaşabilmeli.';
 }
 const unique=new Set();
 for(const m of p.metrics){
  const key=JSON.stringify([m.step,m.name.trim().toLocaleLowerCase('tr'),+m.year]);
  if(unique.has(key))return 'Aynı faaliyet, gösterge ve yıl iki kez girilemez.';
  unique.add(key);
  if([m.total,m.base].some(v=>!Number.isFinite(+v)||+v<0))return 'Geçerli ve negatif olmayan sayılar girin.';
  if(m.unit!==m.unit.trim()||m.baseUnit!==m.baseUnit.trim())return 'Ölçü birimi başında veya sonunda boşluk kullanmayın.';
  if(m.unit==='%'&&(!m.baseUnit||+m.total>+m.base))return 'Yüzde için payda birimini yazın. Pay, paydayı aşamaz.';
  if(m.base!==''&&!m.baseUnit.trim())return 'İş miktarının birimini belirtin.';
  if(byId(m.step)?.k!==1||!m.name.trim()||!m.unit.trim()||!Number.isInteger(+m.year)||+m.year<2000||+m.year>2100)return 'Ölçüm için faaliyet, gösterge, birim ve yıl girin.';
  if(m.total!==''&&m.baseUnit&&!(+m.base>0))return 'Ortalama için pozitif bir iş miktarı girin.';
 }
 return '';
}
export function examples(){
 return services.map((line,i)=>{
  const [category,goals,name,prep,action,check,question,repair,amountUnit,volume,minutes,hours,quality]=line.split('|');
  const owner=units[Math.floor(i/5)];
  const nodes=['Başla',prep,action,check,question,repair,'Bitir'].map((text,j)=>{
   const [code,task]=text.split(':');
   return {id:j+1,k:[0,1,1,1,2,1,4][j],label:task||code,unit:task?units[+code]:owner,
    x:[100,320,540,760,760,480,760][j],y:[70,70,70,70,235,235,390][j]};
  });
  const edges=[[1,2],[2,3],[3,4],[4,5],[5,7,'Evet'],[5,6,'Hayır'],[6,5]].map(([a,b,label=''])=>({a,b,label}));
  if(i<5)enrich(i,units,nodes,edges);
  const long=+minutes>=120;
  const metric=(type,name,total,unit,base='',baseUnit='',step=3)=>({type,name,total,unit,base,baseUnit,step,year:2026,sample:true});
  const metrics=[
   metric('Girdi',metricTitle(i,'Girdi',name),+hours,'kişi-saat'),
   metric('Çıktı',outputs[i][0],+volume,amountUnit),
   metric('Kalite',metricTitle(i,'Kalite',name),+quality,'%',100,'kontrol'),
   metric('Verimlilik',metricTitle(i,'Verimlilik',name),
     +(+volume*minutes/(long?60:1)).toFixed(6),long?'saat':'dk',+volume,amountUnit)
  ];
  if(i===10)metrics.push(metric('Verimlilik','Çim biçme süresi',12000,'dk',60000,'m²',4));
  const [,percentage]=outcomes[i];
  metrics.push(metric('Sonuç',resultNames[i],+percentage,'%',100,'gözlem'));
  // Preserve the two identifiers used by earlier saved versions.
  const id=i===10?1:i>0&&i<10?i+1:i;
  return {process_id:'20270000-0000-4000-8000-'+String(id).padStart(12,'0'),revision:0,recorded_at:'2026-12-21',
   data:{name,category:categories[+category],targets:goals.split(' ').map(x=>'H'+x),units:[...new Set([owner,...nodes.map(n=>n.unit)])],
    ref:'SÜ-'+String(i+1).padStart(3,'0'),owner,nodes,edges,metrics}};
 });
}

export function latest(versions){
 const index=new Map(examples().map(row=>[row.process_id,row]));
 for(const row of versions){
  const prev=index.get(row.process_id);
  if(!prev||row.revision>prev.revision){
   const data={...row.data};
   // Preserve manually renamed measures and the underlying saved version.
   const n=Number(prev?.data.ref?.slice(3))-1;
   if(outputs[n]){
    const service=services[n].split('|')[2];
    const legacy={'Girdi':'Personel emeği','Sonuç':outcomes[n][0],'Çıktı':n===0?'Asfaltlanan yol':n===10?'Temizlenen alan':service+' · iş miktarı','Kalite':'İlk kontrolde uygunluk oranı','Verimlilik':n===0?'Asfalt serim süresi':n===10?'Park temizlik süresi':service+' süresi'};
    data.metrics=data.metrics.map(m=>m.sample&&m.step===3&&legacy[m.type]===m.name?{...m,name:metricTitle(n,m.type,service)}:m);
   }
   data.ref ||= prev?.data.ref||'SÜ-'+row.process_id.slice(0,8).toUpperCase();
   if(!data.units.includes(data.owner))data.owner=data.units.includes(prev?.data.owner)?prev.data.owner:data.units[0];
   index.set(row.process_id,{...row,data});
  }
 }
 return [...index.values()];
}
