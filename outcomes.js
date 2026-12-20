// Outcome, year-to-date share in the training scenario. One row per process.
// The numerator and denominator refer to a simulated 100-observation sample.
export const outcomes=`
Onarımdan 90 gün sonra bozulmayan kesimler|91
48 saatte kabulü tamamlanan onarımlar|78
Tekerlekli sandalyeyle kesintisiz geçilen güzergâhlar|94
Yağış sonrası su birikmeyen noktalar|87
Öncelik listesinde programa alınan acil işler|83
Zamanında karşılanan saha talepleri|89
Stok farkı oluşmayan malzeme çıkışları|96
30 gün içinde aynı arızayı tekrarlamayan araçlar|88
Kurulum nedeniyle gecikmeyen etkinlikler|97
Yakıt sapması açıklığa kavuşturulan araçlar|92
Kontrol sonunda atık bulunmayan alanlar|92
72 saatte giderilen ekipman arızaları|72
İlk yaz sonunda yaşayan fidanlar|87
Budama sonrası geçiş engeli kalmayan noktalar|96
Onarım sonrası yeterli aydınlatma sağlanan alanlar|93
Programlanan gün temizlenen sokaklar|89
Geri dönüşüme kabul edilen ambalaj yükleri|92
Kontrolde hijyen koşullarını sağlayan konteynerler|94
Ertesi gün kullanıma hazır pazar alanları|98
Yeni vardiyada atlanmadan tamamlanan işler|86
Vadesi gelen borçta tam ödeme yapan kiracılar|85
Taahhüt sonrası ödenek açığı doğmayan işlemler|93
Süresinde hak sahibine ulaşan iadeler|85
Sapma sonrası düzeltme başlatılan faaliyetler|76
Tekrar incelemede giderildiği doğrulanan eksikler|71
İlk ayda görev yeterliğini sağlayan çalışanlar|87
Uygulamalı güvenlik sınavını geçen çalışanlar|92
Hizmet kesintisi yaşanmayan vekâletler|84
Planlanan kadroyla hizmet süresini koruyan ekipler|88
İkinci kontrolle güvenceye alınan kritik işlemler|78
Aynı gün doğru birime ulaşan belgeler|89
İlk gün eksiksiz erişilen arşiv dosyaları|75
Uygulayıcı birime zamanında ulaşan kararlar|97
İlk gönderimde muhataba ulaşan tebligatlar|85
Yetki tereddüdü olmadan tamamlanan onaylar|89
Hedef sürede geri yüklenen dosyalar|81
Aynı gün erişimi sonlandırılan hesaplar|86
Gerçek mükerrerleri saptayan testler|87
İlk görüşmede çözülen destek talepleri|76
Beklenen faydayı sağlayan dijital yatırımlar|78
İlk yönlendirmede doğru birime ulaşan talepler|93
İş bitiminden bir iş günü içinde bildirilen sonuçlar|84
Yatırım planına yansıyan öncelikli mahalle talepleri|75
Duyuru sonrası kontenjanı dolan etkinlikler|82
Hizmetten memnun kaldığını belirtenler|81
On iş gününde karara bağlanan başvurular|82
Tek ziyarette ihtiyaç tespiti tamamlanan haneler|90
İlk ziyarette haneye ulaşan yardımlar|95
Takviminde hesaba geçen destek ödemeleri|96
Gerekçeli yanıtı süresinde verilen itirazlar|84
Tespit sonrası güvenlik tedbiri alınan yapılar|87
Teknik inceleme sonrası hatasız düzenlenen ruhsatlar|90
Taramadan sonra tam erişilebilen dosyalar|84
Planlanan erişilebilirlik koşullarını sağlayan alanlar|92
Yasal sürede işlem başlatılan aykırılıklar|91
Bitişten en az 90 gün önce incelenen sözleşmeler|70
İtirazsız kesinleşen kira bedelleri|86
Dönem sonunda bakiyesi doğrulanan hesaplar|94
Planlanan sürede kamu kullanımına açılan parseller|77
İkinci işlem gerektirmeyen teslimler|93
Planlanan katılım düzeyine ulaşan etkinlikler|85
Beş iş gününde yanıtlanan salon talepleri|83
İade veya aktarımı doğrulanmış iptaller|88
Atölyeyi tamamlayan kayıtlı katılımcılar|81
Hasarsız teslim alınan salonlar|94
Tek başvuruda sonuçlanan ruhsat talepleri|80
On iş gününde tekrar kontrol edilen iş yerleri|78
Ruhsatla uyumlu fiilî faaliyetler|89
Birimler arasında tekil kodla izlenebilen iş yerleri|95
Sonucu süresinde muhataba ulaşan ruhsatlar|96
Yeniden denetimde uygun duruma gelen iş yerleri|87
30 gün sonra geçişi açık kalan noktalar|89
Pazar sonrası temiz ve düzenli kalan tezgâh alanları|96
Bir ay içinde döküm tekrarlanmayan sahalar|83
Güvenli yaya geçişi sağlanan çalışma alanları|97
Hak kaybı olmadan takip edilen dosyalar|99
İmza öncesinde düzeltilen sakıncalı hükümler|95
Takip sonrası ödeme planına bağlanan alacaklar|74
Süresinde sunulan eksiksiz savunmalar|98
Görüş sonrası ek başvuru gerektirmeyen dosyalar|91
`.trim().split('\n').map(line=>line.split('|'));

