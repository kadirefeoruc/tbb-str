const number = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 4 });

function cell(tag, text) {
  const element = document.createElement(tag);
  element.textContent = text;
  return element;
}

function makeTable(headers, rows) {
  const container = document.createElement("div");
  container.className = "plan-table";
  container.tabIndex = 0;
  const table = document.createElement("table");
  const head = table.createTHead().insertRow();
  for (const label of headers) {
    const heading = cell("th", label);
    heading.scope = "col";
    head.append(heading);
  }
  const body = table.createTBody();
  for (const values of rows) {
    const row = body.insertRow();
    for (const value of values) row.append(cell("td", value));
  }
  container.append(table);
  return container;
}

export function performanceReview(indicators, request, token, role, previous = {}) {
  const canReview = role === "manager" || role === "reviewer";
  const box = document.createElement("section");
  box.className = "period-review";
  box.innerHTML = `
    <h3>Kurumsal dönem sonuçları</h3>
    <div class="performance-columns">
      <label>Rapor yılı<select data-year></select></label>
      <label>Rapor çeyreği<select data-quarter></select></label>
    </div>
    <button type="button" data-refresh>Raporu yenile</button>
    <p role="status" data-note></p>
    <div data-report></div>
    <div data-review></div>`;
  const year = box.querySelector("[data-year]");
  const quarter = box.querySelector("[data-quarter]");
  const status = box.querySelector("[data-note]");
  const report = box.querySelector("[data-report]");
  const review = box.querySelector("[data-review]");
  const titles = new Map(indicators.map(entry => [entry.id, entry.code + " · " + entry.title]));
  const years = [...new Set(indicators.flatMap(entry => Object.keys(entry.annual_targets)))].sort();
  year.replaceChildren(...years.map(value => new Option(value, value)));
  quarter.replaceChildren(...[1, 2, 3, 4].map(value => new Option(value + ". çeyrek", value)));
  const today = String(new Date().getFullYear());
  if (years.includes(previous.year)) year.value = previous.year;
  else if (years.includes(today)) year.value = today;
  if (previous.quarter) quarter.value = previous.quarter;
  let revision = 0;

  function query(fields) {
    return new URLSearchParams({
      select: fields, report_year: "eq." + year.value, quarter: "eq." + quarter.value
    });
  }

  function amounts(row) {
    return [number.format(row.period_target), number.format(row.realized), number.format(row.deviation)];
  }

  async function load() {
    const current = ++revision;
    const selectedId = review.querySelector("select")?.value || previous.indicator;
    report.replaceChildren();
    review.replaceChildren();
    status.textContent = "Dönem sonuçları yükleniyor.";
    const columns = "indicator_id,period_target,realized,deviation,explanation";
    try {
      const approved = await request("/rest/v1/approved_performance?" + query("id,"+columns), { token });
      if (current !== revision) return;
      const scope = indicators.filter(entry => Object.hasOwn(entry.annual_targets, year.value)).length;
      const approvedSet = new Set(approved.map(row => row.indicator_id));
      status.textContent = approved.length + " / " + scope + " gösterge için onaylı dönem sonucu var.";
      if (approved.length) {
        report.append(makeTable(
          ["Gösterge", "Dönem hedefi", "Gerçekleşme", "Sapma", "Açıklama"],
          approved.map(row => [titles.get(row.indicator_id), ...amounts(row), row.explanation])
        ));
      }
      if(role==='manager'&&approved.length){
        const published=await request('/rest/v1/result_publications?select=result_id',{token});
        if(current!==revision)return;
        const listed=new Set(published.map(x=>x.result_id));
        for(const row of approved){
          if(listed.has(row.id)){report.append(cell('p',titles.get(row.indicator_id)+' · Yayımlandı'));continue}
          const publish=cell('button','Kamuya yayımla · '+titles.get(row.indicator_id));
          publish.type='button';
          const reportYear=year.value,reportQuarter=quarter.value;
          publish.onclick=async()=>{
            if(!confirm('Bu dönem için sayısal hedef ve gerçekleşme kamuya açılsın mı? Açıklama yayımlanmaz.'))return;
            publish.disabled=true;
            try{
              await request('/rest/v1/result_publications',{token,method:'POST',body:{result_id:row.id},prefer:'return=minimal'});
              if(box.isConnected)document.dispatchEvent(new CustomEvent('result-published',{detail:{
                code:indicators.find(i=>i.id===row.indicator_id)?.code,
                report_year:+reportYear,quarter:+reportQuarter,period_target:row.period_target,realized:row.realized
              }}));
              if(current===revision)await load();
            }catch{publish.disabled=false;status.textContent='Yayın kaydedilemedi. Raporu yenileyin.'}
          };
          report.append(publish);
        }
      }
      if (!canReview) return true;

      review.append(cell("h4", "Katılımcı kayıtlarını incele"));
      const picker = document.createElement("select");
      const selectedYear = year.value;
      const selectedQuarter = quarter.value;
      const options = indicators.filter(entry => Object.hasOwn(entry.annual_targets, selectedYear));
      picker.replaceChildren(...options.map(entry => new Option(titles.get(entry.id), entry.id)));
      if (options.some(entry => entry.id === selectedId)) picker.value = selectedId;
      const label = cell("label", "İncelenecek gösterge");
      label.append(picker);
      const queue = document.createElement("div");
      review.append(label, queue);
      let reviewRevision = 0;
      async function list() {
        const selected = picker.value;
        const lookup = ++reviewRevision;
        queue.replaceChildren(cell("p", "Katılımcı kayıtları yükleniyor."));
        const filter = new URLSearchParams({
          select: "id," + columns,
          report_year: "eq." + selectedYear, quarter: "eq." + selectedQuarter,
          indicator_id: "eq." + selected, order: "id.asc"
        });
        try {
          const rows = await request("/rest/v1/performance_observations?" + filter, { token });
          if (current !== revision || lookup !== reviewRevision) return;
          queue.replaceChildren(cell("p", rows.length + " katılımcı kaydı"));
          for (const [index, row] of rows.entries()) {
            const item = document.createElement("article");
            const [target, realized, deviation] = amounts(row);
            item.append(cell("h5", "Atölye kaydı " + (index + 1)),
              cell("p", "Dönem hedefi " + target + " · Gerçekleşme " + realized + " · Sapma " + deviation),
              cell("p", row.explanation));
            if (role === "manager" && !approvedSet.has(selected)) {
              const approve = cell("button", "Kurumsal sonuç olarak onayla");
              approve.type = "button";
              const feedback = cell("p", "");
              feedback.setAttribute("role", "status");
              approve.addEventListener("click", async () => {
                if (!window.confirm("Bu atölye kaydı dönemin kurumsal sonucu olarak kaydedilsin mi?")) return;
                approve.disabled = true;
                try {
                  await request("/rest/v1/rpc/approve_performance_observation", {
                    method: "POST", token, body: { observation: row.id }
                  });
                  if (current === revision) await load();
                } catch {
                  feedback.textContent = "Onay kaydedilemedi. Yetkinizi ve dönemin mevcut onayını kontrol edin.";
                  approve.disabled = false;
                }
              });
              item.append(approve, feedback);
            }
            queue.append(item);
          }
          return true;
        } catch {
          if (current === revision && lookup === reviewRevision) {
            queue.replaceChildren(cell("p", "Katılımcı kayıtları yüklenemedi."));
          }
          return false;
        }
      }
      picker.addEventListener("change", list);
      return await list();
    } catch {
      if (current === revision) status.textContent = "Dönem sonuçları yüklenemedi.";
      return false;
    }
  }

  year.addEventListener("change", load);
  quarter.addEventListener("change", load);
  box.querySelector("[data-refresh]").addEventListener("click", load);
  box.ready = load();
  return box;
}
