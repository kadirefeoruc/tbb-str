const format = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 4 });
const endpoint = "/rest/v1/performance_observations";

function setOptions(select, options) {
  select.replaceChildren(...options.map(([value, label]) => new Option(label, value)));
}

export function performanceEntry(indicators, request, token, userId, previous = {}) {
  const details = document.createElement("details");
  details.open = true;
  details.innerHTML = `
    <summary>Dönem gerçekleşmesi</summary>
    <p>Atölye kaydınız size özeldir. Dönem hedefini ayrı girin. Yıllık plan değeri referans olarak gösterilir.</p>
    <form class="performance-form">
      <label>Performans göstergesi<select name="indicator" required></select></label>
      <div class="performance-columns">
        <label>Yıl<select name="year" required></select></label>
        <label>Çeyrek<select name="quarter" required></select></label>
      </div>
      <p class="annual-reference"></p>
      <div class="performance-columns">
        <label>Dönem hedefi<input name="target" type="number" min="0" max="9999999999" step="0.0001" required></label>
        <label>Gerçekleşen değer<input name="realized" type="number" min="0" max="9999999999" step="0.0001" required></label>
      </div>
      <p class="deviation" aria-live="polite"></p>
      <label>Açıklama<textarea name="explanation" maxlength="2000" rows="3"></textarea></label>
      <button type="submit" disabled>Kaydet</button>
      <p class="performance-status" role="status"></p>
    </form>`;
  const form = details.querySelector("form");
  const { indicator, year, quarter, target, realized, explanation } = form.elements;
  const button = form.querySelector("button");
  const status = form.querySelector(".performance-status");
  const reference = form.querySelector(".annual-reference");
  const deviation = form.querySelector(".deviation");
  let existing;
  let revision = 0;
  let busy = false;
  const fields = [target, realized, explanation];
  const clean = () => fields.forEach(field => { field.defaultValue = field.value; });
  details.hasChanges = () => fields.some(field => field.value !== field.defaultValue || field.validity.badInput);

  setOptions(indicator, indicators.map(entry => [entry.id, entry.code + " · " + entry.title]));
  setOptions(quarter, [1, 2, 3, 4].map(n => [n, n + ". çeyrek"]));
  if (indicators.some(item => item.id === previous.indicator)) indicator.value = previous.indicator;
  if (previous.quarter) quarter.value = previous.quarter;

  function selected() {
    return indicators.find(entry => entry.id === indicator.value);
  }

  function updateDifference() {
    const valid = target.value !== "" && realized.value !== "" && target.validity.valid && realized.validity.valid;
    const diff = valid ? Math.round((Number(realized.value) - Number(target.value)) * 10000) / 10000 : null;
    explanation.required = valid && diff !== 0;
    deviation.textContent = valid
      ? "Sapma (gerçekleşen − dönem hedefi) · " + format.format(diff)
      : "";
  }

  function lock(locked) {
    for (const field of [target, realized, explanation, button]) field.disabled = locked;
  }

  async function load() {
    const stamp = ++revision;
    const entry = selected();
    existing = undefined;
    target.value = "";
    realized.value = "";
    explanation.value = "";
    clean();
    updateDifference();
    reference.textContent = "Yıllık plan hedefi · " + format.format(entry.annual_targets[year.value]);
    lock(true);
    status.textContent = "Dönem kaydı aranıyor.";
    const filter = new URLSearchParams({
      select: "id,period_target,realized,explanation",
      user_id: "eq." + userId,
      indicator_id: "eq." + entry.id,
      report_year: "eq." + year.value,
      quarter: "eq." + quarter.value
    });
    try {
      const rows = await request(endpoint + "?" + filter, { token });
      if (stamp !== revision) return;
      existing = rows[0];
      if (existing) {
        target.value = existing.period_target;
        realized.value = existing.realized;
        explanation.value = existing.explanation;
      }
      clean();
      updateDifference();
      lock(false);
      status.textContent = existing ? "Kayıtlı atölye çalışmanız açıldı." : "Bu dönem için henüz kaydınız yok.";
      return true;
    } catch {
      if (stamp === revision) status.textContent = "Dönem kaydı yüklenemedi. Dönemi yeniden seçin.";
      return false;
    }
  }

  function chooseIndicator(preferredYear) {
    const years = Object.keys(selected().annual_targets).sort();
    setOptions(year, years.map(value => [value, value]));
    const currentYear = String(new Date().getFullYear());
    if (years.includes(preferredYear)) year.value = preferredYear;
    else if (years.includes(currentYear)) year.value = currentYear;
    return load();
  }

  indicator.addEventListener("change", () => chooseIndicator());
  year.addEventListener("change", load);
  quarter.addEventListener("change", load);
  target.addEventListener("input", updateDifference);
  realized.addEventListener("input", updateDifference);

  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (button.disabled || busy) return;
    busy = true;
    const fields = {
      period_target: Number(target.value),
      realized: Number(realized.value),
      explanation: explanation.value.trim()
    };
    if (fields.realized !== fields.period_target && !fields.explanation) {
      status.textContent = "Sapmanın nedenini açıklayın.";
      busy = false;
      return;
    }

    const editing = Boolean(existing);
    const body = editing ? fields : {
      ...fields,
      indicator_id: indicator.value,
      report_year: Number(year.value),
      quarter: Number(quarter.value)
    };
    const path = editing ? endpoint + "?id=eq." + encodeURIComponent(existing.id) : endpoint;
    for (const chooser of [indicator, year, quarter]) chooser.disabled = true;
    lock(true);
    status.textContent = "Kaydediliyor.";
    try {
      const rows = await request(path, {
        token, method: editing ? "PATCH" : "POST", body, prefer: "return=representation"
      });
      if (rows.length !== 1) throw new Error("Observation was not saved");
      existing = rows[0];
      clean();
      status.textContent = "Dönem kaydınız kaydedildi. Sapma · " + format.format(existing.deviation);
    } catch {
      status.textContent = "Kayıt alınamadı. Kayıt başka bir sekmede eklenmişse dönemi yeniden seçin.";
    } finally {
      busy = false;
      for (const chooser of [indicator, year, quarter]) chooser.disabled = false;
      lock(false);
    }
  });

  details.ready = chooseIndicator(previous.year);
  return details;
}
