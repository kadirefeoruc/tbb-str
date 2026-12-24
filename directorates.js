import {outputs} from './outcomes.js?v=route66';
import {goals} from './plan-data.js?v=plan69';
import {teams,mission,duty} from './fen.js?v=route65';
import {units,examples} from './flow-model.js?v=route66';

// Deputy, appropriation (million TL), subunits, lead position, sensitive task,
// evidence, programme activities, unit performance thresholds (first review).
const catalogue = `
0|940|Yol Bakım / Etüt ve Proje|İnşaat mühendisi|Saha kabulü ile hakediş onayını farklı görevlilere verin.|İlk bildirimi, depo çıkışını ve saha kabul saatini karşılaştırın. B-18, B-19|Yol ve kaldırım yenileme / Engelsiz ulaşım / Altyapı bakım planlaması|95 85 92
1|420|Satın Alma / Depo ve Filo|Satın alma uzmanı|Teklif değerlendirme ile teslim alma görevlerini ayırın.|Stok programındaki limit aşımı ve ek onay kayıtlarını inceleyin. B-30|Tedarik ve depo yönetimi / Filo ve lojistik desteği / Yakıt izleme|90 95 92
0|390|Yeşil Alan / Park Donatıları|Peyzaj mimarı|Depo çıkışını imzalı teslim belgesiyle eşleştirin.|İş bitim fotoğrafı ve park deposundaki armatür fişlerini karşılaştırın. B-20, B-30|Park bakım hizmetleri / Yeşil alan ve ağaçlandırma / Park aydınlatma|95 90 90
0|650|Kent Temizliği / Geri Kazanım|Çevre mühendisi|Araç hareketiyle işin tamamlandığı saati ayrı ayrı doğrulayın.|Gece vardiyası devri ve elle temizlenen sokak kayıtlarını inceleyin. B-20|Sokak temizliği / Atık yönetimi ve hijyen / Vardiya koordinasyonu|92 95 96
1|330|Bütçe ve Performans / Muhasebe|Mali hizmetler uzmanı|Banka hesap değişikliklerinde ikinci kişi onayını arayın.|Bütçe ekranı ile sözleşmeye bağlanan tutarları karşılaştırın. B-08, B-29|Gelir ve ödenek takibi / İade işlemleri / Stratejik yönetim ve iç kontrol|94 90 95
1|180|Özlük / Eğitim ve Gelişim|İnsan kaynakları uzmanı|Atama gerekçesi ile yeterlik belgesini ayrı kontrollerden geçirin.|Görev çizelgesi, eğitim ve performans görüşmesi kayıtlarını inceleyin. B-04–06|Personel eğitimi / Görevlendirme ve iş gücü planı|90 95 85
1|75|Evrak ve Arşiv / Meclis İşleri|Arşiv görevlisi|Asıl belge çıkışlarını zimmet ve iade kaydıyla izleyin.|EBYS kutu numaralarını fiziksel eklerle eşleştirin. B-24|Belge yönetimi / Karar ve tebligat işlemleri|95 90 99
1|190|Altyapı ve Güvenlik / Uygulama|Sistem uzmanı|Erişim yetkisi tanımını onaydan ve kontrolden ayırın.|Yedekleme sonucu ile gerçek geri dönüş süresini karşılaştırın. B-23|Bilgi güvenliği / Dijital hizmet geliştirme|95 95 90
2|105|Çağrı Merkezi / Kurumsal İletişim|İletişim uzmanı|Kapanış bildirimini doğrulanmış hizmet sonucuna bağlayın.|Aynı konumdaki kayıtları ilk başvuru saatiyle birlikte inceleyin. B-17–19|Başvuru ve bildirim / Mahalle katılımı ve iletişim|90 95 92
2|450|Sosyal İnceleme / Yardım Dağıtımı|Sosyal çalışmacı|Gelir kayıtlarını yalnızca yetkili komisyon üyeleriyle paylaşın.|Karar gerekçelerini ve ortak klasör yetkilerini inceleyin. B-21|Sosyal inceleme / Ayni ve nakdi destek / İtirazların incelenmesi|90 94 96
0|230|Planlama / Yapı Kontrol|Şehir plancısı|Onaylı proje sürümünün sonradan değiştirilmesini engelleyin.|Yeni ve eski yapı dosyalarında son onaylı projeyi arayın. B-31|Yapı denetimi ve ruhsat / Arşiv ve planlama / Kaçak yapı takibi|90 88 90
1|255|Kiralama / Taşınmaz Yönetimi|Taşınmaz uzmanı|Sözleşme vadesi ve tahakkuku bağımsız olarak kontrol edin.|Vekâlet listesi ile kira bitiş tarihlerini karşılaştırın. B-14|Kiralama ve bedel tespiti / Taşınmaz portföyü ve mutabakat|85 90 95
2|245|Etkinlik / Kültür Merkezleri|Etkinlik koordinatörü|İade kaydını banka dekontuyla doğrulayın.|S-117 dosyasındaki iade talebi ile banka kaydını karşılaştırın. B-34|Kültür etkinlikleri / Salon tahsis ve iade / Atölye ve tesis hizmetleri|92 93 95
0|85|Başvuru / İşyeri Denetim|Ruhsat uzmanı|Ruhsat onayı öncesi iş yeri numarasını doğrulayın.|Düzeltme süresi dolan dosyaları zabıta listesiyle eşleştirin. B-22|Ruhsatlandırma / İzleme ve bildirim|90 90 92
2|185|Denetim / Saha Ekipleri|Zabıta memuru|İlk tespiti ve yeniden denetimi ayrı tutanaklarla belgeleyin.|İş yeri kodu farklı olan tutanakları inceleyin. B-22|İş yeri ve işgal denetimi / Kamusal alan düzeni|90 90 95
1|70|Dava ve İcra / Danışmanlık|Avukat|Süre hesabını ikinci bir avukata doğrulatın.|İzin dönemindeki ikinci kontrol imzalarını inceleyin. B-33|Dava ve sözleşme takibi / İcra ve hukuki görüş|95 92 90
`.trim().split('\n');
export const deputies=['Teknik hizmetler','Mali ve idari hizmetler','Sosyal hizmetler ve kent düzeni'];
export const directory=catalogue.map((line,i)=>{
 const [branch,budget,teams,role,sensitive,evidence,activities,thresholds]=line.split('|');
 return {id:i,key:units[i],ref:'MD-'+String(i+1).padStart(2,'0'),name:units[i],branch:+branch,
 budget:+budget*1000000,spent:[928,320,280,495,250,135,56,138,72,350,170,184,190,63,154,55][i]*1000000,teams,role,sensitive,evidence,
 activities:activities.split(' / '),thresholds:thresholds.split(' ').map(Number)};
});
const seeds=examples();
for(const d of directory){
 const processes=seeds.slice(d.id*5,d.id*5+5).map(r=>r.data);
 d.mission=processes.map(p=>p.name).join(', ')+ ' hizmetlerini planlamak, yürütmek ve hizmet sonuçlarını izlemek.';
 d.duty=processes.map(p=>p.nodes.find(n=>n.id===3).label).join(' • ');
 if(!d.id)Object.assign(d,{teams:teams.map(t=>t[0]).join(' / '),mission,duty,recorded_at:'2026-12-20'});
 d.control='Aylık örneklemde '+processes[0].name.toLocaleLowerCase('tr')+' için işlem ve onay kayıtlarını karşılaştır. '+d.sensitive;
 d.risk='İlk kontrolde uygunluk oranı %'+d.thresholds[0]+' altına düşerse '+processes[0].nodes.find(n=>n.id===6).label.toLocaleLowerCase('tr')+' adımını uygula ve tekrar kontrol et.';
}

