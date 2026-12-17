import { state, save } from "../store.js";
import { esc } from "../views.js";
import {
  GOALS_VERSION, PRIORITIES, fmtMoney, STATUSES, REPEATS, WD_SHORT, addDays, buildIndex, buildTriMonthGrids, buildWeek, consumeMigrated, doneStats, ensurePlanner,
  evCat, fmtMinutes, fmtShort, formatShortDate, goalProgress, inDoneRange, isKey, isOverdue, isoWeek, monthLabel, monthTaskStats, monthlySeries,
  parseKey, passes, passesEvent, planLabel, priInfo, reminders, shiftMonth, taskCat, todayKey, toDateKey, weekStart, weekStats, weekdayIdx, weekdayName, weeklySeries
} from "./goalsData.js";
import { ensureGoalsStyle } from "./goalsStyle.js";

const LOG_LABEL = { create: "Tạo", edit: "Sửa", done: "Hoàn thành", restore: "Khôi phục", delete: "Xóa", move: "Dời", status: "Trạng thái", copy: "Sao chép", migrate: "Nâng cấp" };
const dot = c => `<i class="gp-dot" style="background:${esc(c)}"></i>`;
const opt = (v, label, sel) => `<option value="${esc(v)}" ${String(sel) === String(v) ? "selected" : ""}>${esc(label)}</option>`;
const fmtDT = iso => { const d = new Date(iso); return isNaN(d) ? "" : `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`; };
const dayTitle = k => `${weekdayName(k)} · ${fmtShort(k)}`;

/* ---------- dòng công việc ---------- */
function taskRow(gp, t, today, ctx, showDate) {
  const pr = priInfo(t.priority), cat = taskCat(gp, t.catId), over = isOverdue(t, today), goal = t.goalId && gp.goals.find(g => g.id === t.goalId);
  const soon = t.deadline && !t.done && t.deadline >= today && t.deadline <= addDays(today, 2);
  const tags = [
    `<span class="gp-tag">${dot(pr.color)}${pr.label}</span>`,
    cat ? `<span class="gp-tag">${dot(cat.color)}${esc(cat.name)}</span>` : "",
    goal ? `<span class="gp-tag">${dot(goal.color || "#8b9cfb")}${esc(goal.title)}</span>` : "",
    t.deadline ? `<span class="gp-tag ${over ? "red" : soon ? "amb" : ""}">⚑ ${fmtShort(t.deadline)}</span>` : "",
    showDate && t.date ? `<span class="gp-tag ${over ? "red" : ""}">📅 ${fmtShort(t.date)}</span>` : "",
    t.repeat && t.repeat !== "none" ? `<span class="gp-tag" title="Lặp lại">↻ ${REPEATS.find(r => r.id === t.repeat)?.label || ""}</span>` : "",
    t.note ? `<span class="gp-tag" title="${esc(t.note)}">📝</span>` : ""
  ].join("");
  const mv = ctx === "next" ? `<button class="gp-ico" data-a="gpMoveWeek" data-id="${esc(t.id)}" data-w="this" title="Chuyển sang tuần này">‹</button>` : `<button class="gp-ico" data-a="gpMoveWeek" data-id="${esc(t.id)}" data-w="next" title="Chuyển sang tuần sau">›</button>`;
  const prog = (t.progress > 0 || t.status === "doing") ? `<div class="gp-prog"><div class="gp-pbar"><i style="width:${t.progress}%"></i></div>${t.progress}%</div>` : "";
  return `<div class="gp-task" draggable="true" data-drag="t:${esc(t.id)}">
    <input type="checkbox" class="gp-chk" data-a="gpToggleDone" data-id="${esc(t.id)}" aria-label="Hoàn thành"/>
    <div><div class="gp-tt" data-a="gpEditTask" data-id="${esc(t.id)}">${esc(t.title)}</div><div class="gp-meta">${tags}</div></div>
    <div class="gp-acts"><button class="gp-st ${t.status === "doing" ? "doing" : ""}" data-a="gpCycleStatus" data-id="${esc(t.id)}" title="Đổi trạng thái">${t.status === "doing" ? "Đang làm" : "Chưa làm"}</button>${mv}
      <button class="gp-ico" data-a="gpEditTask" data-id="${esc(t.id)}" title="Sửa">✎</button><button class="gp-ico" data-a="gpDupTask" data-id="${esc(t.id)}" title="Nhân bản">⧉</button><button class="gp-ico x" data-a="gpDelTask" data-id="${esc(t.id)}" title="Xóa">✕</button></div>
    ${prog}</div>`;
}

function weekCard(gp, w, kind, today) {
  const st = weekStats(gp, w.start, kind === "this"), wk = isoWeek(w.start);
  const group = (title, list, cls, showDate) => list.length ? `<div class="gp-day"><div class="gp-dayh ${cls}"><b>${title}</b><span>${list.length}</span></div>${list.map(t => taskRow(gp, t, today, kind, showDate)).join("")}</div>` : "";
  return `<section class="gp-card" aria-label="${kind === "this" ? "Tuần này" : "Tuần sau"}">
    <div class="gp-wk-h"><div><h3>${kind === "this" ? "Tuần này" : "Tuần sau"}</h3><div class="gp-mu">Tuần ${wk.week} · ${fmtShort(w.start)} – ${fmtShort(w.end)}</div></div>
      <div style="min-width:120px;text-align:right"><div class="gp-mu"><b style="color:var(--tx)">${st.done}/${st.total}</b> · ${st.pct}%</div><div class="gp-pbar ${st.total && st.pct === 100 ? "ok" : ""}" style="margin-top:6px"><i style="width:${st.pct}%"></i></div></div></div>
    <div class="gp-row"><button class="gp-btn sm" data-a="gpCopyWeek" data-from="${kind}" title="Sao chép kế hoạch tuần này sang tuần kế tiếp (không trùng lặp)">⧉ Sao chép sang tuần kế</button></div>
    <div class="gp-qa"><input class="gp-in" id="gp-qa-${kind}" data-gp-enter="gpQuickAdd" data-w="${kind}" placeholder="Thêm nhanh vào ${kind === "this" ? "hôm nay" : "đầu tuần sau"}… (Enter)"/><button class="gp-btn pri" data-a="gpQuickAdd" data-w="${kind}">＋</button></div>
    ${group("Quá hạn", w.overdue, "red", true)}${group("Chưa xếp ngày", w.undated, "", false)}
    ${w.days.map(d => `<div class="gp-day" data-drop="${d.key}"><div class="gp-dayh ${d.key === today ? "today" : ""}"><b>${weekdayName(d.key)}</b><span>${fmtShort(d.key)}${d.key === today ? " · Hôm nay" : ""}</span><span class="gp-sp"></span><button class="gp-ico" data-a="gpNewTask" data-d="${d.key}" title="Thêm công việc vào ngày này">＋</button></div>
      ${d.tasks.length ? d.tasks.map(t => taskRow(gp, t, today, kind, false)).join("") : `<div class="gp-empty">Trống</div>`}</div>`).join("")}
    ${group("Sau tuần sau", w.later, "", true)}</section>`;
}

