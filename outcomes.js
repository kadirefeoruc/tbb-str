import {services} from './services.js?v=route66';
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


const details=services.map(row=>row.split('|'));
export const outputs=details.map((s,i)=>[s[15],s[12]+(i===0?'. Aynı kesimi eksen uzunluğu üzerinden bir kez sayın.':i===1?'. Tekrar bildirimleri aynı iş emrinde izleyin.':i===2?'. Stratejik planda 1.000 metre 1 km olarak gösterilir.':'')]);
export const resultNames=details.map(s=>s[17]);
export function metricTitle(i,type,service){
 if(type==='Çıktı')return outputs[i][0];
 if(type==='Sonuç')return resultNames[i];
 if(type==='Girdi')return 'Fiilen çalışılan toplam personel süresi';
 if(type==='Kalite')return details[i][18];
 return i===0?'Bir kilometre yolda ortalama asfalt serim süresi':i===10?'Metrekare başına ortalama park temizliği süresi':service+' · '+details[i][16]+' başına ortalama işlem süresi';
}
