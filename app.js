import { createPortal } from "./portal.js";
import { openFlows } from "./flows.js";
import { mountUserAdmin, unmountUserAdmin } from "./user-admin.js";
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
signin.onclick=()=>access.showModal();
dismiss.onclick=()=>access.close();
access.oncancel=e=>{if(session)e.preventDefault()};
function clearSession(message) {
  const wasActive=!workspaces.hidden;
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

configure();