/* ---------- bảng Đã hoàn thành ---------- */
function doneCard(gp, today) {
  const u = gp.ui, ds = doneStats(gp, today), ser = weeklySeries(gp, today, 8), mx = Math.max(1, ...ser.map(s => s.n));
  let rows = gp.tasks.filter(t => t.done && passes(gp, t) && inDoneRange(u.doneRange, t, today)).sort((a, b) => (b.doneAt || "").localeCompare(a.doneAt || ""));
  const head = `<div class="gp-sec-h"><button class="gp-tgl ${u.doneOpen ? "open" : ""}" data-a="gpToggle" data-s="doneOpen"><i>▸</i> Đã hoàn thành <span class="gp-mu">· ${ds.total} công việc</span></button>
    ${u.doneOpen ? `<select class="gp-in" data-gp-f="doneRange" aria-label="Lọc theo thời gian">${opt("all", "Mọi thời gian", u.doneRange)}${opt("week", "Tuần này", u.doneRange)}${opt("month", "Tháng này", u.doneRange)}${opt("3m", "3 tháng gần đây", u.doneRange)}${opt("year", "Năm nay", u.doneRange)}</select>` : ""}</div>`;
  if (!u.doneOpen) return `<section class="gp-card">${head}</section>`;
  return `<section class="gp-card" aria-label="Đã hoàn thành">${head}
    <div class="gp-dstats">${[["Tổng đã xong", ds.total], ["Tuần này", ds.week], ["Tháng này", ds.month], ["Năm nay", ds.year]].map(([l, n]) => `<div class="gp-stat"><small>${l}</small><b>${n}</b></div>`).join("")}
      <div class="gp-stat"><small>8 tuần gần nhất</small><div class="gp-bars">${ser.map(s => `<div title="Tuần ${s.label}: ${s.n} việc"><i style="height:${Math.round((s.n / mx) * 100)}%"></i>${s.n}</div>`).join("")}</div></div></div>
    <div class="gp-dtable"><div class="gp-drow h"><span>Công việc</span><span>Danh mục</span><span>Ngày tạo</span><span>Hoàn thành</span><span>Thuộc kế hoạch</span><span>Thời gian</span><span>Ghi chú / kết quả</span><span></span></div>
    ${rows.length ? rows.map(t => { const c = taskCat(gp, t.catId); return `<div class="gp-drow"><span class="t" data-a="gpEditTask" data-id="${esc(t.id)}">${esc(t.title)}</span><span class="n">${c ? dot(c.color) + " " + esc(c.name) : "—"}</span><span class="n">${formatShortDate(t.createdAt) || "—"}</span><span class="n">${formatShortDate(t.doneAt) || "—"}</span><span class="n">${esc(planLabel(t))}</span><span class="n">${fmtMinutes(t.minutes) || "—"}</span><span class="n" title="${esc((t.result || "") + " " + (t.note || ""))}">${esc(t.result || t.note || "—")}</span>
      <span class="gp-acts" style="opacity:1"><button class="gp-btn sm" data-a="gpRestore" data-id="${esc(t.id)}" title="Đưa về danh sách chưa hoàn thành">↺ Khôi phục</button><button class="gp-ico x" data-a="gpDelTask" data-id="${esc(t.id)}" title="Xóa vĩnh viễn">✕</button></span></div>`; }).join("") : `<div class="gp-empty" style="padding:14px 6px">Chưa có công việc hoàn thành${u.q || u.fCat !== "all" || u.fPri !== "all" || u.doneRange !== "all" ? " khớp bộ lọc" : ""}.</div>`}</div></section>`;
}

