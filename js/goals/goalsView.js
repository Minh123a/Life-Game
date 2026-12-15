import { state } from "../store.js";
import { esc } from "../views.js";
import {
  SLOTS,
  WEEKDAYS,
  buildMonthWeeks,
  calcStats,
  formatShortDate,
  getDayTasks,
  getGoalProgress,
  getMonthTasks,
  getWeekTasks,
  monthLabel,
  shiftMonth,
  todayKey
} from "./goalsData.js";

const gpStyles = `
<style id="gp-apple-style">
  .gp-wrap{display:flex;flex-direction:column;gap:16px;margin-top:12px}
  .gp-headbar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px}
  .gp-seg{display:inline-flex;background:rgba(255,255,255,.04);border:1px solid var(--line);border-radius:12px;padding:3px;gap:2px}
  .gp-seg button{border:0;background:transparent;color:var(--mute);padding:6px 12px;border-radius:9px;font-size:12.5px;cursor:pointer;transition:all .18s ease}
  .gp-seg button.on{background:var(--gold);color:#121316;font-weight:600;box-shadow:0 2px 8px rgba(0,0,0,.22)}
  .gp-card{background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:16px;transition:transform .2s ease,border-color .2s ease,box-shadow .2s ease}
  .gp-3m-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin-top:12px}
  @media (max-width:1024px){.gp-3m-grid{grid-template-columns:1fr}}
  .gp-mcard{background:rgba(255,255,255,.02);border:1px solid var(--line);border-radius:14px;padding:12px;transition:border-color .2s ease,transform .2s ease}
  .gp-mcard:hover{border-color:rgba(255,255,255,.22)}
  .gp-mcard-top{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:8px}
  .gp-mcard-top b{font-size:14px}
  .gp-cal-dow,.gp-cal-days{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;text-align:center}
  .gp-cal-dow span{font-size:11px;color:var(--mute);padding:4px 0;font-weight:600}
  .gp-daybtn{position:relative;border:1px solid transparent;background:rgba(255,255,255,.03);color:var(--ink);border-radius:10px;min-height:40px;padding:4px 2px;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;font-size:12px;transition:all .16s ease}
  .gp-daybtn:hover{background:rgba(255,255,255,.09);transform:translateY(-1px)}
  .gp-daybtn.out{opacity:.36}
  .gp-daybtn.today{border-color:var(--gold);box-shadow:inset 0 0 0 1px var(--gold)}
  .gp-daybtn.sel{background:color-mix(in srgb,var(--gold) 22%,transparent);border-color:var(--gold2);font-weight:700}
  .gp-daybtn.has-plan.all-done{background:color-mix(in srgb,#22c55e 16%,transparent);border-color:rgba(34,197,94,.45)}
  .gp-dots{display:flex;gap:3px;height:5px;align-items:center}
  .gp-dot{width:5px;height:5px;border-radius:999px;background:var(--gold2)}
  .gp-dot.done{background:#22c55e}
  .gp-pbar{height:6px;background:rgba(255,255,255,.08);border-radius:999px;overflow:hidden;margin-top:6px}
  .gp-pbar>i{display:block;height:100%;background:linear-gradient(90deg,var(--gold),var(--gold2));border-radius:999px;transition:width .28s ease}
  .gp-pbar.ok>i{background:linear-gradient(90deg,#16a34a,#22c55e)}
  .gp-goals-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:10px;margin-top:12px}
  .gp-gitem{border:1px solid var(--line);border-radius:12px;padding:11px 12px;background:rgba(255,255,255,.02);display:flex;flex-direction:column;gap:6px;transition:border-color .18s ease}
  .gp-gitem.active-f{border-color:var(--gold2)}
  .gp-wk-scroll{overflow-x:auto;padding-bottom:6px;margin-top:12px}
  .gp-wk-grid{display:grid;grid-template-columns:repeat(7,minmax(175px,1fr));gap:10px;min-width:1180px}
  .gp-dcol{border:1px solid var(--line);border-radius:14px;padding:10px;background:rgba(255,255,255,.02);display:flex;flex-direction:column;gap:8px;transition:border-color .2s ease}
  .gp-dcol.is-sel{border-color:var(--gold2);box-shadow:0 0 0 1px color-mix(in srgb,var(--gold2) 45%,transparent)}
  .gp-dcol.is-today{background:color-mix(in srgb,var(--gold) 6%,transparent)}
  .gp-dcol-h{display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid var(--line);padding-bottom:6px}
  .gp-slot{border:1px solid rgba(255,255,255,.07);border-radius:10px;padding:8px;background:rgba(0,0,0,.14);display:flex;flex-direction:column;gap:6px}
  .gp-slot-title{font-size:11.5px;font-weight:600;color:var(--gold2);display:flex;justify-content:space-between;align-items:center}
  .gp-task{display:flex;align-items:flex-start;justify-content:space-between;gap:6px;font-size:12px;padding:4px 6px;border-radius:8px;background:rgba(255,255,255,.03)}
  .gp-task label{display:flex;align-items:flex-start;gap:6px;cursor:pointer;flex:1;word-break:break-word}
  .gp-task .done{text-decoration:line-through;opacity:.55}
  .gp-gtag{display:inline-block;font-size:10.5px;padding:1px 6px;border-radius:999px;border:1px solid var(--line);margin-top:2px}
  .gp-mini-acts{display:flex;gap:4px;flex-shrink:0}
  .gp-mini-btn{border:0;background:transparent;color:var(--mute);cursor:pointer;font-size:11px;padding:1px 4px;border-radius:6px}
  .gp-mini-btn:hover{color:var(--ink);background:rgba(255,255,255,.08)}
  .gp-add-row{display:flex;flex-direction:column;gap:5px;margin-top:2px}
  .gp-add-row .in,.gp-add-row .btn{font-size:11.5px;padding:5px 8px}
  .gp-note-box{margin-top:2px}
  .gp-note-box textarea{width:100%;min-height:42px;resize:vertical;font-size:11.5px;padding:6px 8px;border-radius:8px;border:1px solid var(--line);background:rgba(255,255,255,.03);color:var(--ink)}
  .gp-edit-bar{border:1px solid var(--gold2);background:color-mix(in srgb,var(--gold) 10%,var(--panel));border-radius:12px;padding:10px 12px;display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:10px}
</style>
`;

