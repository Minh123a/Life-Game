// TRANG TỔNG QUÁT: phần "Tổng quan" của tab Tài sản & Quỹ. Sáu phần theo bảng của Minh, mỗi dòng bấm vào để xem chi tiết (finDrill.js).
import { esc } from "../views.js";
import { vnd, fmtDateVN } from "./finData.js";
import { todayStr } from "./engine.js";
import { GIFT_FUND, forecast, goalPlan, shiftMonth, waitingFor, SPEND_FUNDS } from "./finCalc.js";
import { debtBoard, monthRow, saveRow, spendFunds } from "./finBoardData.js";
import { cardFunds, projectCost } from "./finMoney.js";
import { bar, card, empty, monthBar, openBtn } from "./finUi.js";

const sum = (a, fn) => a.reduce((s, x) => s + (Number(fn(x)) || 0), 0), v0 = v => (v ? vnd(v) : "–");
const pctText = r => r.map(x => `${String(x).replace(".", ",")}%`).join(", ");
/** Tên dòng là nút mở chi tiết; bấm chỗ nào trên dòng cũng được. */
const open = (name, o) => `<button type="button" class="bd-open" data-a="hvmOpen" data-k="${o.k || "drill"}" data-t="${o.t || ""}" data-id="${esc(o.id || "")}" ${o.ym ? `data-ym="${o.ym}"` : ""}>${esc(name)}</button>`;
const table = (heads, rows, foot = "") => `<table class="fhv-tbl bd-tbl"><thead><tr><th></th>${heads.map(h => `<th class="num">${h}</th>`).join("")}</tr></thead><tbody>${rows.map(r => `<tr><td>${r[0]}</td>${r.slice(1).map((c, i) => `<td class="num${c === "–" ? " nil" : ""}" data-l="${heads[i]}">${c}</td>`).join("")}</tr>`).join("")}</tbody>${foot}</table>`;
const red = v => (v < 0 ? `<b class="fhv-neg">${vnd(v)}</b>` : v0(v));

export function renderBoard(f) {
  const today = todayStr(), cur = today.slice(0, 7), ym = f.filters.month || cur;
  const spend = spendFunds(f).map(x => monthRow(f, x, ym)), save = cardFunds(false).filter(x => !SPEND_FUNDS.includes(x.id) && x.id !== GIFT_FUND).map(x => saveRow(f, x, ym)), D = debtBoard(f), ahead = [0, 1, 2].map(i => forecast(f, shiftMonth(cur, i), today));
  const goals = cardFunds(true).filter(x => x.id !== GIFT_FUND).map(x => ({ x, ...goalPlan(f, x, today) })), done = f.funds.filter(x => x.done && !x.archived);
  return `${monthBar(ym)}
    ${card("Hằng tháng", spend.length ? table(["Hiếu đóng", "Vi đóng", "Tổng", "Đã chi", "Còn lại"], spend.map(r => [open(r.x.name, { t: "fund", id: r.x.id }), v0(r.h), v0(r.v), v0(r.paid), v0(r.spent), red(r.left)])) : empty("Chưa có quỹ chi tiêu."), `${openBtn("batch", "", "Đóng quỹ", "sm pri")}${openBtn("setup", "", "Thiết lập")}`)}
    ${card("Đầu tư và phát triển", save.length ? `${table(["Hiếu đóng", "Vi đóng", "Lãi/năm", "Lãi 6 tháng", "Lãi 1 tháng", "Ngày gửi"], save.map(r => [open(r.x.name, { t: "fund", id: r.x.id }) + (waitingFor(f, r.x) ? `<small>Sau ${esc(waitingFor(f, r.x).name.split(" – ")[0])}</small>` : ""), v0(r.h), v0(r.v), r.rates.length ? pctText(r.rates) : "–", v0(r.six), v0(r.one), r.date ? fmtDateVN(r.date) : "–"]))}
      <div class="bd-sum"><span>Hiếu <b>${vnd(sum(save, r => r.h))}</b></span><span>Vi <b>${vnd(sum(save, r => r.v))}</b></span><span>Lãi dự kiến <b class="fhv-pos">${vnd(sum(save, r => r.one))}</b>/tháng</span></div>` : empty("Chưa có quỹ để dành."))}
    ${card("Nợ", D.rows.length ? `<div class="bd-prog"><span>Đã tiết kiệm <b>${vnd(D.saved)}</b> / ${vnd(D.total)}</span><b>${D.pct}%</b></div>${bar(D.pct, "ok")}
      ${table(["Đã tiết kiệm", "Tiền nợ", "Ngày trả"], D.rows.map(r => [open(r.name, r.gift ? { t: "gift" } : { t: "debt", id: r.id }), v0(r.saved), vnd(r.left), r.due ? `<span class="${r.due < today ? "fhv-neg" : ""}">${fmtDateVN(r.due)}</span>` : "–"]))}` : empty("Chưa ghi khoản nợ nào."), openBtn("debt", "", "+ Khoản nợ"))}
    ${card("Dự kiến chi tiêu 3 tháng", `<div class="bd-3">${ahead.map(x => `<button type="button" data-a="hvmOpen" data-k="drill" data-t="fc" data-ym="${x.ym}"><strong>Tháng ${+x.ym.slice(5)}</strong><span>Thu <b>${vnd(x.income)}</b></span><span>Chi <b>${vnd(x.need)}</b></span><span class="left">Còn lại <b class="${x.left < 0 ? "fhv-neg" : x.left > 0 ? "fhv-pos" : ""}">${vnd(x.left)}</b></span></button>`).join("")}</div>`, `${openBtn("fc", "", "+ Khoản dự kiến")}${openBtn("paste", "", "Dán bảng")}`)}
    <div class="pm-two"><div class="pm-col">${card("Mục tiêu", goals.length ? goals.map(g => `<div class="bd-goal"><div class="bd-row">${open(g.x.name, { t: "fund", id: g.x.id })}<span>${vnd(g.have)}${g.target ? ` <small>/ ${vnd(g.target)}</small>` : ""}</span></div>${g.target ? bar(g.pct, "ok") : ""}</div>`).join("") : empty("Chưa có mục tiêu."), openBtn("fund", "", "+ Mục tiêu", "sm", `data-t="goal"`))}</div>
    <div class="pm-col">${card("Dự án đã xong", done.length ? done.map(x => `<div class="bd-row">${open(x.name, { t: "project", id: x.id })}<span>${v0(projectCost(f, x))}</span></div>`).join("") : empty("Chưa có dự án nào."), openBtn("project", "", "+ Dự án"))}</div></div>
    <div class="pm-btns bd-paste">${openBtn("paste", "", "Dán từ bảng")}${openBtn("flow", "", "Lịch sử đóng góp")}</div>`;
}
