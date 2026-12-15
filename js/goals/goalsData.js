export const SLOTS = [
  { id: "morning", label: "Sáng", icon: "🌅" },
  { id: "afternoon", label: "Chiều", icon: "☀️" },
  { id: "evening", label: "Tối", icon: "🌙" }
];

export const WEEKDAYS = ["Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7", "Chủ nhật"];

export const DAY_STATUSES = [
  { id: "work", label: "Đi làm", icon: "🔵", color: "#3b82f6" },
  { id: "leave", label: "Nghỉ phép", icon: "🟠", color: "#f97316" },
  { id: "holiday", label: "Nghỉ lễ", icon: "🔴", color: "#ef4444" }
];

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

function makeDayObj(year, month0, day, targetYear, targetMonth0, weekdayIndex) {
  const dObj = new Date(year, month0, day);
  const y = dObj.getFullYear();
  const m = dObj.getMonth();
  const d = dObj.getDate();
  return {
    key: toDateKey(y, m, d),
    day: d,
    month: m,
    year: y,
    inMonth: y === targetYear && m === targetMonth0,
    weekdayIndex,
    overflowDays: []
  };
}

/**
 * Lịch tháng tối đa 5 hàng x 7 cột (Thứ 2 -> Chủ nhật),
 * đảm bảo không bỏ sót ngày nào của tháng (28, 29, 30, 31 ngày).
 * Nếu cần > 35 ô, các ngày dư cuối tháng được gộp gọn vào ô cuối hàng 5.
 */
export function buildMonthWeeks(year, month0) {
  const firstOfMonth = new Date(year, month0, 1);
  const lastOfMonth = new Date(year, month0 + 1, 0);
  const daysInMonth = lastOfMonth.getDate();

  const startOffset = (firstOfMonth.getDay() + 6) % 7; // 0 = T2 .. 6 = CN
  const totalCellsNeeded = startOffset + daysInMonth;

  const gridStart = new Date(year, month0, 1 - startOffset);
  const cur = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate());
  const cells = [];

  for (let idx = 0; idx < 35; idx++) {
    cells.push(makeDayObj(cur.getFullYear(), cur.getMonth(), cur.getDate(), year, month0, idx % 7));
    cur.setDate(cur.getDate() + 1);
  }

  if (totalCellsNeeded > 35) {
    const lastCell = cells[34];
    for (let extraIdx = 35; extraIdx < totalCellsNeeded; extraIdx++) {
      const extraObj = makeDayObj(cur.getFullYear(), cur.getMonth(), cur.getDate(), year, month0, 6);
      lastCell.overflowDays.push(extraObj);
      cur.setDate(cur.getDate() + 1);
    }
  }

  const weeks = [];
  for (let w = 0; w < 5; w++) {
    const days = cells.slice(w * 7, (w + 1) * 7);
    const firstD = days[0];
    const lastD = days[6];
    const lastOverflow = lastD.overflowDays?.length ? lastD.overflowDays[lastD.overflowDays.length - 1] : null;
    const endDay = lastOverflow ? lastOverflow.day : lastD.day;
    const endMonth = lastOverflow ? lastOverflow.month : lastD.month;
    weeks.push({
      index: w,
      label: `Tuần ${w + 1}`,
      rangeText: `${pad2(firstD.day)}/${pad2(firstD.month + 1)} – ${pad2(endDay)}/${pad2(endMonth + 1)}`,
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
      editingTask: null,
      dayModalOpen: false,
      modalDate: "2026-12-15"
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
      status: "",
      extraNote: "",
      morning: { tasks: [], note: "" },
      afternoon: { tasks: [], note: "" },
      evening: { tasks: [], note: "" }
    };
  }
  const rec = planner.days[dateKey];
  if (typeof rec.status !== "string") rec.status = "";
  if (typeof rec.extraNote !== "string") rec.extraNote = "";
  SLOTS.forEach(s => {
    if (!rec[s.id]) {
      rec[s.id] = { tasks: [], note: "" };
    } else {
      if (!Array.isArray(rec[s.id].tasks)) rec[s.id].tasks = [];
      if (typeof rec[s.id].note !== "string") rec[s.id].note = "";
    }
  });
  return rec;
}

export function getDayStatusInfo(statusId) {
  return DAY_STATUSES.find(st => st.id === statusId) || null;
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

export function getSlotSummaryText(planner, dateKey, slotId, filterGoalId = "all") {
  const slotRec = planner.days?.[dateKey]?.[slotId];
  if (!slotRec) return "";
  const filteredTasks = (slotRec.tasks || []).filter(t => filterGoalId === "all" || t.goalId === filterGoalId);
  const taskTitles = filteredTasks.map(t => (t.done ? `✓ ${t.title}` : t.title));
  if (slotRec.note && slotRec.note.trim()) {
    taskTitles.push(slotRec.note.trim());
  }
  return taskTitles.join(" · ");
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

export function getMonthStatusCounts(planner, year, month0) {
  const prefix = `${year}-${pad2(month0 + 1)}-`;
  let work = 0, leave = 0, holiday = 0;
  Object.entries(planner.days || {}).forEach(([dk, rec]) => {
    if (!dk.startsWith(prefix)) return;
    if (rec?.status === "work") work++;
    else if (rec?.status === "leave") leave++;
    else if (rec?.status === "holiday") holiday++;
  });
  return { work, leave, holiday };
}

export function getThreeMonthSummary(planner, anchorYear, anchorMonth, filterGoalId = "all") {
  let work = 0, leave = 0, holiday = 0;
  const allTasks = [];
  for (let off = 0; off < 3; off++) {
    const mInfo = shiftMonth(anchorYear, anchorMonth, off);
    const sc = getMonthStatusCounts(planner, mInfo.year, mInfo.month);
    work += sc.work;
    leave += sc.leave;
    holiday += sc.holiday;
    allTasks.push(...getMonthTasks(planner, mInfo.year, mInfo.month, filterGoalId));
  }
  const taskStats = calcStats(allTasks);
  return {
    work,
    leave,
    holiday,
    totalTasks: taskStats.total,
    doneTasks: taskStats.done,
    completionRate: taskStats.pct
  };
}

export function getWeekTasks(planner, weekDays, filterGoalId = "all") {
  const list = [];
  (weekDays || []).forEach(d => {
    list.push(...getDayTasks(planner, d.key, filterGoalId));
  });
  return list;
}