function goalMap(goals) {
  const map = {};
  (goals || []).forEach(g => { map[g.id] = g; });
  return map;
}

function renderThreeMonthOverview(gp, filterGoalId) {
  const realToday = todayKey();
  const months = [0, 1, 2].map(off => {
    const mInfo = shiftMonth(gp.ui.anchorYear, gp.ui.anchorMonth, off);
    const weeks = buildMonthWeeks(mInfo.year, mInfo.month);
    const mTasks = getMonthTasks(gp, mInfo.year, mInfo.month, filterGoalId);
    const stats = calcStats(mTasks);
    return { ...mInfo, offset: off, weeks, stats };
  });

  const rangeTitle = `${monthLabel(months[0].year, months[0].month)} — ${monthLabel(months[2].year, months[2].month)}`;

  return `
  <section class="gp-card" aria-label="Lịch tổng quan 3 tháng">
    <div class="gp-headbar">
      <div>
        <h3 style="margin:0">🗓️ Lịch tổng quan 3 tháng</h3>
        <div class="mute" style="font-size:12.5px;margin-top:2px">Đang xem: <b style="color:var(--gold2)">${esc(rangeTitle)}</b> · Click ngày để chuyển đến kế hoạch chi tiết</div>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:6px">
        <button class="btn" data-a="gpPrev3M">« 3 tháng</button>
        <button class="btn" data-a="gpPrevMonth">‹ Tháng</button>
        <button class="btn" data-a="gpReset3M">12/2026 – 02/2027</button>
        <button class="btn" data-a="gpNextMonth">Tháng ›</button>
        <button class="btn" data-a="gpNext3M">3 tháng »</button>
      </div>
    </div>

    <div class="gp-3m-grid">
      ${months.map(m => {
        const allDays = m.weeks.flatMap(w => w.days);
        return `
        <div class="gp-mcard">
          <div class="gp-mcard-top">
            <b>${esc(monthLabel(m.year, m.month))}</b>
            <span class="mute" style="font-size:12px">${m.stats.done}/${m.stats.total} việc (${m.stats.pct}%)</span>
          </div>
          <div class="gp-pbar ${m.stats.total > 0 && m.stats.pct === 100 ? "ok" : ""}"><i style="width:${m.stats.pct}%"></i></div>
          <div class="gp-cal-dow" style="margin-top:8px">
            ${WEEKDAYS.map(w => `<span>${w === "Chủ nhật" ? "CN" : w.replace("Thứ ", "T")}</span>`).join("")}
          </div>
          <div class="gp-cal-days" style="margin-top:4px">
            ${allDays.map(d => {
              const dTasks = getDayTasks(gp, d.key, filterGoalId);
              const hasPlan = dTasks.length > 0;
              const allDone = hasPlan && dTasks.every(t => t.done);
              const isToday = d.key === realToday;
              const isSel = d.key === gp.ui.selectedDate;
              const cls = [
                "gp-daybtn",
                d.inMonth ? "" : "out",
                isToday ? "today" : "",
                isSel ? "sel" : "",
                hasPlan ? "has-plan" : "",
                allDone ? "all-done" : ""
              ].filter(Boolean).join(" ");

              const dots = dTasks.slice(0, 3).map(t => `<span class="gp-dot ${t.done ? "done" : ""}"></span>`).join("");
              return `
              <button type="button" class="${cls}" data-a="gpPickDay" data-d="${d.key}" title="${formatShortDate(d.key)}: ${dTasks.filter(x => x.done).length}/${dTasks.length} việc">
                <span>${d.day}</span>
                <span class="gp-dots">${dots}</span>
              </button>`;
            }).join("")}
          </div>
        </div>`;
      }).join("")}
    </div>

    <div class="mute" style="display:flex;flex-wrap:wrap;gap:14px;font-size:11.5px;margin-top:10px">
      <span><span class="gp-dot" style="display:inline-block;vertical-align:middle"></span> Có công việc</span>
      <span><span class="gp-dot done" style="display:inline-block;vertical-align:middle"></span> Hoàn thành công việc</span>
      <span>Viền vàng: Ngày hiện tại (${formatShortDate(realToday)}) hoặc ngày đang chọn</span>
    </div>
  </section>`;
}