/* ---------- lịch ---------- */
function evChip(gp, e, k, full) {
  const c = evCat(gp, e.catId), show = full || k === e.start || weekdayIdx(k) === 0, range = `${fmtShort(e.start)}${e.end !== e.start ? " – " + fmtShort(e.end) : ""}`;
  return `<span class="gp-chip ev ${show ? "" : "nolabel"}" style="--c:${esc(c.color)}" draggable="true" data-drag="e:${esc(e.id)}:${k}" data-a="gpEditEvent" data-id="${esc(e.id)}" title="${esc(e.title)} · ${range}">${show ? esc(e.title) : ""}</span>`;
}
function tkChip(gp, t, dl) {
  const c = taskCat(gp, t.catId);
  return `<span class="gp-chip ${dl ? "dl" : "tk"} ${t.done ? "done" : ""}" style="--c:${esc(c ? c.color : priInfo(t.priority).color)}" ${t.done ? "" : `draggable="true" data-drag="t:${esc(t.id)}"`} data-a="gpEditTask" data-id="${esc(t.id)}" title="${dl ? "Deadline: " : ""}${esc(t.title)}">${dl ? "⚑ " : ""}${esc(t.title)}</span>`;
}
function cell(gp, k, idx, today, own) {
  if (!k) return `<div class="gp-cell blank"></div>`;
  const evs = idx.ev[k] || [], tks = idx.tk[k] || [], dls = idx.dl[k] || [], top = evs.length ? evCat(gp, evs[evs.length - 1].catId) : null;
  const chips = [...evs.map(e => evChip(gp, e, k)), ...tks.map(t => tkChip(gp, t, false)), ...dls.map(t => tkChip(gp, t, true))], max = 3, rest = chips.length - max;
  const spill = own && (+k.slice(5, 7) - 1 !== own.month || +k.slice(0, 4) !== own.year);
  const cls = ["gp-cell", top ? "has" : "", k === today ? "today" : k < today ? "past" : "", spill ? "spill" : "", k === gp.ui.selectedDate ? "sel" : "", k === gp.ui.rangeFrom ? "rng" : ""].filter(Boolean).join(" ");
  const openN = tks.filter(t => !t.done).length, onlyEv = evs.length > max;
  return `<div class="${cls}" ${top ? `style="--tint:${esc(top.color)}"` : ""} data-a="gpPickDay" data-d="${k}" data-drop="${k}" role="button" tabindex="0" aria-label="${formatShortDate(k)}">
    <div class="gp-cn"><span class="gp-num">${+k.slice(8)}${spill ? `<small>/${+k.slice(5, 7)}</small>` : ""}</span><span class="gp-cr">${openN ? `<span class="gp-cnt" title="${openN} việc đang mở">${openN}</span>` : ""}<button type="button" class="gp-qab" data-a="gpNewTask" data-d="${k}" title="Thêm nhanh công việc" aria-label="Thêm nhanh công việc">＋</button></span></div>
    <div class="gp-chips">${chips.slice(0, max).join("")}</div>${rest > 0 ? `<span class="gp-more1" title="${rest} mục nữa"><span class="w">+${rest} ${onlyEv ? "sự kiện" : "mục"}</span><span class="n">+${rest}</span></span>` : ""}</div>`;
}
function monthCard(gp, g, idx, today) {
  const ms = monthTaskStats(gp, g.year, g.month);
  return `<div class="gp-mcard"><div class="gp-mh"><b>${monthLabel(g.year, g.month)}</b><span class="gp-mu" style="font-size:12px">${ms.done}/${ms.total} việc</span></div>
    <div class="gp-dow">${WD_SHORT.map(w => `<span>${w}</span>`).join("")}</div><div class="gp-grid">${g.rows.flat().map(k => cell(gp, k, idx, today, g)).join("")}</div></div>`;
}
function eventStrip(gp, from, to) {
  const list = gp.events.filter(e => isKey(e.start) && passesEvent(gp, e) && (e.end || e.start) >= from && e.start <= to).sort((a, b) => a.start.localeCompare(b.start)), max = 10;
  if (!list.length) return "";
  return `<div class="gp-ag"><div class="gp-ag-h">Sự kiện trong khoảng đang xem · ${list.length}</div><div class="gp-ag-l">${list.slice(0, max).map(e => `<span class="gp-agp" style="--c:${esc(evCat(gp, e.catId).color)}" data-a="gpEditEvent" data-id="${esc(e.id)}"><i></i>${esc(e.title)}<span>${fmtShort(e.start)}${e.end !== e.start ? " – " + fmtShort(e.end) : ""}</span></span>`).join("")}${list.length > max ? `<span class="gp-mu" style="align-self:center">+${list.length - max} sự kiện</span>` : ""}</div></div>`;
}
function weekView(gp, today) {
  const u = gp.ui, start = u.calWeek || weekStart(today), end = addDays(start, 6), q = (u.q || "").trim().toLowerCase();
  const day = u.wkDay >= start && u.wkDay <= end ? u.wkDay : "all", dir = u.wkSort === "desc" ? -1 : 1, pulse = u.wkPulse; u.wkPulse = "";
  const rows = gp.tasks.map((t, i) => ({ t, i })).filter(({ t }) => t.date >= start && t.date <= end
    && (day === "all" || t.date === day) && (u.wkPri === "all" || t.priority === u.wkPri) && (u.wkDone === "all" || (u.wkDone === "done") === !!t.done)
    && (!q || `${t.title} ${t.note || ""}`.toLowerCase().includes(q)))
    .sort((a, b) => (a.t.date < b.t.date ? -1 : a.t.date > b.t.date ? 1 : 0) * dir || a.i - b.i);
  const cost = t => Math.max(0, +t.cost || 0), all = rows.reduce((n, r) => n + cost(r.t), 0), done = rows.filter(r => r.t.done).reduce((n, r) => n + cost(r.t), 0);
  const addDate = isKey(u.wkAddDate) && u.wkAddDate >= start && u.wkAddDate <= end ? u.wkAddDate : (today >= start && today <= end ? today : start);
  const row = ({ t }) => `<div class="gp-wr ${t.done ? "is-done" : ""}" role="row" draggable="true" data-drag="t:${esc(t.id)}" data-droprow="${esc(t.id)}" data-wk-row data-cost="${cost(t)}" data-done="${t.done ? 1 : 0}">
    <div class="gp-wc d" role="cell"><span class="gp-grip" title="Kéo để sắp xếp">⠿</span><label class="gp-dcell"><span>${fmtShort(t.date)}<em>${WD_SHORT[weekdayIdx(t.date)]}</em></span><input type="date" value="${esc(t.date)}" data-gp-cell="date" data-id="${esc(t.id)}" aria-label="Ngày"/></label></div>
    <div class="gp-wc n" role="cell"><input type="checkbox" class="gp-cb ${pulse === t.id ? "pop" : ""}" ${t.done ? "checked" : ""} data-a="gpToggleDone" data-id="${esc(t.id)}" aria-label="Hoàn thành"/><input class="gp-cin gp-tin" value="${esc(t.title)}" data-gp-cell="title" data-id="${esc(t.id)}" aria-label="Tên công việc"/></div>
    <div class="gp-wc c" role="cell"><input class="gp-cin gp-cost" inputmode="numeric" value="${fmtMoney(cost(t))}" data-gp-cell="cost" data-id="${esc(t.id)}" aria-label="Chi phí"/></div>
    <div class="gp-wc p" role="cell"><select class="gp-pri p-${esc(t.priority)}" data-gp-cell="priority" data-id="${esc(t.id)}" aria-label="Ưu tiên">${PRIORITIES.map(p => opt(p.id, p.label, t.priority)).join("")}</select><button class="gp-ico x gp-rowx" data-a="gpDelTask" data-id="${esc(t.id)}" title="Xóa" aria-label="Xóa">✕</button></div></div>`;
  const seg = (k, val, lab) => `<button class="${u[k] === val ? "on" : ""}" data-a="gpSet" data-k="${k}" data-v="${val}">${lab}</button>`;
  return `${eventStrip(gp, start, end)}
  <div class="gp-wk-bar"><div class="gp-row"><select class="gp-in" data-gp-f="wkDay" aria-label="Lọc theo ngày">${opt("all", "Tất cả các ngày", day)}${Array.from({ length: 7 }, (_, i) => { const k = addDays(start, i); return opt(k, `${WD_SHORT[i]} · ${fmtShort(k)}`, day); }).join("")}</select>
    <select class="gp-in" data-gp-f="wkPri" aria-label="Lọc theo ưu tiên">${opt("all", "Mọi ưu tiên", u.wkPri)}${PRIORITIES.map(p => opt(p.id, p.label, u.wkPri)).join("")}</select>
    <div class="gp-seg">${seg("wkDone", "all", "Tất cả")}${seg("wkDone", "todo", "Chưa hoàn thành")}${seg("wkDone", "done", "Đã hoàn thành")}</div></div>
    <button class="gp-btn pri sm" data-a="gpWkFocus">＋ Thêm nhanh</button></div>
  <div class="gp-wk" role="table" aria-label="Công việc trong tuần"><div class="gp-wk-sc">
    <div class="gp-wr h" role="row"><button class="gp-wc d gp-sorth" data-a="gpSet" data-k="wkSort" data-v="${u.wkSort === "desc" ? "asc" : "desc"}" title="Sắp xếp theo ngày">Ngày <i>${u.wkSort === "desc" ? "↓" : "↑"}</i></button><div class="gp-wc n">Tên công việc</div><div class="gp-wc c">Chi phí</div><div class="gp-wc p">Ưu tiên</div></div>
    ${rows.length ? rows.map(row).join("") : `<div class="gp-wk-empty">Chưa có công việc ${day !== "all" || u.wkPri !== "all" || u.wkDone !== "all" || q ? "khớp bộ lọc" : "trong tuần này"}.</div>`}
    <div class="gp-wr add" role="row"><div class="gp-wc d"><label class="gp-dcell"><span>${fmtShort(addDate)}<em>${WD_SHORT[weekdayIdx(addDate)]}</em></span><input type="date" id="gp-wk-date" value="${addDate}" aria-label="Ngày"/></label></div>
      <div class="gp-wc n"><span class="gp-plus">＋</span><input class="gp-cin gp-tin" id="gp-wk-title" data-gp-enter="gpWkAdd" placeholder="Thêm công việc… (Enter)" aria-label="Tên công việc mới"/></div>
      <div class="gp-wc c"><input class="gp-cin gp-cost" id="gp-wk-cost" data-gp-enter="gpWkAdd" inputmode="numeric" placeholder="0đ" aria-label="Chi phí"/></div>
      <div class="gp-wc p"><select class="gp-pri p-medium" id="gp-wk-pri" onchange="this.className='gp-pri p-'+this.value" aria-label="Ưu tiên">${PRIORITIES.map(p => opt(p.id, p.label, "medium")).join("")}</select><button class="gp-ico gp-rowx" data-a="gpWkAdd" style="opacity:1" title="Thêm" aria-label="Thêm">↵</button></div></div>
  </div></div>
  <div class="gp-wk-sum"><span>${rows.length} công việc</span><span class="gp-sp"></span><span>Đã xong <b id="gp-wk-doneamt">${fmtMoney(done)}</b></span><span>Còn lại <b id="gp-wk-left">${fmtMoney(all - done)}</b></span><span class="tot">Tổng chi phí <b id="gp-wk-total">${fmtMoney(all)}</b></span></div>`;
}
function listView(gp, from, to, today) {
  const items = [];
  gp.events.forEach(e => { if (isKey(e.start) && passesEvent(gp, e) && (e.end || e.start) >= from && e.start <= to) items.push({ k: e.start < from ? from : e.start, e }); });
  gp.tasks.forEach(t => { if (!passes(gp, t)) return; if (t.date && t.date >= from && t.date <= to) items.push({ k: t.date, t }); else if (!t.date && t.deadline && t.deadline >= from && t.deadline <= to && !t.done) items.push({ k: t.deadline, t, dl: true }); });
  const by = {}; items.forEach(i => (by[i.k] = by[i.k] || []).push(i));
  const days = Object.keys(by).sort(); if (!days.length) return `<div class="gp-empty" style="padding:16px 4px">Không có công việc hay sự kiện trong khoảng này.</div>`;
  return `<div class="gp-list">${days.map(k => `<div class="gp-lrow ${k === today ? "today" : ""}"><div class="d"><b style="color:var(--tx)">${WD_SHORT[weekdayIdx(k)]}</b> ${fmtShort(k)}${k === today ? " · Hôm nay" : ""}</div>
    <div class="it">${by[k].map(i => i.e ? `<div class="gp-row"><span class="gp-tag" style="background:color-mix(in srgb,${esc(evCat(gp, i.e.catId).color)} 30%,transparent)">${esc(evCat(gp, i.e.catId).name)}</span><span data-a="gpEditEvent" data-id="${esc(i.e.id)}" style="cursor:pointer">${esc(i.e.title)}</span><span class="gp-mu">${fmtShort(i.e.start)}${i.e.end !== i.e.start ? " – " + fmtShort(i.e.end) : ""}</span></div>`
      : `<div class="gp-row"><input type="checkbox" class="gp-chk" ${i.t.done ? "checked" : ""} data-a="gpToggleDone" data-id="${esc(i.t.id)}"/><span class="${i.t.done ? "gp-mu" : ""}" style="cursor:pointer;${i.t.done ? "text-decoration:line-through" : ""}" data-a="gpEditTask" data-id="${esc(i.t.id)}">${esc(i.t.title)}</span>${i.dl ? `<span class="gp-tag red">⚑ deadline</span>` : ""}<span class="gp-tag">${dot(priInfo(i.t.priority).color)}${priInfo(i.t.priority).label}</span></div>`).join("")}</div>
    <div><button class="gp-ico" data-a="gpPickDay" data-d="${k}" title="Mở ngày">＋</button></div></div>`).join("")}</div>`;
}
function catPanel(gp) {
  const list = (k, cats) => cats.map(c => `<div class="gp-cprow"><input type="color" value="${esc(c.color)}" data-gp-color="${esc(c.id)}" data-k="${k}"/><input class="gp-in" value="${esc(c.name)}" data-gp-name="${esc(c.id)}" data-k="${k}"/>${c.builtin ? `<span class="gp-mu" style="font-size:11px">mặc định</span>` : `<button class="gp-ico x" data-a="gpDelCat" data-k="${k}" data-id="${esc(c.id)}">✕</button>`}</div>`).join("");
  return `<div class="gp-cp"><div><h3 style="margin-bottom:6px">Danh mục lịch (màu ngày)</h3>${list("event", gp.eventCats)}</div><div><h3 style="margin-bottom:6px">Danh mục công việc</h3>${list("task", gp.taskCats)}</div>
    <div class="w gp-row" style="grid-column:1/-1"><input class="gp-in" id="gp-nc-name" data-gp-enter="gpAddCat" placeholder="Tên danh mục mới…" style="flex:1;min-width:160px"/><input type="color" id="gp-nc-color" value="#8b9cfb" style="width:34px;height:30px;border:0;background:none"/><select class="gp-in" id="gp-nc-kind"><option value="task">Công việc</option><option value="event">Lịch (màu ngày)</option></select><button class="gp-btn pri" data-a="gpAddCat">＋ Thêm</button></div></div>`;
}
function calendarCard(gp, today) {
  const u = gp.ui, grids = buildTriMonthGrids(u.anchorYear, u.anchorMonth), ms = grids;
  const from = grids[0].start, to = grids[2].end;
  const wk = u.calWeek || weekStart(today), isW = u.calView === "week";
  const nav = isW
    ? `<button class="gp-btn sm" data-a="gpWeekNav" data-d="-1">‹ Tuần</button><button class="gp-btn sm" data-a="gpWeekNav" data-d="today">Hôm nay</button><button class="gp-btn sm" data-a="gpWeekNav" data-d="1">Tuần ›</button>`
    : `<button class="gp-btn sm" data-a="gpCalNav" data-d="-3">« 3 tháng</button><button class="gp-btn sm" data-a="gpCalNav" data-d="-1">‹ Tháng</button><button class="gp-btn sm" data-a="gpCalNav" data-d="today">Hôm nay</button><button class="gp-btn sm" data-a="gpCalNav" data-d="1">Tháng ›</button><button class="gp-btn sm" data-a="gpCalNav" data-d="3">3 tháng »</button>`;
  const rangeTxt = isW ? `Tuần ${isoWeek(wk).week} · ${fmtShort(wk)} – ${fmtShort(addDays(wk, 6))}/${addDays(wk, 6).slice(0, 4)}` : `${monthLabel(ms[0].year, ms[0].month)} — ${monthLabel(ms[2].year, ms[2].month)}`;
  const idx = buildIndex(gp, from, to);
  const body = u.calView === "week" ? weekView(gp, today) : u.calView === "list" ? listView(gp, from, to, today) : `<div class="gp-3m">${grids.map(g => monthCard(gp, g, idx, today)).join("")}</div>${eventStrip(gp, from, to)}`;
  return `<section class="gp-card gp-cal" aria-label="Lịch kế hoạch 3 tháng">
    <div class="gp-sec-h"><div><h3>Lịch kế hoạch</h3><div class="gp-mu">${rangeTxt} · Bấm ngày để thêm/sửa · Kéo thả công việc & sự kiện · Shift+bấm 2 ngày để chọn khoảng</div></div>
      <div class="gp-seg">${[["month", "Tháng"], ["week", "Tuần"], ["list", "Danh sách"]].map(([v, l]) => `<button class="${u.calView === v ? "on" : ""}" data-a="gpCalView" data-v="${v}">${l}</button>`).join("")}</div></div>
    <div class="gp-cal-bar"><div class="gp-row">${nav}</div><div class="gp-row"><button class="gp-btn sm" data-a="gpNewEvent" data-d="${esc(u.selectedDate || today)}">＋ Sự kiện / khoảng ngày</button><button class="gp-btn sm" data-a="gpCopyMonth" title="Sao chép công việc của tháng hiện tại sang tháng sau">⧉ Sao chép tháng</button></div></div>
    <div class="gp-legend">${gp.eventCats.map(c => `<span class="gp-lg"><input type="color" value="${esc(c.color)}" data-gp-color="${esc(c.id)}" data-k="event" title="Đổi màu"/>${esc(c.name)}</span>`).join("")}<button class="gp-btn sm" data-a="gpToggle" data-s="catsOpen">⚙ Danh mục</button></div>
    ${u.catsOpen ? catPanel(gp) : ""}${body}</section>`;
}

