// TRANG TỔNG QUÁT: phần "Tổng quan" của tab Tài sản & Quỹ. Sáu phần theo bảng của Minh, mỗi ô bấm vào để xem chi tiết (finDrill.js).
import { esc } from "../views.js";
import { vnd, fmtDateVN } from "./finData.js";
import { todayStr } from "./engine.js";
import { GIFT_FUND, forecast, goalPlan, shiftMonth, waitingFor, SPEND_FUNDS } from "./finCalc.js";
import { debtBoard, monthRow, saveRow, spendFunds } from "./finBoardData.js";
import { cardFunds, projectCost } from "./finMoney.js";
import { icon } from "./finIcons.js";
import { card, empty, fold, monthBar, openBtn } from "./finUi.js";
import { moneyUi } from "./finMoney.js";
import { carousel } from "../ui/arc.js";

const sum = (a, fn) => a.reduce((s, x) => s + (Number(fn(x)) || 0), 0);
const pctText = r => r.map(x => `${String(x).replace(".", ",")}%`).join(", ");
/** Biểu tượng và màu của từng quỹ. Không dùng xanh dương và hồng vì đó là màu của Hiếu và Vi. Mục tiêu tự đặt dùng biểu tượng chung. */
const LOOK = { fund_chung: ["house", "violet"], fund_rieng: ["user", "amber"], fund_trano: ["landmark", "amber"], fund_dautu: ["sprout", "green"], fund_tietkiem: ["piggy-bank", "violet"], fund_sinhcon: ["baby", "amber"], fund_nhacua: ["house", "green"], fund_giadinh: ["shopping-bag", "violet"], fund_nangcap: ["sparkles", "violet"] };
const badge = (id, def = ["target", "green"]) => { const [i, c] = LOOK[id] || def; return `<i class="bd-ic ${c}">${icon(i, 19)}</i>`; };
/** Tên là nút mở chi tiết; bấm chỗ nào trên ô cũng được. */
const open = (name, o) => `<button type="button" class="bd-open" data-a="hvmOpen" data-k="drill" data-t="${o.t}" data-id="${esc(o.id || "")}">${esc(name)}</button>`;
const meter = (pct, c = "") => `<div class="bd-meter"><i class="${c}" style="width:${Math.max(0, Math.min(100, pct))}%"></i></div>`;
/** Vòng tiến độ, bên trong là biểu tượng hoặc số phần trăm. */
const ring = (pct, inside, c = "") => `<div class="bd-ring ${c}"><svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15.9"/>${pct > 0 ? `<circle class="on" cx="18" cy="18" r="15.9" pathLength="100" stroke-dasharray="${Math.min(100, pct)} 100"/>` : ""}</svg><span>${inside}</span></div>`;
const pair = (h, v) => `<div class="bd-pair"><span><i class="h"></i>Hiếu <b>${vnd(h)}</b></span><span><i class="v"></i>Vi <b>${vnd(v)}</b></span></div>`;
const neg = v => (v < 0 ? "fhv-neg" : "");

const spendTile = r => { const key = `bd_sp_${r.x.id}`, on = !!moneyUi.open[key], used = r.paid > 0 ? Math.round(r.spent / r.paid * 100) : r.spent > 0 ? 100 : 0, tone = r.left < 0 ? "bad" : used >= 80 ? "amber" : LOOK[r.x.id]?.[1];
  return `<div class="bd-tile"><div class="bd-head">${badge(r.x.id)}${open(r.x.name, { t: "fund", id: r.x.id })}</div>
  <div class="bd-big"><small>Còn lại</small><b class="${neg(r.left)}">${vnd(r.left)}</b></div>${meter(used, tone)}
  <button type="button" class="bd-more" data-a="hvmToggle" data-k="${esc(key)}" data-v="${on ? 0 : 1}" aria-expanded="${on}">${on ? "Ẩn chi tiết" : "Chi tiết"}</button>${on ? `${r.paid > 0 || r.spent > 0 ? `<div class="arc-usage"><span class="arc-badge ${r.left < 0 ? "bad" : used >= 80 ? "warn" : "ok"}">${r.paid > 0 ? `Đã dùng ${used}%` : "Quỹ chưa đóng"}</span></div>` : ""}<div class="bd-ends"><span>Đã chi <b>${vnd(r.spent)}</b></span><span>Tổng <b>${vnd(r.paid)}</b></span></div>${pair(r.h, r.v)}` : ""}</div>`; };
const saveTile = (f, r) => { const wait = waitingFor(f, r.x);
  return `<div class="bd-tile"><div class="bd-head">${badge(r.x.id)}${open(r.x.name, { t: "fund", id: r.x.id })}</div>
  <div class="bd-big"><small>${wait ? `Bắt đầu sau ${esc(wait.name.split(" – ")[0])}` : "Đóng trong tháng"}</small><b class="${r.h + r.v ? "" : "nil"}">${vnd(r.h + r.v)}</b></div>${r.h + r.v ? pair(r.h, r.v) : ""}
  ${r.count ? `<dl class="bd-rate"><div><dt>Lãi/năm</dt><dd>${r.rates.length ? pctText(r.rates) : "–"}</dd></div><div><dt>Lãi 6 tháng</dt><dd>${vnd(r.six)}</dd></div><div><dt>Lãi 1 tháng</dt><dd>${vnd(r.one)}</dd></div><div><dt>Ngày gửi</dt><dd>${r.date ? fmtDateVN(r.date) : "–"}</dd></div></dl>` : ""}</div>`; };