function renderGoalsLinker(gp, filterGoalId) {
  const gMap = goalMap(gp.goals);
  const allMonthUnion = [0, 1, 2].flatMap(off => {
    const mInfo = shiftMonth(gp.ui.anchorYear, gp.ui.anchorMonth, off);
    return getMonthTasks(gp, mInfo.year, mInfo.month, "all");
  });
  const overall = calcStats(allMonthUnion);

  return `
  <section class="gp-card" aria-label="Liên kết Goals lớn và theo dõi tiến độ">
    <div class="gp-headbar">
      <div>
        <h3 style="margin:0">🎯 Liên kết Goal lớn &amp; Theo dõi tiến độ</h3>
        <div class="mute" style="font-size:12.5px;margin-top:2px">Tổng tiến độ 3 tháng đang hiển thị: <b>${overall.done}/${overall.total} việc (${overall.pct}%)</b></div>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center">
        <button class="btn ${filterGoalId === "all" ? "on" : ""}" data-a="gpFilterGoal" data-g="all">Tất cả Goal</button>
        ${(gp.goals || []).map(g => `<button class="btn ${filterGoalId === g.id ? "on" : ""}" data-a="gpFilterGoal" data-g="${esc(g.id)}">${esc(g.title)}</button>`).join("")}
      </div>
    </div>

    <div class="form" style="margin-top:12px">
      <input id="gp-goal-title" class="in" placeholder="Tên Goal lớn (vd: Hoàn thành bản vẽ &amp; hồ sơ nghiệm thu)..." />
      <input id="gp-goal-dl" class="in" type="date" style="max-width:165px" title="Hạn mục tiêu" />
      <input id="gp-goal-color" type="color" value="#f59e0b" title="Màu nhận diện Goal" style="height:36px;width:44px;border:1px solid var(--line);border-radius:8px;background:transparent;cursor:pointer" />
      <button class="btn pri" data-a="gpAddGoal">+ Thêm Goal</button>
    </div>

    ${(gp.goals || []).length === 0
      ? `<p class="mute" style="margin-top:10px;font-size:13px">Chưa có Goal lớn nào. Tạo Goal ở trên để gắn trực tiếp vào từng công việc Sáng / Chiều / Tối.</p>`
      : `<div class="gp-goals-grid">
          ${gp.goals.map(g => {
            const p = getGoalProgress(gp, g.id);
            const activeF = filterGoalId === g.id;
            return `
            <div class="gp-gitem ${activeF ? "active-f" : ""}">
              <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px">
                <label style="display:flex;align-items:center;gap:6px;cursor:pointer;font-weight:600;font-size:13.5px">
                  <input type="checkbox" ${g.done ? "checked" : ""} data-a="gpToggleGoal" data-id="${esc(g.id)}" />
                  <span style="width:9px;height:9px;border-radius:999px;background:${esc(g.color || "#f59e0b")};display:inline-block;flex-shrink:0"></span>
                  <span class="${g.done ? "done" : ""}">${esc(g.title)}</span>
                </label>
                <span class="x" data-a="gpDelGoal" data-id="${esc(g.id)}">xóa</span>
              </div>
              <div style="display:flex;justify-content:space-between;font-size:11.5px" class="mute">
                <span>${g.deadline ? `Hạn: ${formatShortDate(g.deadline)}` : "Không đặt hạn"}</span>
                <b>${p.done}/${p.total} (${p.pct}%)</b>
              </div>
              <div class="gp-pbar ${p.total > 0 && p.pct === 100 ? "ok" : ""}"><i style="width:${p.pct}%"></i></div>
            </div>`;
          }).join("")}
        </div>`
    }
    ${filterGoalId !== "all" && gMap[filterGoalId]
      ? `<div class="mute" style="font-size:12px;margin-top:10px">Đang lọc theo Goal: <b style="color:var(--gold2)">${esc(gMap[filterGoalId].title)}</b></div>`
      : ""
    }
  </section>`;
}

