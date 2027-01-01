// Các khung QUỸ, MỤC TIÊU và LỊCH SỬ ĐÓNG GÓP của tab Tài sản & Quỹ. Xếp vào phần nào do finWealth.js quyết định. Mỗi việc cần tiền là một dòng; bấm vào mới hiện chi tiết. Số dư tính từ sổ, không sửa tay.
import { state } from "../store.js";
import { esc } from "../views.js";
import { vnd, short, fullMoney, fmtDateVN } from "./finData.js";
import { todayStr } from "./engine.js";
import { fundTotals, fundMonth, fundBalance, goalPlan, gifts, paidIn, ymOf, amt, isFundSpend, fundIdOf, isGoal, isOpen, interest, isOldPay, GIFT_FUND, MOVE_TAG, GROUP_FUNDS, PARENT_FUNDS, targetOf, itemsOf, SAVING_FUNDS, waitingFor, depositOf, deposits, unassigned } from "./finCalc.js";
import { moneyUi, placeName, plannedIn, fundOptions, byOrder, cardFunds } from "./finMoney.js";
import { bar, card, empty, fold as foldUi, kpi, monthBar, num, openBtn, txRow, who } from "./finUi.js";
import { logRow } from "./finDrill.js";

const n = x => Number(x) || 0;
const SPEND_FUNDS = ["fund_chung", "fund_rieng"]; // hai quỹ chi tiêu thường xuyên
const cell = x => (x ? short(x) : "—");
const sum = a => a.reduce((s, x) => s + n(x), 0);
export const fundsUi = { month: "" };

function logLine(l) {
  const dep = depositOf(l);
  const out = n(l.amount) < 0, way = l.accountId ? `từ ${placeName(l.accountId)}${l.toAccountId ? ` sang ${placeName(l.toAccountId)}` : ""}` : "";
  if (String(l.note || "").startsWith(MOVE_TAG)) return `<div class="fd-tx"><span>${fmtDateVN(l.date)}&ensp;Chuyển ${esc(l.note.slice(MOVE_TAG.length).trim())}</span><b>${out ? "" : "+"}${vnd(l.amount)}</b></div>`;
  return `<div class="fd-tx"><span>${fmtDateVN(l.date)}&ensp;${who(l.person)}${out ? " bù vượt ngân sách" : " đóng"}${way ? `, ${esc(way)}` : ""}${dep ? " và gửi tiết kiệm" : ""}${(dep || l).note ? `, ${esc((dep || l).note)}` : ""}</span><b class="${out ? "fhv-neg" : "fhv-pos"}">${out ? "" : "+"}${vnd(l.amount)}</b><span>${out || isOldPay(l) ? "" : openBtn(dep ? "dep" : "log", l.id, "Sửa") + " "}<button type="button" class="fhv-btn sm bad" data-a="hvmDelLog" data-id="${esc(l.id)}">Xóa</button></span></div>`;
}
const spendLine = t => `<div class="fd-tx"><span>${fmtDateVN(t.date)}&ensp;${who(t.payer || t.actor)} ${t.type === "Trả nợ" ? "trả nợ" : "chi"}: ${esc(t.content)}</span><b class="fhv-neg">-${vnd(amt(t))}</b>${openBtn("tx", t.id, "Sửa")}</div>`;

