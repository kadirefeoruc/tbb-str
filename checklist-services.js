// Süreç kodları services.js sırasıyla ve flow-model.js örnekleriyle eşleşir.
export const serviceControls = {
 // Basın Yayın ve Halkla İlişkiler
 'SÜ-041': [
  ['Başvuru konusu ve konumu ekiplerin sahayı bulabileceği kadar açık mı?', 'Çağrı merkezi başvuru kaydı'],
  ['Aynı konudaki açık talepler kontrol edilerek tek iş emriyle ilişkilendirildi mi?', 'Konum bazlı iş emri dökümü'],
  ['Ekip değiştiğinde aynı iş emri ve ilk başvuru saati korundu mu?', 'Başvuru hareket geçmişi'],
  ['Birimin yanıtı talebin sonucunu veya bekleme gerekçesini açıklıyor mu?', 'Birim yanıtı ve başvuru kaydı']
 ],
 'SÜ-042': [
  ['Hizmetin tamamlandığı saha kabul kaydından doğrulandı mı?', 'Saha kabul tutanağı'],
  ['Bildirimdeki sonuç ilgili iş emriyle uyumlu mu?', 'İş emri ve bildirim metni'],
  ['İş bitimini izleyen bir iş günü içinde bildirimin ulaştığı doğrulandı mı?', 'Saha kabul saati ve ileti teslim raporu'],
  ['Ulaşmayan bildirim için alternatif kanaldan yapılan girişim kaydedildi mi?', 'İkinci bildirim kaydı']
 ],
 'SÜ-043': [
  ['Görüş alınacak mahalleler hizmet verilerine göre belirlendi mi?', 'Mahalle bazlı hizmet dökümü'],
  ['Katılımı düşük kalan kesimlerden ek görüş alındı mı?', 'Katılım özeti ve ek görüş notu'],
  ['Öncelik sırası ihtiyaç düzeyi ve kaynak imkânlarıyla gerekçelendirildi mi?', 'Önceliklendirme tutanağı'],
  ['Taleplerin programa alınma durumu ilgili mahallelere bildirildi mi?', 'Mahalle talep cetveli ve sonuç duyurusu']
 ],
 'SÜ-044': [
  ['Duyurunun tarih, saat ve yer bilgileri son etkinlik takvimiyle uyumlu mu?', 'Onaylı etkinlik takvimi'],
  ['Katılım koşulları ve mekâna erişim bilgileri duyuruda açık mı?', 'Yayımlanan etkinlik duyurusu'],
  ['Yayımlanan başvuru bağlantısı mobil cihazda çalışıyor mu?', 'Bağlantı kontrol kaydı'],
  ['Duyurunun erişimi ile gerçekleşen katılım mahalle bazında karşılaştırıldı mı?', 'Mahalle bazlı yayın ve katılım raporu']
 ],
 'SÜ-045': [
  ['Anket örneklemi hizmet türlerine ve mahallelere göre dengeli mi?', 'Örneklem dağılım tablosu'],
  ['Aynı hizmet için yinelenen yanıtlar ayıklandı mı?', 'Mükerrer yanıt kontrolü'],
  ['Raporlanan oran geçerli yanıt sayılarıyla yeniden hesaplanabiliyor mu?', 'Toplu yanıt ve hesaplama tablosu'],
  ['İyileştirme sonrasında memnuniyet aynı ölçekle yeniden ölçüldü mü?', 'İyileştirme öncesi ve sonrası anket sonuçları']
 ],
 // Sosyal Yardım İşleri
 'SÜ-046': [
  ['Aynı dönem ve yardım türü için mevcut başvuru kontrol edildi mi?', 'Başvuru eşleştirme sonucu'],
  ['Hane gelirinin değerlendirme dönemine ait olduğu doğrulandı mı?', 'Gelir inceleme özeti'],
  ['Eksik kanıtlar komisyona sunulmadan önce tamamlandı mı?', 'Başvuru belge kontrol formu'],
  ['On iş günü hedefi başvuru ve gerekçeli karar tarihleri üzerinden ölçüldü mü?', 'Başvuru kaydı ve imzalı karar cetveli']
 ],
 'SÜ-047': [
  ['Hane dosyasına erişim incelemeye atanan görevlilerle sınırlı mı?', 'Görevlendirme ve dosya erişim dökümü'],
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
  ['Ödeme emri ve liste, yardım kararlarına uygun olarak yetkili tarafından onaylandı mı?', 'Komisyon kararı, imzalı ödeme emri ve liste'],
  ['Aynı destek dönemi için mükerrer ödeme kontrolü yapıldı mı?', 'Ödeme tekrar kontrol raporu'],
  ['Mali Hizmetlerin ilettiği dekontlar hak sahibi ve tutar bazında doğrulandı mı?', 'Banka mutabakat özeti'],
  ['Bankadan dönen ödemeler tamamlanan ödemelerden ayrıldı mı?', 'İade ve düzeltme listesi']
 ],
 'SÜ-050': [
  ['İtiraz ilk başvuru ve ilgili kararla eşleştirildi mi?', 'İtiraz kayıt fişi'],
  ['İtirazda sunulan yeni kanıtlar incelendi mi?', 'Ek belge değerlendirme notu'],
  ['Karar gerekçesi itirazdaki her hususa yanıt veriyor mu?', 'Gerekçeli itiraz kararı'],
  ['İtiraz sonucu başvurana bildirilip yardım kaydına işlendi mi?', 'Bildirim belgesi ve kayıt değişikliği geçmişi']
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
  ['Ruhsat veya gerekçeli ret kararı son proje sürümüne bağlanarak bildirildi mi?', 'Karar yazısı ve teslim alındısı']
 ],
 'SÜ-053': [
  ['Arşivden çıkan dosya doğru yapının kaydıyla eşleşiyor mu?', 'Arşiv teslim çizelgesi'],
  ['Taranan paftalar ve ekler eksiksiz ve okunabilir mi?', 'Tarama kalite kontrol formu'],
  ['Son onaylı proje önceki sürümlerden ayırt edilebiliyor mu?', 'Proje onay ve sürüm dizini'],
  ['Önceki sürümlerin değiştirilemediği ve son projeye erişilebildiği sınandı mı?', 'Sürüm kilidi ve erişim testi tutanağı']
 ],
 'SÜ-054': [
  ['Seçilen parselin kullanım amacı planlanan kamu hizmetiyle uyumlu mu?', 'İmar planı ve plan notları'],
  ['Taslak planda yaya bağlantıları kesintisiz gösterildi mi?', 'Yaya erişim planı'],
  ['Fen İşleri erişim güzergâhını saha koşullarıyla karşılaştırdı mı?', 'Saha uygunluk tutanağı'],
  ['Yetkili organın kararı güncel paftayla birlikte uygulama birimine iletildi mi?', 'Plan kararı ve dağıtım kaydı']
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
  ['Sözleşme bitişinden en az 90 gün önce incelemeye alındı mı?', 'Vade listesi ve tarihli inceleme kaydı'],
  ['Süre sonu işlemleri için sözleşme hükümleri Hukuk İşleri ile incelendi mi?', 'Hukuki değerlendirme notu'],
  ['Vade sonunda alınan kararın uygulandığı doğrulandı mı?', 'Sözleşme durum kaydı']
 ],
 'SÜ-057': [
  ['Emsaller konum, kullanım amacı ve alan bakımından karşılaştırılabilir mi?', 'Emsal taşınmaz çizelgesi'],
  ['Tahmini kira bedelinin hesap yöntemi ve gerekçesi kayda alındı mı?', 'Emsal karşılaştırmalı bedel tespit raporu'],
  ['Şartname ve sözleşme taslağındaki süre, teminat ve ödeme koşulları uyumlu mu?', 'Hukuk İşleri inceleme yazısı'],
  ['İhale sonucu yetkili makamın kararıyla birlikte sicile işlendi mi?', 'İhale kararı ve taşınmaz sicili']
 ],
 'SÜ-058': [
  ['Vade ve artış oranı imzalı sözleşmeyle karşılaştırıldı mı?', 'Sözleşme ve artış hesabı'],
  ['Kira cetveli ilgili dönem öncesinde Mali Hizmetlere gönderildi mi?', 'Kira cetveli ve teslim kaydı'],
  ['Mali Hizmetler tahakkuku kira cetveliyle karşılaştırdı mı?', 'Dönem mutabakat tutanağı'],
  ['Kayıt farkları ve gecikmeler dayanaklarıyla ilgili birime iletildi mi?', 'Fark ve gecikme bildirimleri']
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
  ['Tahliyede hasar bedeli ve borçlar teminat iadesinden önce doğrulandı mı?', 'Hasar raporu ve teminat hesap cetveli']
 ],
 // Kültür ve Sosyal İşler
 'SÜ-061': [
  ['Etkinlik mekânının kapasitesi beklenen katılıma uygun mu?', 'Mekân kapasite formu'],
  ['Etkinlik duyurusu kesinleşen programla eşleşiyor mu?', 'Program ve duyuru kaydı'],
  ['Gerçekleşen katılım sayısı sahadaki sayımla doğrulandı mı?', 'Seans bazlı katılım çizelgesi'],
  ['Yıllık dört ücretsiz etkinlik hedefinin gerisinde kalan mahalleler için ek etkinlik planlandı mı?', 'Mahalle sonuç çizelgesi ve ek seans takvimi']
 ],
 'SÜ-062': [
  ['Talep edilen salon etkinlik türü ve kapasitesine uygun mu?', 'Salon talep formu'],
  ['Kurulum ve söküm süreleri dâhil takvim çakışması kontrol edildi mi?', 'Salon rezervasyon takvimi'],
  ['Tahsis kararı yetkili makam tarafından onaylandı mı?', 'Tahsis onayı'],
  ['Tahsis veya ret kararı başvurudan itibaren beş iş günü içinde bildirildi mi?', 'Başvuru tarihi ve bildirim alındısı']
 ],
 'SÜ-063': [
  ['Değişiklik veya iptal talebi doğru rezervasyon ve tahsilatla eşleşiyor mu?', 'Talep formu ve tahsilat kaydı'],
  ['İade ya da aktarım tutarı geçerli tahsis koşullarına göre hesaplandı mı?', 'Tahsis bedeli hesaplama formu'],
  ['Mali Hizmetler onaylı tutarı banka veya aktarım kaydıyla doğruladı mı?', 'İade dekontu veya aktarım fişi'],
  ['Salon takvimi güncellenerek sonuç başvurana iletildi mi?', 'Takvim değişikliği ve sonuç bildirimi']
 ],
 'SÜ-064': [
  ['Kontenjan ve seçim ölçütleri başvuru öncesinde ilan edildi mi?', 'Atölye ilanı'],
  ['Başvurular ilan edilen ölçütlere göre sıralandı mı?', 'Başvuru sıralama dökümü'],
  ['Planlanan dersler ve eksik oturumların telafisi kayda alındı mı?', 'Ders programı ve telafi çizelgesi'],
  ['Katılım belgeleri devam kayıtlarıyla karşılaştırılarak verildi mi?', 'Devam çizelgesi ve belge teslim listesi']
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
  ['Ruhsat veya gerekçeli ret kararı bildirilip iş yeri siciline işlendi mi?', 'Karar, bildirim alındısı ve sicil kaydı']
 ],
 'SÜ-067': [
  ['Giderilecek her eksiklik bildirimde açıkça gösterildi mi?', 'Eksiklik bildirim yazısı'],
  ['Düzeltme için son gün bildirim kaydına göre kontrol edildi mi?', 'Süre takip çizelgesi'],
  ['Zabıta düzeltme süresi bittikten sonra on iş günü içinde yeniden denetim yaptı mı?', 'Süre takip listesi ve tarihli denetim tutanağı'],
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
  ['Ruhsatı bulunamayan işletmelerin faaliyeti sahada doğrulandı mı?', 'İşletme bazlı saha tespit tutanağı'],
  ['Ruhsatsız işletmeler için yetkili makama yapılan bildirimlerin sonucu izlendi mi?', 'Bildirim ve işlem takip çizelgesi']
 ],
 'SÜ-070': [
  ['Devir başvurusu önceki ruhsat ve yeni işletmecinin belgeleriyle eşleşiyor mu?', 'Önceki ruhsat ve devir başvurusu'],
  ['Adres ve faaliyet konusunun değişip değişmediği sahada doğrulandı mı?', 'Zabıta saha inceleme tutanağı'],
  ['Devir kararı hak sahipliği ve faaliyet koşullarına göre gerekçelendirildi mi?', 'Devir inceleme formu ve karar yazısı'],
  ['Karar ilgiliye bildirilip yeni durum sicile işlendi mi?', 'Tebliğ alındısı ve iş yeri sicili']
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
  ['Satıcının yetki belgesi, fiyat etiketleri ve hijyen koşulları denetlendi mi?', 'Tezgâh denetim formu'],
  ['Yaya ve acil müdahale geçişleri açık mı?', 'Geçiş kontrol tutanağı'],
  ['Pazar kapandıktan sonra alanın temizliği doğrulandı mı?', 'Temizlik İşleri saha teslimi']
 ],
 'SÜ-074': [
  ['İhbar edilen döküm noktası sahada doğrulandı mı?', 'Konumlu ihbar kaydı'],
  ['Atık türü ve yaklaşık miktarı müdahale öncesinde belgelendi mi?', 'Atık tespit tutanağı'],
  ['Atığın türüne uygun tesise sevk edildiği belgelendi mi?', 'Atık taşıma fişi ve tesis kabul belgesi'],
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
  ['Dava dilekçesindeki kira dönemi, tutar ve teslim bilgileri kanıtlarla destekleniyor mu?', 'Kira sözleşmesi, hesap dökümü ve teslim belgesi'],
  ['Son gün hesabı ikinci bir avukat tarafından kontrol edildi mi?', 'İkinci kontrol kaydı'],
  ['Dilekçe süresinde sunulup sonraki işlem tarihleri takvime alındı mı?', 'Mahkeme alındısı ve dava takip takvimi']
 ],
 'SÜ-077': [
  ['İncelenen sözleşme taslağı ekleriyle birlikte doğru sürüm mü?', 'Taslak sürüm ve ek listesi'],
  ['Kira süresi, teminat ve ödeme hükümleri ihale kararıyla tutarlı mı?', 'İhale kararı ve sözleşme inceleme notu'],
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
  ['Yardım itirazının gerekçeleri ve önceki komisyon kararı dosyada mı?', 'İtiraz dilekçesi ve komisyon kararı'],
  ['Değerlendirmede olay tarihinde geçerli hükümler dikkate alındı mı?', 'Hukuki dayanak inceleme notu'],
  ['Benzer başvurulardaki görüşlerden ayrılma gerekçesi açıklandı mı?', 'Önceki görüşlerle karşılaştırma'],
  ['Komisyon hukuki görüşü değerlendirip kararını başvurana bildirdi mi?', 'Görüş yazısı, komisyon kararı ve bildirim kaydı']
 ]
};
