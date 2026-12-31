// FUNDS: tiền được phân bổ vào đâu, ai đóng, đóng khi nào, đã dùng bao nhiêu. Số dư tính từ sổ, không sửa tay.
import { state } from "../store.js";
import { esc } from "../views.js";
import { vnd, fmtDateVN } from "./finData.js";
import { todayStr } from "./engine.js";
import { fundTotals, fundMonth, paidIn, ymOf, amt, isFundSpend, isSaving, ready, assetValue, interest } from "./finCalc.js";
import { moneyUi, openBtn, placeName } from "./finMoney.js";
import { mini, who, fundBadge, monthBar } from "./finPresent.js";

const n = x => Number(x) || 0;
const money = x => (x ? vnd(x) : "—");
const sum = a => a.reduce((s, x) => s + n(x), 0);
export const fundsUi = { month: "" };

function logLine(l) {
  const out = n(l.amount) < 0, way = l.accountId ? `từ ${placeName(l.accountId)}${l.toAccountId ? ` sang ${placeName(l.toAccountId)}` : ""}` : "";
  return `<div class="fd-tx"><span>${fmtDateVN(l.date)} · ${who(l.person)}${out ? " · Bù vượt ngân sách" : " đóng"}${way ? ` · ${esc(way)}` : ""}${l.note ? ` · ${esc(l.note)}` : ""}</span><b class="${out ? "fhv-neg" : "fhv-pos"}">${out ? "" : "+"}${vnd(l.amount)}</b><span>${out ? "" : openBtn("log", l.id, "Sửa") + " "}<button type="button" class="fhv-btn sm bad" data-a="hvmDelLog" data-id="${esc(l.id)}">Xóa</button></span></div>`;
}
const spendLine = t => `<div class="fd-tx"><span>${fmtDateVN(t.date)} · ${who(t.payer || t.actor)} ${t.type === "Trả nợ" ? "trả nợ" : "chi"} · ${esc(t.content)}</span><b class="fhv-neg">-${vnd(amt(t))}</b><button type="button" class="fhv-btn sm" data-a="finTab" data-t="history">Mở HISTORY</button></div>`;

