import {teams} from './fen.js?v=role30';

// Eğitim senaryosu. Kullanıcı hesaplarından ve gerçek iletişim bilgilerinden bağımsızdır.
// Her satırda önce şef, ardından sorumluluk ve büroların görev sırasına göre personel bulunur.
const roster=[
 [
  ['Deniz Akalın','İnşaat mühendisi','Etüt raporuyla projenin aynı sınır ve kotları kullandığını doğrular. Onaylı çizimlerin son sürümünü uygulama ekibine iletir.','Proje kontrol listesi ve revizyon çizelgesi'],
  ['İpek Aksu','Harita mühendisi','Ölçü noktalarını koordinatlarıyla işaretler. Sınır uyuşmazlığında tartışmalı kesimi krokide gösterip şefine sunar.'],
  ['Baran Erel','Mimar','Çatı, cephe ve taşıyıcı sistemle ilgili bulguları ayrı kaydeder. Koruma izni gereken işleri uygulama öncesinde şefine bildirir.'],
  ['Ece Yalçın','İnşaat mühendisi','Asfalt kalınlığı ve sıkışma deneylerini şartnameyle karşılaştırır. Uygun bulunmayan miktarı hakedişe esas ölçümden ayırır.']
 ],
 [
  ['Mert Alkan','İnşaat mühendisi','Aynı kesime açılan mükerrer işleri kontrol eder. İş emrini kapatmadan önce bağımsız saha kontrolü sonucunu inceler.','Haftalık bakım programı ve ekip sevk çizelgesi'],
  ['Cem Ilgaz','Yol yapım teknikeri','Serim öncesinde alt temel ve saha güvenliğini kontrol eder. Vardiya sonunda kullanılan tonajı onarılan alanla karşılaştırır.'],
  ['Duru Özden','İnşaat teknikeri','Rampa eğimi, net geçiş genişliği ve kılavuz iz bağlantılarını ölçer. Düzeltme gereken noktaları fotoğraflı olarak bildirir.'],
  ['Ozan Taner','İnşaat mühendisi','Kazı öncesi mevcut hatların yerini işletmeciyle teyit eder. Tahliye yetersizse tıkanıklığı giderterek testi tekrarlar.'],
  ['Seda Aydınel','Makine teknikeri','Kar küreme araçlarının vardiya öncesi bakım durumunu denetler. Arızalı ekipmanı sevkten çıkarır ve yedek araç talep eder.']
 ],
 [
  ['Melis Engin','İnşaat mühendisi','İhale hazırlığı ile ödeme kontrolünü farklı personele dağıtır. Süre uzatımı, teminat ve kabul tarihleri yaklaşan işleri müdüre raporlar.','Sözleşme izleme çizelgesi ve dosya kontrol listesi'],
  ['Kaan Uslu','İnşaat mühendisi','Çizim değiştiğinde etkilenen iş kalemlerini yeniden hesaplar. Şartnamedeki ölçü birimlerini teklif cetveliyle karşılaştırır.'],
  ['Nehir Aral','İnşaat mühendisi','Sahadan gelen imzalı ataşmanları sözleşme kalemleriyle eşleştirir. Dayanağı eksik miktarları kontrol görevlisine iade eder.']
 ],
 [
  ['Banu Ergin','Kamu yönetimi uzmanı','Yanıt süresi yaklaşan başvuruları şeflere hatırlatır. Ay sonunda açık işlerle kayıtlarda kapatılan işleri karşılaştırarak müdüre bildirir.','Süre takip listesi ve aylık yönetim özeti'],
  ['Eren Bircan','Bilgi ve belge yönetimi uzmanı','İş emri kapanırken saha tutanağını ve gönderilen yanıtları dosyalar. Eksik belge varsa dosyayı ilgili ekibe geri gönderir.'],
  ['Aslı Gökçe','Maliye uzmanı','Gerçekleşen iş miktarıyla harcama oranını karşılaştırır. Sapmaları süreç sorumlusuyla inceler ve düzeltici işlemlerin süresini takip eder.']
 ]
];
const slug=s=>s.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i').replaceAll(' ','.');
export function staffFor(team){
 const idx=teams.findIndex(t=>t[0]===team);
 if(idx<0)return [];
 const [name,duty,roles]=teams[idx];
 return roster[idx].map(([person,profession,control,report],j)=>{
  const [unit,position,task,record]=j?roles[j-1]:[name+' Şefliği','Şef',duty,report];
  const id=(idx+1)*10+j+1;
  return {person,profession,unit,position,task,control,record,supervisor:j?roster[idx][0][0]+' · Şef':'Fen İşleri Müdürü',
   phone:'Dahili '+(1100+id),mail:slug(person)+'@tbbstr.example.org',ref:'GT-MD-01-P'+id};
 });
}
