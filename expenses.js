const items=['Personel giderleri','Sosyal güvenlik kurumlarına devlet primi giderleri','Mal ve hizmet alım giderleri','Faiz giderleri','Cari transferler','Sermaye giderleri'];
// Eğitim senaryosu. Anahtarlar, adı değişebilen müdürlüklerin sabit numaralarıdır.
const weights=[
 [14,2,30,0,0,54], // Fen
 [17,3,66,0,0,14], // Destek
 [28,4,47,0,0,21], // Park
 [24,4,68,0,0,4], // Temizlik
 [19,3,8,46,23,1], // Mali
 [72,11,13,0,4,0], // İK
 [67,10,21,0,0,2], // Yazı
 [22,3,47,0,0,28], // Bilgi
 [35,5,55,0,2,3], // Basın
 [13,2,23,0,61,1], // Sosyal
 [63,9,23,0,0,5], // İmar
 [20,3,16,0,0,61], // Emlak
 [28,4,52,0,9,7], // Kültür
 [76,11,12,0,0,1], // Ruhsat
 [74,11,11,0,0,4], // Zabıta
 [85,10,5,0,0,0] // Hukuk
];
export function breakdown(d){
 const total=Math.round(d.spent*100),rates=weights[d.id];
 // En büyük kalan yöntemi ile kuruş farkını yalnızca payı olan kalemlere dağıt.
 const amounts=rates.map(r=>Math.floor(total*r/100));
 const rank=rates.map((_,i)=>i).sort((a,b)=>total*rates[b]%100-total*rates[a]%100);
 const rest=total-amounts.reduce((a,b)=>a+b,0);for(let i=0;i<rest;i++)amounts[rank[i]]++;
 return items.map((title,i)=>({title,cents:amounts[i],share:total?rates[i]:null}));
}
