// GOALS PLANNER v3 — dữ liệu & truy vấn. Một nguồn dữ liệu duy nhất: tasks[] (công việc) + events[] (lịch).
// Bảng Tuần này / Tuần sau / Đã hoàn thành và Lịch 3 tháng chỉ là các "góc nhìn" lọc từ cùng tasks[]/events[].
export const GOALS_VERSION = "3.1.1";

export const WEEKDAYS = ["Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7", "Chủ nhật"];
export const WD_SHORT = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
export const PRIORITIES = [
  { id: "high", label: "Cao", color: "#f87171", w: 0 },
  { id: "medium", label: "Trung bình", color: "#fbbf24", w: 1 },
  { id: "low", label: "Thấp", color: "#60a5fa", w: 2 }
];
export const STATUSES = [{ id: "todo", label: "Chưa làm" }, { id: "doing", label: "Đang làm" }];
export const REPEATS = [{ id: "none", label: "Không lặp" }, { id: "day", label: "Hằng ngày" }, { id: "week", label: "Hằng tuần" }, { id: "month", label: "Hằng tháng" }];
export const DEFAULT_EVENT_CATS = [
  { id: "work", name: "Đi làm", color: "#94a3b8", builtin: true },
  { id: "leave", name: "Nghỉ phép", color: "#e0a47a", builtin: true },
  { id: "holiday", name: "Nghỉ lễ", color: "#d98a96", builtin: true },
  { id: "other", name: "Sự kiện khác", color: "#6fc4b4", builtin: true }
];
export const DEFAULT_TASK_CATS = [
  { id: "c_work", name: "Công việc", color: "#8b9cfb" },
  { id: "c_personal", name: "Cá nhân", color: "#a78bfa" },
  { id: "c_study", name: "Học tập", color: "#34d399" },
  { id: "c_family", name: "Gia đình", color: "#fb923c" }
];

