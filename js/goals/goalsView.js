import { state } from "../store.js";
import { esc } from "../views.js";
import {
  DAY_STATUSES,
  WEEKDAYS,
  buildMonthWeeks,
  calcStats,
  ensurePlanner,
  formatShortDate,
  getDayStatusInfo,
  getGoalProgress,
  getMonthStatusCounts,
  getMonthTasks,
  getSlotSummaryText,
  getThreeMonthSummary,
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

  .gp-stats-row{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px;margin-top:12px}
  @media (max-width:900px){.gp-stats-row{grid-template-columns:repeat(2,minmax(0,1fr))}}
  .gp-stat-box{background:rgba(255,255,255,.025);border:1px solid var(--line);border-radius:12px;padding:10px 12px;display:flex;flex-direction:column;gap:3px}
  .gp-stat-box small{font-size:11px;color:var(--mute)}
  .gp-stat-box b{font-size:16px;color:var(--ink)}

  .gp-legend{display:flex;flex-wrap:wrap;align-items:center;gap:12px;font-size:12px;margin-top:10px;padding:8px 12px;border-radius:10px;background:rgba(255,255,255,.02);border:1px solid rgba(255,255,255,.06)}
  .gp-leg-item{display:inline-flex;align-items:center;gap:6px}
  .gp-sw{width:10px;height:10px;border-radius:999px;display:inline-block;flex-shrink:0}
  .gp-sw.work{background:#3b82f6}
  .gp-sw.leave{background:#f97316}
  .gp-sw.holiday{background:#ef4444}

  .gp-3m-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin-top:12px}
  @media (max-width:1180px){.gp-3m-grid{grid-template-columns:1fr}}
  .gp-mcard{background:rgba(255,255,255,.02);border:1px solid var(--line);border-radius:14px;padding:10px;transition:border-color .2s ease,transform .2s ease;overflow:hidden}
  .gp-mcard:hover{border-color:rgba(255,255,255,.22)}
  .gp-mcard-top{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:6px;gap:6px}
  .gp-mcard-top b{font-size:13.5px}
  .gp-cal-dow,.gp-cal-rows{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:3px}
  .gp-cal-dow{text-align:center}
  .gp-cal-dow span{font-size:10.5px;color:var(--mute);padding:3px 0;font-weight:600}

  .gp-daycell{position:relative;border:1px solid rgba(255,255,255,.07);background:rgba(255,255,255,.025);color:var(--ink);border-radius:8px;min-height:76px;padding:4px;cursor:pointer;display:flex;flex-direction:column;justify-content:space-between;gap:2px;text-align:left;transition:all .15s ease;overflow:hidden}
  .gp-daycell:hover{background:rgba(255,255,255,.08);border-color:rgba(255,255,255,.22)}
  .gp-daycell.out{opacity:.38}
  .gp-daycell.today{border-color:var(--gold);box-shadow:inset 0 0 0 1px var(--gold)}
  .gp-daycell.sel{border:2px solid var(--gold2);background:color-mix(in srgb,var(--gold) 12%,transparent)}
  .gp-daycell.st-work{border-color:rgba(59,130,246,.55);background:rgba(59,130,246,.08)}
  .gp-daycell.st-leave{border-color:rgba(249,115,22,.55);background:rgba(249,115,22,.08)}
  .gp-daycell.st-holiday{border-color:rgba(239,68,68,.55);background:rgba(239,68,68,.08)}
  .gp-daycell-top{display:flex;align-items:center;justify-content:space-between;gap:2px;line-height:1.1}
  .gp-daynum{font-size:11px;font-weight:700}
  .gp-day-slots{display:flex;flex-direction:column;gap:1.5px;margin-top:1px;overflow:hidden}
  .gp-slot-line{display:flex;align-items:baseline;gap:3px;font-size:9px;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--mute)}
  .gp-slot-tag{font-weight:700;color:var(--gold2);flex-shrink:0;font-size:8.5px}
  .gp-slot-val{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--ink);opacity:.88}
  .gp-slot-empty{opacity:.35;font-style:italic}

  .gp-pbar{height:6px;background:rgba(255,255,255,.08);border-radius:999px;overflow:hidden;margin-top:6px}
  .gp-pbar>i{display:block;height:100%;background:linear-gradient(90deg,var(--gold),var(--gold2));border-radius:999px;transition:width .28s ease}
  .gp-pbar.ok>i{background:linear-gradient(90deg,#16a34a,#22c55e)}

  .gp-modal-backdrop{position:fixed;inset:0;background:rgba(0,0,0,.65);backdrop-filter:blur(4px);z-index:999;display:flex;align-items:center;justify-content:center;padding:14px}
  .gp-modal-box{width:100%;max-width:560px;max-height:90vh;overflow-y:auto;background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:18px;box-shadow:0 20px 50px rgba(0,0,0,.45);display:flex;flex-direction:column;gap:12px}
  .gp-status-group{display:flex;flex-wrap:wrap;gap:8px}
  .gp-st-btn{display:inline-flex;align-items:center;gap:6px;padding:7px 12px;border-radius:10px;border:1px solid var(--line);background:rgba(255,255,255,.03);color:var(--ink);font-size:12.5px;font-weight:600;cursor:pointer;transition:all .15s ease}
  .gp-st-btn:hover{background:rgba(255,255,255,.08)}
  .gp-st-btn.is-active.st-work{border-color:#3b82f6;background:rgba(59,130,246,.2);color:#93c5fd}
  .gp-st-btn.is-active.st-leave{border-color:#f97316;background:rgba(249,115,22,.2);color:#fdba74}
  .gp-st-btn.is-active.st-holiday{border-color:#ef4444;background:rgba(239,68,68,.2);color:#fca5a5}
  .gp-modal-field{display:flex;flex-direction:column;gap:4px}
  .gp-modal-field label{font-size:12px;font-weight:600;color:var(--gold2)}
  .gp-modal-field textarea{width:100%;min-height:60px;resize:vertical;font-size:12.5px;padding:8px 10px;border-radius:10px;border:1px solid var(--line);background:rgba(255,255,255,.03);color:var(--ink)}
  .gp-modal-foot{display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;padding-top:6px;border-top:1px solid var(--line)}

  .gp-goals-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:10px;margin-top:12px}
  .gp-gitem{border:1px solid var(--line);border-radius:12px;padding:11px 12px;background:rgba(255,255,255,.02);display:flex;flex-direction:column;gap:6px;transition:border-color .18s ease}
  .gp-gitem.active-f{border-color:var(--gold2)}
</style>
`;

function bindEscapeGuard() {
  if (typeof window !== "undefined" && typeof document !== "undefined" && !window.__gpModalEscBound) {
    window.__gpModalEscBound = true;
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape") {
        const m = document.getElementById("gp-day-modal");
        if (m) m.remove();
      }
    });
  }
}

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
    const stCounts = getMonthStatusCounts(gp, mInfo.year, mInfo.month);
    return { ...mInfo, offset: off, weeks, stats, stCounts };
  });

  const summary3M = getThreeMonthSummary(gp, gp.ui.anchorYear, gp.ui.anchorMonth, filterGoalId);
  const rangeTitle = `${monthLabel(months[0].year, months[0].month)} — ${monthLabel(months[2].year, months[2].month)}`;

  return `
  <section class="gp-card" aria-label="Lịch tổng quan 3 tháng">
    <div class="gp-headbar">
      <div>
        <h3 style="margin:0">🗓️ Lịch tổng quan 3 tháng</h3>
        <div class="mute" style="font-size:12.5px;margin-top:2px">Đang xem: <b style="color:var(--gold2)">${esc(rangeTitle)}</b> · Tối đa 5 hàng/tháng · Click ngày để mở bảng chi tiết</div>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:6px">
        <button class="btn" data-a="gpPrev3M">« 3 tháng</button>
        <button class="btn" data-a="gpPrevMonth">‹ Tháng</button>
        <button class="btn" data-a="gpReset3M">12/2026 – 02/2027</button>
        <button class="btn" data-a="gpNextMonth">Tháng ›</button>
        <button class="btn" data-a="gpNext3M">3 tháng »</button>
      </div>
    </div>

    <div class="gp-stats-row" aria-label="Thống kê lịch 3 tháng">
      <div class="gp-stat-box"><small>🔵 Ngày đi làm</small><b>${summary3M.work} ngày</b></div>
      <div class="gp-stat-box"><small>🟠 Ngày nghỉ phép</small><b>${summary3M.leave} ngày</b></div>
      <div class="gp-stat-box"><small>🔴 Ngày nghỉ lễ</small><b>${summary3M.holiday} ngày</b></div>
      <div class="gp-stat-box"><small>📋 Công việc đã lên lịch</small><b>${summary3M.totalTasks} việc</b></div>
      <div class="gp-stat-box"><small>✅ Tỷ lệ hoàn thành</small><b>${summary3M.completionRate}% (${summary3M.doneTasks}/${summary3M.totalTasks})</b></div>
    </div>

    <div class="gp-legend" aria-label="Chú giải màu trạng thái">
      <span class="mute" style="font-weight:600">Chú giải:</span>
      <span class="gp-leg-item"><span class="gp-sw work"></span> 🔵 Đi làm</span>
      <span class="gp-leg-item"><span class="gp-sw leave"></span> 🟠 Nghỉ phép</span>
      <span class="gp-leg-item"><span class="gp-sw holiday"></span> 🔴 Nghỉ lễ</span>
      <span class="gp-leg-item mute">· Viền vàng sáng: Ngày đang chọn · Viền nhấn: Hôm nay (${formatShortDate(realToday)})</span>
    </div>

    <div class="gp-3m-grid">
      ${months.map(m => {
        const allDays = m.weeks.flatMap(w => w.days);
        return `
        <div class="gp-mcard">
          <div class="gp-mcard-top">
            <b>${esc(monthLabel(m.year, m.month))}</b>
            <span class="mute" style="font-size:11.5px">${m.stats.done}/${m.stats.total} việc (${m.stats.pct}%) · 🔵${m.stCounts.work} 🟠${m.stCounts.leave} 🔴${m.stCounts.holiday}</span>
          </div>
          <div class="gp-pbar ${m.stats.total > 0 && m.stats.pct === 100 ? "ok" : ""}"><i style="width:${m.stats.pct}%"></i></div>
          <div class="gp-cal-dow" style="margin-top:6px">
            ${WEEKDAYS.map(w => `<span>${w === "Chủ nhật" ? "CN" : w.replace("Thứ ", "T")}</span>`).join("")}
          </div>
          <div class="gp-cal-rows" style="margin-top:3px">
            ${allDays.map(d => {
              const rec = gp.days?.[d.key] || {};
              const stInfo = getDayStatusInfo(rec.status);
              const isToday = d.key === realToday;
              const isSel = d.key === gp.ui.selectedDate;
              const morningTxt = getSlotSummaryText(gp, d.key, "morning", filterGoalId);
              const afternoonTxt = getSlotSummaryText(gp, d.key, "afternoon", filterGoalId);
              const eveningTxt = getSlotSummaryText(gp, d.key, "evening", filterGoalId);

              const ovList = Array.isArray(d.overflowDays) ? d.overflowDays : [];
              const dayLabelText = ovList.length ? `${d.day}/${ovList.map(x => x.day).join("/")}` : String(d.day);
              const isAnySel = isSel || ovList.some(x => x.key === gp.ui.selectedDate);
              const isAnyToday = isToday || ovList.some(x => x.key === realToday);
              const cls = [
                "gp-daycell",
                d.inMonth ? "" : "out",
                isAnyToday ? "today" : "",
                isAnySel ? "sel" : "",
                stInfo ? `st-${stInfo.id}` : ""
              ].filter(Boolean).join(" ");

              return `
              <button type="button" class="${cls}" data-a="gpPickDay" data-d="${d.key}" title="${formatShortDate(d.key)}${ovList.length ? " (gộp thêm " + ovList.map(x => formatShortDate(x.key)).join(", ") + ")" : ""}${stInfo ? " · " + stInfo.label : ""}">
                <div class="gp-daycell-top">
                  <span class="gp-daynum">${dayLabelText}</span>
                  <span>${stInfo ? stInfo.icon : ""}</span>
                </div>
                <div class="gp-day-slots">
                  <div class="gp-slot-line"><span class="gp-slot-tag">S</span><span class="gp-slot-val ${morningTxt ? "" : "gp-slot-empty"}">${morningTxt ? esc(morningTxt) : "—"}</span></div>
                  <div class="gp-slot-line"><span class="gp-slot-tag">C</span><span class="gp-slot-val ${afternoonTxt ? "" : "gp-slot-empty"}">${afternoonTxt ? esc(afternoonTxt) : "—"}</span></div>
                  <div class="gp-slot-line"><span class="gp-slot-tag">T</span><span class="gp-slot-val ${eveningTxt ? "" : "gp-slot-empty"}">${eveningTxt ? esc(eveningTxt) : "—"}</span></div>
                </div>
              </button>`;
            }).join("")}
          </div>
        </div>`;
      }).join("")}
    </div>
  </section>`;
}

function renderDayDetailModal(gp) {
  if (!gp?.ui?.dayModalOpen) {
    if (typeof document !== "undefined") {
      const stray = document.getElementById("gp-day-modal");
      if (stray) stray.remove();
    }
    return "";
  }
  const dk = gp.ui.modalDate || gp.ui.selectedDate || "2026-12-15";
  const rec = gp.days?.[dk] || {
    status: "",
    extraNote: "",
    morning: { tasks: [], note: "" },
    afternoon: { tasks: [], note: "" },
    evening: { tasks: [], note: "" }
  };

  const getSlotTextareaVal = slotId => {
    const slotRec = rec[slotId] || { tasks: [], note: "" };
    const lines = (slotRec.tasks || []).map(t => (t.done ? `✓ ${t.title}` : t.title));
    if (slotRec.note && slotRec.note.trim()) lines.push(slotRec.note.trim());
    return lines.join("\n");
  };

  return `
  <div id="gp-day-modal" class="gp-modal-backdrop" data-a="gpCloseDayModal" onclick="if(event.target===this){this.remove();}">
    <div class="gp-modal-box" data-a="noop" onclick="event.stopPropagation()">
      <div class="gp-headbar">
        <div>
          <h3 style="margin:0">📌 Chi tiết ngày ${formatShortDate(dk)}</h3>
          <div class="mute" style="font-size:12px">Chỉnh sửa trạng thái, công việc Sáng – Chiều – Tối và ghi chú thêm</div>
        </div>
        <button type="button" class="btn" data-a="gpCloseDayModal" onclick="const m=document.getElementById('gp-day-modal');if(m)m.remove();">✕</button>
      </div>

      <div class="gp-modal-field">
        <label>Trạng thái ngày (bấm lại để bỏ chọn)</label>
        <div class="gp-status-group">
          ${DAY_STATUSES.map(st => {
            const active = rec.status === st.id;
            return `<button type="button" class="gp-st-btn st-${st.id} ${active ? "is-active" : ""}" data-a="gpSelectDayStatus" data-st="${st.id}">${st.icon} ${st.label}</button>`;
          }).join("")}
        </div>
      </div>

      <div class="gp-modal-field">
        <label for="gp-m-morning">🌅 Công việc / trạng thái buổi sáng</label>
        <textarea id="gp-m-morning" placeholder="Nhập nội dung buổi sáng (mỗi dòng hoặc dấu ; là 1 việc)...">${esc(getSlotTextareaVal("morning"))}</textarea>
      </div>

      <div class="gp-modal-field">
        <label for="gp-m-afternoon">☀️ Công việc / trạng thái buổi chiều</label>
        <textarea id="gp-m-afternoon" placeholder="Nhập nội dung buổi chiều...">${esc(getSlotTextareaVal("afternoon"))}</textarea>
      </div>

      <div class="gp-modal-field">
        <label for="gp-m-evening">🌙 Công việc / trạng thái buổi tối</label>
        <textarea id="gp-m-evening" placeholder="Nhập nội dung buổi tối...">${esc(getSlotTextareaVal("evening"))}</textarea>
      </div>

      <div class="gp-modal-field">
        <label for="gp-m-extra">📝 Ghi chú thêm</label>
        <textarea id="gp-m-extra" style="min-height:48px" placeholder="Ghi chú bổ sung cho ngày...">${esc(rec.extraNote || "")}</textarea>
      </div>

      <div class="gp-modal-foot">
        <button type="button" class="btn" style="color:#fca5a5;border-color:rgba(239,68,68,.4)" data-a="gpClearDayData">🗑️ Xóa dữ liệu ngày</button>
        <div style="display:flex;gap:8px">
          <button type="button" class="btn" data-a="gpCloseDayModal" onclick="const m=document.getElementById('gp-day-modal');if(m)m.remove();">Hủy</button>
          <button type="button" class="btn pri" data-a="gpSaveDayModal">💾 Lưu</button>
        </div>
      </div>
    </div>
  </div>`;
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

export function renderGoalsPlanner() {
  try {
    bindEscapeGuard();
    const gp = ensurePlanner(state);
    const filterGoalId = gp.ui?.filterGoalId || "all";
    const isClassic = gp.ui?.viewMode === "classic";

    return `
    ${gpStyles}
    <div class="gp-wrap">
      <div class="gp-headbar">
        <div class="mute" style="font-size:12.5px">Chế độ làm việc của mục <b>Goals</b>:</div>
        <div class="gp-seg">
          <button type="button" class="${!isClassic ? "on" : ""}" data-a="gpMode" data-mode="planner">3-Month Planner</button>
          <button type="button" class="${isClassic ? "on" : ""}" data-a="gpMode" data-mode="classic">Quests / Notes / Links cũ</button>
        </div>
      </div>

      ${isClassic ? "" : `
        ${renderThreeMonthOverview(gp, filterGoalId)}
        ${renderGoalsLinker(gp, filterGoalId)}
      `}
      ${renderDayDetailModal(gp)}
    </div>`;
  } catch (err) {
    return `<div class="panel" style="margin-top:12px"><b>Không tải được 3-Month Planner:</b> <span class="mute">${esc(err?.message || String(err))}</span></div>`;
  }
}