// 2026 programme targets. Measured values are read from the linked process.
const workload=[
 [80,4000],[8,400],[120,9000],[45,13500],[70,100],[180,95],[25,230],
 [10,1500],[3,32],[65,8500],[150,2600],[180,1050],[22,30],[20,900],[25,5000],[120,150]
];
// Keep the registered BH codes and their storage modes intact. A selected process
// measure uses its existing monthly code, even when it is a main programme KPI.
const strategic={'SÜ-003': ['H1.3',1000],'SÜ-013':['H2.3',1],'SÜ-016':['H2.1',1],'SÜ-046':['H3.1',1],'SÜ-056':['H4.3',1]};
const selected={
 0:[[1,'Çıktı',28],[2,'Çıktı',4000],null],
 4:[null,null,[23,'Sonuç',95]],
 5:[null,[27,'Çıktı',240],[28,'Sonuç',95]],
 12:[null,null,[63,'Sonuç',95]],
 15:[null,null,[78,'Sonuç',80]]
};
for(const d of directory){
 const [minutes,output]=workload[d.id];
 const targets=[d.thresholds[0],minutes,output];
 d.registered=['Sonuç','Verimlilik','Çıktı'].map((type,i)=>{
  const r=seeds[d.id*5+i];
  const metric=r.data.metrics.find(m=>m.type===type);
  const factor=type==='Verimlilik'&&metric.unit==='saat'?60:1;
  const link=strategic[r.data.ref];
  const target=link?goals.find(g=>g.code===link[0]).indicators.find(m=>m.code.endsWith(".1")).annual[2026]*link[1]:targets[i]/factor;
  return {ref:r.data.ref,type,target,lower:i===1,unit:metric.unit,baseUnit:metric.baseUnit,code:'BH-'+d.ref+'-'+(i+1),proof:outputs[d.id*5+i][1]};
 });
 d.kpis=d.registered.map((k,i)=>{
  const spec=selected[d.id]?.[i];
  if(!spec)return k;
  const [n,type,target]=spec,p=seeds[n-1].data;
  const index=p.metrics.findIndex(m=>m.type===type&&m.step===3);
  const m=p.metrics[index];
  return {ref:p.ref,type,target,lower:false,unit:m.unit,baseUnit:m.baseUnit,code:p.ref+'-'+(index+1),proof:outputs[n-1][1]};
 });
}

// Illustrative 2026 accounting split. Each directorate's envelope is used once.
// Link the budget to the 2026 baseline, independent of future process revisions.
const shares=[
 [42,25,21,7,5],[45,12,25,8,10],[24,14,40,15,7],[46,28,10,11,5],
 [24,30,8,18,20],[22,24,14,30,10],[35,24,15,16,10],[26,17,16,25,16],
 [37,17,15,19,12],[12,14,28,42,4],[26,22,12,25,15],[24,12,12,40,12],
 [47,10,5,28,10],[32,22,21,10,15],[26,18,24,16,16],[26,18,23,22,11]
];
export function allocation(dirs){
 const map=new Map();
 for(const d of dirs){
  let cash=0,spent=0;
  for(const [i,weight] of shares[d.id].entries()){
   const p=seeds[d.id*5+i].data;
   const code=p.targets[0];
   const row=map.get(code)||{code,budget:0,spent:0};
   const amount=i===4?Math.round(d.budget*100)-cash:Math.round(d.budget*weight);
   const cost=i===4?Math.round(d.spent*100)-spent:Math.round(d.spent*weight);
   cash+=amount;spent+=cost;row.budget+=amount;row.spent+=cost;
   map.set(code,row);
  }
 }
 return [...map.values()].sort((a,b)=>a.code.localeCompare(b.code)).map(r=>({...r,budget:r.budget/100,spent:r.spent/100}));
}
