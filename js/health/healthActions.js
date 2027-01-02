import { state, commit } from "../store.js";
import { today, zoneById } from "./healthData.js";

export const ui = { who: "all", zone: "", side: "", open: new Set() }; // chỉ là trạng thái màn hình, không lưu
const mod = () => state.modules.health;
const newId = p => `${p}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
const num = (id, max) => { const v = +(document.getElementById(id)?.value || "").replace(",", "."); return v > 0 && v <= max ? v : 0; };
const list = () => (state.modules.health.pains ||= []);
const radio = name => document.querySelector(`input[name="${name}"]:checked`)?.value;
const fail = text => { const e = document.getElementById("hl-err"); if (e) e.textContent = text; return "skip"; };

/** Trả true: lưu và vẽ lại; "skip": không làm gì thêm; false: không phải việc của Health. */
export function healthAction(a, t) {
  if (a === "hlNoop") return "skip";
  if (a === "hlWho") ui.who = t.dataset.w;
  else if (a === "hlZone") { ui.zone = t.dataset.z; ui.side = t.dataset.s || ""; }
  else if (a === "hlClose") ui.zone = "";
  else if (a === "hlAdd") {
    const who = radio("hl-who"), z = zoneById(ui.zone);
    if (!who) return fail("Chọn Hiếu hoặc Vi.");
    if (!z) return "skip";
    const date = document.getElementById("hl-date").value || today();
    list().unshift({ id: `p${Date.now()}${Math.random().toString(36).slice(2, 6)}`, who, zone: z.id, side: z.pair ? radio("hl-side") || "" : "", level: +radio("hl-level") || 2, date, note: document.getElementById("hl-note").value.trim(), end: "" });
    if (ui.who !== "all") ui.who = who;
    ui.zone = "";
  } else if (a === "hlEnd") {
    const p = list().find(x => x.id === t.dataset.id); if (!p) return "skip";
    p.end = p.end ? "" : today();
  } else if (a === "hlDel") {
    if (!confirm("Xóa mục này?")) return "skip";
    state.modules.health.pains = list().filter(x => x.id !== t.dataset.id);
  } else if (a === "hlPlanAdd") {
    const key = t.dataset.k, [kind, goal] = key.split("-"), text = (document.getElementById("hlp-" + key)?.value || "").trim();
    if (!text) return "skip";
    (mod().plan ||= []).push({ id: newId("e"), kind, goal, text, last: "" });
    ui.open.add(key);
  } else if (a === "hlPlanDone") {
    const x = (mod().plan || []).find(i => i.id === t.dataset.id); if (!x) return "skip";
    x.last = x.last === today() ? "" : today(); ui.open.add(`${x.kind}-${x.goal}`);
  } else if (a === "hlPlanDel") {
    if (!confirm("Xóa mục này?")) return "skip";
    mod().plan = mod().plan.filter(i => i.id !== t.dataset.id);
  } else if (a === "hlLog") {
    const who = radio("hl-body-who"), weight = num("hl-weight", 500), sleep = num("hl-sleep", 24);
    if (!who || (!weight && !sleep)) return "skip";
    (mod().logs ||= []).unshift({ id: newId("w"), who, date: today(), weight, sleep });
  } else if (a === "hlLogDel") {
    if (!confirm("Xóa lần đo này?")) return "skip";
    mod().logs = mod().logs.filter(x => x.id !== t.dataset.id);
  } else if (a === "hlVisitAdd") {
    const who = radio("hl-visit-who"), date = document.getElementById("hl-visit-date")?.value, title = (document.getElementById("hl-visit")?.value || "").trim();
    if (!who || !date || !title) return "skip";
    (mod().visits ||= []).push({ id: newId("v"), who, date, title });
  } else if (a === "hlVisitDel") {
    if (!confirm("Xóa lịch này?")) return "skip";
    mod().visits = mod().visits.filter(x => x.id !== t.dataset.id);
  } else return false;
  return true;
}

document.addEventListener("toggle", e => { const k = e.target.dataset?.plan; if (k) e.target.open ? ui.open.add(k) : ui.open.delete(k); }, true);
document.addEventListener("keydown", e => {
  if (e.key === "Enter" && !e.isComposing && e.target.dataset?.enterHl) { e.target.parentElement.querySelector("button").click(); return; }
  if (e.key === "Escape" && ui.zone) { ui.zone = ""; commit(); return; }
  const z = e.target.closest?.(".hl-zone");
  if (z && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); ui.zone = z.dataset.z; ui.side = ""; commit(); }
});
