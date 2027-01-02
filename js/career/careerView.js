// CAREER: roadmap công việc. Dữ liệu ở state.modules.career.roadmap (chỉ thêm trường mới, không đổi dữ liệu cũ).
import { state, save } from "../store.js";
import { esc } from "../views.js";
import { PLAN_TABS, planTab, renderPlan } from "./planView.js";

const STATUS = ["Chưa làm", "Đang làm", "Xong"];
const step = (id, t) => ({ id, t, s: 0 });
const seed = () => [
  { id: "shopdrawing", group: "main", t: "Shopdrawing", s: 0, note: "", steps: [step("iso", "Thiết lập bộ ISO chuẩn"), step("dce", "DCE"), step("lisp", "Lisp"), step("base", "Base")] },
  { id: "stock", group: "side", t: "Đầu tư chứng khoán", s: 0, note: "", steps: [] },
  { id: "ai-stock", group: "side", t: "AI hỗ trợ chứng khoán, tiết kiệm", s: 0, note: "", steps: [] },
  { id: "ai-money", group: "side", t: "AI kiếm tiền", s: 0, note: "", steps: [] },
];
const open = new Set();
const data = () => state.modules.career;
const items = () => data().roadmap || (data().roadmap = seed());
const uid = () => "c" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
/** Việc có bước con thì trạng thái tính từ các bước. */
const statusOf = it => !it.steps.length ? it.s : it.steps.every(x => x.s === 2) ? 2 : it.steps.some(x => x.s) ? 1 : 0;

const chip = (s, attrs) => attrs
  ? `<button type="button" class="crr-st s${s}" ${attrs} title="Ấn để đổi trạng thái">${STATUS[s]}</button>`
  : `<span class="crr-st s${s}">${STATUS[s]}</span>`;

function card(it) {
  const isOpen = open.has(it.id), id = esc(it.id), done = it.steps.filter(x => x.s === 2).length;
  const total = it.steps.length || 1, pct = Math.round((it.steps.length ? done : statusOf(it) === 2 ? 1 : 0) / total * 100);
  const late = it.due && statusOf(it) !== 2 && it.due < new Date().toLocaleDateString("sv-SE");
  const meter = `<div class="arc-progress"><i style="width:${pct}%"></i></div>${it.due ? `<small class="crr-due${late ? " late" : ""}">${late ? "Quá hạn" : "Hạn"} ${esc(it.due.split("-").reverse().join("/"))}</small>` : ""}`;
  const head = `<div class="crr-h"><button type="button" class="crr-name" data-a="crOpen" data-id="${id}" aria-expanded="${isOpen}">${esc(it.t)}${it.steps.length ? `<small>${done}/${it.steps.length}</small>` : ""}</button>${chip(statusOf(it), it.steps.length ? "" : `data-a="crStatus" data-id="${id}"`)}</div>`;
  if (!isOpen) return `<section class="crr-card">${head}${meter}</section>`;
  return `<section class="crr-card open">${head}${meter}<div class="crr-b">
    <label class="crr-date">Hạn hoàn thành <input type="date" class="crr-in" value="${esc(it.due || "")}" data-cr="due" data-id="${id}"/></label>
    ${it.steps.map(x => `<div class="crr-step"><span class="crr-grow" data-v="${esc(x.t)}"><textarea class="crr-in" rows="1" data-cr="step" data-id="${id}" data-sid="${esc(x.id)}" aria-label="Tên bước">${esc(x.t)}</textarea></span>${chip(x.s, `data-a="crStatus" data-id="${id}" data-sid="${esc(x.id)}"`)}<button type="button" class="crr-del" data-a="crDelStep" data-id="${id}" data-sid="${esc(x.id)}" aria-label="Xóa bước ${esc(x.t)}">×</button></div>`).join("")}
    <div class="crr-add"><input class="crr-in" id="crs-${id}" data-enter="crAddStep" placeholder="Thêm bước"/><button type="button" data-a="crAddStep" data-id="${id}">Thêm</button></div>
    <textarea class="crr-in" rows="2" data-cr="note" data-id="${id}" placeholder="Ghi chú">${esc(it.note)}</textarea>
    <div class="crr-foot"><input class="crr-in" value="${esc(it.t)}" data-cr="title" data-id="${id}" aria-label="Tên việc"/><button type="button" class="crr-remove" data-a="crDel" data-id="${id}">Xóa việc</button></div>
  </div></section>`;
}

