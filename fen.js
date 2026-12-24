// TBB STR eğitim modeli. Sıra kodları kaydedilmiş gösterge bağlantılarını korur.
export const teams=[
 ['Etüt, Proje ve Uygulama','Yatırım teklifini yerinde inceler. İmar durumu, mülkiyet, zemin ve altyapı verilerini karşılaştırır. Uygulama projesi ile yaklaşık maliyeti ayrı kontrollerden geçirir.',[
 ['Harita ve Etüt Sorumluluğu','Harita mühendisi','Yol sınırını kadastro ve imar verisiyle çakıştırır. İşgal veya mülkiyet sorunu varsa uygulamayı bekletip ilgili müdürlüğe bildirir.','Aplikasyon krokisi ve yer tespit tutanağı'],
 ['Yapı ve Restorasyon Sorumluluğu','Mimar','Hizmet binası ve okul onarımında ihtiyaç listesini çıkarır. Korunacak yapılarda rölöve ve restorasyon dosyasını hazırlar, gerekli izinleri izler.','Onaylı proje ve izin listesi'],
 ['Yapım Kontrol Sorumluluğu','Kontrol mühendisi','İmalatı projeye göre ölçer. Kapanacak imalatı örtülmeden kayda alır. Aykırılıkları yükleniciye bildirir ve giderildiğini doğrular.','Ataşman, deney raporu ve saha defteri']]],
 ['Yol Bakım, Altyapı ve Ulaşım','Bakım sırasını can güvenliği, erişilebilirlik ve hizmet kesintisine göre belirler. Altyapı kuruluşlarının kazı programlarıyla çakışmayı önler. Saha ekiplerini sevk eder.',[
 ['Asfalt ve Yol Bakım Sorumluluğu','Yol bakım formeni','Bozuk kesimi işaretler, yama veya kaplama yöntemini belirler. Serim sıcaklığını, tonajı ve sıkışma sonuçlarını iş emriyle eşleştirir.','Kantar fişi ve serim föyü'],
 ['Kaldırım ve Erişilebilirlik Sorumluluğu','İnşaat teknikeri','Bordür, tretuvar, merdiven ve rampalarda kotu ölçer. Geçici yaya geçişini kurar, engelsiz güzergâhın sürekliliğini sınar.','Kot krokisi ve erişilebilirlik kontrol formu'],
 ['Yağmur Suyu ve Kazı Koordinasyon Sorumluluğu','Altyapı mühendisi','Izgara ve bağlantı hattını inceler, ilgili işletmeciyle kazı yerini doğrular. Onarımdan sonra su vererek akışı kontrol eder.','Hat krokisi ve akış testi'],
 ['Makine ve Afet Müdahale Sorumluluğu','Makine teknikeri','Kış nöbetini ve araçları planlar. Kar, sel ve yetkili makamca kararlaştırılan yıkım desteğinde ekipman sevkini ve dönüşünü izler.','Vardiya çizelgesi ve araç görev fişi']]],
 ['İhale Hazırlık ve Takip','İşin teknik kapsamını, ödenek durumunu ve ihale takvimini karşılaştırır. Destek Hizmetlerine gönderilen dosyadaki eksikleri izler. Sözleşme sürelerini ve kabul tarihlerini takip eder.',[
 ['Keşif ve Şartname Bürosu','Metraj mühendisi','Miktarları proje üzerinden çıkarır. Birim fiyatların dayanaklarını belirtir ve yaklaşık maliyet dosyasına yetkisiz erişimi önler.','Metraj cetveli ve teknik şartname'],
 ['Hakediş ve Kesin Hesap Bürosu','Hakediş mühendisi','Ölçüleri önceki hakedişlerle karşılaştırır. Mükerrer miktarları, kesintileri ve süre değişikliklerini kontrol ederek dosyayı yetkili onaya sunar.','Hakediş icmali ve kesin hesap']]],
 ['Kalem ve İdari İşler','Başvuruyu kaydeder, havale süresini izler ve yanıtı başvuru sahibine ulaştırır. Bütçe, performans ve arşiv kayıtlarını ortak iş numarasıyla ilişkilendirir.',[
 ['Başvuru ve Arşiv Bürosu','Evrak sorumlusu','Aynı adres ve arıza için açık işleri tarar. İlişkili başvuruları tek iş emrine bağlar ve her başvuru sahibine ayrı yanıt gönderir.','Başvuru eşleştirme listesi ve bildirim kaydı'],
 ['Bütçe ve İzleme Bürosu','Birim iç kontrol sorumlusu','Aylık gerçekleşmeleri dayanaklarıyla karşılaştırır. Sapma nedenini ve düzeltici işlemi müdür onayına sunar.','Gösterge izleme formu ve sapma açıklaması']]]
];
export const mission='Belediyenin sorumluluğundaki yol, kaldırım, yağmur suyu altyapısı, hizmet binaları ve kamusal alanların yatırım programını hazırlamak, yapım ve bakımını yürütmek, güvenli ve erişilebilir biçimde hizmete alınmasını sağlamak.';
export const duty='İnşaat mühendisi yerinde keşif yapar, proje ile metrajı karşılaştırır, malzeme ve imalat deneylerini izler. Uygunsuz işi gerekçesiyle kayda alır. Yeniden kontrol sonucunu, konumlu fotoğrafı ve ölçüm föyünü iş emrine bağlayarak şefine sunar.';
export const managerDuty='Yıllık yatırım ve bakım programını gerekçeleriyle başkanlığa sunar. İşleri yazılı olarak dağıtır, yetki ve vekâlet sınırlarını belirler. İmalat, kontrol ve ödeme görevlerini ayırır. Aylık mali ve fiziki ilerlemeyi karşılaştırır, gecikmeler için sorumlu ve süre belirler.';
export function structure(d){
 return d.teams.split('/').map(s=>teams.find(t=>t[0]===s.trim())||[s.trim(),'İş programını uygular, kontrol sonuçlarını müdüre sunar.',[]]);
}
export function articles(d){
 return [
 ['Amaç', 'Bu taslak, '+d.name+' Müdürlüğünün teşkilatını, görevlerini, yetki sınırlarını ve işlerin izlenme usulünü düzenler.'],
 ['Kapsam','Müdür, alt birim yöneticileri, teknik ve idari personel ile belediye eliyle veya yüklenici aracılığıyla yürütülen işlerin kontrolünü kapsar.'],
 ['Dayanak','5393 sayılı Belediye Kanununun 14, 15, 18, 38 ve 48 inci maddeleri esas alınır. Mali işlemlerde 5018, ihalelerde 4734, sözleşme uygulamasında 4735 sayılı kanunların ilgili hükümleri gözetilir.'],
 ['Tanımlar','İş emri, konumu, kapsamı, sorumlusu ve süresi belirlenmiş kayıttır. Kontrol görevlisi, yapımın projeye ve sözleşmeye uygunluğunu incelemek üzere yazılı görevlendirilen personeldir.'],
 ['İlkeler','Can güvenliği, erişilebilirlik, kamu yararı ve kaynakların verimli kullanımı esastır. Yetki, mülkiyet ve izin kontrolleri tamamlanmadan yapım başlatılmaz.'],
 ['Teşkilat',structure(d).map(t=>t[0]+' Şefliği').join(', ')+ ' müdüre bağlıdır. Alt görevler ve teslim edilecek kayıtlar Görevler sekmesinde gösterilir.'],
 ['Bağlılık','Müdürlük belediye başkanına veya görevlendirdiği başkan yardımcısına bağlıdır. Dış kurumlarla taahhüt doğuran yazışmalar imza yetkisine göre yapılır.'],
 ['Hizmet alanı',d.mission+' Teknik danışmanlık verir, yatırım seçeneklerini ve hibe imkânlarını araştırır.'],
 ['Yol ve altyapı','İmar ve kadastro yollarının açılmasında sınırları ve tasarruf yetkisini doğrular. İşgalleri ilgili birimlere bildirir. Bordür, merdiven, istinat duvarı, drenaj ve yaya düzenlemelerini projelendirir. Kazıları ve geçici trafik önlemlerini yetkili kuruluşlarla koordine eder.'],
 ['Yapılar ve çevre','Hizmet tesisleri ile gerekli karar ve izinlerin bulunduğu okul onarımlarını yürütür. Park ve refüj projelerini ilgili müdürlükle inceler. Tehlike oluşturan tarihî yapının çevresini güvene alır, koruma kararlarına göre proje hazırlatır.'],
 ['Acil müdahale','Kar ve sel için kritik geçişleri, vardiyayı ve araçları önceden belirler. Olay sırasında sevk saatini ve açılan güzergâhı kaydeder. Yıkım desteği, yetkili birimin karar ve talebi kapsamında sağlanır.'],
 ['Müdürün sorumluluğu',managerDuty],
 ['Alt birim yöneticileri','Şef işin kapsamını ve teslim tarihini belirler. Birim sorumlusu sahadaki güvenlik tedbirlerini ve ekip dağılımını kontrol eder. Yetkisini aşan hususu yazılı olarak üstüne bildirir.'],
 ['Teknik personel',d.duty],
 ['İhale ve sözleşme','Proje, keşif, teknik şartname ve ödenek kontrolünden sonra dosya yetkili birime gönderilir. Yer teslimi, iş programı, değişiklik ve süre uzatımı kararları sözleşme dosyasında izlenir.'],
 ['Hakediş ve kabul','Kontrol görevlisi gerçekleşen miktarı ölçer. Hakediş önceki ödemelerle karşılaştırılır. Geçici ve kesin kabul işlemleri ilgili mevzuata göre görevlendirilen komisyonlarca yürütülür. Eksikler yeniden incelenir ve kesin hesap belgelenir.'],
 ['Başvuru ve arşiv','Kalem her başvuruyu kaydeder. Aynı arızaya ilişkin bildirimleri bir iş emrine bağlar. Saha doğrulaması sonrasında ilgililere ayrı ayrı bilgi verir. Yazışmalar ve ölçüm belgeleri dosya planına göre saklanır.'],
 ['İzleme ve devir','Şefler aylık sonuçları ve sapmaları müdüre bildirir. Görev değişikliğinde açık işler, süreler ve belgeler tutanakla devredilir. Hüküm bulunmayan durumlarda ilgili mevzuat uygulanır.'],
 ['Yürürlük ve yürütme','Belediye meclisince kabul edilip usulüne göre ilan edilmesi halinde yürürlüğe girer. Hükümlerini belediye başkanı yürütür. Bu eğitim taslağı için kabul veya ilan işlemi yapılmamıştır.']
 ];
}
export function sequence(p){
 const done=new Set(),list=[];
 function walk(id){
  const n=p.nodes.find(x=>x.id===id);
  if(!n||done.has(id))return;
  done.add(id);list.push(n);
  for(const e of p.edges.filter(e=>e.a===id).sort((a,b)=>Number(b.label==='Hayır')-Number(a.label==='Hayır')))walk(e.b);
 }
 p.nodes.filter(n=>n.k===0).forEach(n=>walk(n.id));p.nodes.forEach(n=>walk(n.id));return list;
}
