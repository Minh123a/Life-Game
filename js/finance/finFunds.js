// FUNDS UI. Số "đã đóng" chỉ tính từ finance.fundLogs.
import { state } from "../store.js";
import { esc } from "../views.js";
import { vnd, fmtDateVN } from "./finData.js";

export const fundsUi = { month: "", form: null }; // form: null | {} (thêm) | log (sửa)
const n = x => Number(x) || 0;
const ymd = () => new Date().toLocaleDateString("sv-SE");
const ym = l => String(l.date || l.month || "").slice(0, 7);
const sum = a => a.reduce((s, l) => s + n(l.amount), 0);
const by = (a, p) => sum(a.filter(l => l.person === p));
const money = x => x ? vnd(x) : "—";

export function renderFunds() {
  const f = state.finance, logs = f.fundLogs || [];
  const year = f.filters.fundYear || ymd().slice(0, 4);
  const years = [...new Set([ymd().slice(0, 4), year, ...logs.map(l => ym(l).slice(0, 4))])].sort().reverse();
  const inYear = logs.filter(l => ym(l).startsWith(year));
  const h = by(logs, "Hiếu"), v = by(logs, "Vi");
  const goals = f.funds.filter(x => n(x.target) > 0);
  const goal = goals.reduce((s, x) => s + n(x.target), 0);
  const done = sum(logs.filter(l => goals.some(x => x.id === l.fundId)));
  const pct = goal ? done / goal * 100 : 0;
  const name = id => f.funds.find(x => x.id === id)?.name || id;
  const kpi = (t, x, c = "") => `<div class="fhv-card ${c}"><div class="fhv-kpi-label">${t}</div><div class="fhv-kpi-val">${vnd(x)}</div></div>`;

  const rows = Array.from({ length: 12 }, (_, i) => {
    const m = `${year}-${String(i + 1).padStart(2, "0")}`;
    const a = inYear.filter(l => ym(l) === m), open = fundsUi.month === m;
    const detail = !open ? "" : `<tr class="fd-detail"><td colspan="4">${a.length ? [...a].sort((x, y) => x.date.localeCompare(y.date)).map(l =>
      `<div class="fd-tx"><span>${fmtDateVN(l.date)} · <b class="${l.person === "Vi" ? "fd-v" : "fd-h"}">${esc(l.person)}</b> · ${esc(name(l.fundId))}${l.note ? ` · ${esc(l.note)}` : ""}</span><b>${vnd(l.amount)}</b><span><button class="fhv-btn sm" data-a="hvFundEdit" data-id="${esc(l.id)}">Sửa</button> <button class="fhv-btn sm bad" data-a="hvDelFundLog" data-id="${esc(l.id)}">Xóa</button></span></div>`).join("") : "Chưa có giao dịch."}</td></tr>`;
    return `<tr class="fd-month" data-a="hvFundMonth" data-m="${m}" tabindex="0"><td>${open ? "▾" : "▸"} Tháng ${i + 1}</td><td class="num">${money(by(a, "Hiếu"))}</td><td class="num">${money(by(a, "Vi"))}</td><td class="num"><b>${money(sum(a))}</b></td></tr>${detail}`;
  }).join("");

  const alloc = f.funds.map(x => {
    const rh = n(x.ratioHieu ?? x.ratio), rv = n(x.ratioVi ?? x.ratio);
    return { x, rh, rv, h: Math.round(n(f.config.incomeHieu) * rh / 100), v: Math.round(n(f.config.incomeVi) * rv / 100) };
  });
  const inp = (id, label, val) => `<label class="fhv-field">${label}<input id="${id}" class="fhv-in" type="number" min="0" value="${n(val)}"/></label>`;
  const e = fundsUi.form;
  const form = !e ? "" : `<div class="fd-modal"><div class="fhv-card">
    <h3 class="fhv-card-title">${e.id ? "Sửa" : "Thêm"} giao dịch</h3>
    <label class="fhv-field">Ngày đóng<input id="fl-date" class="fhv-in" type="date" value="${esc(e.date || ymd())}"/></label>
    <label class="fhv-field">Người đóng<select id="fl-person" class="fhv-in">${["Hiếu", "Vi"].map(p => `<option ${p === e.person ? "selected" : ""}>${p}</option>`).join("")}</select></label>
    <label class="fhv-field">Quỹ nhận tiền<select id="fl-fund" class="fhv-in">${f.funds.map(x => `<option value="${esc(x.id)}" ${x.id === e.fundId ? "selected" : ""}>${esc(x.name)}</option>`).join("")}</select></label>
    <label class="fhv-field">Số tiền (VND)<input id="fl-amt" class="fhv-in" type="number" min="1" value="${e.amount || ""}"/></label>
    <label class="fhv-field">Ghi chú<input id="fl-note" class="fhv-in" value="${esc(e.note || "")}"/></label>
    <div><button class="fhv-btn pri" data-a="hvFundSave">Lưu</button> <button class="fhv-btn" data-a="hvFundClose">Hủy</button></div>
  </div></div>`;

  return `<div class="fd">
  <div class="fd-kpis">${kpi("Hiếu đã đóng", h, "fd-h")}${kpi("Vi đã đóng", v, "fd-v")}${kpi("Cả hai đã đóng", h + v)}${kpi("Mục tiêu tích lũy", goal)}</div>
  <div class="fd-bar"><i style="width:${Math.min(100, pct)}%"></i></div>
  <div class="fd-head"><span>${pct.toFixed(1).replace(".", ",")}% · ${vnd(done)} / ${vnd(goal)} (quỹ có mục tiêu)</span>
    <span><select class="fhv-in" data-hf="fundYear">${years.map(y => `<option ${y === year ? "selected" : ""}>${y}</option>`).join("")}</select> <button class="fhv-btn ok" data-a="hvFundAdd" data-p="Hiếu">+ Hiếu đóng</button> <button class="fhv-btn ok" data-a="hvFundAdd" data-p="Vi">+ Vi đóng</button></span></div>
  <div class="fd-grid">
    <div class="fhv-card fhv-tbl-wrap"><table class="fhv-tbl">
      <thead><tr><th>Tháng</th><th class="num fd-h">Hiếu</th><th class="num fd-v">Vi</th><th class="num">Tổng tháng</th></tr></thead>
      <tbody>${rows}</tbody>
      <tfoot><tr><th>Tổng năm ${esc(year)}</th><th class="num">${money(by(inYear, "Hiếu"))}</th><th class="num">${money(by(inYear, "Vi"))}</th><th class="num">${money(by(inYear, "Hiếu") + by(inYear, "Vi"))}</th></tr></tfoot>
    </table></div>
    <div>
      <div class="fhv-card fhv-tbl-wrap"><h3 class="fhv-card-title">Phân bổ theo kế hoạch</h3><table class="fhv-tbl">
        <thead><tr><th>Quỹ</th><th class="num">Hiếu/tháng</th><th class="num">Vi/tháng</th><th class="num">Tổng/tháng</th></tr></thead>
        <tbody>${alloc.map(a => `<tr><td>${esc(a.x.name)}</td><td class="num">${vnd(a.h)}</td><td class="num">${vnd(a.v)}</td><td class="num">${vnd(a.h + a.v)}</td></tr>`).join("")}</tbody></table>
        ${alloc.map(({ x, rh, rv }) => `<details><summary>${esc(x.name)}</summary>
          <p>${esc([].concat(x.details || []).join(" · "))}<br>Đã đóng theo giao dịch: <b>${vnd(sum(logs.filter(l => l.fundId === x.id)))}</b></p>
          <div class="fd-form">${inp(`frh-${x.id}`, "% Hiếu", rh)}${inp(`frv-${x.id}`, "% Vi", rv)}${inp(`fs-${x.id}`, "Đã tích lũy (sổ quỹ)", x.saved)}${inp(`ft-${x.id}`, "Mục tiêu", x.target)}</div>
          <button class="fhv-btn sm pri" data-a="hvSaveFund" data-id="${esc(x.id)}">Lưu</button></details>`).join("")}
      </div>
      <details class="fhv-card"><summary>Thu nhập & công nợ</summary><div class="fd-form">${inp("cfg-inc-h", "Thu nhập Hiếu", f.config.incomeHieu)}${inp("cfg-inc-v", "Thu nhập Vi", f.config.incomeVi)}${inp("cfg-assets", "Tài sản đầu kỳ", f.config.openingAssets)}${inp("cfg-debt-h", "Nợ Hiếu", f.config.debtHieu)}${inp("cfg-debt-v", "Nợ Vi", f.config.debtVi)}</div><button class="fhv-btn pri" data-a="hvSaveConfig">Lưu</button></details>
    </div>
  </div>${form}</div>`;
}
