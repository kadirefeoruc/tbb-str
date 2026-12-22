import {assistantWindow} from './assistant-window.js?v=robot45';
import { createPortal } from "./portal.js?v=catalog54";
import { openFlows } from "./flows.js?v=catalog54";
import { mountUserAdmin, unmountUserAdmin } from "./user-admin.js?v=team43";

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
let expiryTimer, membershipTimer, checking;

function lockPanel(current) {
  if (!current || current !== session) return;
  clearSession("Oturum veya erişim doğrulanamadı. Lütfen yeniden giriş yapın.");
  showLogin();
}

async function membershipFor(current) {
  const filter = new URLSearchParams({
    select: "organization_id,role,organizations!inner(name)",
    user_id: "eq." + current.user.id,
    "organizations.name": "eq." + municipality,
    active: "eq.true"
  });
  const rows = await request("/rest/v1/memberships?" + filter, {
    token: current.access_token, signal: AbortSignal.timeout(15000)
  });
  if (rows.length === 1 && Object.hasOwn(roleNames, rows[0].role)) return rows[0];
}

async function verifyPanel() {
  const current = session;
  if (!current || workspaces.hidden) return;
  if (Date.now() >= current.deadline) return lockPanel(current);
  if (checking === current) return;
  checking = current;
  try {
    const member = await membershipFor(current);
    if (!member || member.role !== current.member.role ||
        member.organization_id !== current.member.organization_id) lockPanel(current);
  } catch {
    lockPanel(current);
  } finally {
    if (checking === current) checking = undefined;
  }
}
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) verifyPanel();
});
window.addEventListener("pageshow", event => {
  if (event.persisted) lockPanel(session);
});