export function renderFunds() {
  const f = state.finance, today = todayStr(), ym = f.filters.month || today.slice(0, 7), logs = f.fundLogs || [];
  const funds = f.funds.filter(x => !x.archived).map(x => ({ x, t: fundTotals(f, x), m: fundMonth(f, x, ym, today) }));
  const all = k => sum(funds.map(o => o.m[k])), usedNow = sum(f.historyTx.filter(t => isFundSpend(t) && ymOf(t) === ym).map(amt)) - sum(logs.filter(l => n(l.amount) < 0 && ymOf(l) === ym).map(l => l.amount));

  const rows = funds.map(({ x, t, m }) => {
    const open = moneyUi.open["f_" + x.id], pct = n(x.target) ? Math.round(t.contributed / n(x.target) * 100) : 0;
    const items = !open ? [] : [...logs.filter(l => l.fundId === x.id).map(l => [l.date, logLine(l)]), ...f.historyTx.filter(h => isFundSpend(h) && h.fundId === x.id).map(h => [h.date, spendLine(h)])].sort((a, b) => String(b[0]).localeCompare(String(a[0])));
    return `<tr class="fd-month" data-a="hvmToggle" data-k="f_${esc(x.id)}" tabindex="0"><td>${open ? "▾" : "▸"} <b>${esc(x.name)}</b>${pct ? `<div class="fhv-bar"><i class="${pct >= 100 ? "ok" : "warn"}" style="width:${Math.min(100, pct)}%"></i></div><small>${pct}% mục tiêu</small>` : ""}</td>
      <td class="num">${money(n(x.target))}</td><td class="num">${vnd(t.contributed)}</td><td class="num">${money(t.used)}</td><td class="num"><b class="${t.balance < 0 ? "fhv-neg" : ""}">${vnd(t.balance)}</b></td><td class="num">${n(x.target) ? vnd(t.missing) : "—"}</td><td>${fundBadge(m.status)}</td></tr>
      ${open ? `<tr class="fd-detail"><td colspan="7"><div class="pm-row"><span class="pm-note">${esc([].concat(x.details || []).join(" · "))}</span>${openBtn("fund", x.id, "Sửa quỹ")}</div>
        <p class="pm-note">Tháng ${+ym.slice(5)}: Hiếu ${vnd(m.h)} / ${vnd(m.qh)}, Vi ${vnd(m.v)} / ${vnd(m.qv)}.${x.opening ? ` Số dư trước khi có sổ: ${vnd(x.opening)}.` : ""}</p>${items.map(i => i[1]).join("") || `<p class="pm-note">Chưa có lần đóng hay chi nào.</p>`}</td></tr>` : ""}`;
  }).join("");

  const year = f.filters.fundYear || ym.slice(0, 4), pick = funds.some(o => o.x.id === f.filters.fundPick) ? f.filters.fundPick : "";
  const years = [...new Set([today.slice(0, 4), year, ...logs.map(l => ymOf(l).slice(0, 4))])].filter(Boolean).sort().reverse();
  const ids = pick ? [pick] : f.funds.map(x => x.id), paid = (m, p) => sum(ids.map(id => paidIn(f, id, m, p)));
  const list = Array.from({ length: 12 }, (_, i) => `${year}-${String(i + 1).padStart(2, "0")}`), shown = moneyUi.open.year ? list : list.filter(m => paid(m) || m === today.slice(0, 7) || fundsUi.month === m);
  const months = shown.map(m => {
    const open = fundsUi.month === m, a = logs.filter(l => ymOf(l) === m && ids.includes(l.fundId) && n(l.amount) > 0);
    return `<tr class="fd-month" data-a="hvFundMonth" data-m="${m}" tabindex="0"><td>${open ? "▾" : "▸"} Tháng ${+m.slice(5)}</td><td class="num">${money(paid(m, "Hiếu"))}</td><td class="num">${money(paid(m, "Vi"))}</td><td class="num"><b>${money(paid(m))}</b></td></tr>
      ${open ? `<tr class="fd-detail"><td colspan="4">${a.map(l => `<small>${esc(f.funds.find(x => x.id === l.fundId)?.name || "")}</small>${logLine(l)}`).join("") || "Chưa có lần đóng nào."}</td></tr>` : ""}`;
  }).join("");

  const savings = f.assets.filter(a => ready(a) && isSaving(a)).map(a => {
    const g = assetValue(f, a), i = interest(g, a.rate, a.startDate, a.maturityDate, a.method), fd = f.funds.find(x => x.id === a.fundId), line = (l, v) => `<div class="pm-line"><span>${l}</span><b>${v}</b></div>`;
    return `<div class="pm-saving"><div class="pm-row"><b>${esc(a.name)}</b>${openBtn("asset", a.id, "Sửa lãi suất")}</div><small>${fd ? `Thuộc ${esc(fd.name)}` : "Không thuộc quỹ nào"}</small>
      ${line("Tiền gốc", vnd(g))}${line("Lãi suất năm", `${String(n(a.rate)).replace(".", ",")}%`)}${line("Lãi dự kiến một tháng", vnd(i.month))}${line("Lãi dự kiến một ngày", vnd(i.day))}${line(a.maturityDate ? `Gốc và lãi đến ${fmtDateVN(a.maturityDate)}` : "Gốc và lãi sau 1 năm", vnd(i.final))}</div>`;
  }).join("");

  return `<div class="fd pm">${monthBar(ym)}
    <div class="pm-kpis pm-k4">${mini("Tổng trong các quỹ", vnd(sum(funds.map(o => o.t.balance))), "Đã nằm trong tài khoản, tiết kiệm")}${mini("Hiếu đóng tháng này", vnd(all("h")), `Định mức ${vnd(all("qh"))}`, "pm-h")}${mini("Vi đóng tháng này", vnd(all("v")), `Định mức ${vnd(all("qv"))}`, "pm-v")}${mini("Đã dùng tháng này", vnd(usedNow), "Chi, trả nợ và bù từ quỹ", "fhv-neg")}</div>
    <div class="fhv-card"><h3 class="fhv-card-title">Danh sách quỹ<span class="pm-btns">${openBtn("log", "", "+ Hiếu đóng", "sm ok", `data-p="Hiếu"`)}${openBtn("log", "", "+ Vi đóng", "sm ok", `data-p="Vi"`)}${openBtn("fund", "", "+ Quỹ")}</span></h3>
      <div class="fhv-tbl-wrap"><table class="fhv-tbl pm-list"><thead><tr><th>Quỹ</th><th class="num">Mục tiêu</th><th class="num">Đã đóng</th><th class="num">Đã dùng</th><th class="num">Hiện có</th><th class="num">Còn thiếu</th><th>Tháng ${+ym.slice(5)}</th></tr></thead><tbody>${rows}</tbody></table></div><p class="pm-note">Bấm một quỹ để xem tiền đến từ đâu, ai đóng, đóng khi nào.</p></div>
    <div class="pm-two"><div class="fhv-card"><h3 class="fhv-card-title">Đóng góp theo tháng<span class="pm-btns"><select class="fhv-in" data-hf="fundPick" aria-label="Quỹ"><option value="">Mọi quỹ</option>${funds.map(o => `<option value="${esc(o.x.id)}" ${o.x.id === pick ? "selected" : ""}>${esc(o.x.name)}</option>`).join("")}</select><select class="fhv-in" data-hf="fundYear" aria-label="Năm">${years.map(y => `<option ${y === year ? "selected" : ""}>${y}</option>`).join("")}</select></span></h3>
      <table class="fhv-tbl pm-tbl"><thead><tr><th>Tháng</th><th class="num pm-h">Hiếu</th><th class="num pm-v">Vi</th><th class="num">Tổng</th></tr></thead><tbody>${months}</tbody><tfoot><tr class="pm-strong"><td>Cả năm ${esc(year)}</td>${["Hiếu", "Vi", null].map(p => `<td class="num">${money(sum(list.map(m => paid(m, p))))}</td>`).join("")}</tr></tfoot></table>
      <button type="button" class="fhv-btn sm" data-a="hvmToggle" data-k="year">${moneyUi.open.year ? "Chỉ hiện tháng có đóng" : "Hiện đủ 12 tháng"}</button></div>
    <div class="fhv-card"><h3 class="fhv-card-title">Tiền quỹ đang gửi tiết kiệm${openBtn("asset", "", "+ Sổ tiết kiệm")}</h3>${savings || `<div class="fhv-empty">Chưa có sổ tiết kiệm. Thêm sổ và chọn quỹ để xem lãi mỗi tháng, mỗi ngày.</div>`}<p class="pm-note">Lãi chỉ là dự kiến, chưa cộng vào tài sản. Khi nhận lãi, ghi một khoản Thu với danh mục Lãi.</p></div></div></div>`;
}
