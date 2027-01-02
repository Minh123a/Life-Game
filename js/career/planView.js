// Kế hoạch trong Career: Hôm nay, Tuần, Thời gian biểu, Lịch âm, Pomodoro.
// Dữ liệu mới ở state.modules.career.{tasks,blocks,focus,weeks}; không đụng lộ trình cũ.
import { state, save, commit } from "../store.js";
import { esc } from "../views.js";
import { getUi, setUi } from "../ui/prefs.js";
import { toast } from "../ui/ambient.js";
import * as C from "./planCalc.js";

export const PLAN_TABS = [["road", "Lộ trình"], ["today", "Hôm nay"], ["week", "Tuần"], ["time", "24 giờ"], ["cal", "Lịch âm"], ["pomo", "Pomodoro"]];
const DAYS = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
const PRIO = ["Thường", "Quan trọng", "Gấp"];
const ui = { tab: "road", open: null, week: 0, day: null, month: 0 };
export const planTab = () => ui.tab;

const data = () => state.modules.career;
const list = k => data()[k] || [];
const own = k => (data()[k] ||= []);
const uid = () => "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
const short = d => d.slice(8) + "/" + d.slice(5, 7);
const $ = id => document.getElementById(id);
const val = id => ($(id)?.value || "").trim();

function taskRow(t, day) {
  const done = C.isDone(t, day), open = ui.open === t.id, id = esc(t.id), subs = t.subs || [];
  const meta = [t.time, t.repeat?.length ? "↻ " + t.repeat.map(i => DAYS[i]).join(" ") : "", subs.length ? `${subs.filter(s => s.done).length}/${subs.length} việc con` : ""].filter(Boolean).join(" · ");
  return `<section class="crr-card pl-task${done ? " done-t" : ""}" draggable="true" data-drag="${id}">
    <div class="pl-row"><button type="button" class="pl-check${done ? " on" : ""}" data-a="plDone" data-id="${id}" data-d="${day}" aria-pressed="${done}" aria-label="Xong: ${esc(t.title)}">${done ? "✓" : ""}</button>
    <button type="button" class="pl-title" data-a="plOpen" data-id="${id}" aria-expanded="${open}"><span>${esc(t.title)}</span>${meta ? `<small>${esc(meta)}</small>` : ""}</button>${t.prio ? `<em class="pl-prio p${t.prio}">${PRIO[t.prio]}</em>` : ""}</div>
    ${open ? `<div class="crr-b">
      <input class="crr-in" value="${esc(t.title)}" data-pl="title" data-id="${id}" aria-label="Tên việc"/>
      <div class="pl-fields"><label>Ngày<input type="date" class="crr-in" value="${t.date}" data-pl="date" data-id="${id}"/></label><label>Giờ nhắc<input type="time" class="crr-in" value="${esc(t.time || "")}" data-pl="time" data-id="${id}"/></label>
      <label>Mức ưu tiên<select class="crr-in" data-pl="prio" data-id="${id}">${PRIO.map((p, i) => `<option value="${i}"${(t.prio || 0) === i ? " selected" : ""}>${p}</option>`).join("")}</select></label></div>
      <div class="pl-days"><span>Lặp hằng tuần</span>${DAYS.map((d, i) => `<button type="button" class="${t.repeat?.includes(i) ? "on" : ""}" data-a="plRepeat" data-id="${id}" data-i="${i}">${d}</button>`).join("")}</div>
      ${subs.map((s, i) => `<div class="crr-step"><button type="button" class="pl-check sm${s.done ? " on" : ""}" data-a="plSub" data-id="${id}" data-i="${i}" aria-label="Xong: ${esc(s.t)}">${s.done ? "✓" : ""}</button><span class="crr-grow">${esc(s.t)}</span><button type="button" class="crr-del" data-a="plSubDel" data-id="${id}" data-i="${i}" aria-label="Xóa việc con">×</button></div>`).join("")}
      <div class="crr-add"><input class="crr-in" id="pls-${id}" data-enter="plSubAdd" placeholder="Thêm việc con"/><button type="button" data-a="plSubAdd" data-id="${id}">Thêm</button></div>
      <textarea class="crr-in" rows="2" data-pl="note" data-id="${id}" placeholder="Ghi chú">${esc(t.note || "")}</textarea>
      <div class="crr-foot"><button type="button" class="crr-remove" data-a="plDel" data-id="${id}">Xóa việc</button></div></div>` : ""}</section>`;
}
const addBox = (day, key) => `<div class="crr-add new"><input class="crr-in" id="pla-${key}" data-enter="plAdd" maxlength="200" placeholder="Thêm việc"/><button type="button" data-a="plAdd" data-k="${key}" data-d="${day}">Thêm</button></div>`;

