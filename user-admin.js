import {workshopPanel} from "./workshop.js?v=annual59";
const panel = document.querySelector("#user-admin");
const content = document.querySelector("#user-admin-content");
const roleNames = {
  participant: "Katılımcı", reviewer: "Ara yönetici", manager: "Yönetici", instructor: "Eğitmen"
};
let revision = 0;

function roleSelect(value) {
  const select = document.createElement("select");
  for (const [key, label] of Object.entries(roleNames)) select.add(new Option(label, key, key === value, key === value));
  return select;
}

export function unmountUserAdmin() {
  revision++;
  panel.hidden = true;
  content.inert = false;
  content.replaceChildren();
}

export function mountUserAdmin(request, token, bridge = {}) {
  unmountUserAdmin();
  const current = revision;
  panel.hidden = false;
  content.innerHTML = `
    <button type="button" data-open-reset disabled>Şifre sıfırla</button>
    <details>
      <summary>Kullanıcı ekle</summary>
      <form data-create class="performance-form">
        <label>Kullanıcı adı <input name="username" pattern="[a-z][a-z0-9]{0,79}" maxlength="80" required></label>
        <label>Geçici parola <input name="password" type="password" minlength="6" autocomplete="new-password" required></label>
        <label data-new-role>Rol</label>
        <button type="submit">Hesap oluştur</button>
      </form>
    </details>
    <section data-workshop></section>
    <p role="status" data-admin-status></p>
    <button type="button" data-reload>Listeyi yenile</button>
    <div class="plan-table accounts"><table>
      <thead><tr><th>Kullanıcı adı</th><th>Rol</th><th>Durum</th><th>TBBStr<small>Kullanılan / Toplam</small></th><th>Çizim<small>Kullanılan / Toplam</small></th><th>İşlemler</th></tr></thead>
      <tbody></tbody>
    </table></div>
    <dialog data-reset aria-labelledby="reset-title">
      <form class="performance-form" style="display:grid;gap:.85rem">
        <h3 id="reset-title" style="margin:0">Şifre sıfırla</h3>
        <label>Kullanıcı ara <input type="search" data-search autocomplete="off" placeholder="Kullanıcı adı"></label>
        <label>Hesap <select name="account" required style="width:100%;min-width:0"></select></label>
        <p>Yalnızca diğer aktif hesaplar listelenir. Kullanıcı ilk girişinde en az 12 karakterli kendi şifresini belirler.</p>
        <label>Geçici şifre (en az 6 karakter) <input name="password" type="password" minlength="6" autocomplete="new-password" required></label>
        <label>Geçici şifreyi tekrar girin <input name="repeat" type="password" minlength="6" autocomplete="new-password" required></label>
        <p role="alert" data-feedback></p>
        <div><button type="submit">Şifreyi sıfırla</button>
        <button type="button" data-cancel>Vazgeç</button></div>
      </form>
    </dialog>`;
  const status = content.querySelector("[data-admin-status]");
  const form = content.querySelector("[data-create]");
  const newRole = roleSelect("participant");
  form.querySelector("[data-new-role]").append(newRole);
  const table = content.querySelector("tbody");
  const refreshWorkshop=workshopPanel(content.querySelector("[data-workshop]"),request,token,bridge.activeUnits);
  let teamRoster;
  bridge.refreshTeams=()=>{if(current===revision&&teamRoster)refreshWorkshop(teamRoster)};
  const reset = content.querySelector("[data-reset]");
  const resetForm = reset.querySelector("form");
  const launch = content.querySelector("[data-open-reset]");
  const search = reset.querySelector("[data-search]");
  const account = resetForm.elements.account;
  const feedback = reset.querySelector("[data-feedback]");
  const confirmReset = reset.querySelector('[type="submit"]');
  let accounts = [];
  function clearFields() {
    resetForm.elements.password.value = resetForm.elements.repeat.value = "";
    feedback.textContent = "";
    confirmReset.disabled = !account.value;
  }
  function filterAccounts(id = "") {
    const term = search.value.trim().toLowerCase();
    const matches = accounts.filter(u => u.username.toLowerCase().includes(term));
    account.replaceChildren(new Option(matches.length ? "Hesap seçin" : "Eşleşen hesap yok", ""));
    for (const u of matches) account.add(new Option(u.username + " · " + roleNames[u.role], u.id));
    account.value = id;
    clearFields();
  }
  function openReset(id = "") {
    if (busy) return;
    resetForm.reset();
    filterAccounts(id);
    reset.showModal();
    (id ? resetForm.elements.password : search).focus();
  }
  launch.onclick = () => openReset();
  search.oninput = () => filterAccounts();
  account.onchange = clearFields;
  reset.onclose = () => { resetForm.reset(); clearFields(); };
  reset.oncancel = event => { if (busy) event.preventDefault(); };
  let busy = false;

  const call = body => request("/functions/v1/manage-users", { method: "POST", token, body });
  function saveField(label, action, username) {
    const save=button(label,action);
    save.className="saveField";
    save.title=username+" · "+label;
    save.setAttribute("aria-label",save.title);
    save.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M4 3h12l5 5v13H3V3Z M7 3v6h9V3 M7 21v-8h10v8"/></svg><span></span>';
    save.lastChild.textContent=label;
    return save;
  }
  function button(label, action) {
    const node = document.createElement("button");
    node.type = "button";
    node.textContent = label;
    node.addEventListener("click", action);
    return node;
  }

  bridge.usersDirty = () => current === revision && (
    !!form.elements.username.value || !!form.elements.password.value || newRole.value !== "participant" ||
    [...table.querySelectorAll("input")].some(input => input.value !== input.defaultValue || input.validity.badInput) ||
    [...table.querySelectorAll("select")].some(select => !select.selectedOptions[0]?.defaultSelected)
  );
  bridge.reloadUsers = async () => {
    if (current !== revision || busy || content.inert || content.querySelector("dialog[open], .saveField:disabled")) return false;
    content.inert = true;
    try {
      if (!await load(true)) return false;
      form.reset();
      status.textContent = "";
      return true;
    } finally {
      if (current === revision) content.inert = false;
    }
  };

  let requestId = 0;
  async function load(refresh = false) {
    const callId = ++requestId;
    try {
      const { users } = await call({ action: "list" });
      if (current !== revision || callId !== requestId) return false;
      const quota=body=>request("/rest/v1/rpc/str_ai",{method:"POST",token,body});
      const drawing=body=>request("/rest/v1/rpc/str_flow_ai",{method:"POST",token,body});
      const allLimits=await Promise.all([quota,drawing].map(fn=>fn({op:"list"}).catch(()=>null)));
      if(current!==revision || callId!==requestId)return false;
      if(refresh && allLimits.includes(null))throw Error();
      teamRoster=users;
      await refreshWorkshop(users,refresh);
      if(current!==revision || callId!==requestId)return false;
      accounts = users.filter(u => u.active && !u.self);
      launch.disabled = !accounts.length;
      table.replaceChildren();
      for (const user of users) {
        const row = table.insertRow();
        row.insertCell().textContent = user.username + (user.self ? " (siz)" : "");
        const roleCell = row.insertCell();roleCell.dataset.field="Rol";
        const state = row.insertCell();state.dataset.field="Durum";
        state.textContent = user.active ? (user.pending ? "İlk parola değişikliği bekliyor" : "Aktif") : "Pasif";
        for(const [index,limits] of allLimits.entries()){
        const cell=row.insertCell();
        if(!limits)cell.textContent="Kota alınamadı";
        else{
          const {used,cap}=limits[user.id]||{used:0,cap:0};
          const input=document.createElement("input");
          Object.assign(input,{type:"number",min:"0",max:"10000",step:"1",required:true,value:String(cap)});
          input.defaultValue = input.value;
          input.setAttribute("aria-label",user.username+(index?" toplam çizim kotası":" toplam sorgu kotası"));
          input.style.width="5.5em";
          cell.dataset.field=index?"Çizim kotası":"TBBStr kotası";
          const save=saveField(index?"Çizim kotasını kaydet":"Kotayı kaydet",async()=>{
            if(!input.reportValidity())return;
            save.disabled=input.disabled=true;
            try{
              await (index?drawing:quota)({op:"set",target:user.id,amount:input.valueAsNumber});
              if(current===revision){status.textContent=user.username+" için toplam kota kaydedildi.";await load()}
            }catch{status.textContent="Kota kaydedilemedi."}
            finally{save.disabled=input.disabled=false}
          },user.username);
          cell.append(used+" / ",input,save);
        }
        }
        const actions = row.insertCell();
        if (user.self) {
          roleCell.textContent = roleNames[user.role];
          actions.textContent = "Kendi hesabınız";
          continue;
        }
        const role = roleSelect(user.role);
        role.setAttribute("aria-label", user.username + " rolü");
        roleCell.append(role, saveField("Rolü kaydet", () => perform(
          { action: "role", id: user.id, role: role.value }, "Rol güncellendi."
        ),user.username));
        if (user.active) actions.append(button("Şifre sıfırla", () => openReset(user.id)));
        actions.append(button(user.active ? "Hesabı kaldır" : "Yeniden etkinleştir", () => {
          if (user.active && !window.confirm(user.username + " hesabının erişimi kapatılsın mı? Atölye kayıtları saklanır.")) return;
          perform({ action: user.active ? "deactivate" : "activate", id: user.id },
            user.active ? "Hesap erişimi kapatıldı." : "Hesap etkinleştirildi.");
        }));
        if(user.active)actions.lastChild.className="removeAccount";
      }
      return true;
    } catch {
      if (current === revision && callId === requestId) status.textContent = "Kullanıcı listesi alınamadı. Yönetici oturumunu ve bağlantıyı kontrol edin.";
      return false;
    }
  }

  async function perform(body, message, onSuccess = () => {}) {
    if (busy) return;
    busy = true;
    status.textContent = "İşlem yapılıyor.";
    try {
      await call(body);
      if (current !== revision) return;
      onSuccess();
      status.textContent = message;
      await load();
    } catch (error) {
      if (current === revision) status.textContent = error.message === "Request failed"
        ? "İşlem tamamlanamadı. Bilgileri kontrol edin ve listeyi yenileyin." : error.message;
    } finally {
      busy = false;
    }
  }

  form.addEventListener("submit", event => {
    event.preventDefault();
    const data = new FormData(form);
    perform({ action: "create", username: data.get("username"), password: data.get("password"), role: newRole.value },
      "Kullanıcı oluşturuldu.", () => {form.reset(); newRole.value = "participant";});
    form.elements.password.value = "";
  });

  resetForm.addEventListener("submit", async event => {
    event.preventDefault();
    const user = accounts.find(u => u.id === account.value);
    if (busy || !user) return;
    const password = resetForm.elements.password.value;
    if (password !== resetForm.elements.repeat.value) {
      feedback.textContent = "Şifreler eşleşmiyor.";
      resetForm.elements.repeat.focus();
      return;
    }
    const controls = Array.from(resetForm.elements);
    busy = true;
    controls.forEach(el => el.disabled = true);
    feedback.textContent = "Şifre sıfırlanıyor…";
    try {
      const result = await call({action:"reset", id:user.id, password});
      if (!result?.ok) throw new Error();
      if (current !== revision) return;
      reset.close();
      status.textContent = user.username + " için geçici şifre kaydedildi. İlk girişte değiştirilmesi gerekiyor.";
      await load();
    } catch {
      if (current === revision) {
        clearFields();
        feedback.textContent = "Sıfırlama doğrulanamadı. Oturumu ve bağlantıyı kontrol edip kullanıcı listesini yenileyin.";
      }
    } finally {
      busy = false;
      controls.forEach(el => el.disabled = false);
    }
  });

  reset.querySelector("[data-cancel]").addEventListener("click", () => {resetForm.reset(); reset.close();});
  content.querySelector("[data-reload]").addEventListener("click", () => load());
  load();
}
