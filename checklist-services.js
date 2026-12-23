// Süreç kodları services.js sırasıyla ve flow-model.js örnekleriyle eşleşir.
export const serviceControls = {
 // Basın Yayın ve Halkla İlişkiler
 'SÜ-041': [
  ['Başvuru konusu ve konumu ekiplerin sahayı bulabileceği kadar açık mı?', 'Çağrı merkezi başvuru kaydı'],
  ['Aynı konudaki açık talepler kontrol edilerek tek iş emriyle ilişkilendirildi mi?', 'Konum bazlı iş emri dökümü'],
  ['Yönlendirme sırasında ilk başvuru zamanı korundu mu?', 'Başvuru hareket geçmişi'],
  ['Birimin yanıtı talebin sonucunu veya bekleme gerekçesini açıklıyor mu?', 'Birim yanıtı ve başvuru kaydı']
 ],
 'SÜ-042': [
  ['Hizmetin tamamlandığı saha kabul kaydından doğrulandı mı?', 'Saha kabul tutanağı'],
  ['Bildirimdeki sonuç ilgili iş emriyle uyumlu mu?', 'İş emri ve bildirim metni'],
  ['Gönderilen iletinin teslim durumu kontrol edildi mi?', 'İleti teslim raporu'],
  ['Ulaşmayan bildirim için alternatif kanaldan yapılan girişim kaydedildi mi?', 'İkinci bildirim kaydı']
 ],
 'SÜ-043': [
  ['Görüş alınacak mahalleler hizmet verilerine göre belirlendi mi?', 'Mahalle bazlı hizmet dökümü'],
  ['Benzer öneriler birleştirilirken hangi mahallelerden geldikleri korundu mu?', 'Mahalle öneri tablosu'],
  ['Katılımı düşük kalan kesimlerden ek görüş alındı mı?', 'Katılım özeti ve ek görüş notu'],
  ['Öncelik sırası ihtiyaç düzeyi ve kaynak imkânlarıyla gerekçelendirildi mi?', 'Önceliklendirme tutanağı']
 ],
 'SÜ-044': [
  ['Duyurunun tarih, saat ve yer bilgileri son etkinlik takvimiyle uyumlu mu?', 'Onaylı etkinlik takvimi'],
  ['Katılım koşulları duyuruda açıkça belirtilmiş mi?', 'Yayına hazır duyuru metni'],
  ['Yayımlanan başvuru bağlantısı mobil cihazda çalışıyor mu?', 'Bağlantı kontrol kaydı'],
  ['Program değişikliği tüm duyuru kanallarına yansıtıldı mı?', 'Kanal bazlı yayın geçmişi']
 ],
 'SÜ-045': [
  ['Anket örneklemi hizmet türlerine ve mahallelere göre dengeli mi?', 'Örneklem dağılım tablosu'],
  ['Görüşmelerde aynı soru formu ve puan ölçeği kullanıldı mı?', 'Anket formu sürüm kaydı'],
  ['Aynı hizmet için yinelenen yanıtlar ayıklandı mı?', 'Mükerrer yanıt kontrolü'],
  ['Raporlanan oran geçerli yanıt sayılarıyla yeniden hesaplanabiliyor mu?', 'Toplu yanıt ve hesaplama tablosu']
 ],
 // Sosyal Yardım İşleri
 'SÜ-046': [
  ['Aynı dönem ve yardım türü için mevcut başvuru kontrol edildi mi?', 'Başvuru eşleştirme sonucu'],
  ['Hane gelirinin değerlendirme dönemine ait olduğu doğrulandı mı?', 'Gelir inceleme özeti'],
  ['Eksik kanıtlar komisyona sunulmadan önce tamamlandı mı?', 'Başvuru belge kontrol formu'],
  ['İnceleme dosyasına erişim görevli kişilerle sınırlı mı?', 'Dosya erişim yetkileri']
 ],
 'SÜ-047': [
  ['Ziyaret zamanı hane ile teyit edildi mi?', 'Randevu durum kaydı'],
  ['Yerinde gözlemler ile hane beyanları raporda ayrı gösterildi mi?', 'Sosyal inceleme raporu'],
  ['Başvuru ile saha bulguları arasındaki farklar araştırıldı mı?', 'Ek görüşme notu'],
  ['Destek önerisi rapordaki somut tespitlere dayanıyor mu?', 'İnceleme sonuç bölümü']
 ],
 'SÜ-048': [
  ['Dağıtıma çıkan paket sayısı onaylı yardım listesiyle uyumlu mu?', 'Depo çıkış fişi ve dağıtım listesi'],
  ['Paketlerin içerik ve tüketim tarihi kontrolü yapıldı mı?', 'Paket hazırlama formu'],
  ['Teslim edilen paketler teslim teyidiyle eşleştirildi mi?', 'Teslim tutanağı'],
  ['Teslim edilemeyen paketlerin iade veya yeniden teslim durumu kayıtlı mı?', 'Dağıtım dönüş çizelgesi']
 ],
 'SÜ-049': [
  ['Ödeme listesi geçerli yardım kararlarıyla eşleşiyor mu?', 'Komisyon kararı ve ödeme listesi'],
  ['Aynı destek dönemi için mükerrer ödeme kontrolü yapıldı mı?', 'Ödeme tekrar kontrol raporu'],
  ['Bankanın gerçekleştirdiği ödemeler onaylı tutarlarla uyuşuyor mu?', 'Banka mutabakat özeti'],
  ['Bankadan dönen ödemeler tamamlanan ödemelerden ayrıldı mı?', 'İade ve düzeltme listesi']
 ],
 'SÜ-050': [
  ['İtiraz ilk başvuru ve ilgili kararla eşleştirildi mi?', 'İtiraz kayıt fişi'],
  ['İtirazda sunulan yeni kanıtlar incelendi mi?', 'Ek belge değerlendirme notu'],
  ['Karar gerekçesi itirazdaki her hususa yanıt veriyor mu?', 'Gerekçeli itiraz kararı'],
  ['İtiraz sonucu uygun kanaldan bildirildi mi?', 'Sonuç bildirim kaydı']
 ],
 // İmar ve Şehircilik
 'SÜ-051': [
  ['İncelenecek yapının ada, parsel ve konumu doğrulandı mı?', 'Yapı konum krokisi'],
  ['Sahadaki ölçüm noktaları inceleme formunda gösterildi mi?', 'Saha ölçüm formu'],
  ['Tutarsız ölçümler yerinde tekrarlandı mı?', 'Karşılaştırmalı ölçüm çizelgesi'],
  ['Önemli bulgular izlenecek işlemle birlikte ilgili birime iletildi mi?', 'Teknik inceleme sevk kaydı']
 ],
 'SÜ-052': [
  ['Başvurudaki parsel ile güncel imar durumu eşleşiyor mu?', 'İmar durum belgesi'],
  ['Projenin yapı alanı ve çekme mesafeleri plan koşullarına uygun mu?', 'Proje inceleme çizelgesi'],
  ['İmzaların incelenen proje sürümüne ait olduğu doğrulandı mı?', 'İmzalı proje sürüm kaydı'],
  ['İstenen düzeltmelerin son projeye işlendiği kontrol edildi mi?', 'Revizyon karşılaştırma formu']
 ],
 'SÜ-053': [
  ['Arşivden çıkan dosya doğru yapının kaydıyla eşleşiyor mu?', 'Arşiv teslim çizelgesi'],
  ['Taranan paftalar ve ekler eksiksiz ve okunabilir mi?', 'Tarama kalite kontrol formu'],
  ['Son onaylı proje önceki sürümlerden ayırt edilebiliyor mu?', 'Proje onay ve sürüm dizini'],
  ['Fiziksel dosyanın arşive iadesi doğrulandı mı?', 'Arşiv iade kaydı']
 ],
 'SÜ-054': [
  ['Seçilen parselin kullanım amacı planlanan kamu hizmetiyle uyumlu mu?', 'İmar planı ve plan notları'],
  ['Taslak planda yaya bağlantıları kesintisiz gösterildi mi?', 'Yaya erişim planı'],
  ['Fen İşleri erişim güzergâhını saha koşullarıyla karşılaştırdı mı?', 'Saha uygunluk tutanağı'],
  ['Belirlenen erişim engelleri son plan üzerinde giderildi mi?', 'Revize yerleşim planı']
 ],
 'SÜ-055': [
  ['İhbarın konusu doğru parsel ve yapıyla eşleştirildi mi?', 'İhbar doğrulama formu'],
  ['Sahadaki imalatın yeri ve ölçüleri kaydedildi mi?', 'Ölçülü tespit krokisi'],
  ['Mevcut imalat ruhsat ve son onaylı proje kayıtlarıyla karşılaştırıldı mı?', 'Ruhsat sorgusu ve proje karşılaştırması'],
  ['Tespit edilen farklılıklar kanıtlarıyla ilgili birime aktarıldı mı?', 'Tespit tutanağı ve sevk kaydı']
 ],
 // Emlak ve İstimlak
 'SÜ-056': [
  ['Sözleşme bitiş tarihi ek protokoller dikkate alınarak doğrulandı mı?', 'Kira sözleşmesi ve ek protokoller'],
  ['Yaklaşan bitiş ve bildirim tarihleri izleme takvimine işlendi mi?', 'Kira takip takvimi'],
  ['Süre sonu işlemleri için sözleşme hükümleri Hukuk İşleri ile incelendi mi?', 'Hukuki değerlendirme notu'],
  ['Vade sonunda alınan kararın uygulandığı doğrulandı mı?', 'Sözleşme durum kaydı']
 ],
 'SÜ-057': [
  ['Emsaller konum, kullanım amacı ve alan bakımından karşılaştırılabilir mi?', 'Emsal taşınmaz çizelgesi'],
  ['Farklı dönemlere ait bedeller aynı değerleme tarihine getirildi mi?', 'Bedel güncelleme hesabı'],
  ['Birim bedel ile kiralanabilir alanın çarpımı kontrol edildi mi?', 'Kira hesabı çalışma kâğıdı'],
  ['Komisyonun belirlediği bedelin gerekçesi kayda alındı mı?', 'Bedel tespit tutanağı']
 ],
 'SÜ-058': [
  ['Tahakkuklar sözleşmedeki kira dönemi ve artış koşullarıyla uyumlu mu?', 'Kira tahakkuk çizelgesi'],
  ['Tahsilatlar doğru sözleşme ve döneme işlendi mi?', 'Sözleşme bazlı tahsilat dökümü'],
  ['Kalan alacak Mali Hizmetler kayıtlarıyla karşılaştırıldı mı?', 'Bakiye mutabakatı'],
  ['Farklar dayanak belgeleriyle düzeltilerek yeniden kontrol edildi mi?', 'Düzeltme fişi ve güncel bakiye']
 ],
 'SÜ-059': [
  ['Edinim ihtiyacı onaylı plandaki kamu kullanımıyla ilişkilendirildi mi?', 'İhtiyaç gerekçesi ve plan paftası'],
  ['Parsel yüzölçümü ile mülkiyet durumu güncel kayıttan doğrulandı mı?', 'Tapu ve kadastro kayıt özeti'],
  ['Şerh ve kısıtlamaların edinime etkisi Hukuk İşleri ile değerlendirildi mi?', 'Hukuki inceleme görüşü'],
  ['Tamamlanan edinim taşınmaz envanterine işlendi mi?', 'Tescil ve envanter kaydı']
 ],
 'SÜ-060': [
  ['Teslim edilecek alan sözleşmedeki sınırlarla örtüşüyor mu?', 'Taşınmaz teslim krokisi'],
  ['Anahtar ve donanım sayımı yerinde yapıldı mı?', 'Teslim envanteri'],
  ['Taşınmazın mevcut durumu tarihli görsellerle belgelendi mi?', 'Fotoğraflı teslim tutanağı'],
  ['Tespit edilen hasarların giderildiği yeniden kontrol edildi mi?', 'Hasar giderim tutanağı']
 ],
 // Kültür ve Sosyal İşler
 'SÜ-061': [
  ['Etkinlik mekânının kapasitesi beklenen katılıma uygun mu?', 'Mekân kapasite formu'],
  ['Etkinlik duyurusu kesinleşen programla eşleşiyor mu?', 'Program ve duyuru kaydı'],
  ['Gerçekleşen katılım sayısı sahadaki sayımla doğrulandı mı?', 'Seans bazlı katılım çizelgesi'],
  ['Katılım hedefinden sapma için alınan karar kayda geçti mi?', 'Etkinlik değerlendirme notu']
 ],
 'SÜ-062': [
  ['Talep edilen salon etkinlik türü ve kapasitesine uygun mu?', 'Salon talep formu'],
  ['Kurulum ve söküm süreleri dâhil takvim çakışması kontrol edildi mi?', 'Salon rezervasyon takvimi'],
  ['Tahsis kararı yetkili makam tarafından onaylandı mı?', 'Tahsis onayı'],
  ['Kesinleşen kullanım saatleri ve koşulları başvuru sahibine iletildi mi?', 'Tahsis bildirim kaydı']
 ],
 'SÜ-063': [
  ['İptal talebi doğru rezervasyon ve tahsilatla ilişkilendirildi mi?', 'İptal başvurusu ve tahsilat kaydı'],
  ['İade tutarı geçerli iptal koşullarına göre hesaplandı mı?', 'İade hesaplama formu'],
  ['İade, banka dekontu üzerinden Mali Hizmetler ile doğrulandı mı?', 'İade dekontu ve mutabakat kaydı'],
  ['İptal edilen saat aralığı yeniden kullanıma açıldı mı?', 'Salon takvimi değişiklik kaydı']
 ],
 'SÜ-064': [
  ['Kontenjan ve seçim ölçütleri başvuru öncesinde ilan edildi mi?', 'Atölye ilanı'],
  ['Başvurular ilan edilen ölçütlere göre sıralandı mı?', 'Başvuru sıralama dökümü'],
  ['Kesin kayıt sayısı grup kapasitesine uygun mu?', 'Grup kontenjan çizelgesi'],
  ['Boşalan yerler yedek sırasına göre teklif edildi mi?', 'Yedek davet kayıtları']
 ],
 'SÜ-065': [
  ['Salon donanımı ilk teslim listesiyle karşılaştırıldı mı?', 'Donanım sayım çizelgesi'],
  ['Kullanım sonrası hasarlar önceki durumdan ayrılarak belgelendi mi?', 'Karşılaştırmalı durum fotoğrafları'],
  ['Eksik veya hasarlı donanım için gereken işlem başlatıldı mı?', 'Onarım veya eksik tamamlama talebi'],
  ['Salonun yeniden kullanıma uygunluğu yerinde doğrulandı mı?', 'Son kabul tutanağı']
 ],
 // Ruhsat ve Denetim
 'SÜ-066': [
  ['Başvuru doğru iş yeri numarasıyla kaydedildi mi?', 'İş yeri başvuru kaydı'],
  ['Belge kontrolü başvurudaki faaliyet türüne göre yapıldı mı?', 'Faaliyet türü belge listesi'],
  ['İş yeri adresi imar ve numarataj kayıtlarıyla eşleşiyor mu?', 'Adres doğrulama sonucu'],
  ['Bildirilen eksik belgeler onaydan önce tamamlandı mı?', 'Eksik belge takip kaydı']
 ],
 'SÜ-067': [
  ['Giderilecek her eksiklik bildirimde açıkça gösterildi mi?', 'Eksiklik bildirim yazısı'],
  ['Düzeltme için son gün bildirim kaydına göre kontrol edildi mi?', 'Süre takip çizelgesi'],
  ['Süresi dolan dosya yeniden denetim için Zabıta birimine aktarıldı mı?', 'Denetim sevk listesi'],
  ['Her eksikliğin son durumu yeniden denetim tutanağına işlendi mi?', 'Takip denetimi tutanağı']
 ],
 'SÜ-068': [
  ['Denetim öncesinde iş yerinin güncel ruhsat kapsamı sorgulandı mı?', 'Ruhsat kayıt özeti'],
  ['Yerinde görülen fiilî faaliyetler tutanakta tanımlandı mı?', 'Saha gözlem tutanağı'],
  ['Faaliyetler ruhsatta izin verilen faaliyet türleriyle karşılaştırıldı mı?', 'Faaliyet karşılaştırma çizelgesi'],
  ['Uyumsuz faaliyet için başlatılan işlem ilgili dosyaya bağlandı mı?', 'Uygunsuzluk takip kaydı']
 ],
 'SÜ-069': [
  ['Zabıta listesindeki iş yeri numaraları ruhsat kayıtlarıyla karşılaştırıldı mı?', 'İş yeri karşılaştırma dökümü'],
  ['Aynı adresteki farklı bağımsız bölümler ayırt edildi mi?', 'Numarataj ve bağımsız bölüm kaydı'],
  ['Birleştirme öncesinde kayıtların aynı iş yerine ait olduğu doğrulandı mı?', 'Mükerrer kayıt inceleme formu'],
  ['Birleştirmeden sonra eski tutanaklar doğru iş yerine bağlı mı?', 'Kayıt birleştirme geçmişi']
 ],
 'SÜ-070': [
  ['Ruhsat kararı doğru başvuru numarasıyla eşleştirildi mi?', 'Karar ve başvuru dizini'],
  ['Sonuç yazısındaki iş yeri ve faaliyet bilgileri kararla uyumlu mu?', 'Karar ve sonuç yazısı'],
  ['Bildirimin ulaştığı Yazı İşleri kaydından doğrulandı mı?', 'Teslim alındısı'],
  ['Ulaşmayan bildirim için yenilenen gönderim izlendi mi?', 'Tekrar gönderim sonucu']
 ],
 // Zabıta
 'SÜ-071': [
  ['Denetim listesi süresi dolan düzeltme kayıtlarıyla eşleşiyor mu?', 'Ruhsat birimi takip listesi'],
  ['Denetlenen yerin iş yeri kodu ilk tutanakla aynı mı?', 'İlk tespit ve saha kaydı'],
  ['İlk tutanaktaki eksiklikler yeniden denetimde tek tek kontrol edildi mi?', 'Yeniden denetim tutanağı'],
  ['Giderilmeyen eksiklikler kanıtlarıyla ruhsat birimine iletildi mi?', 'Denetim sonuç bildirimi']
 ],
 'SÜ-072': [
  ['İhbar konumu ve geçişi engelleyen unsur sahada doğrulandı mı?', 'Konumlu tespit tutanağı'],
  ['İşgal alanı varsa izin verilen sınırla karşılaştırıldı mı?', 'İzin krokisi ve saha ölçümü'],
  ['Müdahale sonrasında serbest geçiş genişliği ölçüldü mü?', 'Geçiş ölçüm kaydı'],
  ['Kaldırım boyunca kesintisiz yaya geçişi sağlandı mı?', 'İşlem sonrası saha görüntüsü']
 ],
 'SÜ-073': [
  ['Tezgâhın konumu tahsis krokisiyle eşleşiyor mu?', 'Pazar yeri tahsis krokisi'],
  ['Tezgâh sınırları sahadaki işaretler üzerinden kontrol edildi mi?', 'Tezgâh denetim formu'],
  ['Yaya ve acil müdahale geçişleri açık mı?', 'Geçiş kontrol tutanağı'],
  ['Pazar kapandıktan sonra alanın temizliği doğrulandı mı?', 'Temizlik İşleri saha teslimi']
 ],
 'SÜ-074': [
  ['İhbar edilen döküm noktası sahada doğrulandı mı?', 'Konumlu ihbar kaydı'],
  ['Atık türü ve yaklaşık miktarı müdahale öncesinde belgelendi mi?', 'Atık tespit tutanağı'],
  ['Toplama işi atığın türüne uygun ekibe yönlendirildi mi?', 'Temizlik iş emri'],
  ['İhbar kapatılmadan önce alanın temizlendiği teyit edildi mi?', 'Öncesi ve sonrası saha görüntüsü']
 ],
 'SÜ-075': [
  ['Sahadaki çalışma sınırları Fen İşleri programıyla eşleşiyor mu?', 'Yol çalışma programı ve kroki'],
  ['Çalışma alanı geçişten önce bariyer ve uyarı işaretleriyle ayrıldı mı?', 'Saha güvenlik kontrol formu'],
  ['Alternatif yaya yolu hareket kısıtlılığı olan kişiler için de güvenli mi?', 'Yaya güzergâhı inceleme kaydı'],
  ['Hasarlı bariyer veya şeritler yenilendikten sonra geçiş tekrar denetlendi mi?', 'Tekrar kontrol fotoğrafı']
 ],
 // Hukuk İşleri
 'SÜ-076': [
  ['Süreyi başlatan tebliğ tarihi belge üzerinden doğrulandı mı?', 'Tebliğ kaydı'],
  ['İşlem türüne göre hesaplanan son gün dava takvimine işlendi mi?', 'Süre hesabı ve dava takvimi'],
  ['Son gün hesabı ikinci bir avukat tarafından kontrol edildi mi?', 'İkinci kontrol kaydı'],
  ['İzin veya görev değişikliğinde yaklaşan süreler vekile aktarıldı mı?', 'Vekâlet devir çizelgesi']
 ],
 'SÜ-077': [
  ['İncelenen sözleşme taslağı ekleriyle birlikte doğru sürüm mü?', 'Taslak sürüm ve ek listesi'],
  ['Tarafların yükümlülükleri ile teslim ve ödeme koşulları açık mı?', 'Sözleşme inceleme notu'],
  ['Fesih ve uyuşmazlık hükümleri diğer maddelerle tutarlı mı?', 'Madde karşılaştırma tablosu'],
  ['Gerekli değişiklikler ilgili madde numaralarıyla talep sahibi birime iletildi mi?', 'Hukuki görüş yazısı']
 ],
 'SÜ-078': [
  ['Takibe konu kira alacağı Mali Hizmetler bakiyesiyle eşleşiyor mu?', 'Alacak mutabakatı'],
  ['Aynı borç dönemi için açık takip dosyası sorgulandı mı?', 'İcra dosyası sorgu sonucu'],
  ['Takip talebindeki tutarlar kira sözleşmesi ve tahakkuklarla doğrulandı mı?', 'Takip talebi ve borç hesabı'],
  ['Takip sırasında yapılan tahsilatlar kalan borca yansıtıldı mı?', 'İcra tahsilat ve bakiye dökümü']
 ],
 'SÜ-079': [
  ['Dava konusu idari işlemin kararı ve dayanak belgeleri dosyada mı?', 'İdari işlem dosya dizini'],
  ['Savunma süresi tebliğ kaydına göre kontrol edildi mi?', 'Savunma takip takvimi'],
  ['Savunmada her iddia ilgili delille ilişkilendirildi mi?', 'Savunma metni ve delil listesi'],
  ['Savunmanın ekleriyle birlikte süresinde sunulduğu doğrulandı mı?', 'Mahkeme gönderim alındısı']
 ],
 'SÜ-080': [
  ['Başvuruda hukuki görüş istenen husus açıkça belirlenmiş mi?', 'Görüş talep yazısı'],
  ['Değerlendirmede olay tarihinde geçerli hükümler dikkate alındı mı?', 'Hukuki dayanak inceleme notu'],
  ['Benzer başvurulardaki görüşlerden ayrılma gerekçesi açıklandı mı?', 'Önceki görüşlerle karşılaştırma'],
  ['Gerekçeli görüş ilgili başvuru dosyasına bağlanarak birime iletildi mi?', 'Görüş yazısı ve sevk kaydı']
 ]
};