/* ---------- thống kê, lịch sử, Goal lớn ---------- */
function statsCard(gp, today) {
  const u = gp.ui, w = weeklySeries(gp, today, 8), m = monthlySeries(gp, today, 6), bars = s => { const mx = Math.max(1, ...s.map(x => x.n)); return `<div class="gp-bars">${s.map(x => `<div title="${esc(x.label)}: ${x.n}"><i style="height:${Math.round((x.n / mx) * 100)}%"></i>${x.n}<span>${esc(x.label)}</span></div>`).join("")}</div>`; };
  return `<section class="gp-card"><div class="gp-sec-h"><button class="gp-tgl ${u.statsOpen ? "open" : ""}" data-a="gpToggle" data-s="statsOpen"><i>▸</i> Thống kê & lịch sử chỉnh sửa</button></div>
    ${u.statsOpen ? `<div class="gp-cp"><div><div class="gp-mu" style="margin-bottom:6px">Hoàn thành theo tuần (8 tuần)</div>${bars(w)}</div><div><div class="gp-mu" style="margin-bottom:6px">Hoàn thành theo tháng (6 tháng)</div>${bars(m)}</div></div>
    <div class="gp-mu" style="margin:14px 0 4px">Lịch sử gần đây (${gp.log.length})</div><div class="gp-hist">${gp.log.slice(0, 60).map(l => `<div><span style="min-width:84px">${fmtDT(l.at)}</span><span><b>${LOG_LABEL[l.ev] || l.ev}</b> ${esc(l.title || "")} ${l.extra ? `<span>· ${esc(l.extra)}</span>` : ""}</span></div>`).join("") || `<div>Chưa có thao tác nào.</div>`}</div>` : ""}</section>`;
}
function goalsCard(gp) {
  const u = gp.ui;
  return `<section class="gp-card"><div class="gp-sec-h"><button class="gp-tgl ${u.goalsOpen ? "open" : ""}" data-a="gpToggle" data-s="goalsOpen"><i>▸</i> Goal lớn <span class="gp-mu">· ${gp.goals.length}</span></button></div>
    ${u.goalsOpen ? `<div class="gp-row" style="margin-top:10px"><input id="gp-goal-title" class="gp-in" style="flex:1;min-width:180px" data-gp-enter="gpAddGoal" placeholder="Tên Goal lớn…"/><input id="gp-goal-dl" class="gp-in" type="date"/><input id="gp-goal-color" type="color" value="#8b9cfb" style="width:34px;height:30px;border:0;background:none"/><button class="gp-btn pri" data-a="gpAddGoal">＋ Thêm Goal</button></div>
    <div class="gp-goals">${gp.goals.map(g => { const p = goalProgress(gp, g.id); return `<div class="gp-g"><div class="gp-row"><input type="checkbox" class="gp-chk" ${g.done ? "checked" : ""} data-a="gpToggleGoal" data-id="${esc(g.id)}"/>${dot(g.color || "#8b9cfb")}<b style="font-size:13.5px;${g.done ? "text-decoration:line-through;opacity:.6" : ""}">${esc(g.title)}</b><span class="gp-sp"></span><button class="gp-ico x" data-a="gpDelGoal" data-id="${esc(g.id)}">✕</button></div>
      <div class="gp-mu" style="display:flex;justify-content:space-between"><span>${g.deadline ? "Hạn " + formatShortDate(g.deadline) : "Không đặt hạn"}</span><b>${p.done}/${p.total} · ${p.pct}%</b></div><div class="gp-pbar ${p.total && p.pct === 100 ? "ok" : ""}"><i style="width:${p.pct}%"></i></div></div>`; }).join("") || `<div class="gp-empty">Chưa có Goal lớn. Gắn Goal vào công việc trong cửa sổ chỉnh sửa.</div>`}</div>` : ""}</section>`;
}