function renderWeeklyDetail(gp, filterGoalId) {
  const realToday = todayKey();
  const off = [0, 1, 2].includes(gp.ui.activeMonthOffset) ? gp.ui.activeMonthOffset : 0;
  const activeM = shiftMonth(gp.ui.anchorYear, gp.ui.anchorMonth, off);
  const weeks = buildMonthWeeks(activeM.year, activeM.month);
  const wIdx = Math.min(Math.max(0, gp.ui.weekIndex || 0), Math.max(0, weeks.length - 1));
  const curWeek = weeks[wIdx];
  const weekStats = calcStats(getWeekTasks(gp, curWeek?.days || [], filterGoalId));
  const monthStats = calcStats(getMonthTasks(gp, activeM.year, activeM.month, filterGoalId));
  const gMap = goalMap(gp.goals);
  const ed = gp.ui.editingTask;

  return `
  <section id="gp-detail-section" class="gp-card" aria-label="Kế hoạch chi tiết theo tuần">
    <div class="gp-headbar">
      <div>
        <h3 style="margin:0">📋 Kế hoạch chi tiết — ${esc(monthLabel(activeM.year, activeM.month))}</h3>
        <div class="mute" style="font-size:12.5px;margin-top:2px">
          Tiến độ tháng: <b>${monthStats.done}/${monthStats.total} (${monthStats.pct}%)</b> ·
          Tiến độ ${esc(curWeek?.label || "")}: <b>${weekStats.done}/${weekStats.total} (${weekStats.pct}%)</b> ·
          Ngày đang chọn: <b style="color:var(--gold2)">${formatShortDate(gp.ui.selectedDate)}</b>
        </div>
      </div>

      <div style="display:flex;flex-wrap:wrap;gap:6px">
        ${[0, 1, 2].map(i => {
          const mInfo = shiftMonth(gp.ui.anchorYear, gp.ui.anchorMonth, i);
          return `<button class="btn ${off === i ? "on" : ""}" data-a="gpSetMonthTab" data-off="${i}">${esc(monthLabel(mInfo.year, mInfo.month))}</button>`;
        }).join("")}
      </div>
    </div>

    <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:10px">
      ${weeks.map(w => `
        <button class="btn ${w.index === wIdx ? "on" : ""}" data-a="gpSetWeek" data-w="${w.index}">
          ${esc(w.label)} <span class="mute">(${esc(w.rangeText)})</span>
        </button>
      `).join("")}
    </div>

    <div class="gp-pbar ${weekStats.total > 0 && weekStats.pct === 100 ? "ok" : ""}" style="margin-top:10px">
      <i style="width:${weekStats.pct}%"></i>
    </div>

    ${ed ? `
      <div class="gp-edit-bar" style="margin-top:12px">
        <b style="font-size:12.5px;color:var(--gold2)">Sửa việc (${formatShortDate(ed.dateKey)}):</b>
        <input id="gp-edit-title" class="in" style="flex:1;min-width:180px" value="${esc(ed.title)}" />
        <select id="gp-edit-goal" class="in" style="max-width:200px">
          <option value="">-- Không gắn Goal --</option>
          ${(gp.goals || []).map(g => `<option value="${esc(g.id)}" ${ed.goalId === g.id ? "selected" : ""}>${esc(g.title)}</option>`).join("")}
        </select>
        <button class="btn pri" data-a="gpSaveTaskEdit">Lưu</button>
        <button class="btn" data-a="gpCancelEdit">Hủy</button>
      </div>
    ` : ""}

    <div class="gp-wk-scroll">
      <div class="gp-wk-grid">
        ${(curWeek?.days || []).map(d => {
          const isToday = d.key === realToday;
          const isSel = d.key === gp.ui.selectedDate;
          const dayRec = gp.days?.[d.key] || {};
          const dAll = getDayTasks(gp, d.key, filterGoalId);
          const dStat = calcStats(dAll);

          return `
          <div class="gp-dcol ${isSel ? "is-sel" : ""} ${isToday ? "is-today" : ""}" style="${d.inMonth ? "" : "opacity:.62"}">
            <div class="gp-dcol-h">
              <div>
                <b style="font-size:13px">${WEEKDAYS[d.weekdayIndex]}</b>
                <div class="mute" style="font-size:11.5px">${d.day}/${d.month + 1}${isToday ? " · Hôm nay" : ""}</div>
              </div>
              <span class="badge">${dStat.done}/${dStat.total}</span>
            </div>

            ${SLOTS.map(slot => {
              const sData = dayRec[slot.id] || { tasks: [], note: "" };
              const filteredTasks = (sData.tasks || []).filter(t => filterGoalId === "all" || t.goalId === filterGoalId);
              const noteId = `gp-note-${d.key}-${slot.id}`;
              const tinId = `gp-tin-${d.key}-${slot.id}`;
              const tselId = `gp-tsel-${d.key}-${slot.id}`;

              return `
              <div class="gp-slot">
                <div class="gp-slot-title">
                  <span>${slot.icon} ${slot.label}</span>
                  <span class="mute" style="font-weight:400">${filteredTasks.filter(x => x.done).length}/${filteredTasks.length}</span>
                </div>

                ${filteredTasks.map(t => {
                  const linkedG = t.goalId ? gMap[t.goalId] : null;
                  return `
                  <div class="gp-task">
                    <label>
                      <input type="checkbox" ${t.done ? "checked" : ""} data-a="gpToggleTask" data-d="${d.key}" data-s="${slot.id}" data-id="${esc(t.id)}" />
                      <span>
                        <span class="${t.done ? "done" : ""}">${esc(t.title)}</span>
                        ${linkedG ? `<div><span class="gp-gtag" style="border-color:${esc(linkedG.color || "var(--line)")};color:${esc(linkedG.color || "var(--gold2)")}">${esc(linkedG.title)}</span></div>` : ""}
                      </span>
                    </label>
                    <span class="gp-mini-acts">
                      <button type="button" class="gp-mini-btn" title="Sửa" data-a="gpEditTaskOpen" data-d="${d.key}" data-s="${slot.id}" data-id="${esc(t.id)}">✎</button>
                      <button type="button" class="gp-mini-btn" title="Xóa" data-a="gpDelTask" data-d="${d.key}" data-s="${slot.id}" data-id="${esc(t.id)}">✕</button>
                    </span>
                  </div>`;
                }).join("")}

                <div class="gp-add-row">
                  <input id="${tinId}" class="in" placeholder="Thêm việc buổi ${slot.label.toLowerCase()}..." />
                  <select id="${tselId}" class="in">
                    <option value="">-- Gắn Goal --</option>
                    ${(gp.goals || []).map(g => `<option value="${esc(g.id)}" ${filterGoalId === g.id ? "selected" : ""}>${esc(g.title)}</option>`).join("")}
                  </select>
                  <button type="button" class="btn" data-a="gpAddTask" data-d="${d.key}" data-s="${slot.id}">+ Thêm vào ${slot.label}</button>
                </div>

                <div class="gp-note-box">
                  <textarea id="${noteId}" placeholder="Ghi chú buổi ${slot.label.toLowerCase()}...">${esc(sData.note || "")}</textarea>
                  <button type="button" class="btn" style="margin-top:4px;font-size:11px;padding:4px 8px" data-a="gpSaveNote" data-d="${d.key}" data-s="${slot.id}">Lưu ghi chú</button>
                </div>
              </div>`;
            }).join("")}
          </div>`;
        }).join("")}
      </div>
    </div>
  </section>`;
}

