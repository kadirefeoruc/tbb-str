import { createPortal } from "./portal.js?v=riskqr1";
import { openFlows } from "./flows.js?v=diamond1";
import { mountUserAdmin, unmountUserAdmin } from "./user-admin.js?v=reset79fa24f";
import { openStrategicPlan, closeStrategicPlan } from "./strategic-plan.js";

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
    openStrategicPlan(membership, request, session);
    if (membership.role === "manager") mountUserAdmin(request, session.access_token);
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

configure().then(()=>{if(new URLSearchParams(location.search).get('giris')==='1')showLogin()});

import {conditions as aiRules} from './conditions.js';
import {goals as aiGoals} from './plan-data.js';
function mountAssistant(bridge,token){
 const root=document.createElement('div');
 root.id='tbb-assist';
 root.innerHTML=`<button type="button" aria-haspopup="dialog" aria-label="TBBStr asistanı">✦ TBBStr</button>
 <dialog aria-label="TBBStr eğitim asistanı"><header><strong>✦ TBBStr</strong><button type="button" aria-label="Kapat">×</button></header>
 <form><b></b><small>Öneriler eğitim amaçlıdır. Seçili bilgiler OpenAI’a gönderilir. Kişisel veya gizli bilgi yazmayın.</small>
 <fieldset><label>Müdürlük<select name="unit" required></select></label>
 <label>Stratejik hedef<select name="goal"></select></label>
 <label>Süreç<select name="flow"></select></label>
 <label>Genel şart<select name="code" required></select></label>
 <small data-rule></small>
 <label>Risk (varsa)<textarea name="risk" rows="2" maxlength="500"></textarea></label>
 <label>Mevcut durum ve kanıt<textarea required name="finding" rows="3" maxlength="1300" placeholder="Hangi uygulama var, hangi kayıt eksik?"></textarea></label>
 <button type="submit">Eylem öner · 1 sorgu</button></fieldset>
 <output aria-live="polite"></output><div hidden class="aiActions"><button type="button">Kopyala</button><button type="button">Eylem taslağı</button></div><textarea hidden aria-label="Düzenlenebilir eylem taslağı" rows="8"></textarea></form></dialog>`;
 document.body.append(root);
 const dialog=root.querySelector('dialog'),form=root.querySelector('form'),fields=form.querySelector('fieldset'),out=form.querySelector('output'),quota=form.querySelector('b');
 const {unit,goal,flow,code,risk,finding}=form.elements;
 const options=(el,rows,title,selected='')=>{
  el.replaceChildren(new Option(title,''));
  for(const [id,label] of rows)el.add(new Option(label,id));
  el.value=String(selected??'');if(el.selectedIndex<0)el.value='';
 };
 options(code,Object.keys(aiRules).map(k=>[k,k]),'Şart seçin');
 code.onchange=()=>form.querySelector('[data-rule]').textContent=aiRules[code.value]||'';
 const actions=form.querySelector('.aiActions'),note=form.querySelector('[aria-label="Düzenlenebilir eylem taslağı"]');
 actions.firstChild.onclick=async()=>{try{await navigator.clipboard.writeText(note.hidden?out.textContent:note.value);actions.firstChild.textContent='Kopyalandı'}catch{actions.lastChild.click();note.select()}};
 actions.lastChild.onclick=()=>{if(note.hidden)note.value=unit.selectedOptions[0].text+' · '+code.value+'\n'+out.textContent;note.hidden=false;note.focus()};
 function resetAI(){out.textContent='';actions.hidden=note.hidden=true;note.value='';actions.firstChild.textContent='Kopyala'}
 let ctx,busy=false,epoch=0;
 function updateFlows(preferred){
  const d=ctx.people[unit.value];
  options(flow,ctx.records.filter(({data:p})=>(!d||p.units.includes(d.key))&&(!goal.value||p.targets.includes(goal.value))).map(r=>[r.process_id,r.data.ref+' · '+r.data.name]),'İsteğe bağlı',preferred);
 }
 unit.onchange=goal.onchange=()=>updateFlows(flow.value);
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
 root.querySelector('button').onclick=()=>{
  dialog.showModal();
  if(busy)return;
  const next=bridge.context();
  if(!ctx||['unitId','view','flow','track'].some(k=>ctx[k]!==next[k])){
   form.reset();resetAI();code.value='';code.onchange();
  }
  ctx=next;
  const p=ctx.records.find(r=>r.process_id===ctx.flow)?.data;
  options(unit,ctx.people.map(d=>[d.id,d.name]),'Birim seçin',ctx.unitId??ctx.people.find(d=>d.key===p?.owner)?.id??unit.value);
  options(goal,aiGoals.map(g=>[g.code,g.code+' · '+g.title]),'İsteğe bağlı',ctx.track||goal.value);
  updateFlows(ctx.flow||flow.value);fetchLimit();
 };
 dialog.querySelector('button').onclick=()=>dialog.close();
 form.oninput=e=>{if(e.target!==note)resetAI()};
 form.onsubmit=async e=>{
  e.preventDefault();if(busy||fields.disabled||!finding.value.trim())return;
  const d=ctx.people[unit.value],p=ctx.records.find(r=>r.process_id===flow.value)?.data,g=aiGoals.find(x=>x.code===goal.value);
  const body={module:ctx.view,unit:d.name,duty:[d.ref,d.mission,d.teams,d.role,d.duty,d.sensitive],goal:g&&[g.code,g.title,g.kpi],flow:p&&[p.ref,p.name,p.nodes.filter(n=>n.unit===d.key).map(n=>n.label)],code:code.value,status:finding.value.trim(),risk:risk.value.trim()};
  resetAI();fields.disabled=busy=true;out.textContent='Öneri hazırlanıyor…';out.scrollIntoView({block:'nearest'});
  try{
   const r=await request('/functions/v1/tbbstr',{token,method:'POST',body});
   actions.hidden=!r.answer;out.textContent=r.error||r.answer+'\n\nDayanak · Kamu İç Kontrol Standartları Tebliği\n'+r.source;
  }catch{out.textContent='Yanıt alınamadı. Bağlantınızı ve oturumunuzu kontrol edin.'}
  finally{await fetchLimit();busy=false;if(dialog.open)out.scrollIntoView({block:'start'})}
 };
}