/* ---------- ngày tháng (giờ địa phương, neo 12:00 để tránh lệch múi giờ/DST) ---------- */
export const pad2 = n => String(n).padStart(2, "0");
export const isKey = s => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s);
export const parseKey = k => { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d, 12); };
export const keyOf = d => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
export const toDateKey = (y, m0, d) => keyOf(new Date(y, m0, d, 12));
export const todayKey = () => keyOf(new Date());
export const addDays = (k, n) => { const d = parseKey(k); d.setDate(d.getDate() + n); return keyOf(d); };
export const diffDays = (a, b) => Math.round((parseKey(b) - parseKey(a)) / 864e5);
export const weekdayIdx = k => (parseKey(k).getDay() + 6) % 7; // 0 = T2 … 6 = CN
export const weekStart = k => addDays(k, -weekdayIdx(k));
export function addMonths(k, n) {
  const d = parseKey(k), day = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + n);
  d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())); return keyOf(d);
}
export function shiftMonth(year, month0, delta) {
  const t = year * 12 + month0 + delta; return { year: Math.floor(t / 12), month: ((t % 12) + 12) % 12 };
}
export const monthLabel = (y, m0) => `Tháng ${pad2(m0 + 1)}/${y}`;
export const fmtShort = k => (isKey(k) ? `${k.slice(8)}/${k.slice(5, 7)}` : "");
export const formatShortDate = k => (isKey(k) ? `${k.slice(8)}/${k.slice(5, 7)}/${k.slice(0, 4)}` : k || "");
export function isoWeek(k) {
  const d = parseKey(k); d.setDate(d.getDate() + 3 - ((d.getDay() + 6) % 7));
  const w1 = new Date(d.getFullYear(), 0, 4, 12);
  return { week: 1 + Math.round(((d - w1) / 864e5 - 3 + ((w1.getDay() + 6) % 7)) / 7), year: d.getFullYear() };
}
export const weekdayName = k => WEEKDAYS[weekdayIdx(k)];
export const parseCost = v => Math.max(0, Math.round(Number(String(v ?? "").replace(/\D/g, "")) || 0));
export const fmtMoney = n => `${new Intl.NumberFormat("vi-VN").format(Math.max(0, Math.round(+n || 0)))}đ`;
export const uid = p => `${p}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

/** Lưới 3 tháng liền kề (tuần T2→CN). Tuần nằm giữa hai tháng thuộc về tháng TRƯỚC (hiện nốt các ngày đầu tháng sau ở hàng cuối);
 *  tháng sau bắt đầu từ thứ 2 kế tiếp → không ngày nào bị trùng hay mất. Ô ngoài khoảng hiển thị = "". */
export function buildTriMonthGrids(year, month0) {
  let prevEnd = "";
  return [0, 1, 2].map(i => {
    const m = shiftMonth(year, month0, i), first = toDateKey(m.year, m.month, 1), last = toDateKey(m.year, m.month + 1, 0);
    const start = i === 0 ? first : addDays(prevEnd, 1), end = i < 2 ? addDays(weekStart(last), 6) : last, rows = [];
    prevEnd = end;
    for (let w = weekStart(start); w <= end; w = addDays(w, 7)) rows.push(Array.from({ length: 7 }, (_, c) => { const k = addDays(w, c); return k >= start && k <= end ? k : ""; }));
    return { year: m.year, month: m.month, start, end, rows };
  });
}

/* ---------- trạng thái mặc định & migration ---------- */
export function defaultGoals() {
  const t = new Date();
  return {
    goals: [], days: {}, tasks: [], events: [], log: [],
    taskCats: DEFAULT_TASK_CATS.map(c => ({ ...c })),
    eventCats: DEFAULT_EVENT_CATS.map(c => ({ ...c })),
    ui: {
      anchorYear: t.getFullYear(), anchorMonth: t.getMonth(), activeMonthOffset: 0, selectedDate: todayKey(), weekIndex: 0,
      filterGoalId: "all", viewMode: "planner", calView: "month", calWeek: "", q: "", fPri: "all", fCat: "all",
      doneRange: "all", wkDay: "all", wkPri: "all", wkDone: "all", wkSort: "asc", wkAddDate: "", wkPulse: "", doneOpen: true, statsOpen: false, goalsOpen: false, catsOpen: false, modal: null
    }
  };
}

let booted = false;
export let justMigrated = false;
export const consumeMigrated = () => { const v = justMigrated; justMigrated = false; return v; };

export function ensurePlanner(stateObj) {
  const def = defaultGoals();
  if (!stateObj || typeof stateObj !== "object") return def;
  if (!stateObj.goalsPlanner || typeof stateObj.goalsPlanner !== "object") stateObj.goalsPlanner = def;
  const gp = stateObj.goalsPlanner;
  ["goals", "tasks", "events", "log"].forEach(k => { if (!Array.isArray(gp[k])) gp[k] = []; });
  if (!gp.days || typeof gp.days !== "object") gp.days = {};
  if (!Array.isArray(gp.taskCats) || !gp.taskCats.length) gp.taskCats = def.taskCats;
  if (!Array.isArray(gp.eventCats) || !gp.eventCats.length) gp.eventCats = def.eventCats;
  DEFAULT_EVENT_CATS.forEach(c => { if (!gp.eventCats.some(x => x.id === c.id)) gp.eventCats.push({ ...c }); });
  const OLD_COLOR = { work: "#9ca3af", leave: "#f97316", holiday: "#ef4444", other: "#22c55e" }; // chỉ nâng cấp màu mặc định cũ sang pastel; màu người dùng chọn được giữ nguyên
  gp.eventCats.forEach(c => { if (OLD_COLOR[c.id] && String(c.color).toLowerCase() === OLD_COLOR[c.id]) c.color = DEFAULT_EVENT_CATS.find(x => x.id === c.id).color; });
  gp.ui = { ...def.ui, ...(gp.ui && typeof gp.ui === "object" ? gp.ui : {}) };
  if (!booted) { booted = true; gp.ui.modal = null; }
  if (!gp.ver || gp.ver < 3) migrateV3(gp);
  return gp;
}

/** Chuyển dữ liệu Planner cũ (days → Sáng/Chiều/Tối) sang tasks[]/events[]. Sao lưu trước, KHÔNG xóa `days` cũ. */
function migrateV3(gp) {
  const days = Object.keys(gp.days || {}).filter(isKey).sort();
  if (days.length) {
    try {
      const K = "LIFE_GAME_GOALS_BACKUP_V1";
      if (!localStorage.getItem(K)) localStorage.setItem(K, JSON.stringify({ savedAt: new Date().toISOString(), goals: gp.goals, days: gp.days }));
    } catch { /* không có localStorage: bỏ qua */ }
  }
  const used = new Set(gp.tasks.map(t => t.id));
  let nT = 0, nE = 0, cur = null;
  days.forEach(dk => {
    const rec = gp.days[dk] || {};
    const st = rec.status;
    if (["work", "leave", "holiday"].includes(st)) {
      if (cur && cur.catId === st && addDays(cur.end, 1) === dk) cur.end = dk;
      else { cur = { id: uid("e"), title: DEFAULT_EVENT_CATS.find(c => c.id === st).name, catId: st, start: dk, end: dk, note: "", createdAt: dk, auto: true }; gp.events.push(cur); nE++; }
    } else cur = null;
    const notes = [];
    ["morning", "afternoon", "evening"].forEach(sl => {
      const s = rec[sl] || {};
      (Array.isArray(s.tasks) ? s.tasks : []).forEach(t => {
        if (!t || !t.title) return;
        let id = t.id && !used.has(t.id) ? t.id : uid("t"); used.add(id);
        gp.tasks.push({ id, title: String(t.title), date: dk, deadline: "", priority: "medium", status: "todo", done: !!t.done, doneAt: t.done ? dk : "", createdAt: dk, note: "", result: "", progress: t.done ? 100 : 0, catId: "", goalId: t.goalId || "", repeat: "none", minutes: 0, slot: sl });
        nT++;
      });
      if (typeof s.note === "string" && s.note.trim()) notes.push(s.note.trim());
    });
    if (typeof rec.extraNote === "string" && rec.extraNote.trim()) notes.push(rec.extraNote.trim());
    if (notes.length) {
      const txt = notes.join("\n");
      if (cur && cur.end === dk) cur.note = (cur.note ? cur.note + "\n" : "") + `${dk.slice(8)}/${dk.slice(5, 7)}: ${txt}`; // gắn vào khoảng ngày để không đổi màu ngày
      else { gp.events.push({ id: uid("e"), title: "Ghi chú", catId: "other", start: dk, end: dk, note: txt, createdAt: dk }); nE++; }
    }
  });
  gp.ver = 3; gp.migratedAt = new Date().toISOString();
  if (nT || nE) gp.log.unshift({ at: gp.migratedAt, ev: "migrate", kind: "sys", id: "", title: `Nâng cấp Goals v3: chuyển ${nT} công việc, ${nE} mục lịch (bản sao lưu cũ giữ nguyên)` });
  justMigrated = true;
}

/* ---------- truy vấn ---------- */
export const priInfo = id => PRIORITIES.find(p => p.id === id) || PRIORITIES[1];
export const taskKey = t => t.date || t.deadline || "";
export const evCat = (gp, id) => gp.eventCats.find(c => c.id === id) || gp.eventCats.find(c => c.id === "other");
export const taskCat = (gp, id) => gp.taskCats.find(c => c.id === id) || null;
export const isOverdue = (t, today) => !t.done && (t.deadline ? t.deadline < today : !!t.date && t.date < today);

export function passes(gp, t) {
  const u = gp.ui, q = (u.q || "").trim().toLowerCase();
  if (q && !`${t.title} ${t.note || ""} ${t.result || ""}`.toLowerCase().includes(q)) return false;
  if (u.fPri !== "all" && t.priority !== u.fPri) return false;
  if (u.fCat !== "all" && t.catId !== u.fCat) return false;
  if (u.filterGoalId !== "all" && t.goalId !== u.filterGoalId) return false;
  return true;
}
export const passesEvent = (gp, e) => { const q = (gp.ui.q || "").trim().toLowerCase(); return !q || `${e.title} ${e.note || ""}`.toLowerCase().includes(q); };

export const sortTasks = list => [...list].sort((a, b) => (priInfo(a.priority).w - priInfo(b.priority).w) || ((a.deadline || "9999") < (b.deadline || "9999") ? -1 : 1) || a.title.localeCompare(b.title, "vi"));

/** Một tuần (T2→CN): 7 nhóm ngày; với "tuần này" thêm nhóm Quá hạn + Chưa xếp ngày; "tuần sau" thêm nhóm xa hơn. */
export function buildWeek(gp, start, kind) {
  const open = gp.tasks.filter(t => !t.done && passes(gp, t)), end = addDays(start, 6);
  const days = Array.from({ length: 7 }, (_, i) => { const k = addDays(start, i); return { key: k, idx: i, tasks: sortTasks(open.filter(t => taskKey(t) === k)) }; });
  const w = { start, end, days, overdue: [], undated: [], later: [] };
  if (kind === "this") {
    w.overdue = sortTasks(open.filter(t => { const k = taskKey(t); return k && k < start; }));
    w.undated = sortTasks(open.filter(t => !taskKey(t)));
  } else w.later = sortTasks(open.filter(t => taskKey(t) > end));
  w.count = days.reduce((n, d) => n + d.tasks.length, 0) + w.overdue.length + w.undated.length + w.later.length;
  return w;
}
export function weekStats(gp, start, withBacklog) {
  const end = addDays(start, 6), inW = gp.tasks.filter(t => { const k = t.done ? (t.date || t.doneAt) : taskKey(t); return k >= start && k <= end; });
  const extra = withBacklog ? gp.tasks.filter(t => !t.done && taskKey(t) && taskKey(t) < start) : [];
  const all = [...inW, ...extra], done = all.filter(t => t.done).length;
  return { total: all.length, done, pct: all.length ? Math.round((done / all.length) * 100) : 0 };
}
export function doneStats(gp, today) {
  const ws = weekStart(today), we = addDays(ws, 6), mp = today.slice(0, 7), yp = today.slice(0, 4);
  const d = gp.tasks.filter(t => t.done && isKey(t.doneAt));
  return {
    total: d.length, week: d.filter(t => t.doneAt >= ws && t.doneAt <= we).length,
    month: d.filter(t => t.doneAt.startsWith(mp)).length, year: d.filter(t => t.doneAt.startsWith(yp)).length
  };
}
export function weeklySeries(gp, today, n = 8) {
  const ws = weekStart(today);
  return Array.from({ length: n }, (_, i) => {
    const s = addDays(ws, (i - (n - 1)) * 7), e = addDays(s, 6);
    return { start: s, label: fmtShort(s), n: gp.tasks.filter(t => t.done && t.doneAt >= s && t.doneAt <= e).length };
  });
}
export function monthlySeries(gp, today, n = 6) {
  return Array.from({ length: n }, (_, i) => {
    const m = addMonths(today, i - (n - 1)), p = m.slice(0, 7);
    return { label: `${m.slice(5, 7)}/${m.slice(2, 4)}`, n: gp.tasks.filter(t => t.done && (t.doneAt || "").startsWith(p)).length };
  });
}
export function inDoneRange(range, t, today) {
  if (range === "all") return true;
  const k = t.doneAt; if (!isKey(k)) return false;
  if (range === "week") return k >= weekStart(today) && k <= addDays(weekStart(today), 6);
  if (range === "month") return k.startsWith(today.slice(0, 7));
  if (range === "3m") return k >= addMonths(today, -3);
  if (range === "year") return k.startsWith(today.slice(0, 4));
  return true;
}
export function planLabel(t) {
  const k = t.date || t.deadline || t.doneAt; if (!isKey(k)) return "—";
  const w = isoWeek(k); return `Tuần ${w.week} · ${k.slice(5, 7)}/${k.slice(0, 4)}`;
}
export function fmtMinutes(m) { m = Math.round(+m || 0); if (!m) return ""; return m >= 60 ? `${Math.floor(m / 60)}g${m % 60 ? pad2(m % 60) : ""}` : `${m} phút`; }

/** Chỉ mục theo ngày cho khoảng [from, to]: sự kiện phủ ngày, công việc theo ngày thực hiện, mốc deadline. */
export function buildIndex(gp, from, to) {
  const ev = {}, tk = {}, dl = {};
  gp.events.forEach(e => {
    if (!isKey(e.start) || !passesEvent(gp, e)) return;
    const end = isKey(e.end) && e.end >= e.start ? e.end : e.start;
    if (end < from || e.start > to) return;
    for (let k = e.start < from ? from : e.start, n = 0; k <= end && k <= to && n < 800; k = addDays(k, 1), n++) (ev[k] = ev[k] || []).push(e);
  });
  gp.tasks.forEach(t => {
    if (!passes(gp, t)) return;
    if (t.date && t.date >= from && t.date <= to) (tk[t.date] = tk[t.date] || []).push(t);
    if (t.deadline && t.deadline !== t.date && t.deadline >= from && t.deadline <= to && !t.done) (dl[t.deadline] = dl[t.deadline] || []).push(t);
  });
  Object.keys(tk).forEach(k => { tk[k] = sortTasks(tk[k]).sort((a, b) => a.done - b.done); });
  return { ev, tk, dl };
}
export function monthTaskStats(gp, year, month0) {
  const p = `${year}-${pad2(month0 + 1)}-`, ts = gp.tasks.filter(t => (t.date || "").startsWith(p));
  const done = ts.filter(t => t.done).length; return { total: ts.length, done, pct: ts.length ? Math.round((done / ts.length) * 100) : 0 };
}
export function goalProgress(gp, goalId) {
  const ts = gp.tasks.filter(t => t.goalId === goalId), done = ts.filter(t => t.done).length;
  return { total: ts.length, done, pct: ts.length ? Math.round((done / ts.length) * 100) : 0 };
}
export function reminders(gp, today) {
  const open = gp.tasks.filter(t => !t.done), soon = addDays(today, 2);
  const due = t => t.deadline || t.date;
  return {
    overdue: sortTasks(open.filter(t => isOverdue(t, today))),
    today: sortTasks(open.filter(t => (t.deadline === today || (!t.deadline && t.date === today)) && !isOverdue(t, today))),
    soon: sortTasks(open.filter(t => due(t) > today && due(t) <= soon))
  };
}
