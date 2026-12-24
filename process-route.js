const roles=['İnşaat teknikeri','Satın alma uzmanı','Peyzaj teknikeri','Temizlik ekip sorumlusu','Mali hizmetler uzmanı','İnsan kaynakları uzmanı','Yazı işleri görevlisi','Sistem uzmanı','İletişim uzmanı','Sosyal çalışmacı','Şehir plancısı','Taşınmaz uzmanı','Etkinlik koordinatörü','Ruhsat uzmanı','Zabıta memuru','Avukat'];
const operators=[
 'Yol bakım formeni','Kaldırım ekibi','Uygulama ekibi','Altyapı ekibi','Etüt ve proje şefi',
 'Satın alma görevlisi','Taşınır kayıt yetkilisi','Filo bakım ekibi','Teknik ekip','Filo sorumlusu',
 'Park bakım ekibi','Bakım teknisyeni','Peyzaj uygulama ekibi','Ağaç bakım ekibi','Elektrik teknisyeni',
 'Temizlik ekibi','Geri kazanım ekibi','Konteyner bakım ekibi','Pazar temizliği ekibi','Toplama ekibi',
 'Gelir servisi görevlisi','Bütçe uzmanı','Muhasebe birimi','Performans uzmanı','İç kontrol koordinatörü',
 'Özlük görevlisi','Eğitim sorumlusu','Özlük görevlisi','İş gücü planlama uzmanı','İnsan kaynakları uzmanı',
 'Evrak kayıt görevlisi','Arşiv görevlisi','Meclis kalemi','Tebligat görevlisi','Yazı işleri sorumlusu',
 'Sistem yöneticisi','Yetki yöneticisi','Uygulama uzmanı','Destek uzmanı','Proje yöneticisi',
 'Çağrı merkezi görevlisi','İletişim uzmanı','Katılım koordinatörü','Basın görevlisi','Araştırma uzmanı',
 'Sosyal yardım komisyonu','Sosyal çalışmacı','Dağıtım ekibi','Sosyal yardım görevlisi','İtiraz inceleme birimi',
 'Kontrol mühendisi','Ruhsat inceleme ekibi','Teknik arşiv görevlisi','Şehir plancısı','Yapı kontrol ekibi',
 'Kiralama sorumlusu','İhale hazırlık ekibi','Taşınmaz uzmanı','Emlak uzmanı','Teslim ekibi',
 'Etkinlik ekibi','Tahsis görevlisi','Rezervasyon görevlisi','Atölye yürütücüsü','Tesis sorumlusu',
 'Ruhsat uzmanı','Denetim koordinatörü','Ruhsat denetim ekibi','Ruhsat uzmanı','Ruhsat uzmanı',
 'Zabıta ekibi','Zabıta ekibi','Pazar denetim ekibi','Çevre zabıtası','Zabıta ekibi',
 'Dava vekili','Hukuk müşaviri','Takip avukatı','Dava vekili','Avukat'];
const reviewers=['Kontrol mühendisi','Kontrol görevlisi','Peyzaj mimarı','Temizlik şefi','Mali kontrol görevlisi','Özlük şefi','Yazı işleri şefi','Bilgi güvenliği sorumlusu','İletişim koordinatörü','İnceleme sorumlusu','Teknik kontrol sorumlusu','Emlak şefi','Kültür hizmetleri şefi','Ruhsat şefi','Zabıta amiri','İkinci avukat'];
const handoffs=[
 [[1,'Malzemeyi iş emriyle sahaya sevk et','Depo görevlisi','Sevk ve teslim fişi'],[2,'Yol kenarını temizle ve dalları buda','Saha sorumlusu','Güzergâh teslim kaydı']],
 [[1,'Taş ve bordürleri sahaya teslim et','Depo görevlisi','Malzeme çıkış fişi'],[14,'Geçici yaya yolunu güvene al','Zabıta sorumlusu','Geçiş kontrol tutanağı']],
 [[0,'Rampa ve kılavuz izi projelendir','Proje mühendisi','Uygulama projesi'],[1,'Dokunsal yüzeyi temin et','Depo görevlisi','Teslim fişi']],
 [[14,'Çalışma alanını güvene al','Zabıta sorumlusu','Güvenlik kaydı'],[3,'Izgaradaki yüzey atığını topla','Temizlik ekibi','Atık sevk fişi']],
 [[10,'Plan ve yol sınırlarını incele','Harita mühendisi','Alan krokisi'],[9,'Erişim ihtiyacını puanla','Sosyal çalışmacı','İhtiyaç cetveli']]
];
// Do not repeat completed payments or deliveries after reconciling evidence.
const recheck=new Set([7,9,10,17,18,20,21,23,25,27,30,31,33,35,37,45,48,49,57,58,59,60,63,65,67,70,75]);
export function buildRoute(i,f,units){
 const dept=Math.floor(i/5),extra=handoffs[i],y=extra?560:365;
 const nodes=[],edges=[];
 function node(id,k,text,x,y,record,position,unit=dept){
  const m=text.match(/^(\d+):(.+)$/);
  if(m){unit=Number(m[1]);text=m[2]}
  nodes.push({id,k,label:text,x,y,unit:units[unit],position:position||roles[unit],record});
 }
 function link(a,b,label=''){edges.push({a,b,label})}
 node(1,0,f[3],115,186,f[3]);
 node(8,1,f[4],360,186,'Başlangıç kaydı · '+f[3]);
 node(13,1,f[5],605,186,'Ön inceleme formu');
 node(9,2,f[6],850,186,'Ön kontrol kararı',reviewers[dept]);
 node(14,1,f[7],720,51,'Eksiklik giderme kaydı');
 link(1,8);link(8,13);link(13,9);link(9,14,'Hayır');link(14,13);
 if(extra){
  extra.forEach(([u,t,p,r],j)=>node(j?10:2,1,t,850,335+110*j,r,p,u));
  link(9,2,'Evet');link(2,10);link(10,3);
 }else link(9,3,'Evet');
 node(3,1,f[8],850,y,'Uygulama kaydı · '+f[15],operators[i]);
 const reviewUnit=Number(f[9].match(/^(\d+):/)?.[1]??dept);
 node(4,1,f[9],605,y,'Kontrol formu · '+f[18],reviewers[reviewUnit]);
 node(5,2,f[10],360,y,'Gerekçeli uygunluk kararı',reviewers[dept]);
 node(6,1,f[11],605,y+148,'Düzeltme ve yeniden kontrol kaydı');
 node(15,3,f[12],115,y,f[12]);
 node(11,1,f[13],115,y+148,'Sonuç ve izleme kaydı');
 node(7,4,f[14],115,y+263,f[12]);
 link(3,4);link(4,5);link(5,15,'Evet');link(5,6,'Hayır');
 link(6,recheck.has(i+1)?4:3);link(15,11);link(11,7);
 return {nodes,edges};
}