const act = (a, id, t, c = "sm") => `<button type="button" class="fhv-btn ${c}" data-a="${a}" data-id="${esc(id)}">${t}</button>`;
/** Một dòng quỹ hoặc mục tiêu. value: số chính. cells: [[tên, nội dung], …] chỉ hiện khi mở. Bấm vào tên mới hiện chi tiết. */
const row = (key, name, value, cells, barHtml, sub, detail) => {
  const id = key === "gift" ? GIFT_FUND : key.slice(2), step = (d, t, l) => `<button type="button" class="fhv-btn sm" data-a="hvmMove" data-id="${esc(id)}" data-d="${d}" aria-label="${l}">${t}</button>`, open = moneyUi.open[key];
  return `<div class="gf-item ${open ? "on" : ""}"><div class="gf-row" data-a="hvmToggle" data-k="${esc(key)}" role="button" tabindex="0" aria-expanded="${!!open}"><div class="gf-name"><b><i class="fx-car ${open ? "on" : ""}"></i>${name}</b>${barHtml}${sub ? `<div class="gf-sub">${sub}</div>` : ""}</div><div class="gf-cell">${value}</div>${moneyUi.open.sort ? `<span class="pm-btns gf-step">${step(-1, "↑", "Chuyển lên")}${step(1, "↓", "Chuyển xuống")}</span>` : ""}</div>${open ? `<div class="gf-detail"><div class="gf-cells">${cells.map(([l, v]) => `<div><em>${l}</em>${v}</div>`).join("")}</div>${detail()}</div>` : ""}</div>`;
};
const fold = (key, title, right, body) => foldUi(moneyUi.open, key, title, right, body);

export function fundLedger(f, x) {
  const all = [...(f.fundLogs || []).filter(l => l.fundId === x.id && n(l.amount)).map(l => [l.date, logLine(l)]), ...f.historyTx.filter(h => isFundSpend(h) && fundIdOf(h) === x.id).map(h => [h.date, spendLine(h)])].sort((a, b) => String(b[0]).localeCompare(String(a[0])));
  const key = "all_" + x.id, open = moneyUi.open[key];
  return all.length ? all.slice(0, open ? 999 : 5).map(i => i[1]).join("") + (all.length > 5 ? `<button type="button" class="fhv-btn sm" data-a="hvmToggle" data-k="${esc(key)}">${open ? "Thu gọn" : `Xem đủ ${all.length} lần`}</button>` : "") : `<p class="pm-note">Chưa có lần đóng hay chi nào.</p>`;
}
/* Danh sách khoản gửi: ngày - tiền gốc - lãi suất = lãi mỗi tháng = lãi mỗi ngày */
const depInt = o => interest(o.p, o.r, o.date, o.e, o.m);
const rate = r => `${String(n(r)).replace(".", ",")}%/năm`;
export function depLine(o) {
  const i = depInt(o);
  return `<div class="fd-tx gf-dep ${o.c ? "off" : ""}"><span><b>${fmtDateVN(o.date)}</b> · <b>${vnd(o.p)}</b> · ${rate(o.r)}${o.c ? `<br>Đã rút ${fmtDateVN(o.c)}` : `<br>= <b class="fhv-pos">${vnd(i.month)}</b>/tháng = <b class="fhv-pos">${vnd(i.day)}</b>/ngày`}<small>${[o.person ? `${o.person} gửi` : esc(o.name || ""), o.e && !o.c ? `đáo hạn ${fmtDateVN(o.e)}, nhận ${vnd(i.final)}` : "", esc(o.note || "")].filter(Boolean).join(", ")}</small></span>${openBtn(o.k, o.id, "Sửa")}</div>`;
}
export const depNow = (f, id) => { const a = deposits(f, id).filter(o => !o.c); return { list: a, p: sum(a.map(o => o.p)), month: sum(a.map(o => depInt(o).month)), day: sum(a.map(o => depInt(o).day)) }; };
function depBlock(f, x) {
  const all = deposits(f, x.id), t = depNow(f, x.id); if (!all.length && !SAVING_FUNDS.includes(x.id)) return "";
  return `<div class="gf-deps"><div class="pm-row"><b>Khoản gửi tiết kiệm</b>${openBtn("dep", "", "+ Khoản gửi", "sm ok", `data-f="${esc(x.id)}"`)}</div>${all.map(depLine).join("") || `<p class="pm-note">Chưa có khoản gửi nào.</p>`}${t.list.length ? `<div class="gf-sum">Đang gửi <b>${vnd(t.p)}</b> · lãi <b>${vnd(t.month)}</b>/tháng · <b>${vnd(t.day)}</b>/ngày</div>` : ""}</div>`;
}
const addBtn = x => openBtn("log", "", "+ Góp tiền", "sm ok", `data-f="${esc(x.id)}"`);