export function renderGoalsPlanner() {
  const gp = state.goalsPlanner;
  const filterGoalId = gp.ui?.filterGoalId || "all";

  if (gp.ui?.viewMode === "classic") {
    return `
    ${gpStyles}
    <div class="gp-wrap">
      <div class="gp-headbar">
        <div class="mute" style="font-size:12.5px">Đang xem chế độ <b>Quests / Notes / Links cũ</b> của mục <b>Goals</b>:</div>
        <div class="gp-seg">
          <button type="button" data-a="gpMode" data-mode="planner">← Quay lại 3-Month Planner</button>
          <button type="button" class="on" data-a="gpMode" data-mode="classic">Quests / Notes / Links cũ</button>
        </div>
      </div>
    </div>`;
  }


  return `
  ${gpStyles}
  <div class="gp-wrap">
    <div class="gp-headbar">
      <div class="mute" style="font-size:12.5px">Chế độ làm việc của mục <b>Goals</b>:</div>
      <div class="gp-seg">
        <button type="button" class="${gp.ui.viewMode !== "classic" ? "on" : ""}" data-a="gpMode" data-mode="planner">3-Month Planner</button>
        <button type="button" class="${gp.ui.viewMode === "classic" ? "on" : ""}" data-a="gpMode" data-mode="classic">Quests / Notes / Links cũ</button>
      </div>
    </div>

    ${renderThreeMonthOverview(gp, filterGoalId)}
    ${renderGoalsLinker(gp, filterGoalId)}
    ${renderWeeklyDetail(gp, filterGoalId)}
  </div>`;
}
