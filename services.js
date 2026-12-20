// Each group of five belongs to one lead directorate. Optional prefixes identify
// collaborating departments by their permanent index in the pilot catalogue.
// category, goals, service, preparation, execution, verification, decision,
// correction, output, annual amount, minutes per unit, labour hours, first pass %
export const services = `
4|1.1 1.3|Yol bakım ve onarımı|1:İhaleyi tamamla|Asfalt ser|2:Yol kenarını temizle|Kaplama uygun mu?|Kusuru gider|km|25|480|4800|94
1|1.1 1.2|Kaldırım onarımı|8:Adresi doğrula|Taşları yenile|Saha kabulünü yap|Zemin düz mü?|Taşları hizala|onarım|3600|90|16200|83
1|1.3|Engelsiz yaya güzergâhı|10:Kotları belirle|Rampa yap|Eğimi ölç|Eğim uygun mu?|Rampayı düzelt|metre|3900|42|10920|90
4|1.1 1.2|Yağmur suyu ızgara bakımı|3:Tıkanıklığı bildir|Izgarayı yenile|Akışı dene|Akış açık mı?|Kanalı aç|ızgara|840|45|1260|92
0|1.2 1.3|Mahalle yatırım önceliklendirmesi|8:Talepleri grupla|Bakım sırasını belirle|4:Ödeneği kontrol et|Kaynak yeterli mi?|Sıralamayı yenile|mahalle|32|240|384|88
2|1.1 2.3|Malzeme tedariki|0:İhtiyacı bildir|Teklifleri karşılaştır|4:Ödeneği doğrula|Şartlar uygun mu?|Teklifi yeniden iste|alım|280|180|2900|86
2|1.1 1.4|Ana depo çıkışı|İş emrini doğrula|Malzemeyi hazırla|Miktarı karşılaştır|Limit içinde mi?|Ek onay al|fiş|9200|8|1850|96
2|2.1 2.2|Araç bakım hizmeti|3:Arızayı kaydet|Bakımı tamamla|Aracı test et|Araç hazır mı?|Servise geri al|araç|410|210|3650|89
2|3.2 3.3|Salon lojistiği|12:İhtiyacı planla|Donanımı kur|Teslimi doğrula|Kurulum tam mı?|Donanımı tamamla|kurulum|180|100|960|96
3|2.1 1.1|Akaryakıt mutabakatı|Fişleri topla|Kilometreyi karşılaştır|4:Faturayı doğrula|Tüketim normal mi?|Sapmayı incele|araç-ay|1440|18|640|91
1|1.4 2.3|Park temizliği ve bakımı|Alanı incele|Parkı temizle|Çim biç|Alan uygun mu?|Eksikleri gider|m²|120000|0.15|3600|93
4|1.4|Oyun grubu onarımı|8:Bildirimleri eşleştir|Parçayı değiştir|Güvenliği sına|Kullanım güvenli mi?|Bağlantıyı yenile|onarım|670|105|2650|88
1|2.3|Yeni yeşil alan yapımı|10:Parseli doğrula|Bitkilendirme yap|Sulamayı dene|Dikim uygun mu?|Fidanı yenile|m²|9400|8|6120|92
4|2.3 1.3|Ağaç budama|14:Alanı güvene al|Dalları buda|3:Atığı topla|Geçiş açık mı?|Engeli kaldır|ağaç|4750|32|8600|97
4|1.4|Park aydınlatma arızası|Enerjiyi kes|Armatürü değiştir|Işık düzeyini ölç|Işık yeterli mi?|Hattı onar|armatür|460|42|920|90
1|2.1|Sokak süpürme|Rotayı belirle|Sokağı süpür|Konumu doğrula|Rota tamam mı?|Eksik sokağa dön|km|28600|12|14200|89
1|2.2|Ambalaj atığı toplama|8:Takvimi duyur|Atığı ayrı topla|Tartımı doğrula|Yük temiz mi?|Yükü ayrıştır|ton|3350|48|9600|95
4|2.1|Konteyner yıkama|Noktayı işaretle|Kabı yıka|Hijyeni kontrol et|Yüzey temiz mi?|Yıkamayı tekrarla|konteyner|13400|6|3900|96
4|2.1 2.2|Pazar yeri temizliği|14:Alanı boşalt|Atığı topla|Zemini incele|Zemin temiz mi?|Zemini yıka|pazar|520|110|6900|92
4|2.1 3.4|Vardiya devri|Açık işleri listele|Rotayı devret|Teslimi kaydet|Kayıt tam mı?|Görevi teyit et|vardiya|1095|15|665|84
3|4.4|Kira tahsilatı|11:Vade listesini gönder|Ödemeyi eşleştir|Bakiyeyi incele|Tutar uyuyor mu?|Farkı araştır|makbuz|3880|9|860|92
3|1.2 2.3|Ödenek takibi|0:Taahhüdü bildir|Kullanımı hesapla|Bakiye kontrolü yap|Ödenek yeterli mi?|Planı revize et|cetvel|192|75|650|87
3|3.3|Salon bedeli iadesi|12:İptali doğrula|Ödeme emri oluştur|Banka kaydını denetle|İade ulaştı mı?|Hesabı teyit et|iade|96|25|120|90
0|1.2 3.4|Performans programı izleme|Veriyi derle|Sapmayı hesapla|Kanıtı incele|Veri güvenilir mi?|Birime geri gönder|rapor|64|210|895|81
0|4.4 1.1 3.1|İç kontrol koordinasyonu|Birim formlarını al|Eylemleri birleştir|Kurula sun|Plan uygun mu?|Öneriyi yenile|form|80|85|380|80
2|3.4 3.1|Personel oryantasyonu|Yetkinliği incele|Görevi tanıt|Sınavı değerlendir|Yeterli mi?|Ek eğitim ver|kişi|76|360|940|89
2|1.1 1.4|Saha güvenliği eğitimi|0:İhtiyacı bildir|Uygulama yaptır|Bilgiyi ölç|Başarılı mı?|Tatbikatı yinele|katılımcı|220|180|850|91
2|4.1 4.2|Vekâlet görevlendirmesi|Görevi incele|Vekili belirle|7:Yetkiyi dene|Yetki açık mı?|Yetkiyi düzelt|görev|90|35|160|82
0|3.4 2.1|İş gücü planlaması|İş yükünü ölç|Kadroyu planla|4:Maliyeti incele|Kadro yeterli mi?|Dağılımı yenile|birim|16|480|460|88
2|3.1 4.4|Hassas görev takibi|Rolleri tara|Önlemi tanımla|Tebliği doğrula|Tebliğ tam mı?|Bildirimi yinele|görev|28|120|130|79
2|3.4|Gelen evrak kaydı|Eki tara|EBYS kaydı aç|Havaleyi denetle|Birim doğru mu?|Havaleyi düzelt|evrak|48800|4|3910|94
2|4.1 4.3|Fiziksel arşiv erişimi|Talebi doğrula|Kutuyu bul|Eki karşılaştır|Dosya tam mı?|Eski dizini tara|dosya|1400|24|780|73
2|4.3 2.3|Meclis kararlarının dağıtımı|Kararı numarala|İmzayı tamamla|Teslimi izle|Teslim edildi mi?|Dağıtımı yenile|karar|245|36|420|98
2|3.4 3.1|Tebligat gönderimi|Adresi sorgula|Yazıyı gönder|Alındıyı incele|Ulaştı mı?|Adresi güncelle|tebligat|6200|7|1060|87
0|4.1 4.2|İmza yetkisi takibi|5:Kadroyu doğrula|Yetkiyi tanımla|Sınırları denetle|Kapsam açık mı?|Yönergeyi düzelt|yetki|145|44|260|85
2|4.1 4.2|Ruhsat verisi geri yükleme|Yedeği seç|Kaydı geri yükle|13:Ekleri doğrula|Ekler açıldı mı?|Önceki yedeği dene|test|24|170|220|83
2|3.1 4.4|Erişim yetkisi kapatma|5:Ayrılışı bildir|Rolü kaldır|Oturumu denetle|Erişim kapalı mı?|Oturumu sonlandır|hesap|108|12|48|89
2|1.1 3.4|Adres eşleştirme testi|8:Örnekleri seç|Adresleri eşleştir|Sonucu karşılaştır|Eşleşme doğru mu?|Kuralı güncelle|test|1400|3|240|84
2|3.4|Mobil hizmet desteği|Talebi sınıflandır|Arızayı gider|8:Kullanıcıya sor|Sorun çözüldü mü?|İncelemeyi yenile|talep|2610|26|1500|91
0|2.1 3.4|Dijital yatırım değerlendirmesi|Talebi al|Faydayı hesapla|4:Bütçeyi incele|Öncelikli mi?|Kapsamı güncelle|proje|32|320|550|78
`.trim().split('\n');
services.push(...`
1|3.4 1.1|Çağrı merkezi başvurusu|Konumu kaydet|Talebi yönlendir|Yanıtı izle|Yanıt yeterli mi?|Birime geri gönder|başvuru|41000|5|4500|85
1|3.4|Hizmet sonrası bildirim|Kabulü doğrula|Sonucu bildir|Teslimi kontrol et|İleti ulaştı mı?|Telefonla ara|bildirim|34600|3|2130|93
0|1.2 3.2|Mahalle ihtiyaç analizi|Toplantı düzenle|Önerileri grupla|4:Önceliği değerlendir|Temsil yeterli mi?|Ek görüş al|mahalle|32|390|820|88
2|3.2|Etkinlik duyurusu|12:Takvimi gönder|İçeriği hazırla|Erişimi denetle|Bilgi güncel mi?|Duyuruyu düzelt|duyuru|275|35|440|97
0|3.4 2.1|Hizmet memnuniyeti ölçümü|Örneklemi seç|Görüşmeyi yap|Yanıtı doğrula|Anket tam mı?|Tekrar görüş|anket|2100|8|490|91
1|3.1|Sosyal yardım başvurusu|Başvuruyu al|Geliri incele|Komisyona sun|Kanıt tam mı?|Belgeyi tamamlat|başvuru|3000|42|4970|76
1|3.1|Hane ziyareti|Randevu ver|Yerinde incele|Raporu denetle|Tespit açık mı?|Yeniden görüş|hane|1680|70|5820|92
1|3.1 3.4|Gıda paketi teslimi|1:Paketi hazırla|Adrese teslim et|İmzayı doğrula|Teslim tam mı?|Yeni randevu ver|paket|8200|14|4900|95
3|3.1|Nakdi destek ödemesi|Hak sahibini doğrula|Listeyi onayla|4:Dekontu kontrol et|Ödeme doğru mu?|Kaydı düzelt|ödeme|1860|11|720|96
1|3.1 3.4|Sosyal destek itirazı|6:İtirazı kaydet|Dosyayı incele|Gerekçeyi denetle|Karar açık mı?|Ek görüş al|itiraz|156|95|640|84
1|4.1|Mevcut yapı incelemesi|Riskli alanı seç|Binayı incele|Bulguyu doğrula|Ölçü yeterli mi?|Tekrar ölç|yapı|204|210|2670|86
1|4.1|Yapı ruhsatı kontrolü|Parseli sorgula|Projeyi kontrol et|İmzayı doğrula|Proje uygun mu?|Tadilat iste|proje|540|165|3200|82
2|4.1|Eski yapı dosyası tarama|6:Dosyayı getir|Projeyi tara|Sürümü eşleştir|Son proje mi?|Ekleri araştır|dosya|2500|26|1480|79
1|1.3 2.3|Kamusal alan planlama|Parseli seç|Planı hazırla|0:Erişimi denetle|Erişim uygun mu?|Planı düzelt|plan|38|860|2140|87
4|4.1 4.2|İzinsiz yapı tespiti|14:İhbarı doğrula|Yerinde ölç|Ruhsatla karşılaştır|Tespit yeterli mi?|Ek ölçüm yap|tutanak|320|115|1600|90
3|4.3|Kira sözleşmesi takibi|Bitişi sorgula|Dosyayı incele|15:Şartları denetle|Dosya uygun mu?|Eksikleri gider|sözleşme|54|110|310|78
3|4.3 4.4|Kira bedeli tespiti|Emsalleri topla|Bedeli hesapla|Komisyona sun|Bedel uygun mu?|Emsali güncelle|taşınmaz|95|200|860|85
3|4.4|Kira alacağı mutabakatı|Tahakkuku listele|Bakiyeyi eşleştir|4:Tahsilatı denetle|Fark kapandı mı?|Belgeyi araştır|hesap|1080|20|750|91
1|2.3 1.3|Kamu alanı edinimi|10:İhtiyacı belirle|Tapuyu incele|15:Şerhleri denetle|İşlem uygun mu?|Şerhi incele|parsel|65|380|1300|80
4|4.3|Taşınmaz teslimi|Randevu planla|Mahalli incele|Tutanağı doğrula|Teslim tam mı?|Hasarı gider|teslim|78|85|310|92
1|3.2|Mahalle kültür etkinliği|Mekânı seç|Etkinliği düzenle|8:Katılımı ölç|Hedefe ulaşıldı mı?|Ek seans planla|etkinlik|190|220|4800|89
1|3.3|Salon tahsisi|Talebi kaydet|Takvimi eşleştir|Yetkiyi kontrol et|Salon uygun mu?|Alternatif sun|tahsis|240|24|325|88
3|3.3|Rezervasyon iptali|İptali al|Tutarı belirle|4:Dekontu doğrula|İade tamam mı?|İadeyi takip et|işlem|28|35|96|79
1|3.2 3.4|Atölye kaydı|Duyuruyu hazırla|Başvuruyu sırala|Kontenjanı incele|Yer var mı?|Ek grup aç|katılımcı|3300|7|760|93
4|3.3|Salon kullanım sonu kabulü|1:Donanımı say|Salonu incele|Teslimi belgele|Hasar giderildi mi?|Onarım iste|kabul|213|32|365|84
1|4.2|İş yeri ruhsat başvurusu|Başvuruyu kaydet|Evrakı denetle|10:Adresi doğrula|Dosya tam mı?|Eksik belgeyi iste|başvuru|1260|48|2140|83
1|4.2|Düzeltme süresi izleme|Eksikliği bildir|Vadeyi izle|14:Tekrar denetle|Denetim tam mı?|Ek kontrol iste|dosya|480|22|490|81
4|4.2 4.1|Faaliyet türü denetimi|Kaydı sorgula|Faaliyeti incele|14:Tutanağı doğrula|Tür uyuyor mu?|Beyanı güncelle|iş yeri|860|50|1590|91
2|4.2|İş yeri numarası eşleştirme|14:Listeyi ilet|Numarayı eşleştir|Kaydı denetle|Tekil kayıt mı?|Mükerreri birleştir|kayıt|2400|6|380|95
1|4.2 3.4|Ruhsat sonuç bildirimi|Kararı al|Belgeyi düzenle|6:Teslimi doğrula|Bildirim tam mı?|Tebliği yinele|belge|1100|13|390|96
4|4.2|İş yeri yeniden denetimi|13:Listeyi hazırla|İş yerini denetle|Tutanağı incele|Kanıt tam mı?|Yeniden ziyaret et|denetim|430|68|1470|87
4|1.3 4.2|Kaldırım işgali denetimi|8:Konumu doğrula|Engeli kaldırt|Geçişi ölç|Geçiş açık mı?|Ek işlem yap|nokta|1350|24|1500|88
4|2.1 4.2|Pazar düzeni denetimi|Tezgâhı belirle|Alanı kontrol et|3:Temizliği doğrula|Alan uygun mu?|Alanı boşalttır|tezgâh|5300|9|1820|94
4|2.1 3.4|Kaçak döküm ihbarı|İhbarı doğrula|Tespit yap|3:Alanı incele|Atık alındı mı?|Ek ekip iste|ihbar|560|65|1690|82
4|1.1 1.3|Yol çalışması güvenliği|0:Programı ilet|Alanı kapat|Yaya yolunu denetle|Geçiş güvenli mi?|Şeridi yenile|saha|680|38|970|96
2|4.3 4.4|Dava süreleri takibi|6:Tebliği ilet|Süreyi hesapla|Takvimi denetle|Vade doğru mu?|Tarihi düzelt|dosya|385|18|320|88
2|4.3|Sözleşme görüşü|11:Taslağı gönder|Hükümleri incele|Görüşü denetle|Metin uygun mu?|Maddeyi düzelt|görüş|164|125|880|91
3|4.4|Kira icra takibi|4:Borcu bildir|Takibi başlat|Tahsili incele|İşlem tam mı?|Eksik evrakı sun|takip|145|95|590|85
2|4.1 4.2|İdari işlem savunması|13:Dosyayı ilet|Savunma hazırla|Delilleri denetle|Delil yeterli mi?|Ek belge iste|savunma|186|260|1470|94
2|3.1 3.4|Başvuru hukuki incelemesi|9:Talebi gönder|Dayanağı araştır|Görüşü karşılaştır|Gerekçe tam mı?|Görüşü tamamla|talep|215|85|610|90
`.trim().split('\n'));
