import { state } from "../store.js";
import { esc } from "../views.js";
import { PEOPLE, LEVELS, ZONES, zoneById, today, dmy, points, marks, KINDS, GOALS, bodyOf } from "./healthData.js";
import { ui } from "./healthActions.js";
import { sparkline } from "../ui/arc.js";

const nameOf = id => (PEOPLE.find(p => p[0] === id) || [, id])[1];
const pains = () => state.modules.health.pains || [];
const SIDE = { l: "trái", r: "phải", "": "" };

// Dáng người tự vẽ: một nửa thân, nửa còn lại lật gương.
const HALF = "M60 47H54C54 55 50 57 40 59C33 61 31 67 30 76L27 108L18 147C15 154 14 164 18 166C22 168 25 160 25 151L35 115L42 85L46 112C46 124 43 136 42 150C41 175 43 196 45 217C42 232 43 252 45 274C44 281 37 285 38 289C42 292 53 291 54 286L53 274C55 252 57 235 55 218L59 165L60 163Z";

function figure(view, list) {
  const spots = ZONES.filter(z => z.view === view).map(z => `<g class="hl-zone" data-a="hlZone" data-z="${z.id}" tabindex="0" role="button" aria-label="${z.name}"><title>${z.name}</title>${(z.pair ? ["l", "r"] : [""]).map(s => points(z, s)[0]).map((p, i) => `<circle cx="${p.x}" cy="${p.y}" r="10" data-a="hlZone" data-z="${z.id}" data-s="${z.pair ? "lr"[i] : ""}"/>`).join("")}</g>`).join("");
  const here = list.filter(m => m.view === view);
  const dots = here.map(m => {
    const both = here.some(o => o !== m && o.x === m.x && o.y === m.y), x = m.x + (both ? (m.who === "hieu" ? -4.5 : 4.5) : 0);
    return `<circle class="hl-dot ${m.who} ${m.active ? "on" : "past"}" cx="${x}" cy="${m.y}" r="${m.active ? 3.5 + m.level : 4}"/>`;
  }).join("");
  return `<figure><svg viewBox="0 0 120 300" role="group" aria-label="${view === "f" ? "Mặt trước" : "Mặt sau"}">
    <g class="hl-skin"><path d="${HALF}"/><path d="${HALF}" transform="matrix(-1 0 0 1 120 0)"/><ellipse cx="60" cy="28" rx="15" ry="20"/></g>
    ${view === "f" ? `<path class="hl-line" d="M53 26h4M63 26h4M57 38q3 2 6 0"/>` : `<path class="hl-line" d="M60 56V144"/>`}
    <g class="hl-marks">${dots}</g>${spots}</svg><figcaption>${view === "f" ? "Trước" : "Sau"}</figcaption></figure>`;
}

const tag = p => `<i class="hl-who ${p.who}">${nameOf(p.who)}</i>`;
function record(p) {
  const z = zoneById(p.zone);
  return `<li><div><b>${tag(p)} ${p.end ? "Đã khỏi" : LEVELS[p.level - 1]}${z?.pair && p.side ? ` · bên ${SIDE[p.side]}` : ""}</b>
    <small>${dmy(p.date)}${p.end ? ` → ${dmy(p.end)}` : ""}${p.note ? ` · ${esc(p.note)}` : ""}</small></div>
    <span><button class="hl-btn" data-a="hlEnd" data-id="${p.id}">${p.end ? "Đau lại" : "Đã khỏi"}</button><button class="hl-btn ghost" data-a="hlDel" data-id="${p.id}" aria-label="Xóa">✕</button></span></li>`;
}

function sheet() {
  const z = zoneById(ui.zone); if (!z) return "";
  const list = pains().filter(p => p.zone === z.id && (ui.who === "all" || p.who === ui.who));
  const radio = (name, items, checked) => `<div class="hl-seg">${items.map(([v, l]) => `<label><input type="radio" name="${name}" value="${v}" ${v === checked ? "checked" : ""}/><span>${l}</span></label>`).join("")}</div>`;
  return `<div class="hl-modal" data-a="hlClose"><div class="hl hl-box" data-a="hlNoop" role="dialog" aria-modal="true" aria-label="${z.name}">
    <div class="hl-head"><h3>${z.name}</h3><button class="hl-btn ghost" data-a="hlClose" aria-label="Đóng">✕</button></div>
    ${list.length ? `<ul class="hl-list">${list.map(record).join("")}</ul>` : ""}
    ${radio("hl-who", PEOPLE, ui.who === "all" ? "" : ui.who)}
    ${radio("hl-level", LEVELS.map((l, i) => [String(i + 1), l]), "2")}
    ${z.pair ? radio("hl-side", [["l", "Trái"], ["r", "Phải"], ["", "Cả hai"]], ui.side) : ""}
    <div class="hl-fields"><input type="date" id="hl-date" value="${today()}" max="${today()}" aria-label="Ngày"/><input id="hl-note" placeholder="Ghi chú" maxlength="200" aria-label="Ghi chú"/></div>
    <p class="hl-err" id="hl-err" role="alert"></p>
    <button class="hl-btn pri" data-a="hlAdd">Ghi đau</button></div></div>`;
}

const seg = (name, checked) => `<div class="hl-seg">${PEOPLE.map(([v, l]) => `<label><input type="radio" name="${name}" value="${v}" ${v === checked ? "checked" : ""}/><span>${l}</span></label>`).join("")}</div>`;
const mine = () => ui.who === "all" ? "hieu" : ui.who;

