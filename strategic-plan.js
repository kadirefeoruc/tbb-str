import { performanceReview } from "./performance-review.js?v=rap40";
import { performanceEntry } from "./performance.js?v=rap40";

const panel = document.querySelector("#strategic-plan");
const status = document.querySelector("#plan-status");
const results = document.querySelector("#plan-results");
const number = new Intl.NumberFormat("tr-TR");
let revision = 0;

const fields = "start_year,end_year,title,strategic_objectives(code,title,responsible_units,"
  + "strategic_targets(code,title,performance_indicators(id,code,title,annual_targets)))";

function element(tag, label) {
  const node = document.createElement(tag);
  node.textContent = label;
  return node;
}

function planCard(plan) {
  const content = document.createElement("section");
  const years = Array.from(
    { length: plan.end_year - plan.start_year + 1 }, (_, index) => plan.start_year + index
  );
  const objectives = [...plan.strategic_objectives].sort((a, b) => a.code.localeCompare(b.code, "tr"));
  const total = objectives.reduce((count, objective) => count + objective.strategic_targets.length, 0);
  content.append(
    element("h3", plan.title),
    element("p", objectives.length + " amaç · " + total + " hedef · Yıllık hedef değerleri")
  );

  for (const objective of objectives) {
    const section = document.createElement("details");
    section.dataset.section = plan.start_year + "-" + objective.code;
    section.open = true;
    section.append(element("summary", objective.code + " · " + objective.title));
    section.append(element("p", "Sorumlu müdürlükler · " + objective.responsible_units.join(", ")));
    const outer = document.createElement("div");
    outer.className = "plan-table";
    outer.tabIndex = 0;
    outer.setAttribute("role", "region");
    outer.setAttribute("aria-label", objective.title);
    const table = document.createElement("table");
    const heading = table.createTHead().insertRow();
    for (const label of ["Hedef", "Gösterge", ...years]) {
      const cell = element("th", label);
      cell.scope = "col";
      heading.append(cell);
    }
    const body = table.createTBody();
    const targets = [...objective.strategic_targets].sort((a, b) => a.code.localeCompare(b.code, "tr"));
    for (const target of targets) {
      for (const indicator of target.performance_indicators) {
        const row = body.insertRow();
        const cells = [target.code + " · " + target.title, indicator.title,
          ...years.map(year => indicator.annual_targets[year] == null
            ? "—" : number.format(indicator.annual_targets[year]))];
        for (const label of cells) row.append(element("td", label));
      }
    }
    outer.append(table);
    section.append(outer);
    content.append(section);
  }
  return content;
}

export function closeStrategicPlan() {
  revision++;
  panel.hidden = true;
  results.inert = false;
  results.replaceChildren();
}

export async function openStrategicPlan(membership, request, session, bridge = {}) {
  closeStrategicPlan();
  const current = revision;
  const token = session.access_token;
  panel.hidden = false;
  status.textContent = "Stratejik plan yükleniyor.";
  const filter = new URLSearchParams({
    select: fields,
    organization_id: "eq." + membership.organization_id,
    order: "start_year.desc"
  });
  let entry, loading = false;
  bridge.planDirty = () => current === revision && !!entry?.hasChanges();
  bridge.reloadPlan = () => load(true);
  async function load(refresh) {
    if (current !== revision || loading || results.querySelector("[name=indicator]:disabled, button:disabled:not([type=submit])")) return false;
    loading = true;
    results.inert = refresh;
    const value = selector => results.querySelector(selector)?.value;
    const open = new Map(Array.from(results.querySelectorAll("details"), d => [d.dataset.section, d.open]));
    try {
      const plans = await request("/rest/v1/strategic_plans?" + filter, { token });
      if (current !== revision) return false;
      const cards = plans.map(planCard);
      const indicators = plans.flatMap(plan => plan.strategic_objectives.flatMap(
        objective => objective.strategic_targets.flatMap(target => target.performance_indicators)
      ));
      let nextEntry;
      if (indicators.length) {
        nextEntry = performanceEntry(indicators, request, token, session.user.id, {
          indicator: value("[name=indicator]"), year: value("[name=year]"), quarter: value("[name=quarter]")
        });
        const review = performanceReview(indicators, request, token, membership.role, {
          indicator: value("[data-review] select"), year: value("[data-year]"), quarter: value("[data-quarter]")
        });
        cards.unshift(nextEntry);
        cards.push(review);
        // Keep the old form intact until the newly selected period and review data are ready.
        if (refresh && !(await Promise.all([nextEntry.ready, review.ready])).every(Boolean)) throw Error();
      }
      if (current !== revision) return false;
      entry = nextEntry;
      results.replaceChildren(...cards);
      for (const d of results.querySelectorAll("details")) if (open.has(d.dataset.section)) d.open = open.get(d.dataset.section);
      status.textContent = plans.length ? "" : "TBB STR Belediyesi için stratejik plan kaydı bulunmuyor.";
      return true;
    } catch {
      if (current === revision) status.textContent = "Stratejik plan yüklenemedi.";
      return false;
    } finally {
      loading = false;
      if (current === revision) results.inert = false;
    }
  }
  return load(false);
}