export function fundParts() {
  const f = state.finance, today = todayStr(), ym = f.filters.month || today.slice(0, 7), logs = f.fundLogs || [];
  const live = f.funds.filter(isOpen), goalCard = cardFunds(true), goals = goalCard.filter(x => x.id !== GIFT_FUND), monthly = cardFunds(false);
  const month = live.map(x => fundMonth(f, x, ym, today)), all = k => sum(month.map(m => m[k]));

  const monthlyRow = x => {
    const t = fundTotals(f, x), wait = waitingFor(f, x), m = fundMonth(f, x, ym, today), aim = targetOf(f, x), items = PARENT_FUNDS.includes(x.id) ? itemsOf(f, x.id) : [], part = (a, q) => `<b>${short(a)}</b>${q ? `<small>/ ${short(q)}</small>` : ""}`;
    return row("f_" + x.id, esc(x.name), num(short(t.balance), { t: "fund", id: x.id }, t.balance < 0 ? "fhv-neg" : ""), [["Hiếu đóng", part(m.h, m.qh)], ["Vi đóng", part(m.v, m.qv)], ["Tổng tháng", part(m.paid, m.quota)], ...(aim ? [["Mục tiêu", `<b>${short(aim)}</b>`]] : [])],
      m.quota ? bar(m.paid / m.quota * 100, m.status === "full" ? "ok" : m.status === "late" ? "bad" : "warn") : "", t.balance < 0 ? `<b class="fhv-neg">Chi quá quỹ</b>` : wait ? `Sau ${esc(wait.name.split(" – ")[0])}` : m.status === "late" ? `<b class="fhv-neg">Thiếu ${short(m.quota - m.paid)}</b>` : "",
      () => `<div class="pm-btns">${addBtn(x)}${openBtn("fund", x.id, "Sửa mức đóng")}${t.balance > 0 ? openBtn("move", x.id, "Rút, chuyển") : ""}</div>${depBlock(f, x)}${[].concat(x.details || []).length ? `<p class="pm-note">Dành cho: ${esc(fullMoney([].concat(x.details).join(", ")))}</p>` : ""}${items.map(k => itemLine(k)).join("")}<p class="pm-note">Đã góp ${vnd(t.contributed)}, đã dùng ${vnd(t.used)}.</p>${fundLedger(f, x)}`);
  };
  const itemLine = k => { const own = fundBalance(f, k); return `<div class="fd-tx"><span>${esc(k.name)}${k.hold ? " · tạm hoãn" : ""}${k.deadline ? ` · hạn ${fmtDateVN(k.deadline).slice(3)}` : ""}${own > 0 ? ` · có riêng ${short(own)}` : ""}</span><b>${n(k.target) ? short(k.target) : "chưa có giá"}</b><span>${openBtn("done", k.id, "Đã chi")} ${openBtn("fund", k.id, "Sửa")}</span></div>`; };
  const goalRow = x => {
    const g = goalPlan(f, x, today), group = GROUP_FUNDS.includes(x.id), plan = plannedIn(x), sub = x.hold ? "Tạm hoãn" : !g.target ? "Chưa đặt số tiền cần" : g.missing <= 0 ? "Đã đủ tiền" : [x.deadline ? `${g.late ? "quá hạn" : "hạn"} ${fmtDateVN(x.deadline).slice(3)}` : "", g.perMonth ? `cần ${short(g.perMonth)}/tháng` : ""].filter(Boolean).join(", ");
    return row("f_" + x.id, `${esc(x.name)}`, `${num(short(g.have), { t: "fund", id: x.id }, g.have < 0 ? "fhv-neg" : "")}${g.target ? `<small> / ${short(g.target)}</small>` : ""}`, [["Đang có", `<b>${short(g.have)}</b>`], ["Cần", `<b>${g.target ? short(g.target) : "—"}</b>`], ["Còn thiếu", `<b>${g.target ? short(g.missing) : "—"}</b>`], ["Đạt", `<b>${g.target ? g.pct + "%" : "—"}</b>`]], g.target ? bar(g.pct, g.missing <= 0 ? "ok" : g.late ? "bad" : "warn") : "", x.hold ? "Tạm hoãn" : g.late && g.missing > 0 ? `<b class="fhv-neg">Quá hạn</b>` : "",
      () => `${sub ? `<p class="pm-note">${sub}${x.priority === "Cao" ? ", ưu tiên" : ""}</p>` : ""}<div class="pm-btns">${addBtn(x)}${group ? openBtn("fund", "", "+ Món", "sm", `data-t="goal" data-f="${x.id}"`) : openBtn("done", x.id, "Hoàn thành")}${openBtn("fund", x.id, "Sửa")}${fundBalance(f, x) > 0 ? openBtn("move", x.id, "Rút, chuyển") : ""}</div>${x.note ? `<p class="pm-note">${esc(x.note)}</p>` : ""}${g.items.length ? g.items.map(itemLine).join("") : group && [].concat(x.details || []).length ? `<p class="pm-note">Dành cho: ${esc([].concat(x.details).join(", "))}</p>` : ""}${depBlock(f, x)}
        ${plan.length ? `<div class="fhv-alert info"><span>Quỹ này đang gom chung ${plan.length} mục tiêu: ${esc(plan.map(p => p.name).join(", "))}.</span>${act("hvmSplit", x.id, "Tách thành từng mục tiêu")}</div>` : ""}${fundLedger(f, x)}`);
  };
  const gs = gifts(f), owe = sum(gs.map(g => g.left)), left = gs.filter(g => g.left > 0), gx = f.funds.find(x => x.id === GIFT_FUND);
  const giftLine = g => `<div class="fd-tx"><span><b>${esc(g.t.content)}</b> · ${fmtDateVN(g.t.date)}${g.back ? ` · đã mừng lại ${vnd(g.back)}` : ""}</span><b>${vnd(amt(g.t))}</b><span>${g.left > 0 ? openBtn("back", g.t.id, "Mừng lại") : `<span class="fhv-badge ok">Xong</span>`} ${openBtn("gift", g.t.id, "Sửa")}</span></div>`;
  const giftRow = row("gift", esc(gx?.name || "Mừng cưới"), gx ? num(short(fundBalance(f, gx)), { t: "fund", id: GIFT_FUND }) : "0đ", [["Đang có", `<b>${short(gx ? fundBalance(f, gx) : 0)}</b>`], ["Phải mừng lại", `<b>${short(owe)}</b>`], ["Còn", `<b>${left.length} người</b>`], ["Đã nhận", `<b>${gs.length} người</b>`]], "", "",
    () => `<div class="pm-btns">${openBtn("gift", "", "+ Tiền mừng", "sm ok")}</div>${gx ? depBlock(f, gx) : ""}${[...left, ...gs.filter(g => g.left <= 0)].slice(0, moneyUi.open.giftAll ? 999 : 10).map(giftLine).join("")}${gs.length > 10 ? `<button type="button" class="fhv-btn sm" data-a="hvmToggle" data-k="giftAll">${moneyUi.open.giftAll ? "Thu gọn" : `Xem đủ ${gs.length} người`}</button>` : ""}<p class="pm-note">Phải mừng lại nên không tính là thu.</p>`);

  const hidden = f.funds.filter(x => x.archived && !x.done), done = f.funds.filter(x => x.done && !x.archived), plans = goals.map(x => goalPlan(f, x, today)), need = sum(plans.map(g => g.target)), have = sum(plans.map(g => g.have));
  const year = f.filters.fundYear || ym.slice(0, 4), pick = live.some(x => x.id === f.filters.fundPick) ? f.filters.fundPick : "";
  const ids = pick ? [pick] : ["", ...f.funds.map(x => x.id)], paid = (m, p) => sum(ids.map(id => paidIn(f, id, m, p)));
  const list = Array.from({ length: 12 }, (_, i) => `${year}-${String(i + 1).padStart(2, "0")}`);
  // Bảng đóng tiền theo tháng: từ tháng đầu tiên có đóng trong năm đến tháng 12, bấm vào một tháng để xem từng lần
  const monthCard = () => {
    const years = [...new Set([today.slice(0, 4), year, ...logs.map(l => ymOf(l).slice(0, 4))])].filter(Boolean).sort().reverse();
    const first = list.find(m => paid(m)) || (year === today.slice(0, 4) ? today.slice(0, 7) : list[0]), P = ["Hiếu", "Vi", null], ever = p => sum(logs.filter(l => ids.includes(l.fundId) && n(l.amount) > 0 && !String(l.note || "").startsWith(MOVE_TAG) && (!p || l.person === p)).map(l => l.amount));
    const aim = pick ? targetOf(f, f.funds.find(x => x.id === pick)) : need + sum(monthly.map(x => targetOf(f, x)));
    const rows = list.filter(m => m >= first).map(m => {
      const open = fundsUi.month === m, a = logs.filter(l => ymOf(l) === m && ids.includes(l.fundId) && n(l.amount) > 0 && !String(l.note || "").startsWith(MOVE_TAG));
      return `<tr class="fd-month" data-a="hvFundMonth" data-m="${m}" tabindex="0"><td>${m.slice(5)}/${m.slice(0, 4)}</td>${P.map(p => `<td class="num">${cell(paid(m, p))}</td>`).join("")}</tr>
        ${open ? `<tr class="fd-detail"><td colspan="4">${a.map(l => `<small>${esc(f.funds.find(x => x.id === l.fundId)?.name || "Lịch sử, không cộng vào quỹ")}</small>${logLine(l)}`).join("") || "Chưa có lần đóng nào."}</td></tr>` : ""}`;
    }).join("");
    return `<div class="pm-btns"><select class="fhv-in" data-hf="fundPick" aria-label="Quỹ"><option value="">Mọi quỹ</option>${fundOptions(pick).map(([id, t]) => `<option value="${esc(id)}" ${id === pick ? "selected" : ""}>${esc(t)}</option>`).join("")}</select><select class="fhv-in" data-hf="fundYear" aria-label="Năm">${years.map(y => `<option ${y === year ? "selected" : ""}>${y}</option>`).join("")}</select>${openBtn("paste", "", "Dán từ bảng")}</div>
      <div class="gf-total"><span>${who("Hiếu")} đã đóng<b>${cell(ever("Hiếu"))}</b></span><span>${who("Vi")} đã đóng<b>${cell(ever("Vi"))}</b></span><span>Tổng đã đóng<b>${cell(ever())}</b></span><span>Mục tiêu quỹ<b>${cell(aim)}</b></span></div>
      <table class="fhv-tbl pm-tbl"><thead><tr><th>Tháng</th><th class="num pm-h">Hiếu</th><th class="num pm-v">Vi</th><th class="num">Tổng</th></tr></thead><tbody>${rows}</tbody><tfoot><tr class="pm-strong"><td>Tổng</td>${P.map(p => `<td class="num">${cell(sum(list.map(m => paid(m, p))))}</td>`).join("")}</tr></tfoot></table>`;
  };
  const loose = unassigned(f).length;
  const sortBtn = `<button type="button" class="fhv-btn sm" data-a="hvmToggle" data-k="sort">${moneyUi.open.sort ? "Xong" : "Sắp xếp"}</button>`, sorting = moneyUi.open.sort ? "sorting" : "", saved = sum(live.map(x => fundBalance(f, x))) + sum(done.map(x => fundBalance(f, x)));
  // Nút ⋯ mở các việc ít dùng: sắp xếp, thêm quỹ
  const dots = k => `<button type="button" class="fhv-btn sm" data-a="hvmToggle" data-k="${k}" aria-expanded="${!!moneyUi.open[k]}" aria-label="Thêm lựa chọn">⋯</button>`, more = (k, b) => (moneyUi.open[k] || moneyUi.open.sort ? `<div class="pm-btns">${b}</div>` : "");
  const spend = monthly.filter(x => SPEND_FUNDS.includes(x.id)), keep = monthly.filter(x => !SPEND_FUNDS.includes(x.id)), group = (t, a) => (a.length ? `<h4>${t}</h4>${a.map(monthlyRow).join("")}` : "");
  // Mọi lần đóng, rút và chi từ quỹ, mới nhất ở trên
  const ledger = () => {
    const a = [...logs.filter(l => l.fundId && n(l.amount)).map(l => [l.date, () => logRow(l)]), ...f.historyTx.filter(t => isFundSpend(t) && fundIdOf(t)).map(t => [t.date, () => txRow(t)])].sort((x, y) => String(y[0]).localeCompare(String(x[0]))), all = moneyUi.open.flow;
    return a.length ? `${a.slice(0, all ? 9999 : 20).map(r => r[1]()).join("")}${a.length > 20 ? `<button type="button" class="fhv-btn sm" data-a="hvmToggle" data-k="flow">${all ? "Thu gọn" : `Xem đủ ${a.length} lần`}</button>` : ""}` : empty("Chưa có lần đóng hay chi nào.");
  };
  return {
    month: monthBar(ym),
    kpis: `<div class="fx-kpis k3">${kpi("Đang để dành", vnd(saved), { t: "funds" })}${kpi("Đã đóng", vnd(all("paid")), { t: "paid", ym })}${kpi("Mục tiêu", need ? `${Math.floor(have / need * 100)}%` : "—")}</div>`,
    monthly: card("Quỹ", `${more("fm1", `${sortBtn}${openBtn("fund", "", "+ Quỹ")}`)}<div class="gf-list ${sorting}">${monthly.length ? (sorting ? monthly.map(monthlyRow).join("") : group("Chi tiêu thường xuyên", spend) + group("Để dành hằng tháng", keep)) : empty("Chưa có quỹ nào.")}</div>${loose ? `<p class="pm-note gf-loose">${loose} khoản chi chưa trừ quỹ ${openBtn("apply", "", "Xem")}</p>` : ""}`, `${openBtn("batch", "", "Đóng quỹ", "sm pri")}${dots("fm1")}`),
    goals: card("Mục tiêu", `${more("fm2", `${sortBtn}${openBtn("fund", "", "+ Mục tiêu", "sm", `data-t="goal"`)}`)}<div class="gf-list ${sorting}">${goalCard.map(x => (x.id === GIFT_FUND ? giftRow : goalRow(x))).join("")}</div>`, dots("fm2")),
    paid: fold("s_month", "Ai đã góp", `<b>${short(sum(list.map(m => paid(m))))}</b>`, () => `<div class="gf-tables">${monthCard()}</div>`),
    ledger: card("Đóng, rút và chi từ quỹ", ledger()),
    hidden: hidden.length ? fold("s_hide", "Đã ẩn", `${hidden.length} mục`, () => hidden.map(x => `<div class="fd-tx"><span><b>${esc(x.name)}</b></span><b>${n(x.target) ? short(x.target) : ""}</b><span>${act("hvmShow", x.id, "Hiện lại")}</span></div>`).join("")) : ""
  };
}