// Process order follows services.js. Keep historical labels only to identify untouched examples.
export const outputs=`Bakım ve onarımı tamamlanıp kabul edilen asfalt yol uzunluğu|Onaylı metraj ve kabul tutanağı. Aynı yol kesimini şerit ve katman sayısından bağımsız, eksen uzunluğuyla bir kez sayın. Yama alanını kilometreye çevirmeyin.
Saha kabulü tamamlanan kaldırım onarımı sayısı|Kabul tutanağındaki benzersiz iş emri. Aynı arıza için yinelenen başvuruları ve düzeltme ziyaretlerini tekrar saymayın.
Erişilebilirlik kontrolünden geçen kesintisiz yaya yolu uzunluğu|Eğim ve geçiş kontrol formu ile kabul metrajı. Aynı kesimi bir kez ölçün. Stratejik planda 1.000 metre 1 km olarak gösterilir.
Temizliği ve akış testi tamamlanan yağmur suyu ızgarası sayısı|Izgara envanteri ve bakım fişi
Yatırım öncelik listesi onaylanan mahalle sayısı|Onaylı mahalle listesi
Muayene ve kabulü tamamlanan malzeme alımı sayısı|Muayene ve kabul tutanağı
İş emriyle eşleştirilen depo çıkış fişi sayısı|Stok çıkış defteri
Bakımı tamamlanarak hizmete verilen araç sayısı|Servis teslim fişi ve araç plakası
Kurulumu teslim edilen etkinlik salonu sayısı (etkinlik bazında)|Kurulum teslim formu
Tüketim mutabakatı tamamlanan araç-ay sayısı|Yakıt fişi ve araç takip çizelgesi
Temizlenen park alanı (her hizmet turunda bir kez)|Alan krokisi ve günlük çalışma çizelgesi
Onarılıp güvenlik kontrolünden geçen oyun grubu sayısı|Bakım ve güvenlik kontrol formu
Halkın kullanımına açılan yeni yeşil alan|Alan kabul metrajı ve park envanteri
Budaması tamamlanan ağaç sayısı|Ağaç envanteri ve iş emri
Onarılarak devreye alınan armatür sayısı|Aydınlatma test tutanağı
Süpürülen güzergâhların toplam uzunluğu (tur bazında)|GPS rota kaydı
Ayrı toplanıp tesise teslim edilen ambalaj atığı miktarı|Net ağırlık gösteren kantar fişleri
Yıkama ve dezenfeksiyonu tamamlanan konteyner sayısı (tur bazında)|Konteyner kodu ve yıkama fişi
Temizliği tamamlanan pazar yeri sayısı (kuruluş günü bazında)|Saha teslim tutanağı
Tutanakla devredilen vardiya sayısı|Vardiya devir defteri
Kira tahsilatı için düzenlenen makbuz sayısı|Gelir muhasebesi kayıtları
Taahhütlerle karşılaştırılan birim ödenek cetveli sayısı|Aylık ödenek izleme cetveli
Banka kaydıyla doğrulanan salon bedeli iadesi sayısı|Banka dekontu ve ödeme emri
İncelemesi tamamlanan birim performans raporu sayısı|Çeyrek dönem izleme raporları
Birleştirme öncesi incelenen iç kontrol formu sayısı|Birim form kayıt çizelgesi
Oryantasyonu tamamlayan çalışan sayısı|Oryantasyon katılım listesi
İş sağlığı ve güvenliği eğitimini tamamlayan personel sayısı|İmzalı katılım ve sınav listesi
Vekili belirlenip erişim yetkisi doğrulanan görev sayısı|Vekâlet onayı ve erişim testi
İş yükü analizi tamamlanan müdürlük sayısı|İş gücü planı
Kontrol önlemi personele bildirilen hassas görev sayısı|Tebliğ belgesi
Kaydedilip ilgili müdürlüğe sevk edilen evrak sayısı|EBYS sevk günlüğü
Arşivden bulunarak teslim edilen dosya sayısı|Arşiv ödünç defteri
İlgili birimlere dağıtımı tamamlanan meclis kararı sayısı|Karar numarası ve EBYS teslim kaydı
Gönderimi kayda alınan tebligat sayısı|Posta ve elektronik tebligat kayıtları
İmza yönergesine göre gözden geçirilen yetki sayısı|Yetki kontrol listesi
Tamamlanan ruhsat verisi geri yükleme testi sayısı|Yedekleme test tutanağı
Ayrılış nedeniyle erişimi kapatılan hesap sayısı|Hesap kapatma günlüğü
Adres eşleştirme testinde sonucu doğrulanan senaryo sayısı|Beklenen ve gerçekleşen sonuç listesi
Çözümü kullanıcı tarafından doğrulanan destek talebi sayısı|Destek kayıt sistemi
Fayda ve maliyet analizi tamamlanan proje sayısı|Proje değerlendirme formu
Kayda alınarak birime iletilen tekil başvuru sayısı|Çağrı merkezi başvuru numarası
İletim sonucu kaydedilen hizmet bildirimi sayısı|SMS ve e-posta teslim raporu
İhtiyaç analizi raporu tamamlanan mahalle sayısı|Mahalle toplantı tutanakları ve raporlar
Yayımlanan etkinlik duyurusu sayısı|Yayın arşivi
Geçerli yanıt alınan memnuniyet anketi sayısı|Tekilleştirilmiş anket kayıtları
Komisyon kararı verilen sosyal yardım başvurusu sayısı|Komisyon karar defteri
Yerinde inceleme raporu düzenlenen hane sayısı|Hane ziyaret raporu
Hak sahibine imza karşılığında teslim edilen gıda paketi sayısı|Teslim tutanağı ve depo çıkış fişi
Hesaba geçtiği doğrulanan destek ödemesi sayısı|Banka ödeme listesi
Gerekçeli kararla sonuçlandırılan yardım itirazı sayısı|İtiraz karar defteri
Yıllık program kapsamında yerinde incelenen yapı sayısı|Yapı kimlik numarası ve tespit formu
Ruhsat incelemesi tamamlanan proje sayısı|Proje inceleme çizelgesi
Taranıp son onaylı projesiyle eşleştirilen yapı dosyası sayısı|Dijital arşiv dizini
Erişilebilirlik incelemesi tamamlanan kamusal alan planı sayısı|Plan kontrol tutanağı
Yerinde inceleme sonucunda düzenlenen yapı tespit tutanağı sayısı|Tespit defteri
Bitiş tarihi ve hükümleri incelenen kira sözleşmesi sayısı|Sözleşme takip defteri
Kira bedeli tespit raporu düzenlenen taşınmaz sayısı|Bedel tespit komisyonu tutanağı
Bakiye mutabakatı tamamlanan kira hesabı sayısı|Kira alt hesapları ve mutabakat cetveli
Tapu tescili tamamlanan parsel sayısı|Tapu tescil belgesi
Tutanakla teslim edilen taşınmaz sayısı|Yer teslim tutanağı
Gerçekleştirilen mahalle kültür etkinliği sayısı|Etkinlik sonuç raporu
Karara bağlanan salon tahsisi sayısı|Salon tahsis defteri
İade veya aktarım işlemi tamamlanan rezervasyon iptali sayısı|Rezervasyon ve ödeme kayıtları
Kaydı kesinleşen atölye katılımcısı sayısı|Kesin kayıt listesi
Etkinlik sonunda tutanakla geri alınan salon sayısı|Salon kabul tutanağı
İncelemesi sonuçlanan iş yeri ruhsat başvurusu sayısı|Ruhsat başvuru defteri
Düzeltme süresi sonunda kontrol edilen dosya sayısı|Süre takip çizelgesi
Faaliyet konusu ruhsatıyla karşılaştırılan iş yeri sayısı|Ruhsat ve yerinde denetim tutanağı
Tekil iş yeri numarasıyla eşleştirilen kayıt sayısı|İş yeri sicili
Sonucu başvuru sahibine tebliğ edilen ruhsat belgesi sayısı|Tebliğ alındısı
Gerçekleştirilen iş yeri tekrar denetimi sayısı|İlk ve tekrar denetim tutanakları
Yaya geçişine açılan kaldırım noktası sayısı|Konumlu saha kontrol formu
Pazar düzeni denetiminde kontrol edilen tezgâh sayısı|Pazar denetim çizelgesi
Yerinde incelenen kaçak döküm ihbarı sayısı|Konumlu ihbar tutanağı
Geçici yaya güvenliği denetlenen çalışma sahası sayısı|Saha güvenlik listesi
Usul süresi hesaplanıp takvime alınan dava dosyası sayısı|Dava takip sistemi ve tebliğ tarihi
Yazılı hukuki görüş verilen sözleşme sayısı|Görüş yazısı ve sözleşme dosyası
Kira alacağı için başlatılan icra takibi sayısı|İcra dosyası ve takip numarası
Mahkemeye sunulan idari dava savunması sayısı|UYAP gönderim belgesi
Hukuki incelemesi tamamlanarak yanıtlanan talep sayısı|EBYS görüş yazısı`.split('\n').map(line=>line.split('|'));
export const resultNames=`Kabulden sonraki 90 gün içinde aynı kesimde tekrar onarım gerektirmeyen işlerin oranı
İlk bildirimden itibaren 48 saat içinde kabulü tamamlanan kaldırım onarımlarının oranı
Erişilebilirlik denetiminde kesintisiz geçiş testini sağlayan yaya güzergâhlarının oranı
Bakım sonrası ilk yağışta su birikmesi kaydedilmeyen noktaların oranı
Acil olarak sınıflandırılan taleplerin yatırım programına alınma oranı
Talep formundaki teslim tarihine kadar karşılanan malzeme taleplerinin oranı
Stok farkı oluşmayan depo çıkışlarının oranı
Bakım sonrası 30 gün içinde aynı arızayı tekrarlamayan araçların oranı
Kurulum gecikmesi olmadan başlayan etkinliklerin oranı
Tüketim sapması saptanan araçlardan farkı belgelerle açıklananların oranı
İlk saha kontrolünde atık tespit edilmeyen park alanlarının oranı
72 saatte giderilen oyun grubu arızalarının oranı
Dikilen fidanlardan ilk yaz sonunda canlı olanların oranı
Budamadan sonra geçişi engelleyen dal kalmayan noktaların oranı
Ölçümde proje aydınlık düzeyini sağlayan onarım noktalarının oranı
Programlanan günde temizlenen sokakların planlanan sokaklara oranı
Geri dönüşüm tesisinin kabul ettiği ambalaj yüklerinin oranı
Yıkama sonrası kontrol listesindeki tüm koşulları sağlayan konteynerlerin oranı
Ertesi gün açılış kontrolünü geçen pazar alanlarının oranı
Yeni vardiyaya devredilen işlerin vardiya sonunda tamamlanma oranı
Vadesi gelen kira borcunun tamamını ödeyen kiracıların oranı
Taahhüt kaydı sonrası ödenek açığı oluşmayan işlemlerin oranı
İade takviminde belirtilen tarihe kadar hesaba geçen ödemelerin oranı
Hedef sapması saptanan faaliyetlerden düzeltici işlem başlatılanların oranı
Tekrar incelemede kapatılan eksikliklerin oranı
İşe girişten itibaren 30 gün içinde oryantasyon sınavında en az 70 puan alanların oranı
Uygulamalı güvenlik sınavında en az 70 puan alan katılımcıların oranı
Vekâlet süresinde işlem gecikmesi kaydedilmeyen görevlendirmelerin oranı
İş gücü planı uygulandıktan sonra hizmet standardı süresini aşmayan ekiplerin oranı
İkinci kontrol kaydı bulunan kritik işlemlerin oranı
EBYS kaydıyla aynı gün doğru müdürlüğe havale edilen evrakın oranı
Talep günü eksiksiz teslim edilen arşiv dosyalarının oranı
Kararda belirtilen tarihe kadar uygulayıcı müdürlüğe iletilen kararların oranı
İlk gönderimde muhataba ulaşan tebligatların oranı
Yetki uyuşmazlığı nedeniyle iade edilmeyen onay işlemlerinin oranı
Kurtarma planındaki süre içinde açılıp doğrulanan yedek dosyaların oranı
Ayrılış günü erişimi kapatılan hesapların oranı
Bilinen mükerrer adreslerden testte doğru tespit edilenlerin oranı
İlk görüşmede çözülen destek taleplerinin oranı
İlk yıl sonunda proje onayındaki tasarruf hedefine ulaşan yatırımların oranı
İlk sevkte ilgili müdürlükçe kabul edilen tekil başvuruların oranı
İş bitimini izleyen bir iş günü içinde sonucu bildirilen başvuruların oranı
Öncelikli mahalle taleplerinin yatırım planına alınma oranı
Duyurusu yapılan kontenjanlı etkinliklerde tam doluluğa ulaşanların oranı
Beşli memnuniyet ölçeğinde 4 veya 5 veren katılımcıların oranı
Başvuru tarihinden itibaren 10 iş gününde karara bağlanan yardım başvurularının oranı
Tek ziyarette ihtiyaç tespiti tamamlanan hanelerin oranı
İlk ziyarette teslim edilen gıda paketlerinin oranı
Ödeme takvimindeki tarihte hesaba geçen desteklerin oranı
İlan edilen yanıt süresi içinde gerekçeli karar bildirilen itirazların oranı
Tedbir gereken yapılardan tutanaktaki süre içinde önlem alındığı doğrulananların oranı
Teknik hata nedeniyle yeniden düzenlenmeyen yapı ruhsatlarının oranı
Taramadan sonra bütün ekleri açılabilen dosyaların oranı
Projede belirtilen tüm erişilebilirlik ölçütlerini karşılayan alanların oranı
Yasal sürede işlem başlatılan yapı aykırılıklarının oranı
Bitişinden en az 90 gün önce incelemeye alınan kira sözleşmelerinin oranı
İtirazsız kesinleşen kira bedeli tespitlerinin oranı
Dönem sonunda bakiyesi doğrulanan kira hesaplarının oranı
Proje takvimine uygun olarak kamu kullanımına açılan parsellerin oranı
İlk incelemede eksiksiz teslim tutanağı düzenlenen taşınmazların oranı
Etkinlik planında belirtilen asgari katılımcı sayısına ulaşan etkinliklerin oranı
Beş iş gününde yanıtlanan salon tahsis taleplerinin oranı
İptal edilen rezervasyonlarda iadesi veya aktarımı belgelenen işlemlerin oranı
Atölyeyi tamamlayan kayıtlı katılımcıların oranı
Hasarsız teslim alınan salonların oranı
Eksik belge nedeniyle iade edilmeden sonuçlanan ruhsat başvurularının oranı
Düzeltme süresi bitiminden itibaren 10 iş gününde tekrar denetlenen iş yerlerinin oranı
Fiilî faaliyeti ruhsatına uygun iş yerlerinin oranı
Birim kayıtlarında aynı tekil kodla izlenen iş yerlerinin oranı
Hizmet standardındaki sürede sonucu bildirilen ruhsat başvurularının oranı
Tekrar denetlenen iş yerlerinden önceki aykırılıkların tamamını giderenlerin oranı
30 gün sonra geçişi açık kalan kaldırımların oranı
Pazar kapanışında atık bırakılmadığı doğrulanan tezgâh alanlarının oranı
30 gün içinde tekrar kaçak döküm kaydedilmeyen sahaların oranı
Geçici yaya geçişi kontrol listesini eksiksiz karşılayan çalışma alanlarının oranı
Süresi dolan usul işlemlerinden yasal süresi içinde tamamlananların oranı
Hukuk görüşünde değişiklik istenen maddelerden imza öncesinde düzeltilenlerin oranı
İcra takibi sonrası ödeme planına bağlanan kira alacaklarının oranı
Yasal süresi içinde tüm ekleriyle sunulan savunmaların oranı
Hukuki görüş sonrası ek bilgi talebi gelmeyen dosyaların oranı`.split('\n');
export function metricTitle(i,type,service){
 if(type==='Çıktı')return outputs[i][0];
 if(type==='Sonuç')return resultNames[i];
 if(type==='Girdi')return 'Fiilen çalışılan toplam personel süresi';
 if(type==='Kalite')return 'İlk kontrolde düzeltme gerektirmeyen işlerin oranı';
 const times={6:'Depo çıkış fişi başına ortalama hazırlama süresi',11:'Oyun grubu onarımı başına ortalama çalışma süresi',16:'Bir ton ambalaj atığının ortalama toplama süresi',21:'Ödenek cetveli başına ortalama kontrol süresi',26:'Katılımcı başına ortalama saha güvenliği eğitim süresi',31:'Talep başına ortalama arşiv dosyası bulma süresi',36:'Hesap başına ortalama erişim kapatma süresi',41:'Bildirim başına ortalama gönderim süresi',46:'Hane başına ortalama yerinde inceleme süresi',51:'Proje başına ortalama ruhsat inceleme süresi',56:'Taşınmaz başına ortalama kira bedeli tespit süresi',61:'Tahsis başına ortalama salon takvimi kontrol süresi',66:'Dosya başına ortalama düzeltme süresi kontrolü',71:'Nokta başına ortalama kaldırım işgali giderme süresi',76:'Sözleşme başına ortalama görüş hazırlama süresi'};
 if(times[i])return times[i];
 return ['Bir kilometre yolda ortalama asfalt serim süresi','İş emri başına ortalama kaldırım onarım süresi','Erişilebilir yaya yolu yapımında metre başına ortalama çalışma süresi'][i]||
  (i===10?'Metrekare başına ortalama park temizliği süresi':service+' · Birim başına ortalama işlem süresi');
}
