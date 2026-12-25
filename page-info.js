const info=(title,...bullets)=>({title,bullets:bullets.filter(Boolean)});
const unitHelp={
 'Genel bakış':['Birim yöneticisini, iletişim bilgilerini ve görev alanını inceleyin.','Varsa iş ilerlemesini ve ödenek kullanımını üst kartlarda karşılaştırın.'],
 'Personel':['Ekibi ve personelin görevlerini inceleyin.','Görev tanımında pozisyonu, sorumlulukları ve hazırlanacak kayıtları karşılaştırın.'],
 'Alt organizasyon':['Her sütun bir şefliği gösterir. Personel listesini açmak için şefliğin adına tıklayın.','Fen İşlerinde alt birim adına tıklayarak ilgili kişinin görev tanımına ulaşabilirsiniz.'],
 'Görevler':['İşin kim tarafından yürütüldüğünü ve hangi kayıtla doğrulandığını inceleyin.','Görev paylaşımını Yönetmelik ve Süreçler sekmeleriyle karşılaştırın.'],
 'Yönetmelik':['Müdürlüğün görev ve yetkilerini açıklayan eğitim taslağını okuyun.','İncelediğiniz görevin uygulamadaki karşılığını Süreçler sekmesinde arayın.'],
 'Hizmet standartları':['Hizmeti bulun. İstenen belgeleri ve en geç ne zaman sonuçlanacağını aynı satırda okuyun.','Ek belge istendiğinde veya süre aşıldığında tablonun altındaki müracaat yerlerine bakın.'],
 'Hedefler':['Müdürlüğün katkı verdiği hedeflerle göstergelerin ölçü birimlerini inceleyin.','Bir hedefin adına tıklayarak o hedefle ilişkili iş akışlarını açın.'],
 'Süreçler':['Süreç adına tıklayıp iş akışını ve görev dağılımını inceleyin.','Ortak süreçlerde ölçümler tüm sürece aittir. İlgili müdürlüğü görmek için adına tıklayın.'],
 'Kontrol listeleri':['Ortak işlemlerden veya biriminize özel süreçlerden bir liste seçin. Katkı verdiğiniz süreçlerde yalnızca biriminizin adımlarını görürsünüz.',
  'Her soruyu örnek kanıtla karşılaştırın. “Hayır” için eksikliği ve yapılacak işlemi, “Uygulanamaz” için gerekçeyi yazın.',
  '“PDF indir” ile seçili listeyi boş veya yanıtlarınızla birlikte indirin. Kâğıt çıktı için “Yazdır”ı seçin. “Yeni işlem” yalnızca açık listeyi temizler.',
  'Yanıtlar sunucuya gönderilmez. Oturumu kapatınca veya tarayıcı sayfasını yeniden yükleyince silinir.'],
 'Bütçe':['Ödenek, harcama ve bakiyeyi inceleyin. Gider kalemlerinin paylarını karşılaştırın.','Aynı dönem için iş ilerlemesi ile bütçe kullanımını yan yana okuyun.'],
 'Belgeler':['Belge adına tıklayarak ilgili sekmeye geçin.','Güncelliği kontrol etmek için belge kodunu, revizyon numarasını ve tarihi birlikte okuyun. İş akışlarının sürümleri ayrıdır.'],
 'Birim planları':['Örnek eylemlerin sorumlusunu, çıktısını ve izleme zamanını inceleyin.','Örnekler idare planına otomatik aktarılmaz. Birimin kayıtlarına gitmek için “Aylık ilerlemeyi aç”ı seçin.'],
 'Revizyon arşivi':['İlgili belgeyi ve incelemek istediğiniz sürümü seçin. Yayın durumunu, tarihleri ve değişiklik gerekçesini kontrol edin.','İki farklı sürüm seçip “Karşılaştır” düğmesine basın.','Önceki sürümü kullanmak için “Yeni revizyona aktar”ı seçin. Düzenleyip yeni bir sürüm olarak kaydedin.'],
 'Yönetim':['Üst makamı değiştirmek için “Şemayı düzenle”yi seçin.','Birim bilgilerini ve belgeleri ilgili düzenleme düğmesinden açın.','“Önizle” ile kontrol edin. “Taslağı kaydet” ile ara verin veya gerekçeyi yazarak “Onayla ve yayımla”yı seçin.','Önceki kayıtlar için “Revizyon arşivi”ni açın.']
};
const unitEditors={
 'Genel bakış':'“Genel bilgileri düzenle” ile birim adını, yöneticiyi, iletişimi, özgeçmişi ve görev alanını güncelleyin.',
 'Alt organizasyon':'“Alt organizasyonu düzenle” ile şeflikleri ve alt birimleri güncelleyin. Bir şefliği kaldırmadan önce personelini başka bir şefliğe taşıyın.',
 'Personel':'“Personeli düzenle” ile kişinin şefliğini, görevlerini ve iş iletişim bilgilerini güncelleyin.',
 'Görevler':'“Görev tanımlarını düzenle” ile birim yöneticisinin ve pozisyonun görevlerini yazın. Şeflik görevleri için “Alt organizasyon”u açın.',
 'Yönetmelik':'“Yönetmeliği düzenle” ile maddeleri değiştirin. “+ Madde ekle” ile yeni başlık ve madde metnini yazın.',
 'Hizmet standartları':'“Hizmet standartlarını düzenle” ile hizmet adını, başvuru belgelerini ve en geç tamamlanma süresini güncelleyin.'
};
const entryHelp={
 plan:['Performans gerçekleşmeleri','“Veri gir” ile gerçekleşen miktarı yazın. Oranlarda pay ve paydayı ayrı girin. Aynı ölçümü çeyrek sonunda tekrarlamayın.'],
 budget:['Bütçe gerçekleşmeleri','Mali Hizmetler bütçe sorumlusu, ilgili faaliyet için “Veri gir”i açar ve yalnız o ayın harcamasını TL olarak girer.'],
 control:['İç kontrol eylem gerçekleşmeleri','“Veri gir” ile ay sonuna kadar toplam ilerlemeyi yüzde olarak yazın. Çıktıyı, kanıtı ve bittiğinde eylemin etkinliğini belirtin.'],
 risk:['Risk eylem gerçekleşmeleri','“Veri gir” ile ay sonundaki toplam ilerlemeyi, çalışmayı, kanıtı, önceki ve güncel artık risk puanını girin. Eylem tamamlanınca etkinliğini değerlendirin.'],
 process:['Süreç göstergeleri','“Veri gir” ile ölçümü girin. Birim süre için toplam süreyi ve iş miktarını ayrı yazın. Aynı ölçümü farklı alanlarda tekrarlamayın.']
};
const entryAreas={monthly:'plan',budgetEntry:'budget',controlMonth:'control',riskMonth:'risk',processMonth:'process'};
const planningDetails={
 budget:'Önce stratejik hedefi, sonra aynı müdürlüğün göstergesini seçin. Başlangıç ödeneği ile net değişikliğin toplamını dönemlere dağıtın.',
 risk:'“İlgili süreç” alanından iş akışını seçin. Bağlı hedefleri doğrulayın ve “Risk tanımı” alanını doldurun.',
 control:'“Genel şart” alanından ilgili şartı seçin. Eylemi ve beklenen çıktıyı yazın.',
 process:'“İlgili süreç” alanından iş akışını seçin. Hesaplama yöntemini ve ölçü birimini belirleyin.',
 plan:'Stratejik hedefi seçin. Hesaplama yöntemini, ölçü birimini ve hangi yönde değişimin başarı sayılacağını belirtin.'
};
const monthPages={report:'report',settings:'roles',queue:'queue',extraTime:'time',planning:'planning'};
const monthlyHelp={
 queue:['Onay kutusu','Dönemi seçin. “İncele” ile hedefi, gerçekleşmeyi, kanıtı ve sapmayı karşılaştırın.','Müdür süre dolmadan “Onayla ve stratejiye ilet”i seçer. Strateji sorumlusu “Kesinleştir” ile tamamlar.','Eksikse gerekçe yazıp “İade et”i seçin. İade, giriş süresini uzatmaz.','Yönetici kesinleşen sonucu “Kamuya yayımla” ile kamuoyu ekranına aktarabilir.'],
 time:['Ek süre','Giriş ve müdür onayı izleyen ayın ilk beş gününde yapılır. Beşinci gün tatilse süre izleyen ilk tam iş günü sonunda biter.','Süre dolunca müdür ilgili ay ve müdürlük için “İncele”yi açar, gerekçeyi yazar ve “Başkana gönder”i seçer.','Üst yönetici “24 saat ek süre ver”i seçip onayladığında yalnızca o müdürlüğün o ayı açılır.','Bitiş saatinde giriş ve müdür onayı otomatik kapanır. Aynı müdürlük ve ay için ikinci talep alınmaz.'],
 planning:['Hedef ve eylem tanımları','Yılı, müdürlüğü ve izleme alanını seçin. Mevcut kaydı bulun veya “Yeni tanım” ile kod, dayanak ve tarihleri girip “Tanımı kaydet”i seçin.','“Aylık dağılım”ı açın. “Ölçüm sıklığı” alanını seçin. Yıl ve dönem hedeflerini girip “Dağılımı kaydet”i seçin.','İlk gerçekleşme kaydına kadar “Düzenle” ile dağılımı güncelleyebilirsiniz. Sonrasında yalnızca inceleyebilirsiniz.'],
 roles:['Kurumsal görevler','Görev kartları bilgilendirme amaçlıdır. Yetki vermek için altta “Görevlendir”i seçin.','Birim performans sorumlusunu, Mali Hizmetler bütçe sorumlusunu ve müdürü her müdürlük için ayrı atayın.','Strateji sorumlusu ve üst yönetici tüm kuruma yetkilidir. Kimse kendi girişini onaylayamaz.','Etkin hesabı, geçerlilik tarihlerini ve olur bilgisini girip “Görevi kaydet”i seçin.'],
 report:['Yönetim raporları','Yetkiniz kapsamındaki gerçekleşme, sapma ve onay durumlarını karşılaştırın.','Yıl ve rapor ayını seçin. “Seçilen ay sonuna kadar” ile dönem aralığını, “İzleme alanı” ile konuyu daraltın.','Eksik ve inceleme gerektiren kayıtları kontrol edin. Birim ayrıntısı için müdürlük seçimini değiştirin.','“Excel indir” ile tabloyu alın. PDF için “Yazdır / PDF”yi seçip PDF olarak kaydedin.']
};
const reportHelp={
 goalReport:['Stratejik plan izleme','Hedefin göstergesini ve ölçü birimini kontrol edin. Dönem hedefiyle kesinleşen sonucu karşılaştırın.'],
 performanceReport:['Performans programı izleme','Müdürlük göstergelerinin hedef ve gerçekleşmelerini karşılaştırın. Eksik ölçümleri sıfır olarak yorumlamayın.'],
 budgetReport:['Bütçe izleme','Harcama oranı, seçili dönemdeki harcamanın o dönem için planlanan tutara oranıdır. Güncel ödenek yıllıktır.'],
 comparison:['Performans ve bütçe karşılaştırması','Aynı dönem için iş ilerlemesiyle harcama oranını karşılaştırın. Negatif fark, harcamanın işten daha hızlı ilerlediğini gösterir.']
};
const reportDownload='Üstte “Word indir”, “Excel indir” veya “PDF indir” ile seçtiğiniz raporu alın.';
export function pageInfo(view,{session,manager,unitId,tab,bridge,enabled=true,controlLead=false,space}={}){
 const query=s=>globalThis.document?.querySelector(s);
 if(view==='login')return info('Personel girişi','Eğitim kullanıcı adınızı veya e-posta adresinizi ve şifrenizi yazın. “Giriş yap”ı seçin.','Telefondan açmak için QR kodu kameranızla okutun. Kendi hesabınızla giriş yapın.','Şifreniz kabul edilmezse kullanıcı adını kontrol edin. Gerekirse yöneticinizden şifre sıfırlama isteyin.');
 if(view==='password')return info('İlk girişte parola değişikliği','Yeni parolayı iki alana da aynı şekilde yazın. En az 12 karakter kullanın.','“Parolayı değiştir”i seçin ve yeni parolanızla tekrar giriş yapın.');
 if(controlLead&&enabled&&(view==='controlEntry'||view==='tasks'))return info('İç kontrol · Grup takibi',
  'Grup yöneticisi olarak bireysel şart girişi yapmazsınız. Mevcut durum analizi ekranında katılımcıya veya duruma göre filtreleyerek hangi şartların tamamlandığını izleyin.',
  'Üyeler taslaklarını hazırlarken yalnızca ilerleme durumlarını görebilirsiniz. İnceleme açılınca Grup değerlendirmesi bölümünde gönderilen yanıtları karşılaştırın.',
  'Mevcut durumun genel şartı ne ölçüde karşıladığını, eksikliğin açıklığını ve kanıtların puanı destekleyip desteklemediğini kontrol edin.',
  'Gerekirse gerekçeli düzeltme isteyin. Uygun yanıtları birleştirip ortak metin, ölçüt puanı ve kanıt düzeyini yönetici onayına gönderin.',
  view==='tasks'&&'İkinci tur açıldığında “Uyum eylem planı” kartından eylem önerilerini karşılaştırın.');
 if(view==='tasks'&&!enabled)return info('Görevlerim','Atanmış müdürlük ve bileşeninizi inceleyin. “Şartları incele” ile kendi bileşeninizden başlayın.','Notlarınızı “Taslağı indir” ile saklayın. Aylık ölçümler için “Veri girişi ve izleme”yi açın.','Aylık yetkiniz varsa bekleyen işlem sayısına tıklayarak kayıtları açın.');
 if(view==='units')return info('Müdürlükler','İç Denetim Birimi dâhil incelemek istediğiniz birimi seçin.','Üst sekmelerden ekip, görev ve hizmet bilgilerini açın.',manager&&'İlgili sekmede düzenleme düğmesini kullanın. Önceki sürümler için “Revizyon arşivi”ni açın.');
 if(view==='org'&&unitId!=null){
  const part=Object.hasOwn(unitHelp,tab)&&(!['Yönetim','Revizyon arşivi'].includes(tab)||manager)?tab:'Genel bakış';
  if(part==='Kontrol listeleri'&&!session)return info('Müdürlük · Kontrol listeleri',
   'Birime özel listelerden veya ortak işlemlerden birini seçin. Her sorunun yanında örnek kanıtı inceleyin.',
   '“PDF indir” ile seçtiğiniz listenin boş formunu alın. Kâğıt çıktı için “Yazdır”ı seçin.',
   'Bu sayfada yalnızca örnek formlar yayımlanır. Personelin yanıtları ve notları gösterilmez.');
  const edit=manager&&unitEditors[part];
  return info('Müdürlük · '+part,...unitHelp[part],edit,
   edit&&'“Taslağı kaydet” ile çalışmanızı saklayın. Yayımlamak için “Önizle” ile inceleyin, değişiklik gerekçesini yazıp “Onayla ve yayımla”yı seçin.',
   session&&part==='Genel bakış'&&'Atölye incelemesini okuyup uygulamayı Belgeler ve Görevler sekmeleriyle karşılaştırın.',
   session&&part==='Hedefler'&&'Veri girişi için “Aylık göstergeleri aç”ı seçin.');
 }
 if(Object.hasOwn(entryAreas,view)||Object.hasOwn(monthPages,view)){
  const current=query('.monthly[data-month-page]')?.dataset;
  const key=current?.monthPage||monthPages[view]||(tab==='queue'?'queue':'entries');
  const area=current?.monthArea||entryAreas[view]||tab;
  const demo=query('.monthly .m-demo')&&'Gösterim modundasınız. Deneme kayıtları ekrandan çıkınca silinir.';
  if(key==='planning'){
   const [name,start,save,history]=monthlyHelp.planning;
   return info(name,start,planningDetails[area],save,history,demo);
  }
  if(key!=='entries'&&monthlyHelp[key])return info(...monthlyHelp[key],demo);
  const [title,entry]=entryHelp[area]||entryHelp.plan;
  return info(title,'Yılı, rapor ayını ve müdürlüğü seçin. Hedefi sistem getirir. “Hedef bekleniyor” yazıyorsa yöneticiden dönem dağılımını tamamlamasını isteyin.',
   entry,'Kanıtın tarih ve numarasını yazın. Sapma varsa gerekçeyi ve düzeltici faaliyeti belirtin.',
   '“Taslağı kaydet” ile ara verin veya “Müdür onayına gönder”i seçin.',
   'Giriş ve müdür onayı izleyen ayın ilk beş gününde tamamlanır. Son tarihi üstten kontrol edin. Süre dolunca müdür “Ek süre” sekmesini açabilir.',demo);
 }
 if(Object.hasOwn(reportHelp,view)){
  const [title,description]=reportHelp[view];
  return info(title,'Yılı, müdürlüğü ve dönemi seçin. Çeyrek sonuçları kesinleşen ölçümlerden hesaplanır.',description,
   'Aylık ayrıntı, kanıt ve sapma gerekçesi için gösterge veya faaliyet adına tıklayın.',reportDownload);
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
  directory:info('Müdürlük rehberi','Arama alanına birimin kodunu, adını ya da yöneticisinin adını yazın.','İlgili kartı açıp iletişim, görev ve hizmet bilgilerini inceleyin.'),
  org:info('Organizasyon şeması','Her sütun bir üst makamı ve ona bağlı birimleri gösterir.','Birimin adını seçip görevlerini, personelini ve belgelerini inceleyin.',
   manager&&'“Şemayı düzenle” ile başkan yardımcısı veya “+ Birim ekle” ile yeni birim tanımlayın. Üst makam için “Başkanlık · Doğrudan” ya da bir başkan yardımcılığı seçin.',
   manager&&'“Pasife al” birimi yayımlanan şemadan kaldırır. “Etkinleştir” ile geri alabilirsiniz.',
   manager&&'“Önizle” ile sonucu inceleyin. “Taslağı kaydet” çalışmayı saklar. Değişiklik gerekçesini yazıp “Onayla ve yayımla” ile şemayı güncelleyin.',
   manager&&'Eski şemaları “Revizyon arşivi”nde karşılaştırabilirsiniz. Birim adını ve yöneticisini değiştirmek için birimin “Genel bakış” sekmesini açın.'),
  annual:info('Yıllık hedefler','Seçilen yıl için planlanan gösterge değerlerini ve ölçü birimlerini okuyun.','Başka bir yıl için üstteki yıl seçimini değiştirin. Hedef adına tıklayıp süreçlere geçin.'),
  goals:info('Stratejik plan','Amaç, hedef, gösterge ve yıllık hedef değerlerini inceleyin. İlgili süreçler için hedefin adına tıklayın.',
   manager?'“Planı düzenle” alanında amacı veya hedefi seçip “Düzenle”yi açın. Yeni kayıt için “Yeni amaç” veya “Yeni hedef”i seçin.':'Göstergeyi ölçü birimiyle birlikte okuyun. Eksik sonuç, sıfır gerçekleşme anlamına gelmez.',
   manager&&'“Gerçekleşme kaynağı” ile göstergeyi bağlayın. “Taslağı kaydet” ile saklayın, kontrol ettikten sonra “Onayla ve yayımla”yı seçin.',
   session&&'Dönem sonuçları için “Yönetim raporları → Stratejik plan izleme” yolunu izleyin.'),
  performance:!session?info('Performans programı','Yılı seçerek idare hedeflerini ve göstergelerin ölçü birimlerini inceleyin. Kaynak sütunu program ile stratejik planı ayırır.',
   'Birim göstergelerini ve varsa aylık gerçekleşmeleri ilgili sekmelerden açın.',
   'Yayımlanan asıl belgeyi açabilir veya seçili yılın tablolarını PDF olarak indirebilirsiniz.'):info('Performans programı','Müdürlüğün bu yıl yapacağı faaliyetleri ve ölçülecek çıktıları inceleyin. Göstergelerin ölçü birimine ve hedef yılına bakın.',
   manager&&'Yılı ve müdürlüğü seçin. “Gösterge ve hedefleri planla” ile göstergeyi bulun veya ekleyin. “Aylık dağılım” ile dönem hedeflerini kaydedin.',
   session?'Ölçümü kaydetmek için “Veri girişi ve izleme → Performans gerçekleşmeleri” yolunu izleyin.':'Ayrıntılı bilgi için ilgili müdürlüğü açın.'),
  program:info('Program bütçe','Faaliyetlere ayrılan kaynakları inceleyin. Başlangıç ödeneğine yıl içindeki değişiklikler eklenince güncel ödenek bulunur.',
   manager&&'Yılı ve müdürlüğü seçin. “Ödenekleri planla” ile bütçe kalemini ilgili göstergeye bağlayın ve dönemlere dağıtın.',
   session?'Harcama kaydı için bütçe sorumlusu “Veri girişi ve izleme → Bütçe gerçekleşmeleri” yolunu izler.':'Harcama tutarını aynı dönemin ödeneğiyle karşılaştırın.',
   session&&'İş ve harcama oranları için “Yönetim raporları → Performans ve bütçe karşılaştırması” yolunu izleyin.'),
  annualReport:!session?info('Faaliyet raporu','Yılı seçerek hedef ve mali gerçekleşmeleri, idare değerlendirmesini ve güvence beyanlarını inceleyin.',
   'Ara sonuçlar eksik dönemleri içermez. Çizgi, veri yayımlanmadığını veya oranın hesaplanamadığını gösterir.',
   'Yayımlanan asıl belgeyi açabilir veya seçili yılın tablolarını PDF olarak indirebilirsiniz.'):info('Faaliyet raporu','Yılı seçin. Birim raporu için müdürlüğü, idare raporu için “Tüm kurum”u seçin.',
   'Kesinleşen yıllık sonuçları, sapmaları ve birim değerlendirmelerini kontrol edin.',
   manager&&'“Değerlendirmeyi düzenle” ile metni yazın. “Taslağı kaydet” ile saklayın. “Onayla ve yayımla” ile metni kamuya açın.',
   reportDownload),
  hierarchy:info('Süreç hiyerarşisi ve raporlama','“Onaylı risk ve kontrolleri ekle” seçimiyle raporlara erişiminiz olan riskleri ekleyebilirsiniz.','Rapor kırılımında stratejik hedef, müdürlük, süreç kategorisi veya süreç seçin. Tüm kurumu ya da tek bir müdürlüğü inceleyin.','Envanter her süreci bir kez sayar. Birden fazla hedefe ya da müdürlüğe bağlı süreçler ilgili her dalda yer alır.','“Yalnızca onaylı süreçler” her sürecin son yayımlanan sürümünü getirir. Örnekler ve taslaklar bu seçime girmez.','“PDF indir” veya “Excel indir” ile raporu alın. Stratejik hedef görünümünde ilk bölümde amaç → hedef → süreç kodu ve adı yer alır.','Özet yalnız haritayı içerir. Ayrıntılı raporda haritayı aynı sırada süreç çizimleri izler. İş birliği yapan her birimin ayrı sütunu vardır.','Sol üstteki yenileme simgesiyle filtreleri koruyarak güncel kayıtları alın.'),
  catalog:info('Süreçler',session&&'Risk özetinden sürecin kayıtlarını inceleyin. Kritik sayı, kalıntı puanı 12 ve üzeri olan kayıtları gösterir.','Hedef, birim veya kategori seçin. Arama alanına süreç adı ya da referans kodu yazabilirsiniz.','Süreç adına tıklayın. Okları izleyin ve “Faaliyet ve sorumluluk listesi”ni açın. Eşkenar dörtgen bir kararı gösterir.',session&&manager&&'Elle çizmek için “Yeni süreç çiz”i seçin. Boş çizim editörü açılır.',session&&'“Yapay zekâ ile çiz”i seçin. Birimleri, işleri ve kararın iki sonucunu yazıp “Taslak oluştur”a basın.'+(manager?' “Taslağı editöre aktar” ile düzenleyin ve ayrıca kaydedin.':' Taslağı önizleyebilirsiniz. Kayıt için yönetici yetkisi gerekir.'),session&&'Mevcut bir süreç için “Akış panosunda aç”ı seçin. Kurum veya birim raporu için “Süreç hiyerarşisi ve raporlama”yı açın.'),
  flows:info('Süreç haritası','“Riskleri göster” ile adım ve kararları inceleyin. Rozeti seçtiğinizde süreç ve adım bilgileri risk analizine taşınır.','Arama alanının altından Hedef, Kategori, Birim veya Süreç sekmesini seçin. Görev dağılımını görmek için başlıkları açın.','Yeni çizim başlatmak için Süreç Yönetimi menüsünden “Süreçler”i açın.','“Hiyerarşi ve raporlama” ile ayrıntılı raporu açın. Seçili görünümü indirmek için “Dışa aktar” menüsünden PDF veya Excel seçin. Arama yaptıysanız yalnızca eşleşen süreçler aktarılır.'),
  control:info('Şart kataloğu',
   'Bileşeni seçin veya şart kodunu ya da metnini arayın.',
   session&&!enabled?'Kişisel notlarınız geçicidir. Çıkmadan önce “Taslağı indir” ile saklayın.':'Kartlar her bileşenin 79 şart içindeki payını gösterir.',
   session&&enabled&&'Yetkiniz olan şartın yanında “Değerlendir →” ile mevcut durum analizini açın.'),
  risk:info('Örnek risk haritası','Doğal risk kontrollerden önceki, kalıntı risk kontrollerden sonraki düzeydir. Puan, olasılık ile etkinin çarpımıdır.','Satırlar olasılığı, sütunlar etkiyi gösterir. Hücredeki sayı risk adedidir. Sayıya tıklayıp eğitim örneklerini inceleyin.'),
  publicActions:info('Yayımlanan eylem sonuçları','İç kontrol veya risk planını seçin. Yayımlanmış sonuçlar varsa dönemi değiştirin.','Her satırda müdürlüğün yayımlanan eylem sayısını ve ortalama ilerlemesini okuyun. “Temsili” etiketi eğitim örneğini gösterir.'),
  editorial:info('Kamuoyu yayınları','“Yıllık belgeler” altında yılı ve belge türünü seçin. Performans programı ile faaliyet raporu için herkese açık PDF bağlantısını, beyanlar için metni veya PDF bağlantısını girin.','Haber veya duyuru eklemek için “Yeni yayın”ı, mevcut bir metin için “Düzenle”yi seçin.','Başlık ve içeriği girin. “Taslağı kaydet” ile yalnızca yöneticilerin görebileceği bir sürüm oluşturun. “Onayla ve yayımla” içeriği kamuya açar.'),
  'user-admin':info('Kullanıcı yönetimi','“Kullanıcı ekle”den hesap açın. Şifre değişikliği için “Şifre sıfırla”yı seçin.','Kotalarda solda kullanım, sağda toplam hak görünür. Rol veya kotayı değiştirdikten sonra yanındaki disket simgesine basın.','“Atölye görevlendirmeleri”nde birim seçin. Risk koordinatörünü, iç kontrol sorumlusunu ve yedeği görürsünüz. “Görev ata” veya “Düzenle” ile asıl görevi kaydedin. Ek görevler için “Görevliyi değiştir”i kullanın. “Eksik görevleri tamamla” boş pozisyonları doldurur.'),
  guide:info('Kullanım kılavuzu','Görevinize uygun bölümde adımları sırayla izleyin.','Çalışırken yönergeleri görmek için “Kılavuzu ayrı sekmede aç”ı seçin.'),
  entryStatus:info('Veri girişi durum bilgisi','İlk turda üç farklı risk gönderen katılımcı tamamlayanlar listesine geçer.','Son giriş ve risk kaydı ayrı izlenir. Yenile düğmesi güncel verileri getirir.'),
  tasks:info('Görevlerim',
   manager?'Belediye genelinde onaylanan şartları ve risk kaydı onaylanan hedefleri izleyin.':'Size atanan şartları ve risk çalışması yapacağınız hedefleri kontrol edin.',
   query('.workspace .actionTasks')&&'İkinci turda “Eylem önerilerim” bölümünden “Şartı aç”ı seçin. İlk turda başka bir katılımcının değerlendirdiği şartı inceleyin.',
   'Taslağa devam etmek için ilgili kaydı açın. İade varsa gerekçeyi okuyup düzeltmeyi yeniden gönderin.'),
  workSettings:info('Çalışma grupları · Atölye yönetimi',
   'Eğitim ve kurumsal çalışma kayıtları ayrıdır. Önce çalışma ortamını kontrol edin.',
   'Açılacak aşamaları işaretleyip “Aşamaları kaydet”i seçin.',
   'İç kontrol üyelerini Kullanıcılar ekranında bileşenlere atayın. Sistem şartları grup içinde dağıtır. Risk çalışmasında hedefi ve katılımcıları burada seçin.',
   'Eğitimde iç kontrol grup yöneticileri bireysel şart almaz. Görevlerim ekranından tüm bileşenlerin ilerlemesini izleyebilirsiniz.',
   'Grup yöneticisini ve yedeğini belirleyin. Her grup için “Görevlendirmeyi kaydet”i seçin.',
   '“Yeni eğitim başlat” mevcut oturumu arşivler ve boş bir oturum açar. Önceki belgeler için Arşiv alanından oturumu seçip “Kanıt arşivi”ni açın.'),
  controlEntry:info('Mevcut durum analizi',
   'Belediye genelinde 79 şart bir kez değerlendirilir. Müdürlüklerin kayıtları ortak değerlendirmenin dayanağıdır.',
   manager?'“Genel şart” alanından incelemek istediğiniz şartı seçin.':'“Genel şart” alanında size atanan şartlardan başlayın. Aynı bileşendeki diğer şartlara da katkı verebilirsiniz.',
   'Mevcut durumu ve tespit ettiğiniz eksikliği yazın.',
   'Ölçüt puanı (0–4) için belediyedeki fiilî uygulamayı genel şartta tarif edilen durumla karşılaştırın. Uygulama şartı ne kadar karşılıyorsa o kadar yüksek puan verin.',
   '0 puan uygulama olmadığını, 1 başlangıç aşamasını, 2 şartın kısmen, 3 büyük ölçüde karşılandığını gösterir. 4 puan, mevcut durumun şartta tarif edilen düzeye ulaştığını ve uygulamanın yerleştiğini gösterir.',
   'Kanıt düzeyini (A–D) seçerken belge ve kayıtların yazdığınız mevcut durumu ne kadar güçlü biçimde doğruladığını değerlendirin.',
   'A düzeyinde güncel, doğrudan ve güçlü kanıtlar vardır. B düzeyinde kanıt doğrudandır ancak kapsamı veya güncelliği sınırlıdır. C düzeyinde kanıt dolaylıdır veya tek bir örnekle sınırlıdır. D düzeyinde mevcut durumu doğrulayabilecek bir kanıt yoktur.','“+ Yeni kanıt dokümanı ekle” ile dosyayı seçin. Belge adını ve açıklamasını girip “Belgeyi kaydet”i seçin. Her ek belge için aynı düğmeyi kullanın.',
   'Her dosya en çok 10 MB olabilir. Eğitimde yalnızca kişisel ve gizli bilgilerden arındırılmış belgeler kullanın. Göndermeden önce “Kaldır” ile yanlış belgeyi listeden çıkarabilirsiniz.',
   'Örnek · KOS 1.1 için Başkanlık iç kontrol görevlerini 2026/4 sayılı genelgeyle duyurdu. İki müdürlükte personelin bilgilendirildiğini gösteren toplantı kaydı bulunamadı.',
   'Ara vermek için “Taslak kaydet”, tamamlamak için “Grup yöneticisine gönder” seçeneğini kullanın.'),
  controlResults:info('Değerlendirme sonuçları',
   '“Kanıt arşivi”ni açın. Yetkiniz kapsamındaki belgeleri şart kodu, dosya türü, ad veya açıklamayla arayın. “İndir” ile ilgili dosyayı alın.',
   'Her şartın son onaylı değerlendirmesi esas alınır. Bileşen puanı o bileşenin tüm şartları, idare puanı 79 şart onaylandığında görünür.',
   'Ölçüt puanı kanıt katsayısıyla çarpılır (A = 1, B = 0,75, C = 0,50, D = 0). Sonuçların ortalaması 25 ile çarpılarak 100 üzerinden puanlanır.',
   'Tablo için “Excel indir”, PDF için “Yazdır / PDF” seçeneğini kullanın.'),
  riskEntry:info('Risk analizi',
   'Süreç adımı veya karardan risk açabilirsiniz. Renk, en yüksek kalıntı risk düzeyini gösterir. Acil bir durumda kaydı kaydedip “Hemen bildir”i kullanın.',
   'Yetkili kullanıcılar Grup değerlendirmesi sekmesinde aynı faaliyet ve riskin katkılarını karşılaştırır. TBBSTR önerileri kendiliğinden kaydedilmez.',
   'Her risk için “Yeni risk”i açın. Stratejik hedef → Süreç → Birim → Faaliyet sırasını izleyin.',
   'Nedeni, risk olayını ve hedef göstergesine olası etkisini yazın. Mevcut kontrolleri ve kanıtlarını belirtin.',
   'Olasılık ve etkiyi önce kontroller olmadan, sonra mevcut kontrollerle puanlayın. Risk cevabını seçin.',
   'Örnek · H1.1 kapsamında kilit taşı stoku tükenirse kaldırım onarımı gecikebilir. 48 saatte tamamlanan onarımların oranı 2026 için %85 hedefinin altında kalabilir.',
   '“Taslak kaydet” ile ara verin veya “Grup yöneticisine gönder”i seçin. Eylemler onaydan sonra planlanır.'),
  riskMatrix:info('Risk matrisi','Veri alanında onaylı riskleri veya gönderilen önerileri seçin. Puan türünde doğal ve kalıntı riskleri ayrı inceleyin.','Olasılık ve etkinin kesiştiği hücredeki sayı risk adedidir. Sayıya tıklayarak süzün. “Tüm hücreleri göster” ile geri dönün.','Çıktı için “Excel indir” veya “Yazdır / PDF”yi seçin.'),
  riskReport:info('İzleme ve raporlama','Birim veya idare planını seçin. Göstergeler onaylanarak yürürlüğe giren son sürümü kullanır. Aylık izleme yalnızca kurumsal çalışmada kesinleşen değerlerden oluşur.','Onaylı risklerin dağılımını görmek için hedef ve birim seçin.','Kontrollerden sonra yüksek kalan risklerin eylemlerini ve sorumlu birimlerini kontrol edin.','Raporu “Excel indir” veya “Yazdır / PDF” ile alın.'),
  riskStrategy:info('Risk strateji belgesi','Kurumsal risklerin nasıl belirlendiğini, değerlendirildiğini ve takip edileceğini inceleyin.','Hedef ve birim filtrelerini kontrol edin. Taslak yalnızca onaylı kayıtları kullanır ve imza gerektirir.','Çıktı için “Excel indir” veya “Yazdır / PDF”yi seçin.'),
 };
 if(['controlReview','riskReview'].includes(view))return info(view==='controlReview'?'İç kontrol değerlendirmeleri':'Risk değerlendirmeleri',
  view==='controlReview'?'Her şart için belediye adına tek değerlendirme hazırlayın.':'Aynı hedef, süreç, birim ve faaliyetteki aynı riske ait katkıları birleştirin. Farklı riskleri ayrı tutun.',
  '“Karşılaştır” ile katkıları seçin. “Seçilen yanıtları birleştir” ile ortak metni ve puanları düzenleyin.',
  '“Yönetici onayına gönder”i seçin. Eksik katkıyı gerekçesiyle katılımcıya iade edebilirsiniz.',
  manager&&'“Yönetici onayı” altında “Onayla” veya “Düzelt ve onayla”yı seçin. İade için “Gruba geri gönder”i açıp gerekçeyi yazın.');
 if(view==='riskPlan')return info('Risk kontrol eylem planı','Birim planında onaylı risklere eylem ya da gerekçe girin. Stratejik hedefi etkileyen riskleri işaretleyip etkisini açıklayın. Harcama yetkilisi onayladığında bildirim Mali Hizmetlere ulaşır.','İdare planında bildirilen riskleri ilişkilendirin veya yeni stratejik risk tanımlayın. Kurulun değerlendirmesinden sonra üst yönetici planı onaylar.','Risk göstergeleri ile puanları inceleyin. Raporlar bölümünden renkli PDF veya Excel alın. Aynı eylem bir kez izlenir.');
 if(view==='controlPlan'){
  const mode=query('.workForm[data-plan-mode]')?.dataset.planMode;
  const title='İç kontrol uyum eylem planı';
  const report='Onaylı eylemleri sorumlu müdürlüğe göre süzün. Çıktı için “Excel indir” veya “Yazdır / PDF”yi seçin.';
  if(mode==='standard'||space==='corporate')return info(title,
   'Planlama açıldığında yetkiniz varsa onaylı kaydı seçip “Eylem planını düzenle”yi açın. Eylem ekleyin veya gerekmiyorsa gerekçesini yazın.',
   manager?'Grup önerisini inceleyin. “Planı kaydet” ile kesinleştirin veya gerekçesiyle iade edin.':'Grup yöneticisi veya yedeği “Öneriyi gönder” ile öneriyi yöneticiye iletir.',
   report,manager&&'Kurumsal çalışmada izleme açıldığında eylemi aylık izlemeye aktarın. “Tanımı kaydet”i seçip aylık dağılımı tamamlayın.');
  if(manager)return info(title,
   'Mevcut durum değerlendirmelerini onayladıktan sonra Atölye yönetiminde “Uyum eylem planı” aşamasını açın.',
   '“Öneri onayda” durumundaki şartı seçin. “Eylem planını düzenle” ile grup önerisini açıp eksiklikle, sorumlu müdürlükle ve bitiş tarihiyle birlikte inceleyin.',
   'Gerekirse düzenleyin. “Planı kaydet” ile kesinleştirin veya “Öneriyi gruba iade et” bölümünde gerekçeyi yazıp “İade et”i seçin.',report);
  if(!query('.roundMember')&&(controlLead||mode==='review'))return info(title,
   '“Şart bazında görev takibi” bölümünden ilerlemeyi izleyin. Bir şart seçip “Karşılaştır” ile gönderilen önerileri inceleyin.',
   'Eksik öneride “Katılımcıya iade et” bölümünü açın. Gerekçenizi yazıp “İade et”i seçin. Kendi katkınızı diğer grup sorumlusu inceler.',
   'Korunacak eylemleri işaretleyin. “Seçilen önerileri birleştir” ile ortak öneriyi düzenleyin. “Öneriyi gönder” ile yöneticiye iletin.',
   'Yönetici iade ederse gerekçeyi okuyun. “Karşılaştır” altında “İade edilen grup önerisini düzelt”i seçip yeniden gönderin.',report);
  return info(title,
   'İkinci turda “Görevim” olarak işaretli bir şart seçin. İlk turda başkasının değerlendirdiği bu şartın onaylı mevcut durumunu ve eksikliğini okuyun.',
   '“+ Eylem ekle” ile eksikliği giderecek işlemi, sorumlu müdürlüğü, varsa iş birliği yapılacak müdürlükleri, çıktıyı, göstergeyi ve tamamlanma tarihini girin.',
   'Birden çok eylem ekleyebilirsiniz. Eylem gerekmiyorsa gerekçesini yazın.',
   '“Taslağı kaydet” ile ara verin. “Gruba gönder” sonrasında öneri kilitlenir. İade gelirse gerekçeye göre düzeltip yeniden gönderin.',report);
 }
 return pages[view]||info('Çalışma alanı','Üstteki dönem ve müdürlük seçimini kontrol edin.','İşlem adımlarını Kullanım kılavuzundan izleyebilirsiniz.');
}