const debtRow = (r, today) => `<div class="bd-debt"><div>${open(r.name, r.gift ? { t: "gift" } : { t: "debt", id: r.id })}<b>${vnd(r.left)}</b></div>${meter(r.left ? r.saved / r.left * 100 : 0, "green")}
  <div class="bd-ends"><span>Đã tiết kiệm ${vnd(r.saved)}</span>${r.due ? `<span class="${r.due < today ? "fhv-neg" : ""}">Trả ${fmtDateVN(r.due)}</span>` : ""}</div></div>`;
const goalTile = g => `<div class="bd-tile bd-goal">${ring(g.pct, icon((LOOK[g.x.id] || ["target"])[0], 21), (LOOK[g.x.id] || ["", "green"])[1])}<div>${open(g.x.name, { t: "fund", id: g.x.id })}<b>${vnd(g.have)}</b><small>${g.target ? `${g.pct}% của ${vnd(g.target)}` : "Chưa đặt mức cần"}</small></div></div>`;

export function renderBoard(f, extra = "") {
  const today = todayStr(), cur = today.slice(0, 7), ym = f.filters.month || cur;
  const spend = spendFunds(f).map(x => monthRow(f, x, ym)), save = cardFunds(false).filter(x => !SPEND_FUNDS.includes(x.id) && x.id !== GIFT_FUND).map(x => saveRow(f, x, ym)), D = debtBoard(f), ahead = [0, 1, 2].map(i => forecast(f, shiftMonth(cur, i), today)), top = Math.max(1, ...ahead.flatMap(x => [x.income, x.need]));
  const goals = cardFunds(true).filter(x => x.id !== GIFT_FUND).map(x => ({ x, ...goalPlan(f, x, today) })), done = f.funds.filter(x => x.done && !x.archived), flow = (l, v, c) => `<span class="${c}"><em>${l}</em><b>${vnd(v)}</b><i style="width:${Math.max(0, v) / top * 100}%"></i></span>`;
  // Phần thu gọn: dòng tiêu đề giữ một con số chính, bấm mới mở chi tiết và nút thêm.
  const more = (key, title, right, body, side = "") => fold(moneyUi.open, key, title, right, () => `${side ? `<div class="pm-btns">${side}</div>` : ""}${body}`);
  return `<div class="dx-board"><div class="dx-col">${monthBar(ym)}
    ${card("Hằng tháng", spend.length ? `<div class="bd-grid g2">${spend.map(spendTile).join("")}</div>` : empty("Chưa có quỹ chi tiêu."), `${openBtn("batch", "", "Đóng quỹ", "sm pri")}${openBtn("setup", "", "Thiết lập")}`)}
    </div>
    <div class="dx-col fx-list">
    ${more("bd_invest", "Đầu tư và phát triển", save.length ? `<b>${vnd(sum(save, r => r.h + r.v))}</b>` : "", save.length ? `<div class="bd-grid g3">${save.map(r => saveTile(f, r)).join("")}</div>
      <div class="bd-sum">${pair(sum(save, r => r.h), sum(save, r => r.v))}<span>Lãi dự kiến <b class="fhv-pos">${vnd(sum(save, r => r.one))}</b>/tháng</span></div>` : empty("Chưa có quỹ để dành."))}
    ${more("bd_ahead", "Dự kiến chi tiêu 3 tháng", `<small>Còn lại tháng này</small> <b class="${ahead[0].left < 0 ? "fhv-neg" : ""}">${vnd(ahead[0].left)}</b>`, `<div class="bd-3">${ahead.map(x => `<button type="button" data-a="hvmOpen" data-k="drill" data-t="fc" data-ym="${x.ym}"><strong>Tháng ${+x.ym.slice(5)}</strong>${flow("Thu", x.income, "in-bar")}${flow("Chi", x.need, "out-bar")}<span class="left"><em>Còn lại</em><b class="${x.left < 0 ? "fhv-neg" : x.left > 0 ? "fhv-pos" : ""}">${vnd(x.left)}</b></span></button>`).join("")}</div>`, `${openBtn("fc", "", "+ Khoản dự kiến")}${openBtn("paste", "", "Dán bảng")}`)}
    ${more("bd_goals", "Mục tiêu", goals.length ? `<b>${goals.length}</b>` : "", goals.length ? carousel(goals.map(goalTile)) : empty("Chưa có mục tiêu."), openBtn("fund", "", "+ Mục tiêu", "sm", `data-t="goal"`))}
    ${more("bd_debts", "Nợ", D.rows.length ? `<b>${vnd(sum(D.rows, r => r.left))}</b>` : "", D.rows.length ? `<div class="bd-debts"><div class="bd-donut">${ring(D.pct, `<b>${D.pct}%</b>đã tiết kiệm`, "green")}<p><b>${vnd(D.saved)}</b>trên ${vnd(D.total)}</p></div><div>${D.rows.map(r => debtRow(r, today)).join("")}</div></div>` : empty("Chưa ghi khoản nợ nào."), openBtn("debt", "", "+ Khoản nợ"))}
</div></div>
    <div class="fx-list">${fold(moneyUi.open, "bd_done", "Dự án đã xong", done.length ? `<b>${done.length}</b>` : "", () => `${done.length ? `<div class="bd-grid g2">${done.map(x => { const v = projectCost(f, x); return `<div class="bd-tile bd-done"><i class="bd-ic green">${icon("check", 19)}</i>${open(x.name, { t: "project", id: x.id })}<b>${v ? vnd(v) : ""}</b></div>`; }).join("")}</div>` : empty("Chưa có dự án nào.")}<div class="pm-btns">${openBtn("project", "", "+ Dự án")}</div>`)}${extra}</div>
    <div class="pm-btns bd-paste">${openBtn("paste", "", "Dán từ bảng")}${openBtn("flow", "", "Lịch sử đóng góp")}</div>`;
}
