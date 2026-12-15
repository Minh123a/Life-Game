export const SLOTS = [
  { id: "morning", label: "Sáng", icon: "🌅" },
  { id: "afternoon", label: "Chiều", icon: "☀️" },
  { id: "evening", label: "Tối", icon: "🌙" }
];

export const WEEKDAYS = ["Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7", "Chủ nhật"];

export const DEFAULT_ANCHOR = { year: 2026, month: 11 }; // Tháng 12/2026 (0-indexed: 11)

export function pad2(n) {
  return String(n).padStart(2, "0");
}

export function toDateKey(year, month0, day) {
  return `${year}-${pad2(month0 + 1)}-${pad2(day)}`;
}

export function todayKey() {
  const now = new Date();
  return toDateKey(now.getFullYear(), now.getMonth(), now.getDate());
}

export function shiftMonth(year, month0, delta) {
  const total = year * 12 + month0 + delta;
  const y = Math.floor(total / 12);
  const m = ((total % 12) + 12) % 12;
  return { year: y, month: m };
}

export function monthLabel(year, month0) {
  return `Tháng ${pad2(month0 + 1)}/${year}`;
}

export function formatShortDate(dateStr) {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr || "";
  const [y, m, d] = dateStr.split("-");
  return `${d}/${m}/${y}`;
}

export function buildMonthWeeks(year, month0) {
  const firstOfMonth = new Date(year, month0, 1);
  const lastOfMonth = new Date(year, month0 + 1, 0);

  const startOffset = (firstOfMonth.getDay() + 6) % 7;
  const gridStart = new Date(year, month0, 1 - startOffset);

  const endOffset = (7 - ((lastOfMonth.getDay() + 6) % 7 + 1));
  const gridEnd = new Date(year, month0 + 1, lastOfMonth.getDate() + endOffset);

  const weeks = [];
  const cur = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate());
  let wIdx = 0;

  while (cur <= gridEnd) {
    const days = [];
    for (let i = 0; i < 7; i++) {
      const y = cur.getFullYear();
      const m = cur.getMonth();
      const d = cur.getDate();
      days.push({
        key: toDateKey(y, m, d),
        day: d,
        month: m,
        year: y,
        inMonth: y === year && m === month0,
        weekdayIndex: i
      });
      cur.setDate(cur.getDate() + 1);
    }
    const firstD = days[0];
    const lastD = days[6];
    weeks.push({
      index: wIdx++,
      label: `Tuần ${wIdx}`,
      rangeText: `${pad2(firstD.day)}/${pad2(firstD.month + 1)} – ${pad2(lastD.day)}/${pad2(lastD.month + 1)}`,
      days
    });
  }
  return weeks;
}

export function defaultGoals() {
  return {
    goals: [],
    days: {},
    ui: {
      anchorYear: DEFAULT_ANCHOR.year,
      anchorMonth: DEFAULT_ANCHOR.month,
      activeMonthOffset: 0,
      selectedDate: "2026-12-15",
      weekIndex: 0,
      filterGoalId: "all",
      viewMode: "planner",
      editingTask: null
    }
  };
}

export function ensurePlanner(stateObj) {
  const def = defaultGoals();
  if (!stateObj || typeof stateObj !== "object") return def;
  if (!stateObj.goalsPlanner || typeof stateObj.goalsPlanner !== "object") {
    stateObj.goalsPlanner = def;
    return stateObj.goalsPlanner;
  }
  const gp = stateObj.goalsPlanner;
  if (!Array.isArray(gp.goals)) gp.goals = [];
  if (!gp.days || typeof gp.days !== "object") gp.days = {};
  gp.ui = { ...def.ui, ...(gp.ui && typeof gp.ui === "object" ? gp.ui : {}) };
  return gp;
}

export function ensureDayRecord(planner, dateKey) {
  if (!planner.days[dateKey]) {
    planner.days[dateKey] = {
      morning: { tasks: [], note: "" },
      afternoon: { tasks: [], note: "" },
      evening: { tasks: [], note: "" }
    };
  }
  SLOTS.forEach(s => {
    if (!planner.days[dateKey][s.id]) {
      planner.days[dateKey][s.id] = { tasks: [], note: "" };
    } else {
      if (!Array.isArray(planner.days[dateKey][s.id].tasks)) planner.days[dateKey][s.id].tasks = [];
      if (typeof planner.days[dateKey][s.id].note !== "string") planner.days[dateKey][s.id].note = "";
    }
  });
  return planner.days[dateKey];
}

export function getDayTasks(planner, dateKey, filterGoalId = "all") {
  const rec = planner.days?.[dateKey];
  if (!rec) return [];
  const all = [];
  SLOTS.forEach(s => {
    (rec[s.id]?.tasks || []).forEach(t => {
      if (filterGoalId === "all" || t.goalId === filterGoalId) {
        all.push({ ...t, slotId: s.id, dateKey });
      }
    });
  });
  return all;
}

export function calcStats(tasks) {
  const total = tasks.length;
  const done = tasks.filter(t => t.done).length;
  const pct = total ? Math.round((done / total) * 100) : 0;
  return { total, done, pct };
}

export function getGoalProgress(planner, goalId) {
  const tasks = [];
  Object.entries(planner.days || {}).forEach(([dk, rec]) => {
    SLOTS.forEach(s => {
      (rec?.[s.id]?.tasks || []).forEach(t => {
        if (t.goalId === goalId) tasks.push({ ...t, dateKey: dk });
      });
    });
  });
  return calcStats(tasks);
}

export function getMonthTasks(planner, year, month0, filterGoalId = "all") {
  const prefix = `${year}-${pad2(month0 + 1)}-`;
  const list = [];
  Object.entries(planner.days || {}).forEach(([dk, rec]) => {
    if (!dk.startsWith(prefix)) return;
    SLOTS.forEach(s => {
      (rec?.[s.id]?.tasks || []).forEach(t => {
        if (filterGoalId === "all" || t.goalId === filterGoalId) {
          list.push(t);
        }
      });
    });
  });
  return list;
}

export function getWeekTasks(planner, weekDays, filterGoalId = "all") {
  const list = [];
  (weekDays || []).forEach(d => {
    list.push(...getDayTasks(planner, d.key, filterGoalId));
  });
  return list;
}
