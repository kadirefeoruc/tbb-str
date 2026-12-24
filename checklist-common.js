// Ortak eğitim şablonları. Her satır bir kontrol sorusu ve örnek kanıt içerir.
export const commonChecklists = [
  {
    id:'satin-alma', title:'Satın alma', items:[
      ['Talep edilen miktarın dayanağı açıklandı mı?', 'İhtiyaç hesap cetveli'],
      ['Mal alımında kullanılabilir stok miktarı ihtiyaçtan düşüldü mü?', 'Stok durum raporu'],
      ['Alım için yeterli kullanılabilir ödenek var mı?', 'Ödenek kontrol kaydı'],
      ['Teknik şartlar, teslimde ölçülebilecek kabul ölçütleri içeriyor mu?', 'Teknik şartname'],
      ['Alım yönteminin seçilme gerekçesi dosyada yer alıyor mu?', 'Yöntem seçim gerekçesi'],
      ['Alım sürecini yetkili kişi onayladı mı?', 'Alım onay belgesi'],
      ['Seçilen teklif, önceden belirlenen ölçütleri karşılıyor mu?', 'Teklif değerlendirme tutanağı'],
      ['Teslim edilen mal veya hizmet, sipariş koşullarına göre kontrol edildi mi?', 'Muayene ve kabul kaydı'],
      ['Kabul edilen miktar faturadaki miktarla eşleşiyor mu?', 'Kabul belgesi ve fatura']
    ]
  },
  {
    id:'dogrudan-temin', title:'Doğrudan temin', items:[
      ['İhtiyacın doğrudan temin kapsamına neden girdiği açıklandı mı?', 'Dayanak ve gerekçe yazısı'],
      ['Parasal sınır uygulanan alımda güncel sınıra uygunluk kontrol edildi mi?', 'Tarih ve tutar karşılaştırması'],
      ['Benzer ihtiyaçların sınır altında kalmak için bölünüp bölünmediği incelendi mi?', 'Dönem içi benzer alımlar dökümü'],
      ['Yetkili kişi alımı onayladı mı?', 'Onay belgesi'],
      ['Fiyat araştırmasını yapacak görevliler belirlendi mi?', 'Görevlendirme kaydı'],
      ['Tek kaynaktan temin gerekçesi varsa bunu destekleyen belge dosyada mı?', 'Tek kaynak gerekçe belgesi'],
      ['Fiyat araştırmasında aynı nitelik ve teslim koşulları esas alındı mı?', 'Piyasa fiyat araştırması tutanağı'],
      ['Seçilen fiyatın uygunluğu araştırma sonuçlarıyla açıklanabiliyor mu?', 'Fiyat değerlendirme kaydı'],
      ['Sözleşme gereken durumda işe başlamadan önce sözleşme imzalandı mı?', 'İmzalı sözleşme ve işe başlama kaydı']
    ]
  },
  {
    id:'tasinir-sayimi', title:'Taşınır sayımı', items:[
      ['Sayım kurulunun görevlendirmesi yapıldı mı?', 'Görevlendirme yazısı'],
      ['Tüm ambarlar ve kullanım alanları sayım kapsamına alındı mı?', 'Sayım planı ve yer listesi'],
      ['Sayım tarihine kadar gerçekleşen giriş ve çıkışlar kayıtlara işlendi mi?', 'Taşınır hareket dökümü'],
      ['Ambardaki miktarlar fiilen sayılarak tutanağa yazıldı mı?', 'Sayım tutanağı'],
      ['Kullanımdaki taşınırların sicil numaraları teslim kayıtlarıyla eşleşiyor mu?', 'Taşınır teslim belgeleri'],
      ['Fiilî sayım sonuçları kayıtlı miktarlarla karşılaştırıldı mı?', 'Sayım karşılaştırma cetveli'],
      ['Fark bulunan kalemler yeniden sayıldı mı?', 'Tekrar sayım tutanağı'],
      ['Kesinleşen farklar gerekçeli belgelerle kayıtlara işlendi mi?', 'Fark açıklaması ve düzeltme kayıtları']
    ]
  },
  {
    id:'hurdaya-ayirma', title:'Hurdaya ayırma', items:[
      ['İncelenen taşınırın sicil numarası envanter kaydıyla eşleşiyor mu?', 'Taşınır sicil kaydı'],
      ['Taşınırın neden kullanılamadığı teknik olarak belgelendi mi?', 'Teknik inceleme raporu'],
      ['Onarımın ekonomik olup olmadığı değerlendirildi mi?', 'Onarım maliyeti karşılaştırması'],
      ['Yetkili komisyon hurdaya ayırma gerekçesini kayda geçirdi mi?', 'Komisyon tutanağı'],
      ['Hurdaya ayırma kararını yetkili makam onayladı mı?', 'Onaylı karar'],
      ['Veri içeren cihazlarda teslimden önce bilgi güvenliği önlemleri doğrulandı mı?', 'Güvenli veri silme veya imha tutanağı'],
      ['Hurda, onaylanan yöntemle teslim veya imha edildi mi?', 'Teslim veya imha tutanağı'],
      ['Kayıttan düşülen kalemler onaylı listeyle eşleşiyor mu?', 'Kayıttan düşme belgesi ve envanter dökümü']
    ]
  },
  {
    id:'encumen-ihalesi', title:'Encümen ihalesi (2886)', items:[
      ['İhale konusu işlem için yetkili organın kararı dosyada mı?', 'Meclis veya encümen kararı'],
      ['Tahmin edilen bedel dayanaklarıyla birlikte belgelendi mi?', 'Bedel tespit raporu'],
      ['Seçilen ihale usulünün gerekçesi onay belgesinde yer alıyor mu?', 'İhale onay belgesi'],
      ['İlan gereken durumda ilanların süresinde ve uygun mecralarda yapıldığı doğrulandı mı?', 'İlan metni ve yayım kayıtları'],
      ['Encümenin ihale komisyonu olarak toplantı yeter sayısını sağladığı doğrulandı mı?', 'Katılım ve oturum tutanağı'],
      ['İsteklilerin belgeleri şartnamedeki katılım koşullarına göre incelendi mi?', 'Belge kontrol tutanağı'],
      ['Gereken geçici teminatların uygunluğu kontrol edildi mi?', 'Teminat kontrol kaydı'],
      ['İhale kararında tekliflerin değerlendirilme gerekçesi açıklandı mı?', 'Gerekçeli encümen kararı'],
      ['Yetkili makamın ihale kararına ilişkin sonucu ilgililere bildirildi mi?', 'Karar ve tebliğ kayıtları']
    ]
  },
  {
    id:'hakedis', title:'Hakediş işlemi', items:[
      ['Hakedişin kapsadığı dönem sözleşme takvimiyle uyumlu mu?', 'Sözleşme ve hakediş raporu'],
      ['Hakedişteki iş miktarları sahada yapılan ölçümlerle doğrulandı mı?', 'Metraj cetveli ve saha ölçüm tutanağı'],
      ['Hesaplamada sözleşmeye uygun fiyatlar kullanıldı mı?', 'Fiyat cetveli ve hakediş hesabı'],
      ['Önceki hakedişlerde ödenen imalatların yeniden ödenmesi önlendi mi?', 'Önceki ve güncel hakediş icmalleri'],
      ['İlave iş varsa gerekli onaylar alındı mı?', 'İş artışı onayı'],
      ['Fiyat farkı uygulanıyorsa hesaplama doğrulandı mı?', 'Fiyat farkı hesap cetveli'],
      ['Uygulanacak kesintiler hakediş tutarından düşüldü mü?', 'Kesinti cetveli'],
      ['Saha kabulünü ve hakediş onayını farklı görevliler yaptı mı?', 'Saha kabulü ve hakediş onay kayıtları'],
      ['Ödemeye gönderilen tutar onaylı net hakedişle eşleşiyor mu?', 'Hakediş özeti ve ödeme talebi']
    ]
  },
  {
    id:'odeme', title:'Ödeme işlemi', items:[
      ['Ödeme türüne göre gerekli dayanak belgeleri tamam mı?', 'Ödeme emri ekleri listesi'],
      ['Ödeme talebi hak sahibi kaydıyla eşleşiyor mu?', 'Hak sahipliği doğrulama kaydı'],
      ['Banka hesabı değiştiyse ikinci bir görevli değişikliği bağımsız olarak doğruladı mı?', 'Hesap değişikliği onay kaydı'],
      ['Aynı belgenin daha önce ödenip ödenmediği kontrol edildi mi?', 'Belge numarasıyla ödeme sorgusu'],
      ['Geçerli vergi ve diğer kesintiler doğru hesaplandı mı?', 'Kesinti hesap cetveli'],
      ['Net ödeme tutarı dayanak belgeleriyle uyumlu mu?', 'Ödeme emri ve hesap özeti'],
      ['Ödeme emrindeki yetkili imzalar tamam mı?', 'İmzalı ödeme emri'],
      ['Banka işlem sonucu muhasebe kaydıyla eşleştirildi mi?', 'Banka hareketi ve muhasebe fişi']
    ]
  },
  {
    id:'disiplin', title:'Disiplin işlemi', items:[
      ['Personelin statüsüne göre uygulanacak disiplin usulü belirlendi mi?', 'Statü ve usul değerlendirme kaydı'],
      ['İşlemi başlatan makamın yetkisi doğrulandı mı?', 'Yetki ve görevlendirme belgesi'],
      ['İlgili sürelerin başlangıç ve bitiş tarihleri kaydedildi mi?', 'Süre takip çizelgesi'],
      ['İncelemeyi yürüten kişinin tarafsızlığı değerlendirildi mi?', 'Görevlendirme değerlendirmesi'],
      ['İlgilinin lehine ve aleyhine olan deliller birlikte değerlendirildi mi?', 'Delil değerlendirme bölümü'],
      ['İlgiliye iddiaya karşı savunma hakkını kullanma imkânı verildi mi?', 'Savunma istemi ve tebliğ kaydı'],
      ['Yetkili makamın kararı somut gerekçelere dayanıyor mu?', 'Gerekçeli karar'],
      ['Karar, geçerli başvuru yolları belirtilerek ilgiliye bildirildi mi?', 'Tebliğ kaydı'],
      ['Dosyaya erişim yalnızca yetkili kişilerle sınırlandı mı?', 'Dosya erişim yetkileri']
    ]
  }
];
