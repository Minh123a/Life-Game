import { state, gain } from "../store.js";
import { buildMonthWeeks, ensureDayRecord, ensurePlanner, shiftMonth, SLOTS } from "./goalsData.js";

function val(id) {
  const el = document.getElementById(id);
  return el ? el.value.trim() : "";
}

function forceRefreshPlannerUI() {
  try {
    if (typeof window !== "undefined") {
      if (typeof window.render === "function") {
        window.render();
        return;
      }
      if (typeof window.renderApp === "function") {
        window.renderApp();
        return;
      }
      const host = document.getElementById("gp-day-modal")?.parentElement;
      if (host && typeof window.renderGoalsPlanner === "function") {
        host.outerHTML = window.renderGoalsPlanner();
      } else {
        const modalEl = document.getElementById("gp-day-modal");
        if (modalEl) modalEl.remove();
      }
    }
  } catch (_) {}
}

function syncWeekForDate(planner, dateStr) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return;
  const [y, m] = dateStr.split("-").map(Number);
  const m0 = m - 1;
  const anchor = { year: planner.ui.anchorYear, month: planner.ui.anchorMonth };
  for (let offset = 0; offset < 3; offset++) {
    const curM = shiftMonth(anchor.year, anchor.month, offset);
    if (curM.year === y && curM.month === m0) {
      planner.ui.activeMonthOffset = offset;
      const weeks = buildMonthWeeks(y, m0);
      const foundIdx = weeks.findIndex(w => w.days.some(d => d.key === dateStr));
      if (foundIdx >= 0) planner.ui.weekIndex = foundIdx;
      return;
    }
  }
  planner.ui.anchorYear = y;
  planner.ui.anchorMonth = m0;
  planner.ui.activeMonthOffset = 0;
  const weeks = buildMonthWeeks(y, m0);
  const foundIdx = weeks.findIndex(w => w.days.some(d => d.key === dateStr));
  planner.ui.weekIndex = foundIdx >= 0 ? foundIdx : 0;
}

function syncSlotTasksFromText(slotRec, rawText, defaultGoalId = "") {
  const lines = String(rawText || "")
    .split(/\n|;/)
    .map(s => s.trim())
    .filter(Boolean);
  const prevTasks = Array.isArray(slotRec.tasks) ? slotRec.tasks : [];
  slotRec.tasks = lines.map((line, idx) => {
    const cleanTitle = line.replace(/^✓\s*/, "").trim() || line;
    const prev = prevTasks[idx];
    return {
      id: prev?.id || ("t_" + Date.now().toString(36) + "_" + idx + "_" + Math.random().toString(36).slice(2, 5)),
      title: cleanTitle,
      goalId: prev?.goalId ?? defaultGoalId ?? "",
      done: prev ? !!prev.done : line.startsWith("✓")
    };
  });
}

