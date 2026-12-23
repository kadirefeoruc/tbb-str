// Birimin başka bir müdürlüğün sürecinde üstlendiği adımlara ait kontroller.
export const contributions = {
  'SÜ-001': {
    'İhale ve malzeme teminini tamamla': ['İhale kapsamında teslim alınan yol malzemesi, onaylı ihtiyaç listesini karşılıyor mu?', 'İhale dosyası ve malzeme kabul fişi'],
    'Aynı konumdaki bildirimleri eşleştir': ['Aynı konumdaki aynı arızaya ait bildirimler ilk başvuru saati korunarak tek iş emrine bağlandı mı?', 'Başvuru ve iş emri eşleştirme kaydı'],
    'Yol kenarını temizle ve dalları buda': ['Yol kenarındaki atık ve sarkan dallar çalışma alanından uzaklaştırıldı mı?', 'Konumlu iş bitim fotoğrafı'],
    'Her başvuru sahibine sonucu bildir': ['Birleştirilen iş emrine bağlı her başvuru için sonuç bildirimi kaydı var mı?', 'Başvuru bazında bildirim dökümü']
  },
  'SÜ-002': {
    'Taş ve bordürleri teslim et': ['Teslim edilen taş ve bordür miktarları onarım talebiyle eşleşiyor mu?', 'Malzeme talebi ve teslim fişi'],
    'Adresi ve hasar fotoğrafını doğrula': ['Fotoğraftaki kaldırım hasarının bildirilen adreste olduğu doğrulandı mı?', 'Adres doğrulama kaydı ve hasar fotoğrafı'],
    'Geçici yaya yolunu güvene al': ['Çalışma başlamadan önce yayalar için kesintisiz ve güvenli bir geçiş ayrıldı mı?', 'Geçici yaya güzergâhı kontrol kaydı'],
    'Geçici bariyerleri kaldır': ['Geçici bariyerler ancak kaldırımın güvenli olduğu doğrulandıktan sonra mı kaldırıldı?', 'Saha kontrol ve bariyer kaldırma saatleri'],
    'Onarım sonucunu ilgilisine bildir': ['Başvuru sahibine bildirilen onarım sonucu ilgili iş emrindeki sonuçla aynı mı?', 'Kapanış kaydı ve bildirim metni']
  },
  'SÜ-003': {
    'Erişim engelini kullanıcıyla belirle': ['Kullanıcının geçişini engelleyen nokta kendisiyle birlikte yerinde belirlendi mi?', 'Güzergâh üzerindeki engel tespit notu'],
    'Yol sınırını ve kotları doğrula': ['Güzergâhtaki yol sınırları ve kotlar onaylı planla karşılaştırıldı mı?', 'Plan paftası ve kot ölçüm cetveli'],
    'Dokunsal yüzeyi temin et': ['Temin edilen dokunsal yüzeyin özellikleri projedeki kullanım amacına uygun mu?', 'Ürün teknik föyü ve proje detayı'],
    'Güzergâhı kullanıcıyla birlikte dene': ['Kullanıcıyla yapılan denemede güzergâhın tamamında kesintisiz geçiş sağlandı mı?', 'Kullanıcıyla saha deneme tutanağı']
  },
  'SÜ-004': {
    'Çalışma alanını şeritle ayır': ['Izgara çevresi çalışma başlamadan önce güvenlik şeridiyle ayrıldı mı?', 'Çalışma öncesi saha fotoğrafı'],
    'Tıkanan ızgarayı konumuyla bildir': ['Tıkanıklık bildirimi ekibin doğru ızgarayı bulmasına yetecek konum bilgisi içeriyor mu?', 'Konum işaretli arıza bildirimi'],
    'Izgaradaki atığı topla ve taşı': ['Izgaradan çıkarılan atık belirlenen toplama noktasına taşındı mı?', 'Atık taşıma ve teslim kaydı'],
    'Yaya ve araç geçişini aç': ['Yaya ve araç geçişi ancak ızgara kapağının güvenliği doğrulandıktan sonra mı açıldı?', 'Geçiş açma kontrol tutanağı']
  },
  'SÜ-005': {
    'Maliyeti ödenekle karşılaştır': ['Mahalle yatırımının tahmini maliyeti kullanılabilir ödenekle karşılaştırıldı mı?', 'Maliyet ve ödenek karşılaştırma cetveli'],
    'Talepleri mahalleye göre eşleştir': ['Her yatırım talebi hizmetin istendiği mahalleyle eşleştirildi mi?', 'Mahalle bazında talep dökümü'],
    'Plan ve yol sınırlarını incele': ['Önerilen yatırım alanının plan ve yol sınırlarına uygunluğu incelendi mi?', 'İşaretli plan paftası'],
    'Hizmete erişim ihtiyacını puanla': ['Hizmete erişim ihtiyacı tüm mahallelerde aynı ölçütlere göre puanlandı mı?', 'Mahalle bazında erişim puan cetveli'],
    'Teklifi bütçe hazırlık dosyasına işle': ['Önceliklendirilen yatırımın tutarı bütçe hazırlık dosyasına doğru aktarıldı mı?', 'Yatırım teklifi ve bütçe hazırlık cetveli']
  },
  'SÜ-006': {
    'İhtiyacı bildir': ['Malzeme talebindeki miktar planlanan saha işlerinin ihtiyacına dayanıyor mu?', 'İş emri ve malzeme ihtiyaç hesabı'],
    'Ödeneği doğrula': ['Talep edilen malzeme için doğru bütçe kaleminde yeterli serbest ödenek var mı?', 'Ödenek durum raporu']
  },
  'SÜ-008': {
    'Arızayı kaydet': ['Arıza kaydında ilgili temizlik aracı ile gözlenen arıza açıkça eşleşiyor mu?', 'Araç kodlu arıza bildirim formu']
  },
  'SÜ-009': {
    'İhtiyacı planla': ['Salon donanımı ihtiyacı etkinlik programı ve beklenen katılımcı sayısına göre belirlendi mi?', 'Etkinlik programı ve donanım listesi']
  },
  'SÜ-010': {
    'Faturayı doğrula': ['Faturadaki toplam yakıt miktarı aynı dönemin dolum fişleriyle eşleşiyor mu?', 'Akaryakıt faturası ve dolum fişi özeti']
  },
  'SÜ-012': {
    'Bildirimleri eşleştir': ['Aynı parktaki aynı oyun ekipmanına ait arıza bildirimleri tek kayıtta ilişkilendirildi mi?', 'Ekipman kodlu başvuru dökümü']
  },
  'SÜ-013': {
    'Parseli doğrula': ['Yeşil alan olarak düzenlenecek parselin plan üzerindeki kullanım amacı doğrulandı mı?', 'Parsel kaydı ve imar planı']
  },
  'SÜ-014': {
    'Alanı güvene al': ['Dalların düşebileceği alan budama öncesinde yaya ve araç geçişine kapatıldı mı?', 'Budama öncesi saha kontrol kaydı'],
    'Atığı topla': ['Kesilen dallar yaya ve araç geçişini engellemeyecek şekilde toplandı mı?', 'Budama atığı toplama kaydı']
  },
  'SÜ-017': {
    'Takvimi duyur': ['Duyuruda mahallelere göre ambalaj atığı toplama günleri güncel takvimle eşleşiyor mu?', 'Toplama programı ve yayımlanan duyuru']
  },
  'SÜ-019': {
    'Alanı boşalt': ['Temizlik araçları girmeden önce pazar alanının boşaltıldığı doğrulandı mı?', 'Pazar yeri kapanış tutanağı']
  },
  'SÜ-021': {
    'Vade listesini gönder': ['Mali Hizmetlere iletilen vade listesi yürürlükteki kira sözleşmelerini eksiksiz kapsıyor mu?', 'Sözleşme dökümü ve iletilen vade listesi']
  },
  'SÜ-022': {
    'Taahhüdü bildir': ['Bildirilen taahhüt tutarı imzalanan sözleşmenin ilgili yıla ait tutarıyla eşleşiyor mu?', 'Sözleşme ve taahhüt bildirim formu']
  },
  'SÜ-023': {
    'İptali doğrula': ['Salon iptali iade talebindeki rezervasyon numarasıyla eşleşiyor mu?', 'Rezervasyon iptal kaydı']
  },
  'SÜ-027': {
    'İhtiyacı bildir': ['Eğitim talebinde saha ekiplerinin karşılaştığı somut güvenlik riskleri belirtildi mi?', 'Saha risk tespiti ve eğitim talebi']
  },
  'SÜ-028': {
    'Yetkiyi dene': ['Testte vekilin yalnızca görevlendirme kapsamındaki işlemleri yapabildiği doğrulandı mı?', 'Vekâlet kapsamı ve yetki test kaydı']
  },
  'SÜ-029': {
    'Maliyeti incele': ['Önerilen kadro dağılımının yıllık maliyeti personel bütçesiyle karşılaştırıldı mı?', 'Personel maliyet hesabı ve bütçe cetveli']
  },
  'SÜ-035': {
    'Kadroyu doğrula': ['İmza yetkisine dayanak gösterilen görev güncel atama kaydıyla örtüşüyor mu?', 'Atama kaydı ve kadro çizelgesi']
  },
  'SÜ-036': {
    'Ekleri doğrula': ['Geri yüklenen ruhsat dosyasının beklenen tüm ekleri açılabiliyor mu?', 'Ek listesi ve geri yükleme testi']
  },
  'SÜ-037': {
    'Ayrılışı bildir': ['Ayrılış bildirimi erişimin sona ereceği zamanı belirterek Bilgi İşleme iletildi mi?', 'Zaman damgalı ayrılış bildirimi']
  },
  'SÜ-038': {
    'Örnekleri seç': ['Test örnekleri aynı adresin farklı yazılışlarını ve benzer ama ayrı adresleri kapsıyor mu?', 'Kimlik bilgilerinden arındırılmış adres örnekleri']
  },
  'SÜ-039': {
    'Kullanıcıya sor': ['Kullanıcıya aynı mobil işlemi yeniden denediğinde sorunun sürüp sürmediği soruldu mu?', 'Destek talebine bağlı geri dönüş kaydı']
  },
  'SÜ-040': {
    'Bütçeyi incele': ['Dijital yatırımın bütçe hesabında kurulumun yanı sıra lisans ve bakım giderleri de incelendi mi?', 'Yatırım ve işletme giderleri cetveli']
  },
  'SÜ-043': {
    'Önceliği değerlendir': ['Mahalle taleplerinin önceliği belirlenirken maliyet ve yararlanacak nüfus aynı ölçütlerle değerlendirildi mi?', 'Taleplerin öncelik değerlendirme cetveli']
  },
  'SÜ-044': {
    'Takvimi gönder': ['Duyuru için iletilen yer ve saat bilgileri onaylı etkinlik takvimiyle eşleşiyor mu?', 'İletilen takvim ve etkinlik onayı']
  },
  'SÜ-048': {
    'Paketi hazırla': ['Hazırlanan paketin içeriği onaylı gıda listesinde belirtilen miktarları karşılıyor mu?', 'Paket içerik kontrol çizelgesi']
  },
  'SÜ-049': {
    'Dekontu kontrol et': ['Dekonttaki ödeme tutarı onaylı destek listesindeki ilgili tutarla eşleşiyor mu?', 'Ödeme dekontu ve onaylı liste']
  },
  'SÜ-050': {
    'İtirazı kaydet': ['İtiraz, başvuru tarihi korunarak ilgili sosyal destek kararına bağlandı mı?', 'İtiraz kayıt numarası ve karar referansı']
  },
  'SÜ-053': {
    'Dosyayı getir': ['Arşivden çıkarılan yapı dosyasının numarası tarama talebindeki dosyayla eşleşiyor mu?', 'Arşiv çıkış fişi ve tarama talebi']
  },
  'SÜ-054': {
    'Erişimi denetle': ['Planda kamu alanı girişine ulaşan kesintisiz yaya bağlantısı doğrulandı mı?', 'Erişim inceleme notu ve güzergâh çizimi']
  },
  'SÜ-055': {
    'İhbarı doğrula': ['İhbarda tarif edilen yapının konumu yerinde doğrulandı mı?', 'Konumlu ön tespit tutanağı']
  },
  'SÜ-056': {
    'Şartları denetle': ['Sözleşmedeki sona erme ve bildirim hükümleri işlem tarihine göre incelendi mi?', 'Kira sözleşmesi ve hukuki inceleme notu']
  },
  'SÜ-058': {
    'Tahsilatı denetle': ['Her kira tahsilatı doğru taşınmazın ilgili dönem borcuna işlendi mi?', 'Tahsilat makbuzları ve kira hesap dökümü']
  },
  'SÜ-059': {
    'İhtiyacı belirle': ['Kamu hizmeti için gerekli alan büyüklüğü plan kararlarına göre gerekçelendirildi mi?', 'İhtiyaç raporu ve plan paftası'],
    'Şerhleri denetle': ['Tapudaki şerhlerin edinime etkisi ayrı ayrı değerlendirildi mi?', 'Güncel tapu kaydı ve hukuki değerlendirme']
  },
  'SÜ-061': {
    'Katılımı ölç': ['Katılımcı sayısı aynı oturumdaki tekrar girişler ayıklanarak hesaplandı mı?', 'Oturum bazında katılım sayım özeti']
  },
  'SÜ-063': {
    'Dekontu doğrula': ['Banka dekontundaki iade tutarı iptal edilen rezervasyonun onaylı iade tutarıyla eşleşiyor mu?', 'İade dekontu ve rezervasyon kaydı']
  },
  'SÜ-065': {
    'Donanımı say': ['Kullanım sonundaki donanım sayısı salonun ilk teslim listesiyle karşılaştırıldı mı?', 'İlk teslim listesi ve sayım tutanağı']
  },
  'SÜ-066': {
    'Adresi doğrula': ['Başvurudaki iş yeri adresi güncel numarataj kaydıyla örtüşüyor mu?', 'Numarataj kaydı ve başvuru belgesi']
  },
  'SÜ-067': {
    'Tekrar denetle': ['Önceki tutanaktaki her eksikliğin durumu süre sonunda yerinde yeniden kontrol edildi mi?', 'İlk tespit ve yeniden denetim tutanakları']
  },
  'SÜ-068': {
    'Tutanağı doğrula': ['Tutanaktaki faaliyet tanımı denetimde gözlenen fiilî işi yansıtıyor mu?', 'Saha tespiti ve faaliyet tutanağı']
  },
  'SÜ-069': {
    'Listeyi ilet': ['İletilen listedeki her iş yeri numarası ilgili denetim tutanağıyla eşleşiyor mu?', 'Gönderilen iş yeri listesi ve tutanaklar']
  },
  'SÜ-070': {
    'Teslimi doğrula': ['Teslim kaydı ilgili ruhsat kararının hangi tarihte ulaştığını gösteriyor mu?', 'Karar numaralı teslim belgesi']
  },
  'SÜ-071': {
    'Listeyi hazırla': ['Düzeltme süresi dolan tüm iş yerleri güncel yeniden denetim listesine alındı mı?', 'Süre takip cetveli ve denetim listesi']
  },
  'SÜ-072': {
    'Konumu doğrula': ['Kaldırım işgali ihbarındaki nokta sokak ve yakın adres bilgileriyle doğrulandı mı?', 'Haritada işaretli ihbar kaydı']
  },
  'SÜ-073': {
    'Temizliği doğrula': ['Denetlenen tezgâh çevresinde atık kalmadığı yerinde doğrulandı mı?', 'Pazar yeri temizlik kontrol kaydı']
  },
  'SÜ-074': {
    'Alanı incele': ['İhbar edilen döküm noktasında kalan atık olup olmadığı yerinde kontrol edildi mi?', 'Konumlu saha inceleme kaydı']
  },
  'SÜ-075': {
    'Programı ilet': ['Zabıtaya iletilen programda kapanacak yol kesimi ve çalışma saatleri belirtilmiş mi?', 'Yol çalışma programı ve iletim kaydı']
  },
  'SÜ-076': {
    'Tebliği ilet': ['Tebligat, resmî tebliğ tarihi korunarak Hukuk İşlerine iletildi mi?', 'Tebliğ belgesi ve evrak yönlendirme kaydı']
  },
  'SÜ-077': {
    'Taslağı gönder': ['Hukuki görüşe gönderilen kira taslağının son sürüm olduğu doğrulandı mı?', 'Sürüm kaydı ve gönderi eki']
  },
  'SÜ-078': {
    'Borcu bildir': ['Hukuk İşlerine bildirilen kira borcundan güncel tahsilatlar düşüldü mü?', 'Kira hesap ekstresi ve borç bildirimi']
  },
  'SÜ-079': {
    'Dosyayı ilet': ['Savunma için iletilen dosya dava konusu ruhsat işleminin dayanak belgelerini içeriyor mu?', 'Dosya ek listesi ve iletim kaydı']
  },
  'SÜ-080': {
    'Talebi gönder': ['Görüş talebinde hangi sosyal destek kararının hangi gerekçeyle inceleneceği açıklandı mı?', 'Görüş talep yazısı ve karar referansı']
  }
};
