import { state, gain, commit } from "../store.js";
import { toast } from "../ui/ambient.js";
import { addDays, addMonths, diffDays, ensurePlanner, evCat, isKey, shiftMonth, todayKey, uid, weekStart, weekdayIdx, formatShortDate } from "./goalsData.js";

const $ = id => document.getElementById(id);
const val = id => { const e = $(id); return e ? String(e.value || "").trim() : ""; };
const keyVal = id => { const v = val(id); return isKey(v) ? v : ""; };
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
const getT = (gp, id) => gp.tasks.find(t => t.id === id);
const getE = (gp, id) => gp.events.find(e => e.id === id);
let shiftHeld = false;

function log(gp, ev, kind, item, extra = "") {
  gp.log.unshift({ at: new Date().toISOString(), ev, kind, id: item.id || "", title: item.title || "", extra });
  if (gp.log.length > 400) gp.log.length = 400;
}
export function newTask(p = {}) {
  return { id: uid("t"), title: "", date: "", deadline: "", priority: "medium", status: "todo", done: false, doneAt: "", createdAt: todayKey(), note: "", result: "", progress: 0, catId: "", goalId: "", repeat: "none", minutes: 0, ...p };
}

/* ---------- hoàn thành / khôi phục (đồng bộ với bảng Đã hoàn thành) ---------- */
function stepDate(d, rep) { return rep === "day" ? addDays(d, 1) : rep === "week" ? addDays(d, 7) : addMonths(d, 1); }
function spawnNext(gp, t) {
  if (!t.repeat || t.repeat === "none") return;
  const today = todayKey(), series = t.seriesId || t.id; t.seriesId = series;
  let nd = stepDate(t.date || t.deadline || today, t.repeat), guard = 0;
  while (nd < today && guard++ < 800) nd = stepDate(nd, t.repeat);
  if (gp.tasks.some(x => !x.done && x.seriesId === series && x.date === nd)) return;
  const dd = t.date && t.deadline ? diffDays(t.date, t.deadline) : null;
  const n = newTask({ ...t, id: uid("t"), date: nd, deadline: t.deadline ? (dd !== null ? addDays(nd, dd) : nd) : "", done: false, doneAt: "", progress: 0, status: "todo", result: "", createdAt: today, expGiven: false, spawnedId: "", seriesId: series });
  gp.tasks.push(n); t.spawnedId = n.id; log(gp, "create", "task", n, "lặp lại");
}
function completeTask(gp, t) {
  t.done = true; t.doneAt = todayKey(); t.progress = 100;
  if (!t.expGiven) { gain("goals", 10, `Goals: ${t.title}`); t.expGiven = true; }
  log(gp, "done", "task", t); spawnNext(gp, t);
}
function restoreTask(gp, t) {
  t.done = false; t.doneAt = ""; t.progress = 0; t.status = "todo";
  if (t.expGiven) { gain("goals", -10, `Hoàn tác Goals: ${t.title}`); t.expGiven = false; }
  const s = t.spawnedId && getT(gp, t.spawnedId);
  if (s && !s.done && s.progress === 0 && s.status === "todo" && s.title === t.title) gp.tasks = gp.tasks.filter(x => x.id !== s.id);
  t.spawnedId = ""; log(gp, "restore", "task", t);
}

/* ---------- kéo thả (công việc → ngày; sự kiện → dời cả khoảng ngày) ---------- */
export function goalsDrop(kind, id, from, to) {
  const gp = ensurePlanner(state); if (!isKey(to)) return false;
  if (kind === "t") {
    const t = getT(gp, id); if (!t || t.done || t.date === to) return false;
    const old = t.date; t.date = to; log(gp, "move", "task", t, `${formatShortDate(old) || "chưa xếp"} → ${formatShortDate(to)}`); return true;
  }
  if (kind === "e") {
    const e = getE(gp, id); if (!e || !isKey(from)) return false; const dlt = diffDays(from, to); if (!dlt) return false;
    e.start = addDays(e.start, dlt); e.end = addDays(e.end || e.start, dlt); e.auto = false;
    log(gp, "move", "event", e, `${dlt > 0 ? "+" : ""}${dlt} ngày`); return true;
  }
  return false;
}