/* ---------- cửa sổ (popup) ---------- */
const fl = (label, inner, w) => `<label class="gp-fl ${w ? "w" : ""}">${label}${inner}</label>`;
function taskModal(gp, m) {
  const t = m.id ? gp.tasks.find(x => x.id === m.id) : null; if (m.id && !t) return "";
  const v = t || { title: "", date: m.date || "", deadline: "", priority: "medium", status: "todo", catId: "", goalId: "", progress: 0, minutes: 0, repeat: "none", note: "", result: "" };
  const hist = t ? gp.log.filter(l => l.id === t.id).slice(0, 8) : [];
  return `<div class="gp-modal" role="dialog" aria-modal="true"><div class="gp-row"><h3 style="font-size:17px">${t ? "Sửa công việc" : "Công việc mới"}</h3><span class="gp-sp"></span><button class="gp-ico" data-a="gpClose" aria-label="Đóng">✕</button></div>
    ${t && t.done ? `<div class="gp-pill blu" style="cursor:default">✓ Đã hoàn thành ${formatShortDate(t.doneAt)}</div>` : ""}
    <div class="gp-fgrid">${fl("Tên công việc", `<input class="gp-in" id="gp-f-title" data-gp-enter="gpSaveTask" value="${esc(v.title)}" autofocus placeholder="Bạn cần làm gì?"/>`, 1)}
      ${fl("Ngày thực hiện", `<input class="gp-in" id="gp-f-date" type="date" value="${esc(v.date)}"/>`)}${fl("Deadline", `<input class="gp-in" id="gp-f-dl" type="date" value="${esc(v.deadline)}"/>`)}
      ${fl("Ưu tiên", `<select class="gp-in" id="gp-f-pri">${PRIORITIES.map(p => opt(p.id, p.label, v.priority)).join("")}</select>`)}${fl("Trạng thái", `<select class="gp-in" id="gp-f-st">${STATUSES.map(s => opt(s.id, s.label, v.status)).join("")}</select>`)}
      ${fl("Danh mục", `<select class="gp-in" id="gp-f-cat">${opt("", "Không phân loại", v.catId)}${gp.taskCats.map(c => opt(c.id, c.name, v.catId)).join("")}</select>`)}${fl("Goal lớn", `<select class="gp-in" id="gp-f-goal">${opt("", "Không gắn", v.goalId)}${gp.goals.map(g => opt(g.id, g.title, v.goalId)).join("")}</select>`)}
      ${fl("Lặp lại", `<select class="gp-in" id="gp-f-rep">${REPEATS.map(r => opt(r.id, r.label, v.repeat)).join("")}</select>`)}${fl("Chi phí (VNĐ)", `<input class="gp-in gp-cost" id="gp-f-cost" inputmode="numeric" value="${(+v.cost || 0) ? fmtMoney(v.cost) : ""}" placeholder="0đ"/>`)}${fl("Thời gian thực hiện (phút)", `<input class="gp-in" id="gp-f-min" type="number" min="0" step="5" value="${+v.minutes || ""}"/>`)}
      ${fl(`Tiến độ: <b style="color:var(--tx)">${v.progress}%</b>`, `<input id="gp-f-prog" type="range" min="0" max="100" step="5" value="${v.progress}" oninput="this.parentNode.firstChild.nextSibling.textContent=this.value+'%'"/>`, 1)}
      ${fl("Ghi chú", `<textarea class="gp-in" id="gp-f-note">${esc(v.note)}</textarea>`, 1)}${fl("Kết quả (khi hoàn thành)", `<textarea class="gp-in" id="gp-f-res" style="min-height:44px">${esc(v.result)}</textarea>`, 1)}</div>
    ${hist.length ? `<div class="gp-hist" style="max-height:110px">${hist.map(l => `<div><span style="min-width:84px">${fmtDT(l.at)}</span><span><b>${LOG_LABEL[l.ev] || l.ev}</b> ${l.extra ? esc(l.extra) : ""}</span></div>`).join("")}</div>` : ""}
    <div class="gp-mf"><div class="gp-row">${t ? `<button class="gp-btn dng" data-a="gpDelTask" data-id="${esc(t.id)}">Xóa</button>` : ""}${t && t.done ? `<button class="gp-btn" data-a="gpRestore" data-id="${esc(t.id)}">↺ Khôi phục</button>` : ""}</div><div class="gp-row"><button class="gp-btn" data-a="gpClose">Hủy</button><button class="gp-btn pri" data-a="gpSaveTask">Lưu</button></div></div></div>`;
}
function eventModal(gp, m) {
  const e = m.id ? gp.events.find(x => x.id === m.id) : null; if (m.id && !e) return "";
  const v = e || { title: "", catId: "other", start: m.date || todayKey(), end: m.end || m.date || todayKey(), note: "" };
  return `<div class="gp-modal" role="dialog" aria-modal="true"><div class="gp-row"><h3 style="font-size:17px">${e ? "Sửa sự kiện" : "Sự kiện / tô màu khoảng ngày"}</h3><span class="gp-sp"></span><button class="gp-ico" data-a="gpClose" aria-label="Đóng">✕</button></div>
    <div class="gp-fgrid">${fl("Tên sự kiện", `<input class="gp-in" id="gp-e-title" data-gp-enter="gpSaveEvent" value="${esc(v.title)}" autofocus placeholder="Để trống = dùng tên danh mục"/>`, 1)}
      ${fl("Danh mục (màu)", `<select class="gp-in" id="gp-e-cat">${gp.eventCats.map(c => opt(c.id, c.name, v.catId)).join("")}</select>`, 1)}
      ${fl("Ngày bắt đầu", `<input class="gp-in" id="gp-e-start" type="date" value="${esc(v.start)}"/>`)}${fl("Ngày kết thúc", `<input class="gp-in" id="gp-e-end" type="date" value="${esc(v.end)}"/>`)}
      ${fl("Ghi chú", `<textarea class="gp-in" id="gp-e-note">${esc(v.note)}</textarea>`, 1)}</div>
    <div class="gp-mu">Toàn bộ khoảng ngày được tô màu theo danh mục; sửa hoặc xóa sẽ cập nhật lịch ngay.</div>
    <div class="gp-mf"><div>${e ? `<button class="gp-btn dng" data-a="gpDelEvent" data-id="${esc(e.id)}">Xóa</button>` : ""}</div><div class="gp-row"><button class="gp-btn" data-a="gpClose">Hủy</button><button class="gp-btn pri" data-a="gpSaveEvent">Lưu</button></div></div></div>`;
}
function dayModal(gp, m, today) {
  const k = m.date, idx = buildIndex({ ...gp, ui: { ...gp.ui, q: "", fPri: "all", fCat: "all", filterGoalId: "all" } }, k, k), evs = idx.ev[k] || [], tks = idx.tk[k] || [], dls = idx.dl[k] || [];
  return `<div class="gp-modal" role="dialog" aria-modal="true"><div class="gp-row"><div><h3 style="font-size:17px">${weekdayName(k)}, ${formatShortDate(k)}${k === today ? " · Hôm nay" : ""}</h3></div><span class="gp-sp"></span><button class="gp-ico" data-a="gpClose" aria-label="Đóng">✕</button></div>
    <div><div class="gp-mu" style="margin-bottom:6px">Tô màu ngày (bấm lại để bỏ)</div><div class="gp-paint">${gp.eventCats.map(c => `<button class="${gp.events.some(e => e.auto && e.catId === c.id && e.start === k && e.end === k) ? "on" : ""}" style="--c:${esc(c.color)}" data-a="gpPaint" data-d="${k}" data-c="${esc(c.id)}">${dot(c.color)}${esc(c.name)}</button>`).join("")}</div></div>
    <div><div class="gp-mu" style="margin-bottom:4px">Sự kiện (${evs.length})</div>${evs.map(e => `<div class="gp-row" style="padding:3px 0">${dot(evCat(gp, e.catId).color)}<span data-a="gpEditEvent" data-id="${esc(e.id)}" style="cursor:pointer;font-size:13px">${esc(e.title)}</span><span class="gp-mu">${fmtShort(e.start)}${e.end !== e.start ? " – " + fmtShort(e.end) : ""}</span><span class="gp-sp"></span><button class="gp-ico" data-a="gpEditEvent" data-id="${esc(e.id)}">✎</button><button class="gp-ico x" data-a="gpDelEvent" data-id="${esc(e.id)}">✕</button></div>`).join("") || `<div class="gp-empty">Chưa có sự kiện.</div>`}</div>
    <div><div class="gp-mu" style="margin-bottom:4px">Công việc (${tks.length + dls.length})</div>${[...tks, ...dls].map(t => `<div class="gp-row" style="padding:3px 0"><input type="checkbox" class="gp-chk" ${t.done ? "checked" : ""} data-a="gpToggleDone" data-id="${esc(t.id)}"/><span data-a="gpEditTask" data-id="${esc(t.id)}" style="cursor:pointer;font-size:13px;${t.done ? "text-decoration:line-through;opacity:.6" : ""}">${esc(t.title)}</span>${t.date !== k ? `<span class="gp-tag red">⚑ deadline</span>` : ""}<span class="gp-sp"></span><button class="gp-ico" data-a="gpEditTask" data-id="${esc(t.id)}">✎</button></div>`).join("") || `<div class="gp-empty">Chưa có công việc.</div>`}</div>
    <div class="gp-mf"><div class="gp-row"><button class="gp-btn pri" data-a="gpNewTask" data-d="${k}">＋ Công việc</button><button class="gp-btn" data-a="gpNewEvent" data-d="${k}">＋ Sự kiện nhiều ngày</button></div><button class="gp-btn" data-a="gpClose">Đóng</button></div></div>`;
}
function modalHtml(gp, today) {
  const m = gp.ui.modal; if (!m) return "";
  const inner = m.type === "task" ? taskModal(gp, m) : m.type === "event" ? eventModal(gp, m) : m.type === "day" ? dayModal(gp, m, today) : "";
  return inner ? `<div class="gp-backdrop">${inner}</div>` : "";
}

