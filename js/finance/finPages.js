import { state } from "../store.js";
import { esc } from "../views.js";
import { money, major, rate, totals, earnings, nextDue, fmtDate, activeOn, monthlyEq, CUR } from "./engine.js";

const FREQS = { daily: "Hằng ngày", weekly: "Hằng tuần", monthly: "Hằng tháng", quarterly: "Hằng quý", yearly: "Hằng năm" };
const STAT = { active: "Đang chạy", paused: "Tạm dừng", cancelled: "Đã hủy" };
const mj = m => money(major(m));
const fp = (t, b, c = "") => `<div class="fp ${c}"><div class="fp-t">${t}</div>${b}</div>`;

export function liveCard() {
  const c = state.finance.settings.counter, e = earnings(), dg = state.finance.settings.currency === "VND" ? 2 : 6;
  return `<div class="fp f-live"><div class="f-live-h"><div><div class="fp-t" style="color:#ddd6fe">LIVE EARNINGS · ƯỚC TÍNH</div><div class="f-live-n" id="live">${money(major(rate() * c.seconds), dg)}</div><div class="mute" id="live-st" style="color:#ddd6fe">${c.running ? "Đang đếm" : "Đã tạm dừng"}</div></div>
    <div class="f-live-b"><button class="fbtn" data-a="liveToggle">${c.running ? "⏸ Tạm dừng" : "▶ Bắt đầu"}</button><button class="fbtn" data-a="liveReset">↺ Đặt lại</button></div></div>
    <div class="f-seg"><span class="${c.mode === "working" ? "on" : ""}" data-a="liveMode" data-m="working">Giờ làm việc</span><span class="${c.mode === "continuous" ? "on" : ""}" data-a="liveMode" data-m="continuous">Trung bình liên tục</span></div>
    <div class="mute" style="color:#ddd6fe;margin-top:8px;font-size:12px">Đây là thu nhập ước tính theo cấu hình, không phải tiền thực nhận. Bộ đếm chỉ chạy khi trang đang mở. ${e.monthly ? "" : "Hãy thêm thu nhập ở mục Recurring để bắt đầu."}</div></div>`;
}
export function earningCards() {
  const e = earnings(), L = [["Mỗi phút", mj(e.perMin)], ["Mỗi giờ", mj(e.perHour)], ["Mỗi ngày làm", mj(e.perDay)], ["Mỗi tháng", mj(e.monthly)], ["Mỗi năm", mj(e.annual)]];
  return `<div class="f-metrics">${L.map(([l, v]) => `<div class="fp"><div class="fp-t">${l}</div><div class="fp-n">${v}</div></div>`).join("")}</div>`;
}
export function fixedSummary() {
  const t = totals(), e = earnings(), yr = t.fixedM * 12;
  const row = (l, v, c = "") => `<div class="f-row"><span>${l}</span><b class="${c}">${v}</b></div>`;
  return fp("Chi phí cố định", row("Mỗi tháng", mj(t.fixedM), "neg") + row("Mỗi năm", mj(yr)) + row("Trung bình mỗi ngày", mj(yr / 365)) + row("Mỗi giờ làm việc", mj(e.hours ? yr / e.hours : 0)) + row("Chiếm % thu nhập", +(t.ratio * 100).toFixed(2) + "%") + row("Còn lại mỗi tháng", mj(t.remM), "pos") + row("Còn lại mỗi năm", mj(t.remM * 12), "pos"));
}