async function request(path, { method = "GET", body, token, signal, prefer, uploadType, blob = false } = {}) {
  if (token && !path.startsWith("/auth/v1/logout") && token !== session?.access_token)
    throw new Error("Oturum kapalı");
  const headers = { apikey: configuration.publishableKey };
  if (prefer) headers.Prefer = prefer;
  if (token) headers.Authorization = "Bearer " + token;
  if (body) headers["Content-Type"] = uploadType || "application/json";
  if (uploadType && !(body instanceof Blob)) throw new Error("Dosya okunamadı.");

  const response = await fetch(configuration.url + path, {
    method,
    headers, signal,
    body: uploadType ? body : body ? JSON.stringify(body) : undefined,
    credentials: "omit",
    cache: "no-store",
    redirect: "error"
  });

  if (token && !path.startsWith("/auth/v1/logout")) {
    if (token !== session?.access_token) throw new Error("Oturum kapalı");
    if (response.status === 401 || Date.now() >= session.deadline) {
      lockPanel(session);
      throw new Error("Oturum geçersiz");
    }
  }
  if (!response.ok) {
    const error = new Error("Request failed");
    error.status = response.status;
    throw error;
  }
  if (blob) return response.blob();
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
  clearTimeout(expiryTimer);
  clearInterval(membershipTimer);
  session = undefined;
  signin.hidden=dismiss.hidden=false;
  if(wasActive){access.close();portal.start()}
  document.querySelector("#flows").replaceChildren();
  document.querySelector("#flows").hidden = true;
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

  const current = session;
  const lifetime = Number(current?.expires_in) * 1000;
  if (!current?.access_token || !current.user?.id || !Number.isFinite(lifetime) || lifetime <= 0) {
    clearSession("Oturum doğrulanamadı.");
    return;
  }
  current.deadline = Date.now() + lifetime;
  expiryTimer = setTimeout(() => lockPanel(current), lifetime);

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
    const membership = await membershipFor(current);
    if (session !== current) return;
    if (!membership) {
      await closeSession("Hesabınıza TBB STR Belediyesi erişimi tanımlanmamış.");
      return;
    }
    current.member = membership;
    membershipTimer = setInterval(verifyPanel, 60000);
    membershipRole.textContent = roleNames[membership.role];
    login.hidden = true;
    workspaces.hidden = false;
    title.textContent = "Çalışma alanım";
    status.textContent = "";
    access.close();
    signin.hidden=true;
    const bridge=portal.start(membership,session.access_token);
    openFlows(membership, request, session.access_token,bridge);
    if (membership.role === "manager") mountUserAdmin(request, session.access_token, bridge);
    portal.home();
    mountAssistant(bridge,session.access_token);
  } catch {
    if (current !== session) return;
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
 const ui=assistantWindow({id:'tbb-assist',label:'TBBStr eğitim asistanı',subtitle:'5018 · Eğitim asistanı',content:`
 <form><b role="status"></b>
 <small data-context></small>
 <div hidden class="aiPending">
  <small>Bu sayfadan yeni bir soru geldi. Mevcut sorunuz değiştirilsin mi?</small>
  <button type="button">Yeni soruyu kullan</button><button type="button">Yazdığımı koru</button>
 </div>
 <fieldset><label>Sorunuz<textarea name="question" rows="3" autocomplete="off" maxlength="2400" required placeholder="Tespitinizi veya riskinizi yazıp bir eylem önerisi isteyin."></textarea></label>
 <small>Soru ve ekran bağlamı OpenAI’a gönderilir. Kişisel veya gizli bilgi yazmayın.</small>
 <button type="submit">Sor · 1 sorgu</button></fieldset>
 <output aria-live="polite"></output>
 <div hidden class="aiActions"><button type="button">Kopyala</button><button type="button">Eylem taslağı</button></div>
 <div hidden contenteditable="plaintext-only" aria-label="Düzenlenebilir eylem taslağı"></div>
 <section hidden data-sources></section>
 <details><summary>Kaynaklar ve kapsam</summary><small>5018 sayılı Kanun, bağlı düzenlemelerden seçili özetler ve 79 genel şart kullanılır. Eğitim yanıtını resmî metinden kontrol edin.</small></details>
 </form>`});
 const {root,dialog,form,launcher}=ui,fields=form.querySelector('fieldset'),out=form.querySelector('output'),quota=form.querySelector('b');
 const submitQuestion=fields.querySelector('button'),pending=form.querySelector('.aiPending');
 const question=form.elements.question,refs=form.querySelector('[data-sources]'),info=form.querySelector('[data-context]');
 const actions=form.querySelector('.aiActions'),note=form.querySelector('[contenteditable]');
 let busy=false,epoch=0,context={},lastCode='',proposal='';
 const remember=e=>{
  const row=e.target.closest('.standards tbody tr');
  if(row){lastCode=row.cells[0].textContent;updateContext()}
 };
 document.addEventListener('focusin',remember);
 root.dispose=()=>{
  ++epoch;
  document.removeEventListener('focusin',remember);
  delete bridge.openAssistant;delete bridge.refreshAssistant;
  ui.dispose();
 };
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
  fields.disabled=submitQuestion.disabled=!left;
  if(!left)quota.textContent+=' · Yöneticinizle temasa geçin, sorgu kotanız doldu.';
 };
 const fetchLimit=async()=>{
  const stamp=++epoch;submitQuestion.disabled=true;quota.textContent='Kota kontrol ediliyor…';
  try{const q=await request('/rest/v1/rpc/str_ai',{method:'POST',token,body:{op:'mine'}});if(stamp===epoch)limit(q)}
  catch{if(stamp===epoch)quota.textContent='Kota alınamadı. Oturumu ve bağlantıyı kontrol edin.'}
 };
 function updateContext(){
  if(!dialog.open)return;
  const c=bridge.context(),p=c.records?.find(r=>r.process_id===c.flow)?.data;
  const unit=c.people?.[c.unitId]||c.people?.find(d=>d.key===p?.owner)||c.people?.[c.assignment?.unit];
  const goal=(bridge.goals?.()||aiGoals).find(x=>x.code===c.track);
  const rows=c.view==='control'?[...document.querySelectorAll('.standards tbody tr')]:[];
  const code=rows.length===1?rows[0].cells[0].textContent:rows.find(r=>r.cells[0].textContent===lastCode)?.cells[0].textContent;
  const mod=document.querySelector('#navigation [aria-current="page"]')?.textContent.trim();
  const label=[mod,unit?.name,goal?.code,p?.name,code].filter(Boolean).join(' · ');
  context={modul:mod,birim:unit&&[unit.name,unit.mission,unit.duty],hedef:goal&&[goal.code,goal.title,goal.kpi],surec:p&&[p.ref,p.name,p.targets],sart:code};
  info.textContent='Bağlam · '+(label||'TBB STR Belediyesi')+(unit?' · Birimin görev özeti':'');
 }
 function useProposal(){
  if(busy)return;
  question.value=proposal;proposal='';pending.hidden=true;
  ui.focus();updateContext();
 }
 pending.querySelector('button').onclick=useProposal;
 pending.lastElementChild.onclick=()=>{proposal='';pending.hidden=true;ui.focus()};
 function open(text=''){
  const wasOpen=dialog.open;
  ui.show();updateContext();
  if(text&&text!==question.value){
   proposal=text;
   if(!question.value.trim()&&!busy)useProposal();
   else pending.hidden=false;
  }
  if(!wasOpen&&!busy)fetchLimit();
  ui.focus();
 }
 bridge.openAssistant=open;
 bridge.refreshAssistant=updateContext;
 launcher.onclick=()=>open();
 form.onsubmit=async e=>{
  e.preventDefault();if(busy||fields.disabled||submitQuestion.disabled||!question.value.trim())return;
  updateContext();
  pending.hidden=true;proposal='';pending.querySelector('button').disabled=true;
  clear();fields.disabled=busy=true;out.textContent='Dayanaklar inceleniyor…';
  try{
   const r=await request('/functions/v1/tbbstr',{token,method:'POST',body:{question:question.value.trim(),context}});
   if(!r.answer||!r.sources?.length){out.textContent=r.error||'Dayanak doğrulanamadı.';return}
   out.textContent=r.answer;actions.hidden=refs.hidden=false;
   refs.textContent='Dayanaklar · Resmî metinler';
   for(const s of r.sources){
    const url=new URL(s.url);
    if(url.protocol!=='https:'||!['www.mevzuat.gov.tr','ms.hmb.gov.tr'].includes(url.hostname))continue;
    const a=document.createElement('a');a.href=url.href;a.target='_blank';a.rel='noopener noreferrer';a.textContent=s.title+' ↗';
    const detail=document.createElement('details'),summary=document.createElement('summary');
    summary.textContent='Dayanak özeti';detail.append(summary,document.createTextNode(s.summary));refs.append(a,detail);
   }
  }catch{out.textContent='Yanıt alınamadı. Bağlantınızı ve oturumunuzu kontrol edin.'}
  finally{
   if(root.isConnected)await fetchLimit();
   busy=false;pending.querySelector('button').disabled=false;
   // Keep the main page and its focused field still while a response arrives.
   if(dialog.open&&pending.hidden)form.scrollTop+=out.getBoundingClientRect().top-form.getBoundingClientRect().top-10;
  }
 };
}
