import {standards} from './standards.js?v=rev26';
// Sadece ziyaretçiye gösterilen kayıtlarda çalışan yerel demo.
import {contact} from './civic.js?v=rev26';
import {breakdown} from './expenses.js?v=cost25';
const norm=s=>String(s).toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i').replace(/[^a-z0-9]+/g,' ').trim();
const lira=n=>n.toLocaleString('tr-TR',{maximumFractionDigits:2})+' TL';
export function publicGuide(get,go){
 const root=document.createElement('div');
 root.id='citizenGuide';
 root.innerHTML=`<button type="button" aria-haspopup="dialog" aria-label="TBBStr kamuoyu asistanı">✦ TBBStr</button>
 <dialog aria-label="TBBStr kamuoyu asistanı"><header><strong>✦ TBBStr · Kamuoyu</strong><button type="button" aria-label="Kapat">×</button></header>
 <form><strong>Yapay zekâ asistanı · Ders demosu</strong>
 <small>Yayımlanan bilgileri bu sayfada arar. Yapay zekâ servisine bağlanmaz, token tüketmez. Eğitim verileri temsilidir.</small>
 <label for="citizenQuestion">Hangi bilgiyi arıyorsunuz?</label>
 <input id="citizenQuestion" autocomplete="off" maxlength="220" placeholder="Örneğin, Fen İşleri Müdürü kim?" required>
 <button type="submit">Bilgiyi bul</button>
 <div class="suggestions"></div><div role="status"></div></form></dialog>`;
 document.body.append(root);
 const modal=root.querySelector('dialog'),form=root.querySelector('form'),input=form.querySelector('input'),out=form.querySelector('[role=status]');
 root.firstElementChild.onclick=()=>{modal.showModal();input.focus()};
 modal.querySelector('header button').onclick=()=>modal.close();
 modal.onclose=()=>{input.value='';out.replaceChildren()};
 function option(host,label,fn){
  const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;host.append(b);
 }
 for(const q of ['Izgara temizliği kaç gün sürer?','Fen İşleri Müdürü kim?','Hukuk İşleri personel gideri','Yol bakım süreci','Stratejik plan'])
  option(form.querySelector('.suggestions'),q,()=>{input.value=q;form.requestSubmit()});
 form.onsubmit=e=>{
  e.preventDefault();out.replaceChildren();
  const state=get();if(!state){out.textContent='Kamuoyu kayıtları henüz hazır değil.';return}
  const {people,unitId,records}=state,q=norm(input.value);
  function answer(text,label,view,id,tab){
   out.textContent=text;
   option(out,label+' →',()=>{modal.close();go(view,id,tab)});
  }
  const d=people.find(u=>q.includes(norm(u.name))||q.includes(norm(contact(u).director)))||
    people.find(u=>q.split(' ').includes(norm(u.name).split(' ')[0]))||people.find(u=>u.id===unitId);
  if(/hizmet standart|kac gun|kac saat|ne kadar sur|belge|suresi|surede/.test(q)){
   const target=people.find(u=>q.includes(norm(u.name)))||(/izgara|asfalt|bordur|yagmur suyu|kar kureme/.test(q)?people[0]:d);
   if(target){
    const words=q.split(' ').filter(v=>v.length>=4&&!/^(isleri|mudur|hizmet|standart|hangi|belge|sure|gerek|kadar)/.test(v)&&!norm(target.name).includes(v));
    const match=standards[target.id].filter(row=>words.some(v=>norm(row[0]).includes(v.slice(0,5))));
    const text=match.length===1?match[0][0]+' · En geç '+match[0][2]+'. '+match[0][1]:'Hizmet sürelerini, başvuru belgelerini ve müracaat yerlerini tabloda inceleyebilirsiniz.';
    return answer(text,target.name+' · Hizmet standartları','org',target.id,'Hizmet standartları');
   }
  }
  if(/stratejik plan|stratejik hedef/.test(q))return answer('2025–2029 planındaki amaç ve hedeflere buradan erişebilirsiniz.','Stratejik plan','goals');
  if(/risk|ic kontrol|eylem plan|performans program/.test(q))return answer('Plan ve eylemlerin ilerlemesini dönem bazında inceleyebilirsiniz.','Stratejik yönetim','monitor');
  if(/yol bakim|asfalt|kaldirim|izgara|engelsiz|surec|is akis/.test(q)){
   const r=records.find(r=>q.includes(norm(r.data.name).split(' ').slice(0,2).join(' '))||(/asfalt|yol bakim/.test(q)&&r.data.ref==='SÜ-001')||(/izgara/.test(q)&&r.data.ref==='SÜ-004'));
   const owner=r?people.find(u=>u.key===r.data.owner):d;
   if(owner)return answer(r?r.data.ref+' · '+r.data.name+' sürecinin sahibi '+owner.name+' Müdürlüğüdür.':owner.name+' Müdürlüğünün iş akışlarını inceleyebilirsiniz.','Süreçler','org',owner.id,'Süreçler');
   return answer('Süreçleri hizmet adına veya birime göre arayabilirsiniz.','Süreç haritası','catalog');
  }
  if(!d)return answer('Müdürlük adını ve öğrenmek istediğiniz bilgiyi birlikte yazın. Örneğin “Zabıta telefonu”.','Müdürlükler','directory');
  const c=contact(d),name=d.name+' Müdürlüğü';
  let tab='Genel bakış',text;
  if(/butce|gider|harca|odenek|personel maliyet/.test(q)){
   tab='Bütçe';const idx=[/personel/,/sgk|prim|sosyal guvenlik/,/mal ve hizmet|hizmet alim/,/faiz/,/transfer/,/sermaye/].findIndex(re=>re.test(q));
   const row=breakdown(d)[idx];
   text=name+' · 2026\n'+(row?row.title+' · '+lira(row.cents/100)+(row.share===null?'':' (%'+row.share+')')+'\n':'')+'Ocak–Kasım harcaması '+lira(d.spent)+'\nYıllık ödenek '+lira(d.budget);
  }else if(/iletisim|telefon|posta|mail|ulas/.test(q))text=name+'\n'+c.mail+'\n'+c.phone+' · '+c.phone2;
  else if(/yonetmelik/.test(q)){tab='Yönetmelik';text=name+' yönetmelik taslağına ulaşabilirsiniz.'}
  else if(/organizasyon|seflik|sorumluluk|birim sorumlusu|amirlik/.test(q)){tab=d.id===0?'Alt organizasyon':'Görevler';text=name+' şeflikleri\n'+d.teams}
  else if(/gorev|ne yap|sorumlu/.test(q)){tab='Görevler';text=d.mission}
  else if(/muduru|kim|ozgecmis/.test(q))text=d.name+' Müdürü · '+c.director+' (kurgu)';
  else text='Bu soruya doğrudan bir yanıt bulamadım. Müdürlüğün bilgi sayfasını inceleyebilirsiniz.';
  answer(text,d.name+' · '+tab,'org',d.id,tab);
 };
 return ()=>{modal.close();root.remove()};
}