function item(r) {
  const nd = r.status === "active" ? nextDue(r) : null;
  return `<div class="li" style="align-items:flex-start"><div><b>${esc(r.name)}</b> <span class="badge">${STAT[r.status]}</span><div class="mute" style="font-size:12px">${esc(r.category || "—")} · ${FREQS[r.frequency]} · ngày ${r.day}${nd ? " · kế tiếp " + fmtDate(nd) : ""}${r.method ? " · " + esc(r.method) : ""}</div>${r.notes ? `<div class="mute" style="font-size:12px">${esc(r.notes)}</div>` : ""}</div>
    <div style="text-align:right;white-space:nowrap"><b class="${r.kind === "income" ? "pos" : "neg"}">${r.kind === "income" ? "+" : "-"}${money(r.amount)}</b><div class="f-act"><span data-a="finEdit" data-id="${r.id}">Sửa</span><span data-a="finPause" data-id="${r.id}">${r.status === "active" ? "Tạm dừng" : "Tiếp tục"}</span><span data-a="finDup" data-id="${r.id}">Nhân bản</span><span class="x" data-a="finDel" data-id="${r.id}">Xóa</span></div></div></div>`;
}
function dueItems() {
  const f = state.finance, now = new Date(), ym = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`, today = `${ym}-${String(now.getDate()).padStart(2, "0")}`;
  return (f.recurring || []).filter(r => activeOn(r, now)).map(r => {
    const day = Math.min(28, Math.max(1, parseInt(r.day, 10) || 1));
    const period = r.frequency === "yearly" ? `${now.getFullYear()}` : r.frequency === "daily" ? today : `${ym}-${String(day).padStart(2, "0")}`;
    const dueDate = r.frequency === "daily" ? today : `${ym}-${String(day).padStart(2, "0")}`;
    const dup = r.lastPeriod === period || (f.transactions || []).some(t => t.recurringId === r.id && t.periodKey === period);
    return (!dup && dueDate <= today) ? { r, period, dueDate } : null;
  }).filter(Boolean);
}

export function recurringView() {
  const f = state.finance, ed = f.recurring.find(r => r.id === f.editId) || { kind: "expense", frequency: "monthly", day: 1, status: "active" };
  const o = (obj, sel) => Object.entries(obj).map(([k, l]) => `<option value="${k}" ${k === sel ? "selected" : ""}>${l}</option>`).join("");
  const t = totals(), list = k => f.recurring.filter(r => r.kind === k), dues = dueItems();
  const dueCard = dues.length ? fp("Nhắc nhập liệu định kỳ đến hạn (chống trùng lặp)", dues.map(({ r, period }) =>
    `<div class="f-row"><span><b>${esc(r.name)}</b> <small class="mute">${esc(period)} · ${r.kind === "income" ? "Thu" : "Chi"}</small></span><span><b class="${r.kind === "income" ? "pos" : "neg"}">${r.kind === "income" ? "+" : "-"}${money(r.amount)}</b> <button class="fbtn pri" style="margin-left:8px" data-a="recPost" data-id="${r.id}" data-period="${esc(period)}">✓ Ghi nhận</button></span></div>`).join("")) : "";
  return dueCard + `<div class="f-grid f-two">${fp("Tổng quan", `<div class="f-row"><span>Thu nhập / tháng</span><b class="pos">${mj(t.incomeM)}</b></div><div class="f-row"><span>Chi cố định / tháng</span><b class="neg">${mj(t.fixedM)}</b></div><div class="f-row"><span>Còn lại / tháng</span><b>${mj(t.remM)}</b></div><p class="mute" style="font-size:12px;margin-top:8px">Quy đổi theo tháng: ngày ×365/12, tuần ×52/12, quý ÷3, năm ÷12. Chỉ tính mục "Đang chạy" và trong khoảng ngày bắt đầu–kết thúc.</p>`)}
  ${fp(f.editId ? "Sửa mục" : "Thêm mục", `<div class="f-form">
    <select id="r-k" class="in"><option value="expense" ${ed.kind === "expense" ? "selected" : ""}>Chi phí cố định</option><option value="income" ${ed.kind === "income" ? "selected" : ""}>Thu nhập định kỳ</option></select>
    <input id="r-n" class="in" placeholder="Tên (vd: Tiền điện)" value="${esc(ed.name || "")}"/><input id="r-c" class="in" placeholder="Danh mục" value="${esc(ed.category || "")}"/>
    <input id="r-a" class="in" type="number" min="0" step="0.01" placeholder="Số tiền" value="${ed.amount ?? ""}"/>
    <select id="r-f" class="in">${o(FREQS, ed.frequency)}</select><input id="r-d" class="in" type="number" min="1" max="31" placeholder="Ngày thanh toán" value="${ed.day}"/>
    <label class="mute">Bắt đầu <input id="r-s" class="in" type="date" value="${ed.startDate || ""}"/></label><label class="mute">Kết thúc <input id="r-e" class="in" type="date" value="${ed.endDate || ""}"/></label>
    <input id="r-m" class="in" placeholder="Phương thức (tiền mặt, chuyển khoản...)" value="${esc(ed.method || "")}"/><select id="r-st" class="in">${o(STAT, ed.status)}</select>
    <input id="r-note" class="in" placeholder="Ghi chú" value="${esc(ed.notes || "")}" style="grid-column:1/-1"/></div>
    <div class="form"><button class="btn pri" data-a="finSave">${f.editId ? "Lưu thay đổi" : "Thêm"}</button>${f.editId ? `<button class="btn" data-a="finCancel">Hủy</button>` : ""}</div>`)}</div>
  <div class="f-grid f-two">${fp("Thu nhập định kỳ", list("income").map(item).join("") || `<p class="mute">Chưa có. Thêm lương để bật Live Earnings.</p>`)}${fp("Chi phí cố định", list("expense").map(item).join("") || `<p class="mute">Chưa có chi phí cố định.</p>`)}</div>`;
}
export function settingsView() {
  const s = state.finance.settings, sc = s.schedule;
  return `<div class="f-grid f-two">${fp("Lịch làm việc & tiền tệ", `<div class="f-form">
    <label class="mute">Giờ làm / ngày<input id="sc-h" class="in" type="number" step="0.5" value="${sc.hoursPerDay}"/></label><label class="mute">Ngày làm / tuần<input id="sc-d" class="in" type="number" value="${sc.daysPerWeek}"/></label>
    <label class="mute">Tuần làm / năm<input id="sc-w" class="in" type="number" value="${sc.weeksPerYear}"/></label><label class="mute">Giờ bắt đầu làm<input id="sc-t" class="in" type="time" value="${sc.startTime || "08:00"}"/></label>
    <label class="mute">Tiền tệ<select id="sc-cur" class="in">${Object.keys(CUR).map(c => `<option ${c === s.currency ? "selected" : ""}>${c}</option>`).join("")}</select></label></div>
    <div class="form"><button class="btn pri" data-a="finSettings">Lưu cài đặt</button></div><p class="mute" style="font-size:12px">Đổi tiền tệ chỉ đổi cách hiển thị, không quy đổi tỷ giá các số đã nhập.</p>`)}
  ${fp("Sao lưu & xuất dữ liệu", `<div class="form" style="margin-top:0"><button class="btn pri" data-a="fExpJson">Xuất JSON</button><button class="btn" data-a="fImpJson">Nhập JSON</button><button class="btn" data-a="fExpCsv">Xuất CSV (khoản chi + công nợ)</button><input type="file" id="fin-imp" accept=".json" style="display:none"/></div><p class="mute" style="font-size:12px">Nhập JSON chỉ thêm mục chưa có (theo ID), không ghi đè và không tạo trùng. Claude Financial Context sẽ làm ở bước sau.</p>`)}</div>`;
}
