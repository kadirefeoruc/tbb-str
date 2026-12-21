import { createPortal } from "./portal.js?v=rap40";
import { openFlows } from "./flows.js?v=rap40";
import { mountUserAdmin, unmountUserAdmin } from "./user-admin.js?v=rap40";
import { openStrategicPlan, closeStrategicPlan } from "./strategic-plan.js?v=rap40";

const login = document.querySelector("#login");
const submit = document.querySelector("#submit");
const status = document.querySelector("#status");
const title = document.querySelector("#login-title");
const workspaces = document.querySelector("#workspaces");
const membershipRole = document.querySelector("#membership-role");
const municipality = "TBB STR Belediyesi";
const changeForm = document.querySelector("#change-password");
const changeSubmit = document.querySelector("#change-submit");
const newPassword = document.querySelector("#new-password");
const repeatPassword = document.querySelector("#repeat-password");
const logout = document.querySelector("#logout");

const roleNames = {
  participant: "Katılımcı",
  reviewer: "Ara yönetici",
  manager: "Yönetici",
  instructor: "Eğitmen"
};

let configuration;
let session;

async function request(path, { method = "GET", body, token, prefer } = {}) {
  const headers = { apikey: configuration.publishableKey };
  if (prefer) headers.Prefer = prefer;
  if (token) headers.Authorization = "Bearer " + token;
  if (body) headers["Content-Type"] = "application/json";

  const response = await fetch(configuration.url + path, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
    credentials: "omit",
    cache: "no-store",
    redirect: "error"
  });

  if (!response.ok) throw new Error("Request failed");
  const text=await response.text();
  return text ? JSON.parse(text) : null;
}

const access=document.querySelector('#access');
const signin=document.querySelector('#signin');
const dismiss=document.querySelector('#dismiss');
const portal=createPortal(request);
function showLogin(){
 if(!access.open)access.showModal();
 access.scrollTop=0;
 document.querySelector('#identifier').focus({preventScroll:true});
}
signin.onclick=showLogin;
document.querySelector('#panelLink').onclick=e=>{if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey){e.preventDefault();showLogin()}};
access.onclose=()=>{
 document.querySelector('#password').value='';
 document.querySelector('#copyResult').textContent='';
 const here=new URL(location.href);
 if(here.searchParams.has('giris')){here.searchParams.delete('giris');history.replaceState(history.state,'',here)}
};
document.querySelector('#copyLogin').onclick=async()=>{
 const url=access.querySelector('.scan a').href;
 const result=document.querySelector('#copyResult');
 try{await navigator.clipboard.writeText(url);result.textContent='Bağlantı kopyalandı.'}
 catch{result.textContent=url}
};
dismiss.onclick=()=>access.close();
access.oncancel=e=>{if(session)e.preventDefault()};
function clearSession(message) {
  const wasActive=!workspaces.hidden;
  document.querySelector("#tbb-assist")?.dispose?.();
  document.querySelector("#tbb-assist")?.remove();
  session = undefined;
  signin.hidden=dismiss.hidden=false;
  if(wasActive){access.close();portal.start()}
  document.querySelector("#flows").replaceChildren();
  document.querySelector("#flows").hidden = true;
  closeStrategicPlan();
  unmountUserAdmin();
  membershipRole.textContent = "";
  workspaces.hidden = true;
  login.hidden = false;
  changeForm.hidden = true;
  changeForm.reset();
  title.textContent = "Oturum aç";
  submit.disabled = !configuration;
  status.textContent = message;
}

login.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!configuration || submit.disabled) return;
  submit.disabled = true;
  status.textContent = "Oturum açılıyor.";
  const identifier = document.querySelector("#identifier").value.trim().toLowerCase();
  if (!identifier.includes("@") && !/^[a-z][a-z0-9]{0,79}$/.test(identifier)) {
    submit.disabled = false;
    status.textContent = "Kullanıcı adınızı kontrol edin.";
    return;
  }
  const email = identifier.includes("@")
    ? identifier
    : identifier + "@katilimci.example.com";
  const password = document.querySelector("#password");
  try {
    session = await request("/auth/v1/token?grant_type=password", {
      method: "POST",
      body: { email, password: password.value }
    });
  } catch {
    clearSession("Oturum açılamadı. Giriş bilgilerinizi ve bağlantınızı kontrol edin.");
    return;
  } finally {
    password.value = "";
  }

  if (session.user?.app_metadata?.must_change_password === true) {
    login.hidden = true;
    changeForm.hidden = false;
    dismiss.hidden=true;
    title.textContent = "İlk giriş parolanızı değiştirin";
    status.textContent = "";
    newPassword.focus();
    return;
  }

  try {
    const filter = new URLSearchParams({
      select: "organization_id,role,organizations!inner(name)",
      "organizations.name": "eq." + municipality,
      active: "eq.true"
    });
    const memberships = await request("/rest/v1/memberships?" + filter, {
      token: session.access_token
    });
    if (memberships.length !== 1) {
      await closeSession("Hesabınıza TBB STR Belediyesi erişimi tanımlanmamış.");
      return;
    }
    const membership = memberships[0];
    membershipRole.textContent = roleNames[membership.role];
    login.hidden = true;
    workspaces.hidden = false;
    title.textContent = "Çalışma alanım";
    status.textContent = "";
    access.close();
    signin.hidden=true;
    const bridge=portal.start(membership,session.access_token);
    openFlows(membership, request, session.access_token,bridge);
    openStrategicPlan(membership, request, session, bridge);
    if (membership.role === "manager") mountUserAdmin(request, session.access_token, bridge);
    portal.home();
    mountAssistant(bridge,session.access_token);
  } catch {
    clearSession("TBB STR Belediyesi erişimi alınamadı. Bağlantıyı ve proje kurulumunu kontrol edin.");
  }
});

changeForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!session || changeSubmit.disabled) return;
  if (newPassword.value.length < 12 || newPassword.value !== repeatPassword.value) {
    status.textContent = "İki parola aynı olmalı ve en az 12 karakter içermelidir.";
    return;
  }
  changeSubmit.disabled = true;
  try {
    await request("/auth/v1/user", {
      method: "PUT",
      body: { password: newPassword.value },
      token: session.access_token
    });
    await closeSession("Parola güncellendi. Yeni parolanızla giriş yapın.");
  } catch {
    status.textContent = "Parola değiştirilemedi. Farklı bir parola deneyin veya yeniden oturum açın.";
  } finally {
    changeSubmit.disabled = false;
    changeForm.reset();
  }
});

logout.addEventListener("click", () => {if(portal.canLeave())closeSession()});
document.querySelector("#cancel-change").addEventListener("click", () => closeSession());

async function closeSession(message = "Oturum kapatıldı.") {
  const token = session?.access_token;
  clearSession(message);
  if (!token) return;
  try {
    await request("/auth/v1/logout?scope=local", { method: "POST", token });
  } catch {
    status.textContent = message + " Sunucuya çıkış bildirilemedi.";
  }
}

async function configure() {
  try {
    const { default: config } = await import("./public-config.js");
    const parsedUrl = new URL(config.url);
    if (!/^https:\/\/[a-z0-9]+\.supabase\.co\/?$/.test(parsedUrl.href)) throw new Error();
    if (!/^sb_publishable_[A-Za-z0-9_-]+$/.test(config.publishableKey)) throw new Error();
    configuration = { url: parsedUrl.origin, publishableKey: config.publishableKey };
    clearSession("");
    portal.start();
  } catch {
    portal.start();
    status.textContent = "Supabase yapılandırması bekleniyor. Bu aşamada giriş kapalı.";
  }
}

configure().then(()=>{
 if(portal.resumeLogin()){
  showLogin();
  status.textContent='Önceki panel sayfasına dönmek için giriş yapın.';
 }else if(new URLSearchParams(location.search).get('giris')==='1')showLogin();
});