/* ---------- sao chép kế hoạch ---------- */
function copyTasks(gp, src, shift, label) {
  let n = 0;
  src.forEach(t => {
    const nd = shift(t.date); if (gp.tasks.some(x => x.title === t.title && x.date === nd)) return;
    const dd = t.date && t.deadline ? diffDays(t.date, t.deadline) : null;
    gp.tasks.push(newTask({ ...t, id: uid("t"), date: nd, deadline: t.deadline ? (dd !== null ? addDays(nd, dd) : shift(t.deadline)) : "", done: false, doneAt: "", progress: 0, status: "todo", result: "", createdAt: todayKey(), expGiven: false, spawnedId: "" })); n++;
  });
  gp.log.unshift({ at: new Date().toISOString(), ev: "copy", kind: "sys", id: "", title: `${label}: ${n} công việc` });
  toast(n ? `Đã sao chép ${n} công việc (${label})` : "Không có công việc mới để sao chép");
  return true;
}

export function goalsAction(a, el) {
  if (!a || !a.startsWith("gp")) return false;
  const gp = ensurePlanner(state), u = gp.ui, today = todayKey(), id = el?.dataset?.id, d = el?.dataset?.d;

  if (a === "gpMode") { u.viewMode = el.dataset.mode === "classic" ? "classic" : "planner"; u.modal = null; return true; }
  if (a === "gpToggle") { const s = el.dataset.s; if (s) u[s] = !u[s]; return true; }
  if (a === "gpClose") { u.modal = null; return true; }

  /* --- lịch: điều hướng & chế độ xem --- */
  if (a === "gpCalView") { u.calView = ["month", "week", "list"].includes(el.dataset.v) ? el.dataset.v : "month"; return true; }
  if (a === "gpCalNav") {
    if (d === "today") { const t = new Date(); u.anchorYear = t.getFullYear(); u.anchorMonth = t.getMonth(); u.calWeek = ""; }
    else { const n = shiftMonth(u.anchorYear, u.anchorMonth, +d || 0); u.anchorYear = n.year; u.anchorMonth = n.month; }
    return true;
  }
  if (a === "gpWeekNav") { u.calWeek = d === "today" ? weekStart(today) : addDays(u.calWeek || weekStart(today), 7 * (+d || 0)); return true; }
  if (a === "gpPickDay") {
    if (!isKey(d)) return false; u.selectedDate = d;
    if (shiftHeld) {
      if (u.rangeFrom && u.rangeFrom !== d) { const [s, e] = [u.rangeFrom, d].sort(); u.rangeFrom = ""; u.modal = { type: "event", id: "", date: s, end: e }; }
      else u.rangeFrom = d;
      return true;
    }
    u.rangeFrom = ""; u.modal = { type: "day", date: d }; return true;
  }

  /* --- mở trình soạn --- */
  if (a === "gpNewTask") { u.modal = { type: "task", id: "", date: isKey(d) ? d : "" }; return true; }
  if (a === "gpNewEvent") { u.modal = { type: "event", id: "", date: isKey(d) ? d : today, end: isKey(d) ? d : today }; return true; }
  if (a === "gpEditTask") { if (!getT(gp, id)) return false; u.modal = { type: "task", id }; return true; }
  if (a === "gpEditEvent") { if (!getE(gp, id)) return false; u.modal = { type: "event", id }; return true; }

  /* --- lưu / xóa công việc --- */
  if (a === "gpSaveTask") {
    const m = u.modal; if (!m || m.type !== "task") return false;
    const title = val("gp-f-title"); if (!title) { alert("Nhập tên công việc."); $("gp-f-title")?.focus(); return false; }
    const date = keyVal("gp-f-date"), deadline = keyVal("gp-f-dl");
    if (date && deadline && deadline < date) { alert("Deadline không thể trước ngày thực hiện."); return false; }
    let t = m.id ? getT(gp, m.id) : null; const isNew = !t; if (isNew) t = newTask();
    const before = JSON.stringify([t.title, t.date, t.deadline, t.priority, t.status, t.catId, t.goalId, t.progress, t.minutes, t.repeat, t.note, t.result]);
    Object.assign(t, {
      title, date, deadline, priority: val("gp-f-pri") || "medium", status: val("gp-f-st") === "doing" ? "doing" : "todo",
      catId: val("gp-f-cat"), goalId: val("gp-f-goal"), progress: clamp(Math.round(+val("gp-f-prog") || 0), 0, 100),
      minutes: Math.max(0, Math.round(+val("gp-f-min") || 0)), repeat: val("gp-f-rep") || "none", note: val("gp-f-note"), result: val("gp-f-res")
    });
    if (t.done) t.progress = 100;
    if (t.repeat !== "none" && !t.seriesId) t.seriesId = t.id;
    if (isNew) { gp.tasks.push(t); log(gp, "create", "task", t); }
    else if (before !== JSON.stringify([t.title, t.date, t.deadline, t.priority, t.status, t.catId, t.goalId, t.progress, t.minutes, t.repeat, t.note, t.result])) log(gp, "edit", "task", t);
    if (t.progress >= 100 && !t.done) completeTask(gp, t);
    u.modal = null; return true;
  }
  if (a === "gpDelTask") {
    const t = getT(gp, id || u.modal?.id); if (!t) return false;
    if (!confirm(`Xóa công việc "${t.title}"?`)) return false;
    gp.tasks = gp.tasks.filter(x => x.id !== t.id); log(gp, "delete", "task", t); u.modal = null; return true;
  }
  if (a === "gpDupTask") {
    const t = getT(gp, id); if (!t) return false;
    const n = newTask({ ...t, id: uid("t"), done: false, doneAt: "", progress: 0, status: "todo", result: "", createdAt: today, expGiven: false, spawnedId: "" });
    gp.tasks.push(n); log(gp, "create", "task", n, "nhân bản"); return true;
  }

  /* --- lưu / xóa sự kiện lịch --- */
  if (a === "gpSaveEvent") {
    const m = u.modal; if (!m || m.type !== "event") return false;
    const title = val("gp-e-title"); let s = keyVal("gp-e-start"), e = keyVal("gp-e-end") || s;
    if (!s) { alert("Chọn ngày bắt đầu."); return false; }
    if (e < s) [s, e] = [e, s];
    const catId = val("gp-e-cat") || "other", cat = evCat(gp, catId);
    let ev = m.id ? getE(gp, m.id) : null; const isNew = !ev; if (isNew) ev = { id: uid("e"), createdAt: today };
    Object.assign(ev, { title: title || cat.name, catId, start: s, end: e, note: val("gp-e-note"), auto: false });
    if (isNew) { gp.events.push(ev); log(gp, "create", "event", ev); } else log(gp, "edit", "event", ev);
    u.modal = null; return true;
  }
  if (a === "gpDelEvent") {
    const ev = getE(gp, id || u.modal?.id); if (!ev) return false;
    if (!confirm(`Xóa "${ev.title}" (${formatShortDate(ev.start)}${ev.end !== ev.start ? " – " + formatShortDate(ev.end) : ""})?`)) return false;
    gp.events = gp.events.filter(x => x.id !== ev.id); log(gp, "delete", "event", ev); u.modal = null; return true;
  }
  if (a === "gpPaint") { // tô màu nhanh 1 ngày (bấm lại để bỏ)
    const c = el.dataset.c; if (!isKey(d) || !gp.eventCats.some(x => x.id === c)) return false;
    const ex = gp.events.find(e => e.auto && e.catId === c && e.start === d && e.end === d);
    if (ex) { gp.events = gp.events.filter(x => x !== ex); log(gp, "delete", "event", ex, "bỏ tô màu"); }
    else { const n = { id: uid("e"), title: evCat(gp, c).name, catId: c, start: d, end: d, note: "", createdAt: today, auto: true }; gp.events.push(n); log(gp, "create", "event", n, "tô màu"); }
    return true;
  }

  /* --- thao tác nhanh trên dòng công việc --- */
  if (a === "gpToggleDone") { const t = getT(gp, id); if (!t) return false; t.done ? restoreTask(gp, t) : completeTask(gp, t); return true; }
  if (a === "gpRestore") { const t = getT(gp, id); if (!t || !t.done) return false; restoreTask(gp, t); u.modal = null; return true; }
  if (a === "gpCycleStatus") { const t = getT(gp, id); if (!t || t.done) return false; t.status = t.status === "doing" ? "todo" : "doing"; log(gp, "status", "task", t, t.status === "doing" ? "Đang làm" : "Chưa làm"); return true; }
  if (a === "gpQuickAdd") {
    const w = el.dataset.w, inp = $("gp-qa-" + w), title = inp ? inp.value.trim() : ""; if (!title) return false;
    const t = newTask({ title, date: w === "next" ? addDays(weekStart(today), 7) : today }); gp.tasks.push(t); log(gp, "create", "task", t); return true;
  }
  if (a === "gpMoveWeek") {
    const t = getT(gp, id); if (!t) return false; const w = el.dataset.w, ws = weekStart(today);
    const idx = t.date ? weekdayIdx(t.date) : (w === "next" ? 0 : weekdayIdx(today));
    t.date = addDays(w === "next" ? addDays(ws, 7) : ws, idx); if (t.deadline && t.deadline < t.date) t.deadline = t.date;
    log(gp, "move", "task", t, `→ ${w === "next" ? "Tuần sau" : "Tuần này"}`); return true;
  }

  /* --- sao chép kế hoạch --- */
  if (a === "gpCopyWeek") {
    const s = el.dataset.from === "next" ? addDays(weekStart(today), 7) : weekStart(today), e = addDays(s, 6);
    return copyTasks(gp, gp.tasks.filter(t => t.date >= s && t.date <= e), k => addDays(k, 7), `Tuần ${formatShortDate(s).slice(0, 5)} → +1 tuần`);
  }
  if (a === "gpCopyMonth") {
    const p = today.slice(0, 7);
    return copyTasks(gp, gp.tasks.filter(t => (t.date || "").startsWith(p)), k => addMonths(k, 1), `Tháng ${p.slice(5)}/${p.slice(0, 4)} → tháng sau`);
  }

  /* --- danh mục --- */
  if (a === "gpAddCat") {
    const name = val("gp-nc-name"); if (!name) return false;
    const c = { id: uid("c"), name, color: val("gp-nc-color") || "#8b9cfb" };
    (val("gp-nc-kind") === "event" ? gp.eventCats : gp.taskCats).push(c); return true;
  }
  if (a === "gpDelCat") {
    const k = el.dataset.k, list = k === "event" ? gp.eventCats : gp.taskCats, c = list.find(x => x.id === id); if (!c || c.builtin) return false;
    if (!confirm(`Xóa danh mục "${c.name}"? Mục đang dùng sẽ chuyển về ${k === "event" ? "Sự kiện khác" : "Không phân loại"}.`)) return false;
    if (k === "event") { gp.eventCats = gp.eventCats.filter(x => x.id !== id); gp.events.forEach(e => { if (e.catId === id) e.catId = "other"; }); }
    else { gp.taskCats = gp.taskCats.filter(x => x.id !== id); gp.tasks.forEach(t => { if (t.catId === id) t.catId = ""; }); }
    return true;
  }

  /* --- Goal lớn (giữ nguyên chức năng cũ) --- */
  if (a === "gpAddGoal") {
    const title = val("gp-goal-title"); if (!title) return false;
    gp.goals.push({ id: uid("g"), title, deadline: val("gp-goal-dl"), color: val("gp-goal-color") || "#8b9cfb", done: false }); return true;
  }
  if (a === "gpToggleGoal") { const g = gp.goals.find(x => x.id === id); if (!g) return false; g.done = !g.done; return true; }
  if (a === "gpDelGoal") {
    if (!confirm("Xóa Goal lớn này? Các công việc liên kết sẽ chuyển về Không gắn Goal.")) return false;
    gp.goals = gp.goals.filter(x => x.id !== id); if (u.filterGoalId === id) u.filterGoalId = "all";
    gp.tasks.forEach(t => { if (t.goalId === id) t.goalId = ""; }); return true;
  }
  if (a === "gpClearFilters") { u.q = ""; u.fPri = "all"; u.fCat = "all"; u.filterGoalId = "all"; return true; }
  return false;
}

