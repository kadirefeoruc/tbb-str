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
 [[1,'Malzemeyi iş emriyle sahaya sevk et','Depo görevlisi','Sevk ve teslim fişi'],[2,'Geçişi engelleyen dalları güvenle buda','Saha sorumlusu','Güzergâh teslim kaydı']],
 [[1,'Taş ve bordürleri sahaya teslim et','Depo görevlisi','Malzeme çıkış fişi'],[14,'Geçici yaya yolunu güvene al','Zabıta sorumlusu','Geçiş kontrol tutanağı']],
 [[0,'Rampa ve kılavuz izi projelendir','Proje mühendisi','Uygulama projesi'],[1,'Dokunsal yüzeyi temin et','Depo görevlisi','Teslim fişi']],
 [[14,'Çalışma alanını güvene al','Zabıta sorumlusu','Güvenlik kaydı'],[3,'Izgaradaki yüzey atığını topla','Temizlik ekibi','Atık sevk fişi']],
 [[10,'Plan ve yol sınırlarını incele','Harita mühendisi','Alan krokisi'],[9,'Erişim ihtiyacını puanla','Sosyal çalışmacı','İhtiyaç cetveli']]
];
handoffs[5]=[
 [1,'Alım usulünü ve ihtiyacı onayla','İhale yetkilisi','Alım onay belgesi'],
 [1,'Onaylı kararı ve imzalı sözleşmeyi kaydet','Satın alma birimi','Onaylı ihale kararı ve imzalı sözleşme']
];
handoffs[48]=[
 [9,'Ödeme emrini ve hak sahibi listesini onayla','Harcama yetkilisi','İmzalı ödeme emri ve hak sahibi listesi'],
 [4,'Tekillik kontrolüyle öde ve dekontu ilet','Muhasebe yetkilisi','Banka işlem sonucu ve ödeme dekontu']
];
// Process numbers are one-based. Roles follow the task and its unit.
const power='Yetkili elektrik teknisyeni',supervisor='Elektrik mühendisi';
const board='İç Kontrol İzleme ve Yönlendirme Kurulu';
const positions={
 6:{9:'Satın alma sorumlusu',3:'Sözleşme sorumlusu',4:'Muayene ve kabul komisyonu',5:'Muayene ve kabul komisyonu',6:'Sözleşme sorumlusu',11:'Taşınır kayıt yetkilisi'},
 7:{8:'Depo sorumlusu',13:'Taşınır kayıt yetkilisi',4:'Taşınır kontrol yetkilisi',11:'Depo sorumlusu'},
 8:{13:'Filo sorumlusu',9:'Filo şefi',14:'Filo sorumlusu',4:'Kontrol teknisyeni',5:'Filo şefi',6:'Bakım teknisyeni'},
 9:{13:'Teknik hizmet sorumlusu',9:'Teknik hizmet şefi',14:'Teknik hizmet sorumlusu',6:'Teknik ekip',11:'Depo sorumlusu'},
 10:{13:'Filo sorumlusu',14:'Filo sorumlusu',6:'Filo sorumlusu',11:'Filo sorumlusu'},
 15:{13:power,14:power,3:power,6:power,9:supervisor,4:supervisor,5:supervisor},
 21:{4:'Muhasebe kontrol görevlisi',11:'Gelir servisi sorumlusu'},
 23:{13:'Ödeme kontrol görevlisi',9:'Muhasebe kontrol sorumlusu',3:'Muhasebe yetkilisi',4:'Banka mutabakat görevlisi',5:'Muhasebe kontrol sorumlusu',6:'Muhasebe görevlisi'},
 25:{4:board,5:board,6:'İç kontrol koordinatörü',11:'İç kontrol koordinatörü'},
 33:{6:'Meclis kalemi'},
 46:{4:'Sosyal inceleme uzmanı',5:'Komisyon başkanı'},
 49:{13:'Gerçekleştirme görevlisi',9:'Gerçekleştirme görevlisi',4:'Ödeme izleme görevlisi',5:'Sosyal yardım şefi',6:'Banka mutabakat görevlisi'},
 50:{4:'Hukuk danışmanı'},
 57:{4:'Sözleşme inceleme avukatı'},
 58:{4:'Gelir servisi görevlisi',6:'Kira sözleşmeleri sorumlusu',11:'Kira takip görevlisi'},
 63:{3:'Tahsis sorumlusu',4:'Banka mutabakat görevlisi',6:'Muhasebe görevlisi'},
 76:{9:'Dava koordinatörü',4:'İkinci avukat',5:'Hukuk işleri müdürü'},
 78:{9:'İcra takip sorumlusu',4:'İkinci avukat',5:'Hukuk işleri müdürü'},
 79:{9:'Dava koordinatörü',4:'İkinci avukat',5:'Hukuk işleri müdürü'}
};
// Do not repeat completed payments or deliveries after reconciling evidence.
const recheck=new Set([6,7,9,10,17,18,20,21,23,25,27,30,31,33,35,37,41,45,48,49,57,58,59,60,63,65,67,70,75]);
export function buildRoute(i,f,units){
 const dept=Math.floor(i/5),extra=handoffs[i],y=extra?560:365;
 const nodes=[],edges=[],payment=i===48;
 function node(id,k,text,x,y,record,position,unit=dept){
  const m=text.match(/^(\d+):(.+)$/);
  if(m){unit=Number(m[1]);text=m[2]}
  nodes.push({id,k,label:text,x,y,unit:units[unit],position:positions[i+1]?.[id]||position||roles[unit],record});
 }
 function link(a,b,label=''){edges.push({a,b,label})}
 node(1,0,f[3],115,186,f[3]);
 node(8,1,f[4],360,186,'Başlangıç kaydı · '+f[3]);
 node(13,1,f[5],605,186,'Ön inceleme formu');
 node(9,2,f[6],850,186,'Ön kontrol kararı',reviewers[dept]);
 node(14,1,f[7],720,51,'Eksiklik giderme kaydı');
 link(1,8);link(8,13);link(13,9);link(9,14,'Hayır');link(14,13);
 if(extra){
  const [u,t,p,r]=extra[0];
  node(2,1,t,850,335,r,p,u);
  link(9,2,'Evet');
  if(payment)link(2,3);
  else{
   const [v,label,role,proof]=extra[1];
   node(10,1,label,850,445,proof,role,v);
   link(2,10);link(10,3);
  }
 }else link(9,3,'Evet');
 node(3,1,f[8],850,payment?445:y,payment?'Muhasebe teslim kaydı':'Uygulama kaydı · '+f[15],operators[i]);
 if(payment){
  const [u,t,p,r]=extra[1];
  node(10,1,t,850,y,r,p,u);
  link(3,10);link(10,4);
 }else link(3,4);
 const reviewUnit=Number(f[9].match(/^(\d+):/)?.[1]??dept);
 node(4,1,f[9],605,y,'Kontrol formu · '+f[18],reviewers[reviewUnit]);
 node(5,2,f[10],360,y,'Gerekçeli uygunluk kararı',reviewers[dept]);
 node(6,1,f[11],605,y+148,'Düzeltme ve yeniden kontrol kaydı');
 node(15,3,f[12],115,y,f[12]);
 node(11,1,f[13],115,y+148,'Sonuç ve izleme kaydı');
 node(7,4,f[14],115,y+263,f[12]);
 link(4,5);link(5,15,'Evet');link(5,6,'Hayır');
 link(6,recheck.has(i+1)?4:3);link(15,11);link(11,7);
 return {nodes,edges};
}