import {goals as aiGoals} from './plan-data.js';
function mountAssistant(bridge,token){
 const root=document.createElement('div');
 root.id='tbb-assist';
 root.innerHTML=`<button type="button" aria-haspopup="dialog" aria-label="TBBStr asistanı">✦ TBBStr</button>
 <dialog aria-label="TBBStr eğitim asistanı"><header><strong>✦ TBBStr · 5018</strong><button type="button" aria-label="Kapat">×</button></header>
 <form><b role="status"></b><small>5018 sayılı Kanun ve bağlı düzenlemelerden seçili özetler ile 79 genel şart kullanılır. Eğitim yanıtını resmî metinden kontrol edin.</small>
 <small data-context></small>
 <fieldset><label>Sorunuz<textarea name="question" rows="5" maxlength="2400" required placeholder="Örneğin, KOS 2.2 kapsamında görevler yazılı ama personele duyurulmamış. Hangi eylemi ve kanıtı önerirsiniz?"></textarea></label>
 <small>Sorunuz ve yukarıda belirtilen ekran bağlamı OpenAI’a gönderilir. Kişisel veya gizli bilgi yazmayın.</small>
 <button type="submit">Sor · 1 sorgu</button></fieldset>
 <output aria-live="polite"></output><section hidden data-sources></section>
 <div hidden class="aiActions"><button type="button">Kopyala</button><button type="button">Eylem taslağı</button></div>
 <div hidden contenteditable="plaintext-only" aria-label="Düzenlenebilir eylem taslağı" style="white-space:pre-wrap;border:1px solid #aaa;padding:12px;border-radius:10px"></div>
 </form></dialog>`;
 document.body.append(root);
 const dialog=root.querySelector('dialog'),form=root.querySelector('form'),fields=form.querySelector('fieldset'),out=form.querySelector('output'),quota=form.querySelector('b');
 const question=form.elements.question,refs=form.querySelector('[data-sources]'),info=form.querySelector('[data-context]');
 const actions=form.querySelector('.aiActions'),note=form.querySelector('[contenteditable]');
 let busy=false,epoch=0,context={},lastCode='',scope='';
 const remember=e=>{
  const row=e.target.closest('.standards tbody tr');
  if(row)lastCode=row.cells[0].textContent;
 };
 document.addEventListener('focusin',remember);
 root.dispose=()=>document.removeEventListener('focusin',remember);
 actions.firstChild.onclick=async()=>{
  const links=Array.from(refs.querySelectorAll('a'),a=>a.textContent+' '+a.href);
  try{await navigator.clipboard.writeText([note.hidden?out.textContent:note.innerText,...links].join('\n'));actions.firstChild.textContent='Kopyalandı'}
  catch{actions.lastChild.click();const range=document.createRange();range.selectNodeContents(note);const sel=window.getSelection();sel.removeAllRanges();sel.addRange(range)}
 };
 actions.lastChild.onclick=()=>{if(note.hidden)note.textContent=out.textContent;note.hidden=false;note.focus()};
 function clear(){out.textContent='';actions.hidden=note.hidden=refs.hidden=true;refs.replaceChildren();note.textContent='';actions.firstChild.textContent='Kopyala'}
 const limit=q=>{
  const left=Math.max(0,q.cap-q.used);
  quota.textContent=left+' / '+q.cap+' sorgu kaldı';
  fields.disabled=!left;
  if(!left)quota.textContent+=' · Yöneticinizle temasa geçin, sorgu kotanız doldu.';
 };
 const fetchLimit=async()=>{
  const stamp=++epoch;fields.disabled=true;quota.textContent='Kota kontrol ediliyor…';
  try{const q=await request('/rest/v1/rpc/str_ai',{method:'POST',token,body:{op:'mine'}});if(stamp===epoch)limit(q)}
  catch{if(stamp===epoch)quota.textContent='Kota alınamadı. Oturumu ve bağlantıyı kontrol edin.'}
 };
 root.querySelector('button').onclick=async()=>{
  dialog.showModal();if(busy)return;
  const c=bridge.context(),p=c.records?.find(r=>r.process_id===c.flow)?.data;
  const unit=c.people?.[c.unitId]||c.people?.find(d=>d.key===p?.owner)||c.people?.[c.assignment?.unit];
  const goal=aiGoals.find(x=>x.code===c.track);
  const rows=c.view==='control'?[...document.querySelectorAll('.standards tbody tr')]:[];
  const code=rows.length===1?rows[0].cells[0].textContent:rows.find(r=>r.cells[0].textContent===lastCode)?.cells[0].textContent;
  const mod=document.querySelector('#navigation [aria-current="page"]')?.textContent.trim();
  const label=[mod,unit?.name,goal?.code,p?.name,code].filter(Boolean).join(' · ');
  if(scope!==label){clear();form.reset();scope=label}
  context={modul:mod,birim:unit&&[unit.name,unit.mission,unit.duty],hedef:goal&&[goal.code,goal.title,goal.kpi],surec:p&&[p.ref,p.name,p.targets],sart:code};
  info.textContent='Bağlam · '+label+(unit?' · Birimin görev özeti':'')+'. Tespit ve riskinizi sorunuza ekleyin.';
  await fetchLimit();if(dialog.open&&!fields.disabled)question.focus();
 };
 dialog.querySelector('button').onclick=()=>dialog.close();
 question.oninput=clear;
 form.onsubmit=async e=>{
  e.preventDefault();if(busy||fields.disabled||!question.value.trim())return;
  clear();fields.disabled=busy=true;out.textContent='Dayanaklar inceleniyor…';
  try{
   const r=await request('/functions/v1/tbbstr',{token,method:'POST',body:{question:question.value.trim(),context}});
   if(!r.answer||!r.sources?.length){out.textContent=r.error||'Dayanak doğrulanamadı.';return}
   out.textContent=r.answer;actions.hidden=refs.hidden=false;
   refs.textContent='Dayanaklar · Resmî metinler';
   for(const s of r.sources){
    const url=new URL(s.url);
    if(url.protocol!=='https:'||!['www.mevzuat.gov.tr','ms.hmb.gov.tr'].includes(url.hostname))continue;
    const a=document.createElement('a');a.href=url.href;a.target='_blank';a.rel='noopener noreferrer';a.textContent=s.title+' ↗';a.style.display='block';a.style.margin='10px 0';
    const detail=document.createElement('details'),summary=document.createElement('summary');
    summary.textContent='Dayanak özeti';detail.append(summary,document.createTextNode(s.summary));refs.append(a,detail);
   }
  }catch{out.textContent='Yanıt alınamadı. Bağlantınızı ve oturumunuzu kontrol edin.'}
  finally{if(root.isConnected)await fetchLimit();busy=false;if(dialog.open)out.scrollIntoView({block:'nearest'})}
 };
}