export function goalsAction(a, el) {
  if (!a || !a.startsWith("gp")) return false;
  const gp = ensurePlanner(state);

  if (a === "gpMode") {
    gp.ui.viewMode = el?.dataset?.mode === "classic" ? "classic" : "planner";
    gp.ui.dayModalOpen = false;
    return true;
  }

  if (a === "gpPrevMonth") {
    const next = shiftMonth(gp.ui.anchorYear, gp.ui.anchorMonth, -1);
    gp.ui.anchorYear = next.year;
    gp.ui.anchorMonth = next.month;
    gp.ui.weekIndex = 0;
    return true;
  }

  if (a === "gpNextMonth") {
    const next = shiftMonth(gp.ui.anchorYear, gp.ui.anchorMonth, 1);
    gp.ui.anchorYear = next.year;
    gp.ui.anchorMonth = next.month;
    gp.ui.weekIndex = 0;
    return true;
  }

  if (a === "gpPrev3M") {
    const next = shiftMonth(gp.ui.anchorYear, gp.ui.anchorMonth, -3);
    gp.ui.anchorYear = next.year;
    gp.ui.anchorMonth = next.month;
    gp.ui.weekIndex = 0;
    return true;
  }

  if (a === "gpNext3M") {
    const next = shiftMonth(gp.ui.anchorYear, gp.ui.anchorMonth, 3);
    gp.ui.anchorYear = next.year;
    gp.ui.anchorMonth = next.month;
    gp.ui.weekIndex = 0;
    return true;
  }

  if (a === "gpReset3M") {
    gp.ui.anchorYear = 2026;
    gp.ui.anchorMonth = 11;
    gp.ui.activeMonthOffset = 0;
    gp.ui.selectedDate = "2026-12-15";
    gp.ui.modalDate = "2026-12-15";
    gp.ui.dayModalOpen = false;
    syncWeekForDate(gp, gp.ui.selectedDate);
    return true;
  }

  if (a === "gpPickDay") {
    const dk = el?.dataset?.d;
    if (!dk) return false;
    gp.ui.selectedDate = dk;
    gp.ui.modalDate = dk;
    gp.ui.dayModalOpen = true;
    gp.ui.editingTask = null;
    syncWeekForDate(gp, dk);
    return true;
  }

  if (a === "gpCloseDayModal") {
    gp.ui.dayModalOpen = false;
    const modalEl = document.getElementById("gp-day-modal");
    if (modalEl) modalEl.remove();
    forceRefreshPlannerUI();
    return true;
  }

  if (a === "gpSelectDayStatus") {
    const st = el?.dataset?.st || "";
    const dk = gp.ui.modalDate || gp.ui.selectedDate;
    if (!dk) return false;
    const rec = ensureDayRecord(gp, dk);
    rec.status = rec.status === st ? "" : st;
    return true;
  }

  if (a === "gpSaveDayModal") {
    const dk = gp.ui.modalDate || gp.ui.selectedDate;
    if (!dk) return false;
    const rec = ensureDayRecord(gp, dk);

    const activeBtn = document.querySelector("#gp-day-modal [data-a='gpSelectDayStatus'].is-active");
    if (activeBtn) {
      rec.status = activeBtn.dataset.st || "";
    }

    const defaultGoal = gp.ui.filterGoalId && gp.ui.filterGoalId !== "all" ? gp.ui.filterGoalId : "";
    SLOTS.forEach(s => {
      const ta = document.getElementById(`gp-m-${s.id}`);
      if (ta) {
        syncSlotTasksFromText(rec[s.id], ta.value, defaultGoal);
      }
    });

    const extraEl = document.getElementById("gp-m-extra");
    if (extraEl) {
      rec.extraNote = extraEl.value.trim();
    }

    gp.ui.selectedDate = dk;
    gp.ui.dayModalOpen = false;
    const modalEl = document.getElementById("gp-day-modal");
    if (modalEl) modalEl.remove();
    forceRefreshPlannerUI();
    return true;
  }

  if (a === "gpClearDayData") {
    const dk = gp.ui.modalDate || gp.ui.selectedDate;
    if (!dk) return false;
    if (!confirm(`Xóa toàn bộ trạng thái, công việc Sáng/Chiều/Tối và ghi chú của ngày ${dk}?`)) return false;
    if (gp.days && gp.days[dk]) {
      delete gp.days[dk];
    }
    gp.ui.dayModalOpen = false;
    const modalEl = document.getElementById("gp-day-modal");
    if (modalEl) modalEl.remove();
    forceRefreshPlannerUI();
    return true;
  }

  if (a === "gpFilterGoal") {
    gp.ui.filterGoalId = el?.dataset?.g || "all";
    return true;
  }

  if (a === "gpAddGoal") {
    const title = val("gp-goal-title");
    if (!title) return false;
    const deadline = val("gp-goal-dl");
    const color = val("gp-goal-color") || "#f59e0b";
    gp.goals.push({
      id: "g_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 6),
      title,
      deadline,
      color,
      done: false
    });
    return true;
  }

  if (a === "gpToggleGoal") {
    const g = gp.goals.find(x => x.id === el?.dataset?.id);
    if (!g) return false;
    g.done = !g.done;
    return true;
  }

  if (a === "gpDelGoal") {
    if (!confirm("Xóa Goal lớn này? Các công việc liên kết sẽ được chuyển về Không gắn Goal.")) return false;
    const id = el?.dataset?.id;
    gp.goals = gp.goals.filter(x => x.id !== id);
    if (gp.ui.filterGoalId === id) gp.ui.filterGoalId = "all";
    Object.values(gp.days || {}).forEach(rec => {
      SLOTS.forEach(s => {
        (rec[s.id]?.tasks || []).forEach(t => {
          if (t.goalId === id) t.goalId = "";
        });
      });
    });
    return true;
  }

  if (a === "gpToggleTask") {
    const dk = el?.dataset?.d;
    const slotId = el?.dataset?.s;
    const taskId = el?.dataset?.id;
    const rec = gp.days?.[dk]?.[slotId];
    if (!rec) return false;
    const t = rec.tasks.find(x => x.id === taskId);
    if (!t) return false;
    t.done = !t.done;
    gain("goals", t.done ? 10 : -10, `Planner (${dk}): ${t.title}`);
    return true;
  }

  return false;
}
