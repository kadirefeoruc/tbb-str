import {standards} from './standards.js?v=rev26';
// Bu ders demosu yalnızca ziyaretçinin görebildiği yayımlanmış verilerde arama yapar.
import {contact,unitLabel,managerLabel} from './civic.js?v=org42';
import {breakdown} from './expenses.js?v=cost25';
const norm=s=>String(s||'').toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i').replace(/[^a-z0-9]+/g,' ').trim();
const lira=n=>n.toLocaleString('tr-TR',{maximumFractionDigits:2})+' TL';
const serviceRows=d=>d.docs?.services?.rows??standards[d.id]??[];
const answer=(text,label,view,id,tab)=>({text,label,view,id,tab});
function findUnit(people,q){
 // Choose the most specific match. An empty or shared name cannot select a different unit.
 const includes=s=>s&&(' '+q+' ').includes(' '+s+' ');
 const matches=people.map(d=>{
  const names=[norm(d.name),norm(contact(d).director),norm(d.ref),norm(d.name).replace(/ birimi$/,'')];
  return {d,score:Math.max(0,...names.filter(includes).map(n=>n.length))};
 }).filter(r=>r.score).sort((a,b)=>b.score-a.score);
 if(matches.length)return matches[0].score===matches[1]?.score?null:matches[0].d;
 const short=people.filter(d=>{
  const first=norm(d.name).split(' ')[0];
  return first.length>=3&&includes(first);
 });
 return short.length===1?short[0]:null;
}
export function lookupPublicQuestion({people,unitId,records=[],live},question){
 const q=norm(question),named=findUnit(people,q),d=named||people.find(u=>u.id===unitId);
 if(/hizmet standart|kac gun|kac saat|ne kadar sur|belge|suresi|surede/.test(q)){
  const terms=q.split(' ').filter(v=>v.length>=4&&!/^(isleri|mudur|hizmet|standart|hangi|belge|sure|gerek|kadar)/.test(v));
  const matching=u=>serviceRows(u).filter(row=>terms.some(v=>!norm(u.name).includes(v)&&norm(row[0]).includes(v.slice(0,5))));
  const candidates=d?[d]:people.filter(u=>matching(u).length);
  if(candidates.length!==1)return answer('Hizmet standardını bulmak için birimin adıyla birlikte hizmeti yazın.','Müdürlükler','directory');
  const target=candidates[0],rows=serviceRows(target),match=matching(target);
  const text=!rows.length?'Bu birim için yayımlanmış hizmet standardı yok.':match.length===1?match[0][0]+' · En geç '+match[0][2]+'. '+match[0][1]:'Hizmet sürelerini, başvuru belgelerini ve müracaat yerlerini tabloda inceleyebilirsiniz.';
  return answer(text,target.name+' · Hizmet standartları','org',target.id,'Hizmet standartları');
 }
 if(/stratejik plan|stratejik hedef/.test(q))return answer('2025–2029 planındaki amaç ve hedeflere buradan erişebilirsiniz.','Stratejik plan','goals');
 if(!named&&/risk|ic kontrol|eylem plan|performans program/.test(q))return answer('Plan ve eylemlerin ilerlemesini dönem bazında inceleyebilirsiniz.','Stratejik yönetim','monitor');
 if(/surec|is akis/.test(q)||(!named&&/yol bakim|asfalt|kaldirim|izgara|engelsiz/.test(q))){
  const r=records.find(r=>q.includes(norm(r.data.name).split(' ').slice(0,2).join(' '))||(/asfalt|yol bakim/.test(q)&&r.data.ref==='SÜ-001')||(/izgara/.test(q)&&r.data.ref==='SÜ-004'));
  const owner=r?people.find(u=>u.key===r.data.owner):d;
  if(owner)return answer(r?r.data.ref+' · '+r.data.name+' sürecinin sahibi '+unitLabel(owner)+'.':unitLabel(owner)+' iş akışlarını inceleyebilirsiniz.','Süreçler','org',owner.id,'Süreçler');
  return answer('Süreçleri hizmet adına veya birime göre arayabilirsiniz.','Süreç haritası','catalog');
 }
 if(!d)return answer('Birim adını ve öğrenmek istediğiniz bilgiyi birlikte yazın.','Müdürlükler','directory');
 const c=contact(d),name=unitLabel(d);
 let tab='Genel bakış',text;
 if(/butce|gider|harca|odenek|personel maliyet/.test(q)){
  tab='Bütçe';
  if(live||d.id>=16||d.spent==null||d.budget==null)text=name+' için yayımlanan mali bilgileri bütçe sekmesinde inceleyebilirsiniz.';
  else{
   const idx=[/personel/,/sgk|prim|sosyal guvenlik/,/mal ve hizmet|hizmet alim/,/faiz/,/transfer/,/sermaye/].findIndex(re=>re.test(q));
   const row=breakdown(d)[idx];
   text=name+' · 2026\n'+(row?row.title+' · '+lira(row.cents/100)+(row.share===null?'':' (%'+row.share+')')+'\n':'')+'Ocak–Kasım harcaması '+lira(d.spent)+'\nYıllık ödenek '+lira(d.budget);
  }
 }else if(/iletisim|telefon|posta|mail|ulasim bilgisi/.test(q)){
  const details=[c.mail,[c.phone,c.phone2].filter(Boolean).join(' · ')].filter(Boolean);
  text=name+'\n'+(details.join('\n')||'İletişim bilgileri henüz yayımlanmadı.');
 }else if(/yonetmelik/.test(q)){
  tab='Yönetmelik';text=d.docs?.regulation?.articles?.length===0?'Bu birim için yönetmelik henüz yayımlanmadı.':name+' yönetmeliğini ilgili sekmede inceleyebilirsiniz.';
 }else if(/organizasyon|seflik|amirlik|alt birim/.test(q)){
  tab='Alt organizasyon';
  const teams=d.docs?.structure?.teams?.map(t=>t.name).join(' · ')??d.teams;
  text=teams?name+' şeflikleri\n'+teams:'Alt birim bilgisi henüz yayımlanmadı.';
 }else if(/personel|calisan/.test(q)){
  tab='Personel';text=d.docs?.staff?.members?.length?'Yayımlanan personel bilgilerini ve görev tanımlarını inceleyebilirsiniz.':'Personel bilgisi henüz yayımlanmadı.';
 }else if(/gorev|ne yap/.test(q)){
  tab='Görevler';text=d.docs?.duties?.manager||d.docs?.general?.mission||d.mission||'Görev bilgisi henüz yayımlanmadı.';
 }else if(/muduru|baskani|yonetici|sorumlu|kim|ozgecmis/.test(q)){
  text=managerLabel(d)+' · '+(c.director||'Yönetici bilgisi henüz yayımlanmadı.');
 }else text='Bu soruya doğrudan bir yanıt bulamadım. Birimin bilgi sayfasını inceleyebilirsiniz.';
 return answer(text,d.name+' · '+tab,'org',d.id,tab);
}
export function publicGuide(get,go){
 const root=document.createElement('div');
 root.id='citizenGuide';
 root.innerHTML=`<button type="button" aria-haspopup="dialog" aria-label="TBBStr kamuoyu asistanı">✦ TBBStr</button>
 <dialog aria-label="TBBStr kamuoyu asistanı"><header><strong>✦ TBBStr · Kamuoyu</strong><button type="button" aria-label="Kapat">×</button></header>
 <form><strong>Yapay zekâ asistanı · Ders demosu</strong>
 <small>Yayımlanan bilgileri bu sayfada arar. Yapay zekâ servisine bağlanmaz, token tüketmez. Eğitim verileri temsilidir.</small>
 <label for="citizenQuestion">Hangi bilgiyi arıyorsunuz?</label>
 <input id="citizenQuestion" autocomplete="off" maxlength="220" placeholder="Birim adı ve sorunuzu yazın" required>
 <button type="submit">Bilgiyi bul</button>
 <div class="suggestions"></div><div role="status"></div></form></dialog>`;
 document.body.append(root);
 const modal=root.querySelector('dialog'),form=root.querySelector('form'),input=form.querySelector('input'),out=form.querySelector('[role=status]');
 root.firstElementChild.onclick=()=>{
  const state=get(),people=state?.people||[],fen=people.find(d=>d.id===0),law=people.find(d=>d.id===15);
  const suggestions=form.querySelector('.suggestions');suggestions.replaceChildren();
  const items=[fen&&serviceRows(fen).some(r=>norm(r[0]).includes('izgara'))&&fen.name+' ızgara temizliği kaç gün sürer?',fen&&fen.name+' yöneticisi kim?',law&&law.name+' personel gideri','Yol bakım süreci','Stratejik plan'];
  for(const q of items.filter(Boolean))option(suggestions,q,()=>{input.value=q;form.requestSubmit()});
  modal.showModal();input.focus();
 };
 modal.querySelector('header button').onclick=()=>modal.close();
 modal.onclose=()=>{input.value='';out.replaceChildren()};
 function option(host,label,fn){
  const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;host.append(b);
 }
 form.onsubmit=e=>{
  e.preventDefault();out.replaceChildren();
  const state=get();if(!state){out.textContent='Kamuoyu kayıtları henüz hazır değil.';return}
  const {text,label,view,id,tab}=lookupPublicQuestion(state,input.value);
  out.textContent=text;
  option(out,label+' →',()=>{modal.close();go(view,id,tab)});
 };
 return ()=>{modal.close();root.remove()};
}