function plan([kind, title, icon]) {
  const all = state.modules.health.plan || [];
  return `<section class="hl-plan"><h3>${icon} ${title}</h3>${GOALS.map(([goal, label]) => {
    const key = `${kind}-${goal}`, items = all.filter(x => x.kind === kind && x.goal === goal), done = items.filter(x => x.last === today()).length;
    return `<details data-plan="${key}" ${ui.open.has(key) ? "open" : ""}><summary>${label}${items.length ? ` <small>${done}/${items.length} hôm nay</small>` : ""}</summary>
      ${items.map(x => `<div class="hl-item"><button class="hl-check ${x.last === today() ? "on" : ""}" data-a="hlPlanDone" data-id="${esc(x.id)}" aria-pressed="${x.last === today()}" aria-label="Xong hôm nay">✓</button><span>${esc(x.text)}</span><button class="hl-btn ghost" data-a="hlPlanDel" data-id="${esc(x.id)}" aria-label="Xóa">✕</button></div>`).join("")}
      <div class="hl-add"><input id="hlp-${key}" data-enter-hl="1" maxlength="120" placeholder="${kind === "ex" ? "Thêm bài tập" : "Thêm món, thói quen"}"/><button class="hl-btn" data-a="hlPlanAdd" data-k="${key}">Thêm</button></div></details>`;
  }).join("")}</section>`;
}

function body() {
  const logs = state.modules.health.logs || [];
  const card = ([id, name]) => {
    const b = bodyOf(logs, id);
    return `<div class="hl-stat"><b class="hl-who ${id}">${name}</b><span>${b.weight ? `${b.weight} kg` : "— kg"}${b.delta ? ` <small>${b.delta > 0 ? "+" : ""}${b.delta}</small>` : ""}</span><span>${b.sleep ? `${b.sleep} giờ ngủ` : "— giờ ngủ"}</span>${sparkline(b.weights)}</div>`;
  };
  const recent = logs.slice(0, 6);
  return `<section class="hl-plan"><h3>⚖️ Cân nặng, giấc ngủ</h3><div class="hl-stats">${PEOPLE.map(card).join("")}</div>
    ${seg("hl-body-who", mine())}<div class="hl-add"><input id="hl-weight" inputmode="decimal" placeholder="Cân nặng (kg)" aria-label="Cân nặng"/><input id="hl-sleep" inputmode="decimal" placeholder="Giờ ngủ" aria-label="Giờ ngủ"/><button class="hl-btn" data-a="hlLog">Ghi</button></div>
    ${recent.length ? `<details><summary>Các lần đo gần đây</summary>${recent.map(x => `<div class="hl-item"><span>${tag(x)} ${dmy(x.date)}${x.weight ? ` · ${x.weight} kg` : ""}${x.sleep ? ` · ${x.sleep} giờ` : ""}</span><button class="hl-btn ghost" data-a="hlLogDel" data-id="${esc(x.id)}" aria-label="Xóa">✕</button></div>`).join("")}</details>` : ""}</section>`;
}

function visits() {
  const list = [...(state.modules.health.visits || [])].filter(x => ui.who === "all" || x.who === ui.who).sort((a, b) => a.date.localeCompare(b.date));
  return `<section class="hl-plan"><h3>🩺 Lịch khám</h3>
    ${list.map(x => `<div class="hl-item ${x.date < today() ? "past" : ""}"><span>${tag(x)} ${dmy(x.date)} · ${esc(x.title)}</span><button class="hl-btn ghost" data-a="hlVisitDel" data-id="${esc(x.id)}" aria-label="Xóa">✕</button></div>`).join("") || `<small>Chưa có lịch nào.</small>`}
    ${seg("hl-visit-who", mine())}<div class="hl-add"><input type="date" id="hl-visit-date" aria-label="Ngày khám"/><input id="hl-visit" data-enter-hl="1" maxlength="120" placeholder="Khám gì, ở đâu"/><button class="hl-btn" data-a="hlVisitAdd">Thêm</button></div></section>`;
}

export function renderHealth() {
  const list = marks(pains(), ui.who);
  const seen = ZONES.map(z => ({ z, m: list.filter(m => m.zone === z.id) })).filter(x => x.m.length).sort((a, b) => b.m.some(m => m.active) - a.m.some(m => m.active));
  const chip = ({ z, m }) => `<button class="hl-chip" data-a="hlZone" data-z="${z.id}">${[...new Set(m.map(x => x.who))].sort().map(w => `<i class="hl-pip ${w} ${m.some(x => x.who === w && x.active) ? "on" : ""}" title="${nameOf(w)}"></i>`).join("")}${z.name}</button>`;
  return `<div class="hl hl-card">
    <div class="hl-head"><h2>Chỗ đau</h2><div class="hl-seg">${[["all", "Cả hai"], ...PEOPLE].map(([v, l]) => `<button class="${ui.who === v ? "on" : ""} ${v}" data-a="hlWho" data-w="${v}" aria-pressed="${ui.who === v}">${l}</button>`).join("")}</div></div>
    <div class="hl-body">${figure("f", list)}${figure("b", list)}</div>
    <div class="hl-chips">${seen.map(chip).join("") || `<small>Chạm vào chỗ đau để ghi.</small>`}</div>
    ${seen.length ? `<div class="hl-key"><span><i class="hl-pip on"></i>đang đau</span><span><i class="hl-pip"></i>đã từng đau</span></div>` : ""}
    <div class="hl-plans">${KINDS.map(plan).join("")}${body()}${visits()}</div>
  </div>${sheet()}`;
}