/* ---------- sự kiện trình duyệt dùng chung cho Goals (gắn 1 lần; chỉ phản ứng với phần tử data-gp-*) ---------- */
function bindGoalsEvents() {
  if (window.__gpBound) return; window.__gpBound = true;
  const clearOver = () => document.querySelectorAll(".gp-over").forEach(n => n.classList.remove("gp-over"));
  document.addEventListener("click", e => { shiftHeld = !!e.shiftKey; }, true);
  document.addEventListener("click", e => { if (e.target.classList?.contains("gp-backdrop")) { ensurePlanner(state).ui.modal = null; commit(); } });
  document.addEventListener("keydown", e => {
    const gp = state.goalsPlanner;
    if (e.key === "Escape" && gp?.ui?.modal) { gp.ui.modal = null; commit(); return; }
    const el = e.target;
    if ((e.key === "Enter" || e.key === " ") && el?.getAttribute?.("role") === "button" && el.dataset?.a?.startsWith("gp")) { e.preventDefault(); el.click(); return; }
    if (e.key === "Enter" && el?.dataset?.gpEnter && !e.isComposing) { e.preventDefault(); if (goalsAction(el.dataset.gpEnter, el)) commit(); }
  });
  let qTimer;
  document.addEventListener("input", e => {
    const el = e.target; if (!el.matches?.("[data-gp-q]")) return;
    const v = el.value, id = el.id; clearTimeout(qTimer);
    qTimer = setTimeout(() => {
      ensurePlanner(state).ui.q = v; commit();
      const n = $(id); if (n) { n.focus(); try { n.setSelectionRange(v.length, v.length); } catch { /* bỏ qua */ } }
    }, 170);
  });
  document.addEventListener("change", e => {
    const el = e.target, gp = ensurePlanner(state);
    if (el.dataset?.gpF) { gp.ui[el.dataset.gpF] = el.value; commit(); return; }
    if (el.dataset?.gpColor) { const c = (el.dataset.k === "event" ? gp.eventCats : gp.taskCats).find(x => x.id === el.dataset.gpColor); if (c) { c.color = el.value; commit(); } return; }
    if (el.dataset?.gpName) { const c = (el.dataset.k === "event" ? gp.eventCats : gp.taskCats).find(x => x.id === el.dataset.gpName); if (c && el.value.trim()) { c.name = el.value.trim(); commit(); } }
  });
  document.addEventListener("dragstart", e => {
    const el = e.target.closest?.("[data-drag]"); if (!el) return;
    e.dataTransfer.setData("text/plain", el.dataset.drag); e.dataTransfer.effectAllowed = "move"; el.classList.add("gp-dragging");
  });
  document.addEventListener("dragend", e => { e.target.classList?.remove("gp-dragging"); clearOver(); });
  document.addEventListener("dragover", e => {
    const z = e.target.closest?.("[data-drop]"); if (!z) return; e.preventDefault(); e.dataTransfer.dropEffect = "move";
    if (!z.classList.contains("gp-over")) { clearOver(); z.classList.add("gp-over"); }
  });
  document.addEventListener("drop", e => {
    const z = e.target.closest?.("[data-drop]"); if (!z) return; e.preventDefault(); clearOver();
    const [kind, id, from] = (e.dataTransfer.getData("text/plain") || "").split(":");
    if (goalsDrop(kind, id, from, z.dataset.drop)) commit();
  });
}
if (typeof document !== "undefined") bindGoalsEvents();