function today() {
  const day = C.iso(), tasks = list("tasks"), now = C.tasksOn(tasks, day), late = C.missed(tasks, day), done = now.filter(t => C.isDone(t, day)).length;
  return `<div class="pl-narrow"><div class="pl-sum"><b>${done}/${now.length}</b> việc hôm nay đã xong<div class="arc-progress"><i style="width:${now.length ? done / now.length * 100 : 0}%"></i></div></div>
    ${addBox(day, "today")}${now.map(t => taskRow(t, day)).join("") || `<p class="pl-empty">Hôm nay chưa có việc nào.</p>`}
    ${late.length ? `<h2>Chưa xong từ trước</h2>${late.map(t => `<div class="pl-late"><small>${short(t.date)}</small>${taskRow(t, t.date)}<button type="button" data-a="plMove" data-id="${esc(t.id)}">Dời sang hôm nay</button></div>`).join("")}` : ""}</div>`;
}
function week() {
  const start = C.addDays(C.weekStart(C.iso()), ui.week * 7), days = DAYS.map((_, i) => C.addDays(start, i));
  const sel = days.includes(ui.day) ? ui.day : days.includes(C.iso()) ? C.iso() : start;
  const w = list("weeks").find(x => x.start === start) || {};
  return `<div class="pl-nav"><button type="button" data-a="plWeek" data-n="-1" aria-label="Tuần trước">‹</button><b>${short(start)} – ${short(days[6])}</b><button type="button" data-a="plWeek" data-n="1" aria-label="Tuần sau">›</button>${ui.week ? `<button type="button" data-a="plWeek" data-n="0">Tuần này</button>` : ""}</div>
    <div class="pl-fields"><label>Mục tiêu tuần<textarea class="crr-in" rows="2" data-pl="goal" data-id="${start}">${esc(w.goal || "")}</textarea></label><label>Ghi chú tuần<textarea class="crr-in" rows="2" data-pl="wnote" data-id="${start}">${esc(w.note || "")}</textarea></label></div>
    <div class="pl-week">${days.map((d, i) => { const t = C.tasksOn(list("tasks"), d); return `<button type="button" class="pl-day${d === sel ? " on" : ""}${d === C.iso() ? " now" : ""}" data-a="plDay" data-d="${d}" data-drop="${d}"><b>${DAYS[i]} <small>${short(d)}</small></b>${t.map(x => `<span draggable="true" data-drag="${esc(x.id)}" class="${C.isDone(x, d) ? "x-done" : ""}">${esc(x.title)}</span>`).join("")}</button>`; }).join("")}</div>
    <p class="pl-empty">Kéo việc sang ngày khác để dời. Trên điện thoại, mở việc rồi đổi ô Ngày.</p>
    <div class="pl-narrow"><h2>${DAYS[C.weekday(sel)]} ${short(sel)}</h2>${addBox(sel, "week")}${C.tasksOn(list("tasks"), sel).map(t => taskRow(t, sel)).join("")}</div>`;
}
const mins = t => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
function timetable() {
  const day = ui.day ? C.weekday(ui.day) : C.weekday(C.iso()), blocks = list("blocks").filter(b => b.day === day).sort((a, b) => a.start.localeCompare(b.start));
  return `<div class="pl-days pick">${DAYS.map((d, i) => `<button type="button" class="${i === day ? "on" : ""}" data-a="plDay" data-d="${C.addDays(C.weekStart(C.iso()), i)}">${d}</button>`).join("")}</div>
    <div class="pl-narrow"><div class="pl-bar" aria-hidden="true">${blocks.map(b => `<i style="left:${mins(b.start) / 14.4}%;width:${Math.max(0, mins(b.end) - mins(b.start)) / 14.4}%"></i>`).join("")}</div><div class="pl-scale"><span>0h</span><span>6h</span><span>12h</span><span>18h</span><span>24h</span></div>
    ${blocks.map(b => `<section class="crr-card pl-block"><b>${b.start} – ${b.end}</b><span>${esc(b.title)}</span><button type="button" class="crr-del" data-a="plBlockDel" data-id="${esc(b.id)}" aria-label="Xóa ${esc(b.title)}">×</button></section>`).join("") || `<p class="pl-empty">Chưa có khung giờ nào cho ${DAYS[day]}.</p>`}
    <div class="pl-fields"><label>Từ<input type="time" class="crr-in" id="plb-start" value="08:00"/></label><label>Đến<input type="time" class="crr-in" id="plb-end" value="09:00"/></label></div>
    <div class="crr-add new"><input class="crr-in" id="plb-title" data-enter="plBlockAdd" maxlength="120" placeholder="Việc trong khung giờ"/><button type="button" data-a="plBlockAdd" data-day="${day}">Thêm</button></div></div>`;
}
function calendar() {
  const now = C.iso(), d = new Date(+now.slice(0, 4), +now.slice(5, 7) - 1 + ui.month, 1), first = C.iso(d);
  const count = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(), pad = C.weekday(first), l = C.lunar(now);
  const people = state.relationships?.people || [], events = C.upcoming(now, people).slice(0, 10);
  return `<div class="pl-nav"><button type="button" data-a="plMonth" data-n="-1" aria-label="Tháng trước">‹</button><b>Tháng ${d.getMonth() + 1}/${d.getFullYear()}</b><button type="button" data-a="plMonth" data-n="1" aria-label="Tháng sau">›</button>${ui.month ? `<button type="button" data-a="plMonth" data-n="0">Tháng này</button>` : ""}<span>Hôm nay ${l.day}/${l.month}${l.leap ? " nhuận" : ""} âm lịch</span></div>
    <div class="pl-cal">${DAYS.map(x => `<b>${x}</b>`).join("")}${"<i></i>".repeat(pad)}${Array.from({ length: count }, (_, i) => { const day = C.addDays(first, i), a = C.lunar(day), h = [...C.holidays(day), ...people.filter(p => p.birth?.slice(5) === day.slice(5)).map(p => "🎂 " + p.name)]; return `<i class="${day === now ? "now" : ""}${h.length ? " hol" : ""}" title="${esc(h.join(", "))}">${i + 1}<small>${a.day === 1 || i === 0 ? `${a.day}/${a.month}` : a.day}</small></i>`; }).join("")}</div>
    <div class="pl-narrow"><h2>Sắp tới</h2><section class="crr-card pl-events">${events.map(e => `<div><span>${esc(e.name)}</span><small>${short(e.date)} · ${e.in ? `còn ${e.in} ngày` : "hôm nay"}</small></div>`).join("")}</section></div>`;
}

