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
  ['İlk bildirim saati ve hasarlı kesimin ölçüleri kaydedildi mi?', 'Zaman damgalı başvuru ve metraj krokisi'],
  ['Onarım boyunca güvenli bir geçici yaya yolu sağlandı mı?', 'Geçici geçiş kontrol formu'],
  ['Yeni taşların kotu ve yüzey eğimi projeye uygun mu?', 'Kot ve eğim ölçüm föyü'],
  ['Saha kabulü ilk bildirimden itibaren 48 saatte tamamlandı mı?', 'Başvuru kaydı ve saatli kabul tutanağı']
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
  ['Alım onayından önce serbest ödenek doğrulandı mı?', 'Ödenek kontrol kaydı'],
  ['İmzalanan sözleşme, onaylanan teklifle ve şartnameyle uyumlu mu?', 'İhale kararı, şartname ve imzalı sözleşme'],
  ['Kabul komisyonu malın miktar ve niteliğini sözleşmeyle karşılaştırdı mı?', 'Sözleşme ve muayene kabul tutanağı']
 ],
 'SÜ-007': [
  ['Malzeme talebi açık bir iş emrine dayanıyor mu?', 'İş emri ve malzeme talep fişi'],
  ['Depodaki kullanılabilir stok talebi karşılıyor mu?', 'Stok kartı ve talep fişi'],
  ['Çıkış limiti aşıldıysa malzeme tesliminden önce ek onay alındı mı?', 'Limit uyarısı ve ek onay kaydı'],
  ['Teslimden sonra fiilî stok kayıtlı bakiyeyle eşleşti mi?', 'İmzalı teslim belgesi ve sayım cetveli']
 ],
 'SÜ-008': [
  ['Arıza bildirimi doğru aracın bakım geçmişiyle eşleştirildi mi?', 'Araç bakım kartı'],
  ['Bakım süresince hizmet için yedek araç planlandı mı?', 'Servis takvimi ve yedek araç görevlendirmesi'],
  ['Onarımı yapan ekipten bağımsız bir teknisyen aracı test etti mi?', 'Servis iş emri ve imzalı test formu'],
  ['Araç, kullanıma uygunluk onayından sonra mı göreve çıktı?', 'Servis teslimi ve araç görev fişi']
 ],
 'SÜ-009': [
  ['Etkinlik için yeterli ekip ve donanım ayrıldı mı?', 'Etkinlik takvimi ve kaynak planı'],
  ['Salona sevk edilen ekipman kurulum listesiyle uyuşuyor mu?', 'Sevk fişi ve kurulum listesi'],
  ['Teknik prova ve güvenlik kontrolü etkinlikten önce tamamlandı mı?', 'Teknik prova ve güvenlik formu'],
  ['Etkinlik bitiminde geri alınan ekipman teslim listesiyle karşılaştırıldı mı?', 'Ekipman iade tutanağı']
 ],
 'SÜ-010': [
  ['Yakıt ikmali onaylı plaka ve limitlerle uyumlu mu?', 'Plaka yetki listesi, limit cetveli ve yakıt fişleri'],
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
  ['İlk bildirimden itibaren 72 saatte güvenli açılış sağlandı mı?', 'İhbar saati ve açılış tutanağı']
 ],
 'SÜ-013': [
  ['Parselin kullanım hakkı ve imar kararı doğrulandı mı?', 'Tapu veya tahsis belgesi ve imar planı'],
  ['Dikilen türler ve adetler bitkilendirme projesiyle örtüşüyor mu?', 'Dikim cetveli ve proje'],
  ['Sulama denemesinde tüm dikim bölgelerine su ulaştı mı?', 'Bölge bazlı sulama testi'],
  ['Hizmete açılan alanın metrajı envantere bir kez işlendi mi?', 'Kabul metrajı ve yeşil alan envanteri']
 ],
 'SÜ-014': [
  ['Ağaç bazında sağlık ve devrilme riski değerlendirildi mi?', 'Konumlu ağaç envanteri ve uzman raporu'],
  ['Müdahale öncesi gerekli izinler alınıp alan güvene alındı mı?', 'İzin yazısı ve alan güvenliği formu'],
  ['Budama sonrası tehlikeli askıda dal kalmadığı doğrulandı mı?', 'Ağaç bazlı saha kontrol föyü'],
  ['Geçiş açılmadan önce dal atıkları toplandı mı?', 'Atık teslimi ve geçiş açılış kaydı']
 ],
 'SÜ-015': [
  ['Arızalı armatürün konumu ve devresi doğrulandı mı?', 'Aydınlatma krokisi ve arıza kaydı'],
  ['Yetkili ekip müdahale öncesinde beslemeyi kilitleyip gerilimsizliği doğruladı mı?', 'Enerji kesme ve kontrol kaydı'],
  ['Devreye alma öncesinde elektriksel koruma test edildi mi?', 'Elektrik güvenliği test tutanağı'],
  ['Arıza 72 saat içinde giderilip aydınlık düzeyi doğrulandı mı?', 'Saatli arıza kaydı ve aydınlık ölçüm föyü']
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
  ['Noktadaki konteyner kapasitesi atık miktarına uygun mu?', 'Konumlu envanter ve doluluk çizelgesi'],
  ['Hasarlı kaplar yenilenip sızıntı kontrolü yapıldı mı?', 'Değişim fişi ve sızdırmazlık tutanağı'],
  ['Yıkama ve dezenfeksiyon sonucu yerinde doğrulandı mı?', 'Hijyen kontrol formu ve tarihli fotoğraf'],
  ['Temizlik sıklığı doluluk ve şikâyetlere göre güncellendi mi?', 'Doluluk raporu, başvuru listesi ve güncel rota']
 ],
 'SÜ-019': [
  ['Pazar alanının ekip girişine uygun olduğu zabıtayla teyit edildi mi?', 'Alan teslim kaydı'],
  ['Ambalaj ve diğer atıklar ayrı toplanıp sevk edildi mi?', 'Atık türüne göre düzenlenen sevk fişleri'],
  ['Yıkama gerektiren zeminlerde kalıntılar giderildi mi?', 'Zemin kontrol formu'],
  ['Alan yeniden açılmadan önce yaya geçişi güvenli bulundu mu?', 'Temizlik sonrası saha teslimi']
 ],
 'SÜ-020': [
  ['Önceki vardiyadan kalan noktalar yeni rotaya alındı mı?', 'Devir tutanağı ve güncel rota çizelgesi'],
  ['Görevlendirilen araçların kapasitesi rota için yeterli mi?', 'Tahmini yük ve araç kapasite cetveli'],
  ['Planlı tüm noktalardan atık alındığı doğrulandı mı?', 'Toplama noktası listesi ve araç konum kayıtları'],
  ['Araç seferleri aktarma tesisi teslim kayıtlarıyla eşleşti mi?', 'Sefer dökümü ve kantar fişleri']
 ],
 // Mali Hizmetler
 'SÜ-021': [
  ['Kiracı, vade ve artış oranı sözleşmeye göre tahakkuka işlendi mi?', 'Kira sözleşmesi ve tahakkuk cetveli'],
  ['Tahsilat doğru taşınmaz ve kira dönemine işlendi mi?', 'Tahsilat makbuzu ve taşınmaz kartı'],
  ['Tahsilat toplamı banka ve kasa kayıtlarıyla uyuşuyor mu?', 'Günlük tahsilat mutabakatı'],
  ['Vadesi geçen bakiyeler takip için ilgili birime bildirildi mi?', 'Gecikmiş alacaklar takip listesi']
 ],
 'SÜ-022': [
  ['Birim teklifleri, gelir tahmini ve gider tavanlarıyla uyumlu mu?', 'Bütçe teklifleri ve kaynak tablosu'],
  ['Bütçe kararındaki tutarlar doğru tertiplere aktarıldı mı?', 'Meclis kararı ve ödenek cetvelleri'],
  ['Serbest ödenek hesabında açık taahhütler dikkate alındı mı?', 'Taahhüt cetveli ve aylık ödenek dökümü'],
  ['Ödenek açığı varsa yeni taahhüt öncesinde finansman sorunu çözüldü mü?', 'Güncellenmiş ödenek cetveli']
 ],
 'SÜ-023': [
  ['Ödeme emrinin imzaları ve dayanak belgeleri tam mı?', 'İmzalı ödeme emri ve ekler listesi'],
  ['Aynı dayanak için ikinci bir ödeme veya iade önlendi mi?', 'Belge numarasına göre ödeme ve iade dökümü'],
  ['Ödeme hesabı değiştiyse ikinci bir görevli değişikliği doğruladı mı?', 'Hesap değişikliği onay kaydı'],
  ['Onaylanan tutarın hak sahibine ulaştığı banka kaydından teyit edildi mi?', 'Ödeme emri ve banka işlem sonucu']
 ],
 'SÜ-024': [
  ['Hedeflerin kaynağı ve ölçüm yöntemi programda tanımlandı mı?', 'Performans programı ve gösterge kartı'],
  ['Bildirilen gerçekleşme kaynak kayıtlardan yeniden hesaplanabiliyor mu?', 'Gerçekleşme dökümü ve hesap cetveli'],
  ['Hedef ve gerçekleşme aynı ölçü birimiyle karşılaştırıldı mı?', 'Hedef sapma tablosu'],
  ['Sapmalara yönelik önlemlerin sorumlusu ve süresi belirlendi mi?', 'Birim açıklamaları ve izleme raporu']
 ],
 'SÜ-025': [
  ['Her eksiklik ilgili genel şart ve kanıtla eşleştirildi mi?', 'Şart bazlı değerlendirme ve kanıt cetveli'],
  ['Birimlerden gelen risklerin stratejik hedeflere etkisi incelendi mi?', 'Risk bildirimleri ve hedef bazlı değerlendirme'],
  ['Uyum ve risk planlarında sorumlu, çıktı ve bitiş tarihi belli mi?', 'Plan taslakları ve kurul değerlendirme tutanağı'],
  ['Onaylanan iki planın eylemleri izleme takvimine alındı mı?', 'Üst yönetici onayları ve izleme takvimi']
 ],
 // İnsan Kaynakları ve Eğitim
 'SÜ-026': [
  ['Atama koşulları özlük dosyasındaki nitelik belgeleriyle doğrulandı mı?', 'Atama onayı ve özlük dosyası kontrol formu'],
  ['Görevin yetki sınırları örnek işlem üzerinden anlatıldı mı?', 'Oryantasyon uygulama çizelgesi'],
  ['Görev başında uygulanacak işlemler için yeterlik ölçüldü mü?', 'Uygulama sınavı sonuç formu'],
  ['Görev erişimleri yeterlik onayından sonra ve görev kapsamıyla sınırlı olarak açıldı mı?', 'Yeterlik onayı ve erişim açılış dökümü']
 ],
 'SÜ-027': [
  ['Eğitim içeriği saha ekibinin karşılaştığı tehlikelere göre seçildi mi?', 'Saha riskleri ve eğitim planı'],
  ['Koruyucu donanımın doğru kullanımı uygulamalı olarak denendi mi?', 'Donanım uygulama gözlem formu'],
  ['Tatbikat sonuçları önceden belirlenen başarı ölçütleriyle değerlendirildi mi?', 'Tatbikat değerlendirme cetveli'],
  ['Ek eğitim gerektiren adımlar sahada yeniden gözlenerek doğrulandı mı?', 'Ek eğitim sonrası saha gözlem tutanağı']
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
  ['Eski ve yeni görevlinin erişimleri devir tutanağıyla uyumlu mu?', 'İmzalı devir tutanağı ve yetki dökümü'],
  ['Devir sonrası ilk kritik işlem bağımsız ikinci onaydan geçti mi?', 'İlk işlem kaydı ve onay geçmişi']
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
  ['Gündeme alınan teklifin dayanakları ve gerekli görüşleri tam mı?', 'Gündem dosyası ve Hukuk İşleri görüşü'],
  ['İmzalı kararın metni, numarası ve tarihi meclis tutanağıyla örtüşüyor mu?', 'İmzalı karar ve toplantı tutanağı'],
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
  ['Seçilen yedeğin güncelliği ve veri bütünlüğü doğrulandı mı?', 'Yedekleme günlüğü ve bütünlük test raporu'],
  ['Geri yükleme canlı kayıtlardan ayrı bir test ortamında yapıldı mı?', 'Geri yükleme işlem kaydı'],
  ['Ruhsat birimi örnek dosyaların eklerini açıp doğruladı mı?', 'Ek doğrulama tutanağı'],
  ['Ölçülen geri yükleme süresi hedef süreyle karşılaştırıldı mı?', 'Başlangıç ve bitiş saatli test raporu']
 ],
 'SÜ-037': [
  ['Hesap değişikliği güncel görev ve süre onayına dayanıyor mu?', 'Personel hareketi bildirimi ve rol onayı'],
  ['Önceki görevden kalan uygulama ve grup yetkileri kaldırıldı mı?', 'Değişiklik öncesi ve sonrası yetki dökümleri'],
  ['Eski oturumlar bildirilen bitiş zamanında kapatıldı mı?', 'Personel bildirimi ve oturum kapatma günlüğü'],
  ['İkinci uzman yalnızca onaylı erişimlerin çalıştığını sınadı mı?', 'Yetkili ve yetkisiz işlem test tutanağı']
 ],
 'SÜ-038': [
  ['Örnekler aynı sokağın farklı yazımlarını ve farklı kapı numaralarını içeriyor mu?', 'Adres testi örnek kümesi'],
  ['Aynı konumun farklı yazımları tek adres koduyla eşleşti mi?', 'Beklenen ve üretilen adres kodları'],
  ['Farklı konumların ayrı adres kodlarında kaldığı doğrulandı mı?', 'Hatalı birleşme test sonuçları'],
  ['Kural değişikliğinden sonra aynı hasar için tek iş emri oluştuğu sınandı mı?', 'Sürüm testi ve konum bazlı iş emri dökümü']
 ],
 'SÜ-039': [
  ['Kesintiden etkilenen işlem, sürüm ve saat kaydedildi mi?', 'Dijital hizmet arıza kaydı'],
  ['Bildirilen sorun test ortamında yeniden gözlendi mi?', 'Hata doğrulama kaydı'],
  ['Düzeltme sonrasında aynı işlem veri kaybı olmadan tamamlandı mı?', 'İşlem öncesi ve sonrası test kayıtları'],
  ['Talep kapanmadan önce kullanıcıdan çözüm teyidi alındı mı?', 'Çağrı merkezi geri bildirim kaydı']
 ],
 'SÜ-040': [
  ['Yatırım talebinde çözülecek hizmet sorunu ölçülebilir biçimde tanımlandı mı?', 'İhtiyaç analizi ve başlangıç ölçümü'],
  ['Bakım ve işletme giderleri toplam yatırım maliyetine dâhil edildi mi?', 'Toplam maliyet cetveli'],
  ['Yatırımın öncelik kararı ödenek durumuyla birlikte gerekçelendirildi mi?', 'Bütçe görüşü ve öncelik kararı'],
  ['Devreye alınan projelerin hizmete etkisi başlangıç ölçümüyle karşılaştırıldı mı?', 'Proje bazlı fayda gerçekleşme raporu']
 ]
};
