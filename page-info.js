const info=(title,...bullets)=>({title,bullets:bullets.filter(Boolean)});
const unitHelp={
 'Genel bakış':['Müdürlüğün iletişim bilgilerini ve görev alanını inceleyin.','Üst kartlarda işin ne kadarının yapıldığını ve ödeneğin ne kadarının kullanıldığını karşılaştırın.'],
 'Alt organizasyon':['Her sütun bir şefliği gösterir. Personel listesini açmak için şefliğin adına tıklayın.','Fen İşlerinde alt birim adına tıklayarak ilgili kişinin görev tanımına ulaşabilirsiniz.'],
 'Görevler':['İşin kim tarafından yürütüldüğünü ve hangi kayıtla doğrulandığını inceleyin.','Görev paylaşımını Yönetmelik ve Süreçler sekmeleriyle karşılaştırın.'],
 'Yönetmelik':['Müdürlüğün görev ve yetkilerini açıklayan eğitim taslağını okuyun.','İncelediğiniz görevin uygulamadaki karşılığını Süreçler sekmesinde arayın.'],
 'Hizmet standartları':['Hizmeti bulun. İstenen belgeleri ve en geç ne zaman sonuçlanacağını aynı satırda okuyun.','Ek belge istendiğinde veya süre aşıldığında tablonun altındaki müracaat yerlerine bakın.'],
 'Hedefler':['Müdürlüğün katkı verdiği hedeflerle göstergelerin ölçü birimlerini inceleyin.','Bir hedefin adına tıklayarak o hedefle ilişkili iş akışlarını açın.'],
 'Süreçler':['Süreç adına tıklayıp iş akışını ve görev dağılımını inceleyin.','Ortak süreçlerde ölçümler tüm sürece aittir. İlgili müdürlüğü görmek için adına tıklayın.'],
 'Bütçe':['Ödenek, harcama ve bakiyeyi inceleyin. Gider kalemlerinin paylarını karşılaştırın.','Aynı dönem için iş ilerlemesi ile bütçe kullanımını yan yana okuyun.'],
 'Belgeler':['Belge adına tıklayarak ilgili sekmeye geçin.','Güncelliği kontrol etmek için belge kodunu, revizyon numarasını ve tarihi birlikte okuyun. İş akışlarının sürümleri ayrıdır.'],
 'Birim planları':['Örnek eylemlerin sorumlusunu, çıktısını ve izleme zamanını inceleyin.','Örnekler idare planına otomatik aktarılmaz. Birimin kayıtlarına gitmek için “Aylık ilerlemeyi aç”ı seçin.'],
 'Yönetim':['Müdürlük bilgilerini güncellemek için “Müdürlüğü düzenle”yi seçin.','Bilgileri girip “Taslağı kaydet” ile saklayın. Kamuya açmak için “Onayla ve yayımla”yı seçin.','Önceki kayıtları görmek için sürüm başlıklarını açın.']
};
const monthlyHelp={
 entries:['Aylık kayıtlar','Yıl, rapor ayı, müdürlük ve izleme alanını seçin.','“Veri gir”i açın. Gerçekleşmeyi, kanıtı ve varsa sapma gerekçesiyle düzeltici faaliyeti yazın.','“Taslağı kaydet” ile ara verebilir, bitirdiğinizde “Müdür onayına gönder”i seçebilirsiniz.','Üstteki son tarihe kadar giriş ve müdür onayı tamamlanmalıdır. Süre kapandıysa Ek süre sekmesini açın.'],
 queue:['Onay kutusu','Dönemde kararınızı bekleyen kayıtları gösterir. Satırın sonundaki “İncele”yi seçin.','Hedef, gerçekleşme, kanıt ve sapmayı kontrol edin. Eksikse gerekçe yazıp “İade et”i seçin.','Müdür “Onayla ve stratejiye ilet” ile gönderir. Strateji sorumlusu “Kesinleştir” ile tamamlar.','Yönetici kesinleşen sonucu “Kamuya yayımla” ile kamuoyu ekranına aktarabilir.'],
 time:['Ek süre','Giriş ve müdür onayı izleyen ayın ilk beş gününde yapılır. Beşinci gün tatilse süre ilk iş günü sonunda biter.','Süre geçince müdür ilgili birimde “İncele”yi açar, gerekçeyi yazar ve “Başkana gönder”i seçer.','Başkan “24 saat ek süre ver”i seçerse süre onay anında başlar. Bitiş saatini tablodan kontrol edin.'],
 planning:['Hedef ve eylem tanımları','Yıl, müdürlük ve alan seçerek aylık izlenecek hedefleri ve eylemleri tanımlayın.','“Yeni tanım”ı açın. Kod, dayanak, ölçüm ve tarih bilgilerini girin. Eylemi ilgili şart veya süreçle eşleştirin.','“Tanımı kaydet”i seçin. İlk veri girişinden önce “Aylık dağılım”ı açıp hedefleri girin ve “Dağılımı kaydet”i seçin.'],
 roles:['Kurumsal görevler','Aylık veriyi kimin gireceğini, inceleyeceğini ve onaylayacağını belirleyin.','“Görevlendir”i seçin. Görev, hesap, geçerlilik tarihleri, olur bilgisi ve gerekiyorsa müdürlüğü girin.','Birim sorumlusu ve müdür için ayrı kişiler seçin. “Görevi kaydet”ten sonra listeyi kontrol edin.'],
 report:['Yönetim raporları','Yetkiniz kapsamındaki gerçekleşme, sapma ve onay durumlarını karşılaştırın.','Yıl ve rapor ayını seçin. “Seçilen ay sonuna kadar” ile dönem aralığını, “İzleme alanı” ile konuyu daraltın.','Önce eksik ve inceleme gerektiren kayıtları kontrol edin. Birim ayrıntısı için müdürlük seçimini değiştirin.','“Excel indir” ile tabloyu alın. PDF için “Yazdır / PDF”yi seçip yazıcı listesinden PDF olarak kaydedin.']
};
export function pageInfo(view,{session,manager,unitId,tab,bridge,enabled=true,role}={}){
 const query=s=>globalThis.document?.querySelector(s);
 if(view==='login')return info('Personel girişi','Eğitim kullanıcı adınızı veya e-posta adresinizi ve şifrenizi yazın. “Giriş yap”ı seçin.','Telefondan açmak için QR kodu kameranızla okutun. Kendi hesabınızla giriş yapın.','Şifreniz kabul edilmezse kullanıcı adını kontrol edin. Gerekirse yöneticinizden şifre sıfırlama isteyin.');
 if(view==='password')return info('İlk girişte parola değişikliği','Yeni parolayı iki alana da aynı şekilde yazın. En az 12 karakter kullanın.','“Parolayı değiştir”i seçin ve yeni parolanızla tekrar giriş yapın.');
 if(view==='tasks'&&!enabled)return info('Görevlerim','Atanmış müdürlük ve bileşeninizi inceleyin. “Şartları incele” ile kendi bileşeninizden başlayın.','Notlarınızı “Taslağı indir” ile saklayın. “Çeyreklik performans girişi” sizi doğrudan gösterge formuna götürür.','Aylık yetkiniz varsa bekleyen işlem sayısına tıklayarak kayıtları açın.');
 if(view==='units')return info('Müdürlükler','İncelemek istediğiniz müdürlüğü seçin.','Üst sekmelerden ekip, görev, hizmet standardı ve harcama bilgilerine ulaşın.');
 if(view==='org'&&unitId!=null){
  const part=unitHelp[tab]?tab:'Genel bakış';
  return info('Müdürlük · '+part,...unitHelp[part],
   session&&part==='Genel bakış'&&'Atölye incelemesini okuyup uygulamayı Belgeler ve Görevler sekmeleriyle karşılaştırın.',
   session&&part==='Hedefler'&&'Veri girişi için “Aylık göstergeleri aç”ı seçin.');
 }
 if(['monthly','report','settings'].includes(view)){
  const key=query('.monthly[data-month-page]')?.dataset.monthPage||(view==='report'?'report':view==='settings'?'roles':tab==='queue'?'queue':'entries');
  return info(...(monthlyHelp[key]||monthlyHelp.entries),query('.monthly-host .m-demo')&&'Gösterim modundasınız. Deneme kayıtları ekrandan çıkınca silinir.');
 }
 if(view==='flows'&&bridge?.flow)return info('Süreç çizimi',
  'Birimler arası iş akışında her sütun bir müdürlüğü gösterir. Okları takip edin.',
  manager&&'Hedefleri ve birimleri işaretleyin. Süreç sahibini seçip her müdürlüğe en az bir faaliyet verin.',
  manager&&'Kaynak kutuyu seçip “Ok ekle”ye ve hedef kutuya tıklayın. Karar dörtgeninde Evet ve Hayır için ayrı hedefler seçin.',
  manager&&'“Süreci kaydet” yeni sürüm oluşturur. Yayın için kayıtlı sürümü açıp “Kayıtlı sürümü yayımla”yı seçin.',
  'PDF veya Excel için süreç haritasına dönüp süreç kodunu arayın.');
 const pages={
  home:session?info('Genel bakış','Kartlar plan, performans, bütçe ve eylemlerdeki ilerlemeyi özetler.','Önce her kartın dönemini ve temsili veri açıklamasını kontrol edin.','Ayrıntı için ilgili karta, aylık karşılaştırma için çizgi grafiğine tıklayın.'):info('Ana sayfa','TBB STR, kamu iç kontrol eğitimlerinde kullanılan kurgusal bir belediyedir.','Kısayollardan müdürlüklere veya stratejik yönetim araçlarına geçin.','Personel girişi için sayfanın altındaki “Panel erişimi” bağlantısını kullanın.'),
  about:info('Belediyemiz','Belediyenin hizmet alanlarını ve stratejik planın yapısını tanıyın.','Alttaki bağlantılardan organizasyon şemasını, müdürlük rehberini veya stratejik yönetim ekranını açın.'),
  monitor:info('Stratejik yönetim','Her grafiğin dönemini ve yüzde açıklamasını okuyun. Temsili değerler eğitim örneğidir.','İlgili başlığı seçerek göstergelerin veya yayımlanan eylemlerin ayrıntılarına geçin.'),
  bulletins:info('Haberler ve duyurular','Yayınları türüne göre süzün. Tüm kayıtlar için “Tümü”nü seçin.','Başlığa tıklayarak yayın tarihini, revizyonu ve metni okuyun. Varsa bağlantıdan ilgili sayfaya geçin.'),
  directory:info('Müdürlük rehberi','Arama alanına müdürlüğün ya da müdürün adını yazın.','İlgili kartı açıp iletişim, görev ve hizmet bilgilerini inceleyin.'),
  org:info('Organizasyon şeması','Sütunlar, her başkan yardımcısına bağlı müdürlükleri gösterir.','Müdürlük adına tıklayın. Görevleri, personeli, bütçeyi ve belgeleri üst sekmelerden inceleyin.',manager&&'Kurum bilgilerini değiştirmek için müdürlükte Yönetim sekmesini açın.'),
  annual:info('Yıllık hedefler','Seçilen yıl için planlanan gösterge değerlerini ve ölçü birimlerini okuyun.','Başka bir yıl için üstteki yıl seçimini değiştirin. Hedef adına tıklayıp süreçlere geçin.'),
  goals:info('Stratejik plan','Dönem seçin. Hedefi, gerçekleşmeyi ve ilerleme oranını aynı satırda karşılaştırın. Çizgi, yayımlanmış sonuç bulunmadığını gösterir.','“Yıllık hedef değerleri”ni açarak 2025–2029 hedeflerini inceleyin. Hedef adına tıklayıp bağlı süreçlere geçin.',manager&&'Üstteki düzenleme düğmesinden misyon ve vizyonu, satırdaki “Hedef ve göstergeyi düzenle”den ilgili metni güncelleyin.'),
  performance:info('Performans programı','İş ilerlemesi, ölçülen göstergelerin hedefe ulaşma oranlarının ortalamasıdır. Tam hedefe ulaşanların sayısı ayrı gösterilir.','Müdürlüğün adına tıklayıp göstergeleri inceleyin. Aylık sonuç yayımlanmışsa alan ve dönem seçin.',manager&&'“Müdürlüklerin program faaliyetleri”ni açın ve “Faaliyetleri düzenle”yi seçin.'),
  program:info('Performans ve bütçe','İş ilerlemesi hedefin ne kadarına ulaşıldığını, bütçe kullanımı ödeneğin ne kadarının harcandığını gösterir.','İki oranı karşılaştırmadan önce dönemlere bakın. Hedef adına tıklayarak ilgili süreçleri açın.',manager&&'“Bütçe açıklamalarını düzenle” ile açıklama metnini değiştirebilirsiniz.'),
  catalog:info('Süreçler','Hedef, birim veya kategori seçin. Arama alanına süreç adı ya da referans kodu yazabilirsiniz.','Süreç adına tıklayın. Okları izleyin ve “Faaliyet ve sorumluluk listesi”ni açın. Eşkenar dörtgen bir kararı gösterir.',session&&'Çizim için “Akış panosunda aç”ı seçin. PDF ve Excel çıktıları Akış panosundaki süreç haritasındadır.'),
  flows:info('Süreç haritası','Hedef, Kategori, Birim veya Süreç görünümünü seçin. Başlıkları açarak görev dağılımını inceleyin.','“PDF indir” ve “Excel indir” seçili görünümün tüm dallarını açık aktarır. Arama yaparsanız yalnız eşleşen süreçler çıkar.','“Yapay zekâ ile süreç çiz”i seçin. Birimleri, işleri ve kararın iki sonucunu yazıp “Taslak oluştur”a basın.',manager&&'“+ Yeni süreç” ile elle çizin veya önizlemede “Taslağı editöre aktar”ı seçin. Aktarmak kaydetmez.'),
  control:info('Şart kataloğu','Bileşen seçin veya kodla arayın. Örneğin KOS 2.2 yazarak ilgili genel şarta ulaşın.',session?'Mevcut durumu yazıp 0–4 ölçüt puanını ve A–D kanıt düzeyini seçin. Kartlar doldurulan şart sayısını gösterir.':'Yüzdeler ilgili bileşenin 79 genel şart içindeki payını gösterir.',session&&'Notlar geçicidir. Yenilemeden veya çıkmadan önce “Taslağı indir” ile dosyayı alın.',session&&enabled?'Kalıcı değerlendirme için “Mevcut durum analizine geç”i seçin.':null),
  risk:info('Örnek risk haritası','Doğal risk kontrollerden önceki, kalıntı risk kontrollerden sonraki düzeydir. Puan, olasılık ile etkinin çarpımıdır.','Satırlar olasılığı, sütunlar etkiyi gösterir. Hücredeki sayı risk adedidir. Sayıya tıklayıp eğitim örneklerini inceleyin.'),
  publicActions:info('Yayımlanan eylem sonuçları','İç kontrol veya risk planını seçin. Yayımlanmış sonuçlar varsa dönemi değiştirin.','Her satırda müdürlüğün yayımlanan eylem sayısını ve ortalama ilerlemesini okuyun. “Temsili” etiketi eğitim örneğini gösterir.'),
  'strategic-plan':info('Çeyreklik performans girişi','Gösterge, yıl ve çeyrek seçin. Dönem hedefi ile gerçekleşen değeri aynı ölçü biriminde yazın.','Sapma varsa açıklayın ve “Kaydet”i seçin. Rapor yılı ve çeyreğini seçip “Raporu yenile”ye basın.',role==='reviewer'&&'“Katılımcı kayıtlarını incele”yi seçerek gelen sonuçları kontrol edin.',manager&&'“Katılımcı kayıtlarını incele”den göstergeyi seçin. “Kurumsal sonuç olarak onayla” ve “Kamuya yayımla” ayrı işlemlerdir.'),
  editorial:info('Kamuoyu yayınları','Haber veya duyuru eklemek için “Yeni yayın”ı, mevcut bir metin için “Düzenle”yi seçin.','Başlık ve içeriği girin. “Taslağı kaydet” ile yalnızca yöneticilerin görebileceği bir sürüm oluşturun. “Onayla ve yayımla” içeriği kamuya açar.'),
  'user-admin':info('Kullanıcı yönetimi','“Kullanıcı ekle”den hesap açın. Şifre değişikliği için “Şifre sıfırla”yı seçin.','Kotalarda solda kullanım, sağda toplam hak görünür. Rol veya kotayı değiştirdikten sonra yanındaki disket simgesine basın.','“Atölye görevlendirmeleri”ni açın. “Görev ata” veya “Düzenle” ile müdürlük, pozisyon ve bileşen seçip “Görevi kaydet”e basın.'),
  guide:info('Kullanım kılavuzu','Görevinize uygun bölümde adımları sırayla izleyin.','Çalışırken yönergeleri görmek için “Kılavuzu ayrı sekmede aç”ı seçin.'),
  tasks:info('Görevlerim','Müdürlük, pozisyon ve çalışma grubunuzu kontrol edin.','Başladığınız kaydı açıp kaldığınız yerden ilerleyin. İade varsa önce gerekçeyi okuyun ve düzeltmeyi yeniden gönderin.'),
  workSettings:info('Çalışma grupları','Çalışma ortamını kontrol edin. Eğitim ve kurumsal kayıtlar ayrı tutulur.','Bileşen veya stratejik hedef seçin. Grup yöneticisini ve hedef üzerinde çalışacak katılımcıları belirleyip “Görevlendirmeyi kaydet”i seçin.','“Yeni eğitim başlat”ı seçmeden önce mevcut çalışma sonuçlarını kontrol edin.'),
  controlEntry:info('Mevcut durum analizi','Atanan genel şartı okuyun. Müdürlükteki uygulamayı, dayanak belgeyi ve eksikleri yazın.','Ölçüt puanını 0–4, kanıt düzeyini A–D aralığında seçin.','“+ Eylem ekle” ile sorumlu birimi, teslim tarihini, çıktıyı ve göstergeyi girin.','“Taslak kaydet” ile ara verebilir, bitirdiğinizde “Grup yöneticisine gönder”i seçebilirsiniz.','Toplu giriş için ilk adımda “Excel şablonu indir”i seçin. Doldurduğunuz dosyayı yükleyerek yeni taslaklar açın.'),
  controlResults:info('Değerlendirme sonuçları','Her şartın son onaylı sonucu dikkate alınır. Önce kaç şartın değerlendirildiğini kontrol edin.','Yüzlük puan, 0–4 aralığındaki ölçüt puanlarının ortalamasının 25 ile çarpımıdır.','Tablo için “Excel indir”i, PDF olarak kaydetmek için “Yazdır / PDF”yi seçin.'),
  riskEntry:info('Risk tespiti','“Yeni risk”i açın. Stratejik hedefi, süreci, birimi ve faaliyeti seçin.','Nedeni, gerçekleşebilecek olayı ve hedef üzerindeki etkisini ayrı yazın.','Olasılık ve etkiyi mevcut kontrollerden önce ve sonra puanlayın.','Riske verilecek cevabı ve ek eylemleri belirleyin. “Taslağı kaydet” ile saklayın. Bitince “Onaya gönder”i seçin.'),
  riskMatrix:info('Risk matrisi','Veri alanında onaylı riskleri veya gönderilen önerileri seçin. Puan türünde doğal ve kalıntı riskleri ayrı inceleyin.','Olasılık ve etkinin kesiştiği hücredeki sayı risk adedidir. Sayıya tıklayarak süzün. “Tüm hücreleri göster” ile geri dönün.','Çıktı için “Excel indir” veya “Yazdır / PDF”yi seçin.'),
  riskReport:info('Risk raporu','Onaylı risklerin dağılımını görmek için hedef ve birim seçin.','Kontrollerden sonra yüksek kalan risklerin eylemlerini ve sorumlu birimlerini kontrol edin.','Raporu “Excel indir” veya “Yazdır / PDF” ile alın.'),
  riskStrategy:info('Risk strateji belgesi','Kurumsal risklerin nasıl belirlendiğini, değerlendirildiğini ve takip edileceğini inceleyin.','Hedef ve birim filtrelerini kontrol edin. Taslak yalnızca onaylı kayıtları kullanır ve imza gerektirir.','Çıktı için “Excel indir” veya “Yazdır / PDF”yi seçin.'),
 };
 if(['controlReview','riskReview'].includes(view))return info(view==='controlReview'?'İç kontrol değerlendirmeleri':'Risk değerlendirmeleri',
  '“Karşılaştır”ı seçin. Kullanacağınız yanıtları ve eylemleri işaretleyin.',
  '“Seçilen yanıtları birleştir” ile taslağı açın. Puan ve eylemleri kontrol edip “Yönetici onayına gönder”i seçin.',
  manager&&'“Yönetici onayı” bölümünde uygun kaydı onaylayın. Düzeltme gerekiyorsa “Gruba geri gönder”i seçip gerekçeyi yazın ve iade edin.');
 if(['controlPlan','riskPlan'].includes(view))return info(view==='controlPlan'?'İç kontrol uyum eylem planı':'Risk kontrol eylem planı',
  'Onaylı eylemleri “Sorumlu müdürlük” alanından süzün. Çıktı, gösterge ve teslim tarihini birlikte kontrol edin.',
  '“Excel indir” ile tabloyu alın. PDF için “Yazdır / PDF”yi seçip PDF olarak kaydedin.',
  manager&&'Kurumsal çalışmada eylemi aylık izlemeye aktarın. Açılan formu kontrol edip “Tanımı kaydet”i seçin ve aylık dağılımı tamamlayın.');
 return pages[view]||info('Çalışma alanı','Üstteki dönem ve müdürlük seçimini kontrol edin.','İşlem adımlarını Kullanım kılavuzundan izleyebilirsiniz.');
}