/* ---------- trang chính ---------- */
export function renderGoalsPlanner() {
  try {
    ensureGoalsStyle();
    const gp = ensurePlanner(state);
    if (consumeMigrated()) save();
    const u = gp.ui, today = todayKey(), classic = u.viewMode === "classic";
    const seg = `<div class="gp-seg"><button class="${!classic ? "on" : ""}" data-a="gpMode" data-mode="planner">Planner</button><button class="${classic ? "on" : ""}" data-a="gpMode" data-mode="classic">Quests / Notes / Links cũ</button></div>`;
    if (classic) return `<div class="gp"><div class="gp-row">${seg}</div></div>`;

    const open = gp.tasks.filter(t => !t.done), ds = doneStats(gp, today), ws = weekStats(gp, weekStart(today), true), rem = reminders(gp, today);
    const pill = (t, c) => `<span class="gp-pill ${c}" data-a="gpEditTask" data-id="${esc(t.id)}" title="${esc(t.title)}">${c === "red" ? "⚠" : c === "amb" ? "⏰" : "🔔"} ${esc(t.title)}${t.deadline ? " · " + fmtShort(t.deadline) : ""}</span>`;
    const hasRem = rem.overdue.length + rem.today.length + rem.soon.length > 0, filtered = u.q || u.fPri !== "all" || u.fCat !== "all" || u.filterGoalId !== "all";
    const cur = buildWeek(gp, weekStart(today), "this"), nxt = buildWeek(gp, addDays(weekStart(today), 7), "next");
    return `<div class="gp" aria-label="Goals Planner">
      <div class="gp-head"><div><div class="gp-eye">Goals Planner · v${GOALS_VERSION}</div><h2>Kế hoạch & công việc</h2><div class="gp-mu">${weekdayName(today)}, ${formatShortDate(today)} · Tuần ${isoWeek(today).week}</div></div>
        <div class="gp-row"><button class="gp-btn pri" data-a="gpNewTask" data-d="${today}">＋ Công việc</button><button class="gp-btn" data-a="gpNewEvent" data-d="${today}">＋ Sự kiện</button>${seg}</div></div>
      <div class="gp-stats">${[["Đang mở", open.length, ""], ["Tiến độ tuần", ws.pct + "%", ""], ["Quá hạn", rem.overdue.length, rem.overdue.length ? "warn" : ""], ["Xong tuần này", ds.week, ""], ["Xong tháng này", ds.month, ""], ["Tổng đã xong", ds.total, ""]].map(([l, n, c]) => `<div class="gp-stat ${c}"><small>${l}</small><b>${n}</b></div>`).join("")}</div>
      ${hasRem ? `<div class="gp-card gp-rem"><span class="gp-mu">Nhắc việc:</span>${rem.overdue.slice(0, 4).map(t => pill(t, "red")).join("")}${rem.today.slice(0, 4).map(t => pill(t, "amb")).join("")}${rem.soon.slice(0, 4).map(t => pill(t, "blu")).join("")}</div>` : ""}
      <div class="gp-filters"><input class="gp-in" id="gp-search" data-gp-q placeholder="🔍 Tìm công việc, ghi chú…" value="${esc(u.q)}" style="min-width:210px"/>
        <select class="gp-in" data-gp-f="fPri" aria-label="Ưu tiên">${opt("all", "Mọi ưu tiên", u.fPri)}${PRIORITIES.map(p => opt(p.id, p.label, u.fPri)).join("")}</select>
        <select class="gp-in" data-gp-f="fCat" aria-label="Danh mục">${opt("all", "Mọi danh mục", u.fCat)}${gp.taskCats.map(c => opt(c.id, c.name, u.fCat)).join("")}</select>
        ${gp.goals.length ? `<select class="gp-in" data-gp-f="filterGoalId" aria-label="Goal">${opt("all", "Mọi Goal", u.filterGoalId)}${gp.goals.map(g => opt(g.id, g.title, u.filterGoalId)).join("")}</select>` : ""}
        ${filtered ? `<button class="gp-btn sm" data-a="gpClearFilters">Xóa lọc</button>` : ""}</div>
      <div class="gp-weeks">${weekCard(gp, cur, "this", today)}${weekCard(gp, nxt, "next", today)}</div>
      ${doneCard(gp, today)}${calendarCard(gp, today)}${statsCard(gp, today)}${goalsCard(gp)}
      ${modalHtml(gp, today)}</div>`;
  } catch (err) {
    return `<div class="panel" style="margin-top:12px"><b>Không tải được Goals Planner:</b> <span class="mute">${esc(err?.message || String(err))}</span></div>`;
  }
}