/* ---- Pomodoro: lưu giờ kết thúc trong cài đặt máy, nên đổi trang hay tải lại vẫn chạy đúng ---- */
const pomo = () => ({ work: 25, rest: 5, mode: "work", end: 0, left: 0, ...getUi().pomo });
const setPomo = p => setUi({ pomo: { ...pomo(), ...p } });
const leftMs = p => p.end ? Math.max(0, p.end - Date.now()) : p.left || p[p.mode] * 60000;
const clock = ms => { const s = Math.ceil(ms / 1000); return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`; };
function pomodoro() {
  const p = pomo(), day = C.iso(), mine = list("focus").filter(f => f.date === day), total = mine.reduce((n, f) => n + f.min, 0);
  return `<div class="pl-narrow"><section class="crr-card pl-pomo"><small>${p.mode === "work" ? "Tập trung" : "Nghỉ"}</small><div id="pl-time">${clock(leftMs(p))}</div>
    <div><button type="button" class="pri" data-a="plPomo">${p.end ? "Tạm dừng" : "Bắt đầu"}</button><button type="button" data-a="plPomoReset">Đặt lại</button></div></section>
    <div class="pl-fields"><label>Phút tập trung<input type="number" min="1" max="180" class="crr-in" value="${p.work}" data-pl="pwork"/></label><label>Phút nghỉ<input type="number" min="1" max="60" class="crr-in" value="${p.rest}" data-pl="prest"/></label></div>
    <p class="pl-empty">Hôm nay: ${mine.length} phiên, ${total} phút tập trung.</p></div>`;
}
function alertUser(text) {
  toast(text);
  if (globalThis.Notification?.permission === "granted") try { new Notification("Life Game", { body: text }); } catch { /* một số máy chỉ cho báo qua service worker */ }
}
const askNotify = () => { if (globalThis.Notification?.permission === "default") Notification.requestPermission(); };
const reminded = new Set();
setInterval(() => {
  const p = pomo();
  if (p.end) {
    if (Date.now() >= p.end) {
      const work = p.mode === "work";
      // Mã theo giờ kết thúc: hai tab cùng đếm cũng chỉ ghi một phiên.
      if (work && !list("focus").some(f => f.id === "f" + p.end)) own("focus").push({ id: "f" + p.end, date: C.iso(new Date(p.end)), min: p.work });
      setPomo({ mode: work ? "rest" : "work", end: 0, left: 0 });
      alertUser(work ? "Hết phiên tập trung, nghỉ một chút." : "Hết giờ nghỉ, làm tiếp thôi.");
      commit();
    } else { const el = $("pl-time"); if (el) el.textContent = clock(leftMs(p)); }
  }
  // Nhắc việc đúng giờ (khi app đang mở).
  const day = C.iso(), hm = new Date().toTimeString().slice(0, 5);
  C.tasksOn(list("tasks"), day).forEach(t => { const k = t.id + day + t.time; if (t.time === hm && !C.isDone(t, day) && !reminded.has(k)) { reminded.add(k); alertUser(`${t.time} · ${t.title}`); } });
}, 1000);

export function renderPlan() {
  return ({ today, week, time: timetable, cal: calendar, pomo: pomodoro })[ui.tab]();
}

/** Trả về true nếu cần lưu và vẽ lại, "noop" nếu đã xử lý, false nếu không phải việc của mình. */
export function planAction(a, el) {
  if (!a.startsWith("pl")) return false;
  const { id, d, k, n } = el.dataset, i = +el.dataset.i;
  if (a === "plTab") { ui.tab = el.dataset.t; ui.open = null; ui.day = null; return true; }
  if (a === "plOpen") { ui.open = ui.open === id ? null : id; return true; }
  if (a === "plDay") { ui.day = d; return true; }
  if (a === "plWeek") { ui.week = +n ? ui.week + +n : 0; ui.day = null; return true; }
  if (a === "plMonth") { ui.month = +n ? ui.month + +n : 0; return true; }
  if (a === "plAdd") { const title = val("pla-" + k); if (!title) return "noop"; own("tasks").push({ id: uid(), title, date: d, time: "", prio: 0, repeat: [], subs: [], note: "", done: {} }); return true; }
  if (a === "plBlockAdd") { const title = val("plb-title"), start = val("plb-start"), end = val("plb-end"); if (!title || !start || !end) return "noop"; if (end <= start) { toast("Giờ kết thúc phải sau giờ bắt đầu"); return "noop"; } own("blocks").push({ id: uid(), day: +el.dataset.day, start, end, title }); return true; }
  if (a === "plBlockDel") { if (!confirm("Xóa khung giờ này?")) return "noop"; data().blocks = list("blocks").filter(b => b.id !== id); return true; }
  if (a === "plPomo") { const p = pomo(); askNotify(); setPomo(p.end ? { end: 0, left: leftMs(p) } : { end: Date.now() + leftMs(p), left: 0 }); return true; }
  if (a === "plPomoReset") { setPomo({ end: 0, left: 0, mode: "work" }); return true; }
  const t = list("tasks").find(x => x.id === id); if (!t) return "noop";
  if (a === "plDone") (t.done ||= {})[d] ? delete t.done[d] : (t.done[d] = true);
  else if (a === "plMove") t.date = C.iso();
  else if (a === "plRepeat") t.repeat = t.repeat?.includes(i) ? t.repeat.filter(x => x !== i) : [...(t.repeat || []), i].sort();
  else if (a === "plSub") t.subs[i].done = !t.subs[i].done;
  else if (a === "plSubAdd") { const s = val("pls-" + id); if (!s) return "noop"; (t.subs ||= []).push({ t: s, done: false }); }
  else if (a === "plSubDel") t.subs.splice(i, 1);
  else if (a === "plDel") { if (!confirm(`Xóa việc "${t.title}"?`)) return "noop"; data().tasks = list("tasks").filter(x => x !== t); }
  else return false;
  return true;
}

document.addEventListener("change", e => {
  const el = e.target, k = el.dataset?.pl; if (!k) return;
  const v = el.value.trim(), id = el.dataset.id;
  if (k === "pwork" || k === "prest") { const n = Math.min(k === "pwork" ? 180 : 60, Math.max(1, parseInt(v, 10) || 0)); setPomo({ [k === "pwork" ? "work" : "rest"]: n, end: 0, left: 0 }); commit(); return; }
  if (k === "goal" || k === "wnote") {
    let w = list("weeks").find(x => x.start === id);
    if (!w) own("weeks").push(w = { id: "w" + id, start: id, goal: "", note: "" });
    w[k === "goal" ? "goal" : "note"] = v; save(); return;
  }
  const t = list("tasks").find(x => x.id === id); if (!t) return;
  if (k === "title") { if (v) t.title = v; save(); return; }
  if (k === "note") { t.note = v; save(); return; }
  if (k === "date" && !v) return;
  if (k === "time" && v) askNotify();
  t[k] = k === "prio" ? +v : v; commit();
});
document.addEventListener("dragstart", e => { const t = e.target.closest?.("[data-drag]"); if (t) e.dataTransfer.setData("text/lg-task", t.dataset.drag); });
document.addEventListener("dragover", e => { if (e.target.closest?.("[data-drop]") && e.dataTransfer.types.includes("text/lg-task")) e.preventDefault(); });
document.addEventListener("drop", e => {
  const box = e.target.closest?.("[data-drop]"), t = box && list("tasks").find(x => x.id === e.dataTransfer.getData("text/lg-task"));
  if (!t) return;
  e.preventDefault();
  if (t.repeat?.length) return toast("Việc lặp thì đổi ngày lặp trong chi tiết");
  const done = C.isDone(t, t.date); t.date = box.dataset.drop; t.done = done ? { [t.date]: true } : {}; ui.day = t.date; commit();
});
