// "SỐ NÀY TỪ ĐÂU RA": bấm vào một con số ở bất kỳ mục nào thì mở danh sách các khoản tạo ra nó. Bấm tiếp vào từng khoản để sửa.
import { state } from "../store.js";
import { esc } from "../views.js";
import { vnd, fmtDateVN, fullMoney } from "./finData.js";
import { todayStr } from "./engine.js";
import { GIFT_FUND, SAVING_FUNDS, gifts, itemsOf, accountBalance, assetValue, amt, byOwner, catOf, debtLeft, debtRows, deposits, fcMonth, forecast, fundBalance, planned, shiftMonth, SPEND_FUNDS, fundTotals, interest, isOpen, isSaving, isIncomePlan, monthSummary, movesOf, MOVE_TAG, noAccount, personOf, ready, wealth, ymOf, depositOf } from "./finCalc.js";
import { moneyUi, projectCost } from "./finMoney.js";
import { fundDetail } from "./finFunds.js";
import { ownBtns, ownMore } from "./finAssets.js";
import { fold, mShort, num, openBtn, txRow, who } from "./finUi.js";

const n = x => Number(x) || 0, sum = (a, fn) => a.reduce((s, x) => s + n(fn(x)), 0);
const line = (name, sub, value, o, cls = "") => `<div class="pm-line"><span><b>${name}</b>${sub ? `<small>${sub}</small>` : ""}</span>${o ? num(vnd(value), o, cls) : `<b class="${cls}">${vnd(value)}</b>`}</div>`;
const total = (name, value) => `<div class="pm-line pm-total"><span>${name}</span><b>${vnd(value)}</b></div>`;
const none = `<p class="pm-note">Chưa có khoản nào.</p>`;
/** Một lần đóng quỹ, gọn trong một dòng. */
export const logRow = l => { const d = depositOf(l), move = String(l.note || "").startsWith(MOVE_TAG), fund = state.finance.funds.find(x => x.id === l.fundId)?.name || "Lịch sử cũ, không cộng vào quỹ";
  return `<button type="button" class="fx-tx" data-a="hvmOpen" data-k="${move || n(l.amount) < 0 || !l.fundId ? "logview" : d ? "dep" : "log"}" data-id="${esc(l.id)}"><span class="fx-day">${fmtDateVN(l.date).slice(0, 5)}</span><span class="fx-main"><b>${esc(fund)}</b><small>${esc((d || l).note || (d ? "Đóng và gửi tiết kiệm" : "Đóng quỹ"))}</small></span><span class="fx-who">${who(l.person)}</span><b class="fx-amt">${vnd(l.amount)}</b></button>`; };

