// TBB STR eğitim senaryosundaki süreç kodları. Her satırda kontrol sorusu ve örnek kanıt bulunur.
export const operations = {
 // Fen İşleri
 'SÜ-001': [
  ['Aynı konumdaki aynı hasara ait bildirimler tek iş emrine bağlandı mı?', 'Başvuru ve iş emri eşleştirme listesi'],
  ['Serilen asfaltın tonajı kantar fişlerindeki toplamla uyumlu mu?', 'Serim föyü ve kantar fişleri'],
  ['Kaplamanın kalınlık ve sıkışma sonuçları teknik şartnameyi karşılıyor mu?', 'Kaplama deney raporu'],
  ['Saha kabulünü ve hakediş onayını farklı görevliler mi yaptı?', 'Kabul tutanağı ve hakediş onay kaydı']
 ],
 'SÜ-002': [
  ['Kırık veya çökmüş kaldırım kesiminin sınırları yerinde ölçüldü mü?', 'Konumlu metraj krokisi'],
  ['Onarım boyunca güvenli bir geçici yaya yolu sağlandı mı?', 'Geçici geçiş kontrol formu'],
  ['Yeni taşların kotu ve yüzey eğimi projeye uygun mu?', 'Kot ve eğim ölçüm föyü'],
  ['Geçiş açılmadan önce düzeltme yapılan kesimler yeniden kontrol edildi mi?', 'Düzeltme sonrası saha tutanağı']
 ],
 'SÜ-003': [
  ['Geçişi engelleyen noktalar kullanıcılarla birlikte belirlendi mi?', 'Erişim engelleri haritası'],
  ['Rampa ile hissedilebilir yüzeyin bağlantısı projeye uygun mu?', 'Uygulama çizimi ve saha fotoğrafı'],
  ['Eğim ve net geçiş genişliği ölçümleri tasarım ölçütlerini karşılıyor mu?', 'Erişilebilirlik ölçüm formu'],
  ['Güzergâhın kesintisiz kullanılabildiği yerinde denendi mi?', 'Kullanıcıyla yapılan geçiş testi']
 ],
 'SÜ-004': [
  ['Bildirilen ızgaranın bağlı olduğu hat ve sorumlu işletmeci doğrulandı mı?', 'Hat krokisi ve arıza bildirimi'],
  ['Çalışma alanı yaya ve araç trafiğinden ayrıldı mı?', 'Saha güvenliği kaydı'],
  ['Bakım sonrasında su verilerek tahliyenin açık olduğu doğrulandı mı?', 'Akış testi sonucu'],
  ['Geçiş açılmadan önce ızgaranın yuvasına güvenle oturduğu kontrol edildi mi?', 'Saha teslim tutanağı']
 ],
 'SÜ-005': [
  ['Aynı yatırımı isteyen tekrarlı başvurular mahalle bazında birleştirildi mi?', 'Tekilleştirilmiş mahalle talepleri'],
  ['Her yatırımın tahmini bedeli saha metrajına dayanıyor mu?', 'Metraj cetveli ve keşif özeti'],
  ['Mahalleler aynı güvenlik ve erişim ölçütleriyle sıralandı mı?', 'Puanlı öncelik cetveli'],
  ['Önerilen etapların maliyeti mevcut ödenekle karşılanabiliyor mu?', 'Etap maliyetleri ve ödenek tablosu']
 ],
 // Destek Hizmetleri
 'SÜ-006': [
  ['Talep miktarından kullanılabilir depo stoku düşüldü mü?', 'İhtiyaç hesabı ve stok kartı'],
  ['Tekliflerde aynı teknik özellik ve teslim koşulları esas alındı mı?', 'Teklif karşılaştırma cetveli'],
  ['Sipariş bedeli için yeterli serbest ödenek doğrulandı mı?', 'Ödenek kontrol kaydı'],
  ['Teslim alınan malzemeyi teklif değerlendirmesinden bağımsız bir görevli kontrol etti mi?', 'Teklif değerlendirme ve teslim tutanakları']
 ],
 'SÜ-007': [
  ['Malzeme talebi açık bir iş emrine dayanıyor mu?', 'İş emri ve malzeme talep fişi'],
  ['Hazırlanan malzemenin kodu ve miktarı taleple uyuşuyor mu?', 'Depo hazırlama listesi'],
  ['Çıkış limiti aşıldıysa malzeme tesliminden önce ek onay alındı mı?', 'Limit uyarısı ve ek onay kaydı'],
  ['Teslim edilen miktar stoktan yalnız bir kez düşüldü mü?', 'İmzalı çıkış fişi ve stok hareketleri']
 ],
 'SÜ-008': [
  ['Arıza bildirimi doğru aracın bakım geçmişiyle eşleştirildi mi?', 'Araç bakım kartı'],
  ['Değiştirilen parçalar bakım iş emrindeki işlemlerle uyumlu mu?', 'Servis formu ve parça çıkış fişi'],
  ['Bakım sonrası testte bildirilen arızanın giderildiği doğrulandı mı?', 'Araç test formu'],
  ['Araç, kullanıma uygunluk onayından sonra mı göreve çıktı?', 'Servis teslimi ve araç görev fişi']
 ],
 'SÜ-009': [
  ['Donanım listesi etkinliğin salonuna ve saatine göre hazırlandı mı?', 'Etkinlik takvimi ve ihtiyaç listesi'],
  ['Salona sevk edilen ekipman kurulum listesiyle uyuşuyor mu?', 'Sevk fişi ve kurulum listesi'],
  ['Gerekli ses ve görüntü donanımı etkinlikten önce denendi mi?', 'Teknik prova formu'],
  ['Etkinlik bitiminde geri alınan ekipman teslim listesiyle karşılaştırıldı mı?', 'Ekipman iade tutanağı']
 ],
 'SÜ-010': [
  ['Yakıt fişleri araç ve tarih bazında mükerrer kayıt yönünden tarandı mı?', 'Araç bazlı akaryakıt dökümü'],
  ['Dönem tüketimi, aracın katettiği mesafeye göre hesaplandı mı?', 'Kilometre ve litre cetveli'],
  ['Faturadaki toplam litre, doğrulanmış yakıt fişleriyle eşleşiyor mu?', 'Fatura ve fiş icmali'],
  ['Normal aralığın dışındaki tüketimin nedeni araştırıldı mı?', 'Tüketim sapması inceleme kaydı']
 ],
 // Park ve Bahçeler
 'SÜ-011': [
  ['Bakım yapılacak alan park krokisinde sınırlandırıldı mı?', 'Park krokisi ve saha keşfi'],
  ['Biçilen alan aynı dönem içinde mükerrer sayım açısından kontrol edildi mi?', 'Bölge bazlı çim biçme çizelgesi'],
  ['Çim biçme ve temizlik atıkları parktan uzaklaştırıldı mı?', 'Atık toplama kaydı'],
  ['Parkın kullanıma hazır olduğu iş bitiminde yerinde doğrulandı mı?', 'Tarihli saha kontrol formu']
 ],
 'SÜ-012': [
  ['Arıza bildirimleri doğru oyun grubunun envanter koduyla eşleştirildi mi?', 'Donatı kartı ve bildirim listesi'],
  ['Arızalı ekipmanın kullanımı onarım süresince engellendi mi?', 'Saha güvenlik fotoğrafı'],
  ['Takılan parçanın bağlantıları güvenlik testinden geçti mi?', 'Onarım sonrası güvenlik testi'],
  ['Oyun grubu ancak testten sonra mı kullanıma açıldı?', 'Test ve yeniden açılış saatleri']
 ],
 'SÜ-013': [
  ['Yeşil alanın parsel sınırları onaylı planla karşılaştırıldı mı?', 'Parsel krokisi ve uygulama planı'],
  ['Dikilen türler ve adetler bitkilendirme projesiyle örtüşüyor mu?', 'Dikim cetveli ve proje'],
  ['Sulama denemesinde tüm dikim bölgelerine su ulaştı mı?', 'Bölge bazlı sulama testi'],
  ['Tutmadığı belirlenen fidanlar yenilenip tekrar kontrol edildi mi?', 'Fidan yenileme ve kontrol kaydı']
 ],
 'SÜ-014': [
  ['Budanacak ağaçlar yerinde işaretlenerek iş emriyle eşleştirildi mi?', 'Konumlu ağaç listesi'],
  ['Budamadan önce dal düşme alanı geçişe kapatıldı mı?', 'Alan güvenliği kontrol kaydı'],
  ['Budama sonrası tehlikeli askıda dal kalmadığı doğrulandı mı?', 'Ağaç bazlı saha kontrol föyü'],
  ['Geçiş açılmadan önce dal atıkları toplandı mı?', 'Atık teslimi ve geçiş açılış kaydı']
 ],
 'SÜ-015': [
  ['Arızalı armatürün konumu ve devresi doğrulandı mı?', 'Aydınlatma krokisi ve arıza kaydı'],
  ['Müdahale öncesinde yetkili ekip enerjinin kesildiğini doğruladı mı?', 'Enerji kesme ve kontrol kaydı'],
  ['Takılan armatür imzalı depo çıkış fişiyle eşleşiyor mu?', 'Depo çıkış fişi ve montaj kaydı'],
  ['Onarım sonrası aydınlık ölçümü belirlenen düzeyi karşılıyor mu?', 'Aydınlık düzeyi ölçüm föyü']
 ],
 // Temizlik İşleri
 'SÜ-016': [
  ['Vardiya rotasında süpürülecek sokaklar ve kesimler tanımlandı mı?', 'Günlük güzergâh çizelgesi'],
  ['Araçla tamamlanan kesimler konum kayıtlarıyla uyuşuyor mu?', 'Araç takip izi ve rota dökümü'],
  ['Elle süpürülen sokaklarda temizlik sonucu sahada doğrulandı mı?', 'Elle süpürme saha formu'],
  ['Atlanan kesimler için ekip dönüşü ve iş bitimi kaydedildi mi?', 'Eksik rota tamamlama kaydı']
 ],
 'SÜ-017': [
  ['Toplama takvimi ilgili mahallelere önceden duyuruldu mu?', 'Mahalle bazlı duyuru kaydı'],
  ['Ambalaj atıkları evsel atıklardan ayrı taşındı mı?', 'Araç yük kontrol formu'],
  ['Net atık ağırlığı dolu ve boş araç tartımlarıyla uyuşuyor mu?', 'Brüt ve dara kantar fişleri'],
  ['Ayrıştırma tesisinin teslim kaydı sevk edilen yükle eşleşiyor mu?', 'Sevk belgesi ve tesis teslim fişi']
 ],
 'SÜ-018': [
  ['Yıkanacak konteynerin kodu saha konumuyla eşleştirildi mi?', 'Konteyner envanteri ve rota kaydı'],
  ['Konteynerin iç ve dış yüzeyleri yıkandı mı?', 'Konteyner bazlı yıkama formu'],
  ['Yıkama sonrasında yüzeylerde atık kalmadığı denetlendi mi?', 'Hijyen kontrol kaydı'],
  ['İlk kontrolden geçmeyen konteynerler tekrar yıkanıp doğrulandı mı?', 'Tekrar yıkama sonucu']
 ],
 'SÜ-019': [
  ['Pazar alanının ekip girişine uygun olduğu zabıtayla teyit edildi mi?', 'Alan teslim kaydı'],
  ['Tezgâh altları dâhil tüm bölümlerde atıklar toplandı mı?', 'Bölüm bazlı temizlik çizelgesi'],
  ['Yıkama gerektiren zeminlerde kalıntılar giderildi mi?', 'Zemin kontrol formu'],
  ['Alan yeniden açılmadan önce yaya geçişi güvenli bulundu mu?', 'Temizlik sonrası saha teslimi']
 ],
 'SÜ-020': [
  ['Vardiya sonunda açık işler iş emri numarasıyla listelendi mi?', 'Açık işler dökümü'],
  ['Rotanın tamamlanmamış kesimleri devralan ekibe bildirildi mi?', 'İşaretli devir güzergâhı'],
  ['Her açık iş için devralan ekip ve hedef bitiş saati tanımlandı mı?', 'Vardiya görev çizelgesi'],
  ['Devralan ekip teslim aldığını zaman bilgisiyle teyit etti mi?', 'Vardiya devir tutanağı']
 ],
 // Mali Hizmetler
 'SÜ-021': [
  ['Vade listesindeki kira bedeli yürürlükteki sözleşmeyle uyumlu mu?', 'Sözleşme ve vade cetveli'],
  ['Tahsilat doğru taşınmaz ve kira dönemine işlendi mi?', 'Tahsilat makbuzu ve taşınmaz kartı'],
  ['Tahsilat toplamı banka ve kasa kayıtlarıyla uyuşuyor mu?', 'Günlük tahsilat mutabakatı'],
  ['Vadesi geçen bakiyeler takip için ilgili birime bildirildi mi?', 'Gecikmiş alacaklar takip listesi']
 ],
 'SÜ-022': [
  ['Birimlerin bildirdiği taahhütler ilgili bütçe tertiplerine işlendi mi?', 'Tertip bazlı taahhüt cetveli'],
  ['Ödemesi yapılan kısım açık taahhüt bakiyesinden düşüldü mü?', 'Ödeme kaydı ve taahhüt dökümü'],
  ['Serbest ödenek hesabı muhasebe kayıtlarıyla karşılaştırıldı mı?', 'Ödenek mutabakat tablosu'],
  ['Ödenek açığı varsa yeni taahhüt öncesinde finansman sorunu çözüldü mü?', 'Güncellenmiş ödenek cetveli']
 ],
 'SÜ-023': [
  ['İptal onayı, salon tahsis kaydı ve ilk tahsilatla eşleşiyor mu?', 'İptal kararı ve tahsilat makbuzu'],
  ['Aynı tahsis için daha önce iade yapılmadığı doğrulandı mı?', 'Tahsis numarasına göre iade dökümü'],
  ['Ödeme hesabı değiştiyse ikinci bir görevli değişikliği doğruladı mı?', 'Hesap değişikliği onay kaydı'],
  ['Onaylanan tutarın hak sahibine ulaştığı banka kaydından teyit edildi mi?', 'Ödeme emri ve banka işlem sonucu']
 ],
 'SÜ-024': [
  ['Birim verileri doğru rapor dönemine ve göstergeye ait mi?', 'Gösterge kartı ve dönem formu'],
  ['Bildirilen gerçekleşme kaynak kayıtlardan yeniden hesaplanabiliyor mu?', 'Gerçekleşme dökümü ve hesap cetveli'],
  ['Hedef ve gerçekleşme aynı ölçü birimiyle karşılaştırıldı mı?', 'Hedef sapma tablosu'],
  ['Açıklama istenen sapmalara ilişkin birim yanıtları rapora işlendi mi?', 'Birim yanıtı ve izleme raporu']
 ],
 'SÜ-025': [
  ['Birim katkıları ilgili genel şart kodlarıyla eşleştirildi mi?', 'Şart ve katkı eşleştirme tablosu'],
  ['Ortak değerlendirmede birimlerin sunduğu kanıtlar dikkate alındı mı?', 'Ortak değerlendirme ve kanıt listesi'],
  ['Önerilen her eylem belirli bir eksikliği gidermeye yönelik mi?', 'Eksiklik ve eylem eşleştirmesi'],
  ['Kurula sunulan planda her eylemin sorumlusu, çıktısı ve bitiş tarihi belli mi?', 'Kurula sunulan uyum eylem planı']
 ],
 // İnsan Kaynakları ve Eğitim
 'SÜ-026': [
  ['Görevin gerektirdiği yetkinlikler başlangıç değerlendirmesiyle karşılaştırıldı mı?', 'Görev tanımı ve yetkinlik formu'],
  ['Görevin yetki sınırları örnek işlem üzerinden anlatıldı mı?', 'Oryantasyon uygulama çizelgesi'],
  ['Görev başında uygulanacak işlemler için yeterlik ölçüldü mü?', 'Uygulama sınavı sonuç formu'],
  ['Eksik kalan beceriler için ek eğitim sonrası yeniden değerlendirme yapıldı mı?', 'Ek eğitim ve tekrar sınavı kaydı']
 ],
 'SÜ-027': [
  ['Eğitim içeriği saha ekibinin karşılaştığı tehlikelere göre seçildi mi?', 'Saha riskleri ve eğitim planı'],
  ['Koruyucu donanımın doğru kullanımı uygulamalı olarak denendi mi?', 'Donanım uygulama gözlem formu'],
  ['Tatbikat sonuçları önceden belirlenen başarı ölçütleriyle değerlendirildi mi?', 'Tatbikat değerlendirme cetveli'],
  ['Başarısız olunan adımlar yeni bir tatbikatta doğrulandı mı?', 'Tekrar tatbikatı tutanağı']
 ],
 'SÜ-028': [
  ['Vekâletin kapsamı ve geçerlilik süresi yazılı olarak belirlendi mi?', 'Vekâlet onayı'],
  ['Vekilin diğer görevleriyle onay yetkisi arasında çakışma olmadığı doğrulandı mı?', 'Görevler ayrılığı matrisi'],
  ['Geçici sistem yetkileri vekâlet kapsamıyla sınırlı mı?', 'Yetki tanımı ve işlem testi'],
  ['Vekâlet sona erdiğinde geçici yetkiler kaldırıldı mı?', 'Yetki sonlandırma kaydı']
 ],
 'SÜ-029': [
  ['İş yükü işlem sayısı ve işlem başına süreyle hesaplandı mı?', 'İş hacmi ve süre ölçüm cetveli'],
  ['Vardiya kapasitesi hesaplanırken izin ve eğitim süreleri düşüldü mü?', 'Net çalışma süresi çizelgesi'],
  ['Önerilen ekip dağılımı yoğun dönemlerdeki iş yükünü karşılıyor mu?', 'Kapasite ve talep karşılaştırması'],
  ['Personel planının maliyeti Mali Hizmetlerle doğrulandı mı?', 'Personel maliyeti değerlendirme formu']
 ],
 'SÜ-030': [
  ['Mali işlem ve hassas bilgi erişimi içeren görevler tarandı mı?', 'Görev ve yetki envanteri'],
  ['Her hassas görev için riske uygun bir kontrol belirlendi mi?', 'Hassas görev ve önlem cetveli'],
  ['Göreve özgü önlemlerin ilgili personele bildirildiği doğrulandı mı?', 'Tebliğ takip kaydı'],
  ['Görev değişiklikleri sonrasında hassas görev listesi güncellendi mi?', 'Değişiklik ve revizyon kayıtları']
 ],
 // Yazı İşleri
 'SÜ-031': [
  ['Teslim alınan ekler üst yazıdaki ek listesiyle karşılaştırıldı mı?', 'Ek sayım kaydı ve üst yazı'],
  ['Taranan ekler doğru evrak kaydında okunabiliyor mu?', 'EBYS belge önizlemesi'],
  ['Süreli evrakın son işlem tarihi sisteme işlendi mi?', 'EBYS süre kaydı'],
  ['Belgenin yetkili birimin iş listesine ulaştığı doğrulandı mı?', 'EBYS havale geçmişi']
 ],
 'SÜ-032': [
  ['Dosya talebinde bulunan birimin erişim yetkisi doğrulandı mı?', 'Arşiv talebi ve yetki çizelgesi'],
  ['Fiziksel kutu kodu elektronik arşiv diziniyle eşleşiyor mu?', 'Kutu etiketi ve arşiv dizini'],
  ['Asıl dosyanın teslimi zimmet kaydına işlendi mi?', 'Arşiv çıkış zimmeti'],
  ['İadede tüm eklerin dosyada olduğu doğrulandı mı?', 'Ek listesi ve iade tutanağı']
 ],
 'SÜ-033': [
  ['Karar numarası ve toplantı tarihi meclis tutanağıyla eşleşiyor mu?', 'Meclis tutanağı ve karar defteri'],
  ['Dağıtım için imzaları tamamlanmış son metin seçildi mi?', 'İmzalı karar nüshası'],
  ['Kararın gereğini yerine getirecek tüm birimler dağıtım listesinde mi?', 'Karar metni ve dağıtım listesi'],
  ['Teslim edilemeyen kararlar yeniden gönderilip alındığı doğrulandı mı?', 'Gönderim ve teslim dökümü']
 ],
 'SÜ-034': [
  ['Muhatabın tebligat adresi gönderimden önce doğrulandı mı?', 'Adres doğrulama kaydı'],
  ['Gönderim yöntemi muhatap ve işlem türüne uygun mu?', 'Tebligat gönderim kaydı'],
  ['Tebliğ tarihi ilgili teslim belgesine dayanıyor mu?', 'Tebliğ mazbatası veya elektronik delil kaydı'],
  ['İade edilen tebligatta iade nedenine uygun işlem başlatıldı mı?', 'İade gerekçesi ve takip kaydı']
 ],
 'SÜ-035': [
  ['İmza yetkisine esas görev bilgisi güncel kadro kaydıyla uyuşuyor mu?', 'Görevlendirme ve kadro kaydı'],
  ['İmzalanabilecek belge türleri ile yetki sınırları açıkça belirtildi mi?', 'İmza yetkileri yönergesi'],
  ['Sistemdeki imza akışı güncel yetki sınırlarıyla uyumlu mu?', 'EBYS imza akışı karşılaştırması'],
  ['Görevi sona erenlerin imza yetkileri kapatıldı mı?', 'Yetki iptal kaydı']
 ],
 // Bilgi İşlem
 'SÜ-036': [
  ['Seçilen yedek, test için belirlenen ruhsat kayıt dönemini kapsıyor mu?', 'Yedekleme envanteri'],
  ['Geri yükleme canlı kayıtlardan ayrı bir test ortamında yapıldı mı?', 'Geri yükleme işlem kaydı'],
  ['Ruhsat birimi örnek dosyaların eklerini açıp doğruladı mı?', 'Ek doğrulama tutanağı'],
  ['Ölçülen geri yükleme süresi hedef süreyle karşılaştırıldı mı?', 'Başlangıç ve bitiş saatli test raporu']
 ],
 'SÜ-037': [
  ['Ayrılış bildirimindeki erişim bitiş zamanı teyit edildi mi?', 'İnsan Kaynakları ayrılış bildirimi'],
  ['İlgili hesaba tanımlı uygulama ve grup yetkileri kaldırıldı mı?', 'Yetki kaldırma dökümü'],
  ['Önceden açık oturumların sonlandığı doğrulandı mı?', 'Oturum kapatma kaydı'],
  ['Erişim kapanış zamanı bildirilen bitiş zamanıyla uyumlu mu?', 'Ayrılış ve erişim kapanış kayıtları']
 ],
 'SÜ-038': [
  ['Örnekler aynı sokağın farklı yazımlarını ve farklı kapı numaralarını içeriyor mu?', 'Adres testi örnek kümesi'],
  ['Aynı konumun farklı yazımları tek adres koduyla eşleşti mi?', 'Beklenen ve üretilen adres kodları'],
  ['Farklı konumların ayrı adres kodlarında kaldığı doğrulandı mı?', 'Hatalı birleşme test sonuçları'],
  ['Kural değişikliğinden sonra önceki doğru eşleşmeler yeniden sınandı mı?', 'Sürüm bazlı tekrar testi']
 ],
 'SÜ-039': [
  ['Destek talebinde sorunlu işlem ve uygulama sürümü tanımlandı mı?', 'Mobil destek talep kaydı'],
  ['Bildirilen sorun test ortamında yeniden gözlendi mi?', 'Hata doğrulama kaydı'],
  ['Düzeltme sonrasında aynı işlem başarıyla tamamlandı mı?', 'Mobil işlem test sonucu'],
  ['Talep kapanmadan önce kullanıcıdan çözüm teyidi alındı mı?', 'Çağrı merkezi geri bildirim kaydı']
 ],
 'SÜ-040': [
  ['Yatırım talebinde çözülecek hizmet sorunu ölçülebilir biçimde tanımlandı mı?', 'İhtiyaç analizi ve başlangıç ölçümü'],
  ['Beklenen fayda mevcut hizmet sonuçlarıyla karşılaştırıldı mı?', 'Fayda hesabı ve dayanak verileri'],
  ['Bakım ve işletme giderleri toplam yatırım maliyetine dâhil edildi mi?', 'Toplam maliyet cetveli'],
  ['Yatırımın öncelik kararı ödenek durumuyla birlikte gerekçelendirildi mi?', 'Bütçe görüşü ve öncelik kararı']
 ]
};
