const panel = document.querySelector("#user-admin");
const content = document.querySelector("#user-admin-content");
const roleNames = {
  participant: "Katılımcı", reviewer: "Ara yönetici", manager: "Yönetici", instructor: "Eğitmen"
};
let revision = 0;

function roleSelect(value) {
  const select = document.createElement("select");
  for (const [key, label] of Object.entries(roleNames)) select.add(new Option(label, key));
  select.value = value;
  return select;
}

export function unmountUserAdmin() {
  revision++;
  panel.hidden = true;
  content.replaceChildren();
}

export function mountUserAdmin(request, token) {
  unmountUserAdmin();
  const current = revision;
  panel.hidden = false;
  content.innerHTML = `
    <details>
      <summary>Kullanıcı ekle</summary>
      <form data-create class="performance-form">
        <label>Kullanıcı adı <input name="username" pattern="[a-z][a-z0-9]{0,79}" maxlength="80" required></label>
        <label>Geçici parola <input name="password" type="password" minlength="6" autocomplete="new-password" required></label>
        <label data-new-role>Rol</label>
        <button type="submit">Hesap oluştur</button>
      </form>
    </details>
    <p role="status" data-admin-status></p>
    <button type="button" data-reload>Listeyi yenile</button>
    <div class="plan-table"><table>
      <thead><tr><th>Kullanıcı adı</th><th>Rol</th><th>Durum</th><th>TBBStr · kullanılan / toplam kota</th><th>İşlemler</th></tr></thead>
      <tbody></tbody>
    </table></div>
    <dialog data-reset>
      <form class="performance-form">
        <h3>Geçici parola tanımla</h3>
        <p data-target></p>
        <label>Yeni geçici parola <input name="password" type="password" minlength="6" autocomplete="new-password" required></label>
        <button type="submit">Parolayı sıfırla</button>
        <button type="button" data-cancel>Vazgeç</button>
      </form>
    </dialog>`;
  const status = content.querySelector("[data-admin-status]");
  const form = content.querySelector("[data-create]");
  const newRole = roleSelect("participant");
  form.querySelector("[data-new-role]").append(newRole);
  const table = content.querySelector("tbody");
  const reset = content.querySelector("[data-reset]");
  const resetForm = reset.querySelector("form");
  let selected;
  let busy = false;

  const call = body => request("/functions/v1/manage-users", { method: "POST", token, body });
  function button(label, action) {
    const node = document.createElement("button");
    node.type = "button";
    node.textContent = label;
    node.addEventListener("click", action);
    return node;
  }

  async function load() {
    try {
      const { users } = await call({ action: "list" });
      if (current !== revision) return;
      const quota=body=>request("/rest/v1/rpc/str_ai",{method:"POST",token,body});
      const limits=await quota({op:"list"}).catch(()=>null);
      if(current!==revision)return;
      table.replaceChildren();
      for (const user of users) {
        const row = table.insertRow();
        row.insertCell().textContent = user.username + (user.self ? " (siz)" : "");
        const roleCell = row.insertCell();
        const state = row.insertCell();
        state.textContent = user.active ? (user.pending ? "İlk parola değişikliği bekliyor" : "Aktif") : "Pasif";
        const cell=row.insertCell();
        if(!limits)cell.textContent="Kota alınamadı";
        else{
          const {used,cap}=limits[user.id]||{used:0,cap:0};
          const input=document.createElement("input");
          Object.assign(input,{type:"number",min:"0",max:"10000",step:"1",required:true,value:String(cap)});
          input.setAttribute("aria-label",user.username+" toplam sorgu kotası");
          input.style.width="6em";
          const save=button("Kotayı kaydet",async()=>{
            if(!input.reportValidity())return;
            save.disabled=input.disabled=true;
            try{
              await quota({op:"set",target:user.id,amount:input.valueAsNumber});
              if(current===revision){status.textContent=user.username+" için toplam kota kaydedildi.";await load()}
            }catch{status.textContent="Kota kaydedilemedi."}
            finally{save.disabled=input.disabled=false}
          });
          cell.append(used+" / ",input,save);
        }
        const actions = row.insertCell();
        if (user.self) {
          roleCell.textContent = roleNames[user.role];
          actions.textContent = "Kendi hesabınız";
          continue;
        }
        const role = roleSelect(user.role);
        role.setAttribute("aria-label", user.username + " rolü");
        roleCell.append(role, button("Rolü kaydet", () => perform(
          { action: "role", id: user.id, role: role.value }, "Rol güncellendi."
        )));
        actions.append(button("Parolayı sıfırla", () => {
          selected = user;
          reset.querySelector("[data-target]").textContent = user.username;
          resetForm.reset();
          reset.showModal();
        }));
        actions.append(button(user.active ? "Hesabı kaldır" : "Yeniden etkinleştir", () => {
          if (user.active && !window.confirm(user.username + " hesabının erişimi kapatılsın mı? Atölye kayıtları saklanır.")) return;
          perform({ action: user.active ? "deactivate" : "activate", id: user.id },
            user.active ? "Hesap erişimi kapatıldı." : "Hesap etkinleştirildi.");
        }));
      }
    } catch {
      if (current === revision) status.textContent = "Kullanıcı listesi alınamadı. Yönetici oturumunu ve bağlantıyı kontrol edin.";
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

  resetForm.addEventListener("submit", event => {
    event.preventDefault();
    if (!selected) return;
    const password = new FormData(resetForm).get("password");
    resetForm.reset();
    reset.close();
    perform({ action: "reset", id: selected.id, password }, "Geçici parola yenilendi. İlk girişte değiştirilmesi gerekli.");
  });

  reset.querySelector("[data-cancel]").addEventListener("click", () => {resetForm.reset(); reset.close();});
  content.querySelector("[data-reload]").addEventListener("click", load);
  load();
}