const inRange = (ym, r) => { const [a, b] = r.split(".."); return ym >= a && ym <= (b || a); };
const rangeText = r => { const [a, b] = r.split(".."); return b && b !== a ? `từ ${mShort(a)} đến ${mShort(b)}` : `tháng ${mShort(a)}`; };
const sortNew = a => [...a].sort((x, y) => String(y.date).localeCompare(String(x.date)));
const savInfo = (a, v) => { const i = interest(v, a.rate, a.startDate, a.maturityDate, a.method); return `<p class="pm-note">${[`${String(n(a.rate)).replace(".", ",")}%/năm`, `lãi dự kiến ${vnd(i.month)}/tháng`, a.maturityDate ? `đến ${fmtDateVN(a.maturityDate)} nhận ${vnd(i.final)}` : ""].filter(Boolean).join(", ")}</p>`; };
const D = {
  /** Thu hoặc chi: m.f "payer" là theo người trả tiền, còn lại là theo khoản của ai. */
  in: m => txList(m, true), out: m => txList(m, false),
  acc(m, f) {
    const isAcc = f.accounts.some(a => a.id === m.id), a = (isAcc ? f.accounts : f.assets).find(x => x.id === m.id), rows = movesOf(f, a), open = isAcc ? n(a.balance) : n(isSaving(a) ? a.openingPrincipal : a.value);
    return [a.name, `<div class="pm-btns">${openBtn(isAcc ? "account" : "asset", a.id, isAcc ? "Sửa số dư" : "Sửa")}${isAcc ? "" : openBtn("sell", a.id, isSaving(a) ? "Rút tiền" : "Bán")}</div>
      ${!isAcc && isSaving(a) ? savInfo(a, assetValue(f, a)) : ""}${rows.map(r => (r.ref ? txRow({ ...r.ref, amount: r.diff }) : logRow(r.log))).join("") || `<p class="pm-note">Từ lúc khai báo đến giờ chưa có khoản nào ra vào.</p>`}
      ${line(`Số khai báo ngày ${fmtDateVN(a.openingDate)}`, "", open)}${rows.length ? line("Ra vào từ lúc đó", `${rows.length} khoản`, sum(rows, r => r.diff)) : ""}${total(isAcc ? "Số dư hiện tại" : "Giá trị hiện tại", isAcc ? accountBalance(f, a) : assetValue(f, a))}`];
  },
  debt(m, f) { const d = f.debts.find(x => x.id === m.id); return [`Nợ ${d.party}`, `<div class="pm-btns">${openBtn("debt", d.id, "Sửa")}${openBtn("tx", "", "Ghi trả nợ", "sm pri", `data-p="${d.owner === "Vi" ? "Vi" : "Hiếu"}" data-t="Trả nợ" data-c="${esc(d.id)}"`)}</div>${sortNew(debtRows(f, d)).map(t => txRow(t)).join("") || none}${line(`Số khai báo ngày ${fmtDateVN(d.openingDate)}`, "", n(d.opening))}${total("Còn nợ", debtLeft(f, d))}`]; },
  fund(m, f) { const x = f.funds.find(y => y.id === m.id); return [x.name, fundDetail(f, x)]; },
  gift(m, f) { const x = f.funds.find(y => y.id === GIFT_FUND); return [x.name, fundDetail(f, x)]; },
  project(m, f) { const x = f.funds.find(y => y.id === m.id), c = projectCost(f, x); return [x.name, `<div class="pm-btns">${openBtn("project", x.id, "Sửa")}${fundBalance(f, x) > 0 ? openBtn("move", x.id, `Còn dư ${vnd(fundBalance(f, x))}, chuyển đi`) : ""}<button type="button" class="fhv-btn sm" data-a="hvmReopen" data-id="${esc(x.id)}">Mở lại thành mục tiêu</button></div>${[].concat(x.details || []).map(d => `<div class="pm-line"><span>${esc(fullMoney(d))}</span></div>`).join("")}${n(x.target) ? line("Ngân sách", "", x.target) : ""}${x.done.length > 1 ? `<div class="pm-line"><span>Xong ngày</span><b>${fmtDateVN(x.done)}</b></div>` : ""}${total("Đã chi", c)}`]; },
  paid(m, f) { const rows = sortNew(f.fundLogs.filter(l => n(l.amount) > 0 && !String(l.note || "").startsWith(MOVE_TAG) && inRange(ymOf(l), m.ym) && (!m.p || l.person === m.p) && (!m.id || l.fundId === m.id))); return [`${m.p || "Hiếu và Vi"} đóng quỹ ${rangeText(m.ym)}`, `${rows.map(logRow).join("") || none}${total("Tổng", sum(rows, l => l.amount))}`]; },
  free(m, f) {
    const w = wealth(f), acc = f.accounts.filter(ready);
    return ["Dùng được ngay", `<p>Tiền trong tài khoản, trừ phần đã dành cho các quỹ.</p>${acc.map(a => line(esc(a.name), esc(a.owner), accountBalance(f, a), { t: "acc", id: a.id })).join("") || none}${line("Đã dành cho quỹ", "Phần chưa gửi tiết kiệm", -w.fundInAcc, { t: "funds" })}${total("Dùng được ngay", w.free)}`];
  },
  funds(m, f) { const a = f.funds.filter(x => isOpen(x) && fundBalance(f, x)); return ["Tiền đang ở trong các quỹ", `${a.map(x => line(esc(x.name), "", fundBalance(f, x), { t: "fund", id: x.id })).join("") || none}${total("Tổng", sum(a, x => fundBalance(f, x)))}`]; },
  /** Tài sản theo loại (m.c) và theo người (m.p). */
  own(m, f) {
    const mine = a => !m.p || (["Hiếu", "Vi"].includes(a.owner) ? a.owner : "Chung") === m.p, out = [];
    if (!m.c || m.c === "money") f.accounts.filter(a => ready(a) && mine(a)).forEach(a => out.push([esc(a.name), a.type === "cash" ? "Tiền mặt" : "Ngân hàng", accountBalance(f, a), { t: "acc", id: a.id }]));
    if (!m.c || m.c === "saving") deposits(f).filter(o => o.k === "dep" && !o.c && (!m.p || (o.person === "Vi" ? "Vi" : "Hiếu") === m.p)).forEach(o => out.push([`Gửi tiết kiệm ${fmtDateVN(o.date)}`, esc(f.funds.find(x => x.id === o.fundId)?.name || ""), o.p, { k: "dep", id: o.id }]));
    f.assets.filter(a => ready(a) && mine(a) && (!m.c || m.c === (isSaving(a) ? "saving" : "other"))).forEach(a => out.push([esc(a.name), esc([a.type, a.qty].filter(Boolean).join(", ")), assetValue(f, a), { t: "acc", id: a.id }]));
    return [`${{ money: "Tiền trong tài khoản", saving: "Tiền gửi tiết kiệm", other: "Vàng, bạc, đầu tư" }[m.c] || "Tài sản"}${m.p ? ` của ${m.p === "Chung" ? "cả hai" : m.p}` : ""}`, `${m.p || m.c ? "" : ownBtns(f)}${out.map(o => line(...o)).join("") || none}${total("Tổng", sum(out, o => o[2]))}${m.p || m.c ? "" : ownMore(f)}`];
  },
  net(m, f) { const w = wealth(f), o = byOwner(f); return ["Tài sản ròng", `${o.map(x => line(x.p === "Chung" ? "Của cả hai" : `Của ${x.p}`, "", x.total, { t: "own", p: x.p })).join("")}${line("Nợ phải trả", "", -w.debt, { t: "owe" })}${total("Tài sản trừ nợ", w.net)}`]; },
  owe(m, f) { const w = wealth(f), a = f.debts.filter(d => ready(d) && debtLeft(f, d)); return ["Nợ phải trả", `${a.map(d => line(esc(d.party), esc(d.owner) + (d.due ? ` · hạn ${fmtDateVN(d.due)}` : ""), debtLeft(f, d), { t: "debt", id: d.id })).join("") || none}${w.giftDebt ? line("Tiền mừng cưới phải mừng lại", "Bấm để xem từng người", w.giftDebt, { t: "gift" }) : ""}${total("Tổng nợ", w.debt)}<div class="pm-btns">${openBtn("debt", "", "+ Khoản nợ")}</div>`]; },
  noacc(m, f) { const a = noAccount(f); return ["Chưa chọn tài khoản", `<p>Các khoản này đã tính vào thu chi nhưng số dư tài khoản chưa đổi theo. Chọn một tài khoản để gán cho tất cả, hoặc bấm từng khoản để sửa riêng.</p><div class="pm-btns">${f.accounts.filter(ready).map(x => `<button type="button" class="fhv-btn sm" data-a="hvmAssign" data-id="${esc(x.id)}">Gán vào ${esc(x.name)}</button>`).join("")}</div>${sortNew(a).map(t => txRow(t)).join("") || none}`]; },
  /** Dự kiến của một tháng: m.c = in | out | fund, không có thì cả tháng. */
  fc(m, f) {
    const x = forecast(f, m.ym, todayStr()), T = `tháng ${mShort(m.ym)}`, item = i => `<div class="pm-line"><span><b>${esc(i.content)}</b><small>${esc(i.category)} · ${fmtDateVN(i.expectedDate)}</small></span>${num(vnd(amt(i)), { k: "fc", id: i.id })}</div>`, add = t => openBtn("fc", "", "+ Khoản dự kiến", "sm pri", `data-ym="${m.ym}" data-t="${t}"`);
    if (!m.c) return [`Dự kiến ${T}`, monthPlan(f, x)];
    if (m.c === "in") return [`Thu dự kiến ${T}`, `${["Hiếu", "Vi"].filter(p => x.refs[p]).map(p => line(`Thu nhập ${p}`, "Mức chung mỗi tháng", x.refs[p])).join("")}${x.inc.map(item).join("")}${total("Tổng thu", x.income)}<p class="pm-note">Khoản dự kiến thuộc danh mục Lương và có tên Hiếu hoặc Vi sẽ thay mức chung của người đó.</p><div class="pm-btns">${openBtn("income", "", "Sửa mức chung")}${add("Thu nhập dự kiến")}</div>`];
    if (m.c === "fund") return [`Đóng quỹ ${T}`, `${x.funds.map(q => line(esc(q.x.name), q.item ? "Theo bảng của tháng này" : `Hiếu ${vnd(q.qh)} · Vi ${vnd(q.qv)}`, q.quota, q.item ? { k: "fc", id: q.item.id } : { k: "fund", id: q.x.id })).join("") || none}${total("Tổng đóng quỹ", x.fund)}`];
    return [`Chi dự kiến ${T}`, `${x.cats.filter(c => c.amount).map(c => line(c.c, [c.budget ? `ngân sách ${vnd(c.budget)}` : "", c.plan ? `khoản dự kiến ${vnd(c.plan)}` : ""].filter(Boolean).join(", "), c.amount)).join("") || none}${total("Tổng chi", x.spend)}${x.covered ? `<p class="pm-note">Trong đó ${vnd(x.covered)} lấy từ quỹ đóng cùng tháng, nên không cộng thêm lần nữa vào số cần chuẩn bị.</p>` : ""}${x.out.length ? `<h4>Các khoản dự kiến</h4>${x.out.map(item).join("")}` : ""}<div class="pm-btns">${openBtn("budget", "", "Sửa ngân sách", "sm", `data-ym="${m.ym}"`)}${add("Chi phát sinh")}</div>`];
  }
};
/** Cả tháng dự kiến như một bảng: từng khoản thu, đóng quỹ, chi, rồi Thu trừ Chi. Các dòng cộng lại luôn bằng số Còn lại. */
function monthPlan(f, x) {
  const ym = x.ym, cur = todayStr().slice(0, 7), nav = (d, t) => openBtn("drill", "", t, "sm", `data-t="fc" data-ym="${shiftMonth(ym, d)}"`), sg = v => `${v < 0 ? "−" : ""}${vnd(Math.abs(v))}`;
  const row = (name, sub, v, o, cls = "") => `<div class="pm-line"><span><b>${esc(name)}</b><small>${esc(sub)}</small></span>${o ? num(sg(v), o, cls) : `<b class="${cls}">${sg(v)}</b>`}</div>`, paid = i => (i.status === "Đã thanh toán" ? ", đã xong" : "");
  const rows = [...["Hiếu", "Vi"].filter(p => x.refs[p]).map(p => row(`Thu nhập ${p}`, "Thu, mức chung mỗi tháng", x.refs[p], { k: "income" }, "fhv-pos")), ...x.inc.map(i => row(i.content, `Thu${paid(i)}`, amt(i), { k: "fc", id: i.id }, "fhv-pos")),
    ...x.funds.map(q => row(q.x.name, `Quỹ${q.paid ? `, đã đóng ${vnd(q.paid)}` : ""}`, -q.quota, q.item ? { k: "fc", id: q.item.id } : { k: "fund", id: q.x.id })),
    ...x.out.map(i => row(i.content, `${i.category}${paid(i)}`, -amt(i), { k: "fc", id: i.id })),
    ...x.cats.filter(c => c.amount > c.plan).map(c => row(`Ngân sách ${c.c}`, c.plan ? "Phần chưa có khoản dự kiến" : "Ngân sách tháng", c.plan - c.amount, { k: "budget", ym })),
    ...(x.covered ? [row("Trả bằng tiền trong quỹ", "Không tính hai lần với phần đóng quỹ", x.covered)] : [])];
  const off = f.forecasts.filter(i => fcMonth(i) === ym && !planned(i)), s = monthSummary(f, ym), plan = x.own ? x.spend - x.covered + sum(x.funds.filter(q => SPEND_FUNDS.includes(q.x.id)), q => q.quota) : x.spend;
  const cmp = (l, a, b, good, link) => `<tr><td>${l}</td><td class="num">${vnd(a)}</td><td class="num">${b ? num(vnd(b), link) : "0đ"}</td><td class="num ${good ? "" : "fhv-neg"}">${a === b ? "0đ" : `${b > a ? "+" : "−"}${vnd(Math.abs(a - b))}`}</td></tr>`;
  const cats = x.own ? [] : x.cats.map(c => ({ ...c, real: sum(s.exp.filter(t => catOf(t) === c.c), amt) })).filter(c => c.amount || c.real);
  return `<div class="fc-nav">${nav(-1, `‹ Tháng ${+shiftMonth(ym, -1).slice(5)}`)}${nav(1, `Tháng ${+shiftMonth(ym, 1).slice(5)} ›`)}</div>
    ${rows.join("") || none}${total("Thu", x.income)}${total("Chi", x.need)}<div class="pm-line pm-total"><span>Còn lại</span><b class="${x.left < 0 ? "fhv-neg" : x.left > 0 ? "fhv-pos" : ""}">${vnd(x.left)}</b></div>
    ${x.due.length ? `<h4>Đến hạn trong tháng, chưa cộng ở trên</h4>${x.due.map(d => line(esc(d.text), fmtDateVN(d.date), d.amount, d.k === "dep" ? { k: "dep", id: d.id } : { t: d.k === "debt" ? "debt" : "acc", id: d.id })).join("")}` : ""}
    ${ym <= cur && (s.income || s.expense) ? fold(moneyUi.open, "fcCmp", "So với thực tế", "", () => `<table class="fhv-tbl fx-tbl"><thead><tr><th></th><th class="num">Dự kiến</th><th class="num">Thực tế</th><th class="num">Lệch</th></tr></thead><tbody>${cmp("<b>Thu</b>", x.income, s.income, s.income >= x.income, { t: "in", ym })}${cmp("<b>Chi tiêu</b>", plan, s.expense, s.expense <= plan, { t: "out", ym })}${cats.map(c => cmp(c.c, c.amount, c.real, c.real <= c.amount, { t: "out", ym, c: c.c })).join("")}</tbody></table>`, false, "fx-sub") : ""}
    ${off.length ? fold(moneyUi.open, "fcOff", "Tạm hoãn, đã hủy", String(off.length), () => off.map(i => line(esc(i.content), esc(i.status), amt(i), { k: "fc", id: i.id })).join(""), false, "fx-sub") : ""}
    <div class="pm-btns">${openBtn("fc", "", "+ Khoản dự kiến", "sm pri", `data-ym="${ym}"`)}${openBtn("paste", "", "Dán bảng")}${x.own ? "" : openBtn("budget", "", "Sửa ngân sách", "sm", `data-ym="${ym}"`)}${openBtn("income", "", "Mức thu chung")}</div>`;
}
function txList(m, income) {
  const f = state.finance, [a, b = a] = m.ym.split(".."), rows = [];
  for (const ym of [...new Set(f.historyTx.map(ymOf))]) if (ym >= a && ym <= b) rows.push(...monthSummary(f, ym)[income ? "inc" : "exp"]);
  const pick = sortNew(rows.filter(t => (!m.p || (income ? (t.actor === "Vi" ? "Vi" : "Hiếu") === m.p : m.f === "payer" ? (t.payer || t.actor) === m.p : personOf(t) === m.p)) && (!m.c || catOf(t) === m.c))), all = moneyUi.open.drillAll;
  const sub = [m.c, m.p && (m.p === "Chung" ? "chi chung" : m.f === "payer" ? `${m.p} trả` : m.p)].filter(Boolean).join(", ");
  return [`${income ? "Thu" : "Chi"} ${rangeText(m.ym)}${sub ? `: ${sub}` : ""}`, `${pick.slice(0, all ? 9999 : 60).map(t => txRow(t, !m.c)).join("") || none}${pick.length > 60 && !all ? `<button type="button" class="fhv-btn sm" data-a="hvmToggle" data-k="drillAll">Xem đủ ${pick.length} khoản</button>` : ""}${total("Tổng", sum(pick, amt))}`];
}
export const drill = m => { try { return [...D[m.t](m, state.finance), null]; } catch (e) { console.warn(e); return ["Không còn dữ liệu", `<p>Mục này vừa bị xóa hoặc đã thay đổi.</p>`, null]; } };