/** extra: tab Quests / Notes / Links dùng chung của module. */
function certs() {
  const list = data().certs || [];
  return `<section class="crr-card crr-certs"><h2>🎖️ Chứng chỉ, kỹ năng đã đạt</h2>
    ${list.map(x => `<div class="crr-step"><span class="crr-grow">${esc(x.name)}</span><small>${esc(String(x.date || "").split("-").reverse().join("/"))}</small><button type="button" class="crr-del" data-a="crDelCert" data-id="${esc(x.id)}" aria-label="Xóa ${esc(x.name)}">×</button></div>`).join("")}
    <div class="crr-add"><input class="crr-in" id="crc-name" data-enter="crAddCert" maxlength="120" placeholder="Tên chứng chỉ, kỹ năng"/><input type="date" class="crr-in crr-cdate" id="crc-date" aria-label="Ngày đạt"/><button type="button" data-a="crAddCert">Thêm</button></div></section>`;
}

export function renderCareer(extra) {
  const list = items(), isOpen = open.has("extra");
  const group = (g, label) => `<h2>${label}</h2>${list.filter(x => x.group === g).map(card).join("")}
    <div class="crr-add new"><input class="crr-in" id="crn-${g}" data-enter="crAdd" placeholder="Thêm việc"/><button type="button" data-a="crAdd" data-id="${g}">Thêm</button></div>`;
  const tabs = `<nav class="pl-tabs">${PLAN_TABS.map(([k, n]) => `<button type="button" class="${planTab() === k ? "on" : ""}" data-a="plTab" data-t="${k}">${n}</button>`).join("")}</nav>`;
  if (planTab() !== "road") return `<div class="crr">${tabs}${renderPlan()}</div>`;
  return `<div class="crr">${tabs}
    <div class="crr-cols"><div>${group("main", "Việc chính")}</div><div>${group("side", "Việc thêm")}</div></div>
    ${certs()}
    <section class="crr-card crr-extra${isOpen ? " open" : ""}"><div class="crr-h"><button type="button" class="crr-name" data-a="crOpen" data-id="extra" aria-expanded="${isOpen}">Quest · Ghi chú · Link</button></div>${isOpen ? `<div class="crr-b">${extra}</div>` : ""}</section>
  </div>`;
}

/** Trả về true nếu đã xử lý (app.js sẽ lưu và vẽ lại). */
export function careerAction(a, el) {
  if (!a.startsWith("cr")) return false;
  const { id, sid } = el.dataset;
  if (a === "crOpen") { open.has(id) ? open.delete(id) : open.add(id); return true; }
  const list = items(), it = list.find(x => x.id === id);
  const val = k => (document.getElementById(k)?.value || "").trim();
  if (a === "crAdd") { const t = val("crn-" + id); if (!t) return "noop"; list.push({ id: uid(), group: id, t, s: 0, note: "", steps: [] }); return true; }
  if (a === "crAddCert") { const name = val("crc-name"); if (!name) return "noop"; (data().certs ||= []).push({ id: uid(), name, date: val("crc-date") }); return true; }
  if (a === "crDelCert") { if (!confirm("Xóa mục này?")) return "noop"; data().certs = data().certs.filter(x => x.id !== id); return true; }
  if (!it) return false;
  if (a === "crStatus") { const x = sid ? it.steps.find(y => y.id === sid) : it; x.s = (x.s + 1) % 3; }
  else if (a === "crAddStep") { const t = val("crs-" + id); if (!t) return "noop"; it.steps.push(step(uid(), t)); }
  else if (a === "crDelStep") { if (!confirm("Xóa bước này?")) return "noop"; it.steps = it.steps.filter(x => x.id !== sid); }
  else if (a === "crDel") { if (!confirm(`Xóa việc "${it.t}"?`)) return "noop"; data().roadmap = list.filter(x => x !== it); }
  else return false;
  return true;
}

// Sửa tên / ghi chú: chỉ lưu, không vẽ lại, để cú bấm tiếp theo không bị mất.
document.addEventListener("change", e => {
  const el = e.target, k = el.dataset?.cr; if (!k) return;
  const it = items().find(x => x.id === el.dataset.id); if (!it) return;
  const v = el.value.trim();
  if (k === "due") { it.due = v; save(); return; }
  if (k === "note") it.note = v;
  else if (!v) return;
  else if (k === "title") it.t = v;
  else { const x = it.steps.find(y => y.id === el.dataset.sid); if (x) x.t = v; }
  save();
});
// Tên bước dài tự xuống dòng (điện thoại), ô cao theo chữ.
document.addEventListener("input", e => { if (e.target.dataset?.cr === "step") e.target.parentElement.dataset.v = e.target.value; });
document.addEventListener("keydown", e => {
  if (e.key === "Enter" && e.target.dataset?.cr === "step") { e.preventDefault(); e.target.blur(); return; }
  const a = e.target.dataset?.enter;
  if (e.key === "Enter" && !e.isComposing && a) e.target.parentElement.querySelector("button").click();
});
