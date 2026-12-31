// PRESENT: mở ra là biết tiền đang có bao nhiêu, tháng này thế nào và còn việc gì phải làm. Mọi con số lấy từ finCalc.js.
import { state } from "../store.js";
import { esc } from "../views.js";
import { vnd, fmtDateVN } from "./finData.js";
import { todayStr } from "./engine.js";
import { accountBalance, amt, wealth, monthSummary, groupSummary, budgetLines, fundMonth, isOpen, unrealised, noAccount, twins, deposits, debtLeft, ready, isIncomePlan } from "./finCalc.js";
import { icon } from "./finIcons.js";
import { byOrder, moneyUi } from "./finMoney.js";
import { bar, card, empty, goBtn, monthBar, num, openBtn, who } from "./finUi.js";

/** Lời lỗ tạm tính của vàng, bạc, đầu tư chưa bán. */
export function lossBox(f) {
  const u = unrealised(f);
  return u.items.length ? `<div class="pm-loss"><div class="pm-row"><span>Vàng, bạc, đầu tư chưa bán</span><b class="${u.value < u.cost ? "fhv-neg" : "fhv-pos"}">${u.value < u.cost ? `Đang lỗ ${vnd(u.cost - u.value)}` : `Đang lời ${vnd(u.value - u.cost)}`}</b></div>
      <p class="pm-note">Mua ${vnd(u.cost)}, giờ còn ${vnd(u.value)}. Chưa bán nên chưa tính là chi.${u.loss ? ` Nếu bán các món đang lỗ lúc này: Hiếu chịu ${vnd(u.hieu)}, Vi chịu ${vnd(u.vi)}.` : ""}</p></div>` : "";
}

const inDays = (d, k) => { const x = new Date(`${todayStr()}T00:00:00Z`); x.setUTCDate(x.getUTCDate() + k); return !!d && d <= x.toISOString().slice(0, 10); };
/** Việc cần làm: gom từ mọi mục, việc gấp đứng trước. Mỗi dòng có đúng một nút để xử lý. */
function todos(f, w, lines, ym) {
  const today = todayStr(), a = [], add = (lv, text, btn) => a.push({ lv, text, btn });
  if (!w.known) add("info", `<b>Bắt đầu từ đây:</b> nhập số dư thật của tài khoản, tiền mặt, tiết kiệm.`, openBtn("wealth", "", "Khai báo", "sm pri"));
  if (!w.debtKnown) add("warn", `App đang ghi sẵn khoản nợ: Hiếu ${vnd(f.config.debtHieu)}, Vi ${vnd(f.config.debtVi)}. Có đúng không?`, `<button type="button" class="fhv-btn sm" data-a="hvmDebtOk" data-v="use">Đúng</button>${openBtn("debt", "", "Nhập số khác")}<button type="button" class="fhv-btn sm" data-a="hvmDebtOk" data-v="none">Không còn nợ</button>`);
  if (w.hasAccounts && w.free < 0) add("bad", `Các quỹ đang nhiều hơn tiền trong tài khoản <b>${vnd(-w.free)}</b>. Kiểm tra lại số dư tài khoản.`, openBtn("drill", "", "Kiểm tra", "sm", `data-t="free"`));
  lines.filter(l => l.open > 0).forEach(l => add("bad", `${who(l.person)} vượt ngân sách ${esc(l.cat)} <b>${vnd(l.open)}</b>`, openBtn("over", "", "Xử lý", "sm", `data-p="${l.person}" data-c="${esc(l.cat)}" data-ym="${ym}"`)));
  f.forecasts.filter(x => x.status === "Chưa thanh toán" && inDays(x.expectedDate, 7)).sort((p, q) => String(p.expectedDate).localeCompare(q.expectedDate)).forEach(x => add(x.expectedDate < today ? "bad" : "warn", `${esc(x.content)} <b>${vnd(amt(x))}</b>, ${isIncomePlan(x) ? "dự kiến nhận" : "phải trả"} ${fmtDateVN(x.expectedDate).slice(0, 5)}`, goBtn("forecast", "Mở FORECAST")));
  f.debts.filter(d => ready(d) && inDays(d.due, 30) && debtLeft(f, d) > 0).forEach(d => add(d.due < today ? "bad" : "warn", `Nợ ${esc(d.party)} <b>${vnd(debtLeft(f, d))}</b>, hạn ${fmtDateVN(d.due)}`, openBtn("drill", d.id, "Xem", "sm", `data-t="debt"`)));
  deposits(f).filter(o => !o.c && inDays(o.e, 14)).forEach(o => add("warn", `Tiết kiệm <b>${vnd(o.p)}</b> ${o.e < today ? "đã đáo hạn" : "sắp đáo hạn"} ${fmtDateVN(o.e)}`, o.k === "asset" ? openBtn("sell", o.id, "Rút tiền") : openBtn("dep", o.id, "Mở")));
  if (ym === today.slice(0, 7)) {
    const m = f.funds.filter(isOpen).map(x => fundMonth(f, x, ym, today)).filter(q => q.quota), miss = (k, q) => m.reduce((s, x) => s + Math.max(0, x[q] - x[k]), 0), h = miss("h", "qh"), v = miss("v", "qv");
    if (h + v) add(m.some(x => x.status === "late") ? "warn" : "info", `Tháng này còn phải đóng quỹ: ${[h && `${who("Hiếu")} <b>${vnd(h)}</b>`, v && `${who("Vi")} <b>${vnd(v)}</b>`].filter(Boolean).join(", ")}`, openBtn("batch", "", "Đóng quỹ"));
  }
  const lost = noAccount(f).length; if (lost) add("info", `${lost} khoản chưa chọn tài khoản nên số dư chưa đổi theo`, openBtn("drill", "", "Chọn", "sm", `data-t="noacc"`));
  const dup = twins(f).length; if (dup) add("warn", `Có ${dup} mục tài sản bị khai báo hai lần`, goBtn("assets", "Mở ASSETS"));
  return a.sort((p, q) => "bad warn info".indexOf(p.lv) - "bad warn info".indexOf(q.lv));
}

export function renderPresent() {
  const f = state.finance, today = todayStr(), ym = f.filters.month || today.slice(0, 7), w = wealth(f), s = monthSummary(f, ym), lines = budgetLines(f, ym), groups = groupSummary(f, ym, today).filter(g => g.id !== "goal");
  const withPlan = lines.filter(l => l.base > 0), plan = withPlan.reduce((a, l) => a + l.limit, 0), used = withPlan.reduce((a, l) => a + l.actual, 0), M = `tháng ${+ym.slice(5)}`, NA = `<span class="fx-na">Chưa khai báo</span>`;
  const list = todos(f, w, lines, ym), LIMIT = 4, all = moneyUi.open.todo;

  const todoCard = list.length ? card(`Việc cần làm <em class="fx-count">${list.length}</em>`, `${list.slice(0, all ? 99 : LIMIT).map(t => `<div class="fx-todo ${t.lv}"><i></i><span>${t.text}</span><span class="pm-btns">${t.btn}</span></div>`).join("")}${list.length > LIMIT ? `<button type="button" class="fx-more" data-a="hvmToggle" data-k="todo">${all ? "Thu gọn" : `Xem thêm ${list.length - LIMIT} việc`}</button>` : ""}`) : "";

  const parts = [["free", w.free, "Dùng được ngay", { t: "free" }], ["fund", w.fundInAcc, "Đã dành cho quỹ", { t: "funds" }], ["sav", w.saving, "Đang gửi tiết kiệm", { t: "own", c: "saving" }], ["inv", w.invest, "Vàng, bạc, đầu tư", { t: "own", c: "other" }]], tot = parts.reduce((a, p) => a + Math.max(0, p[1]), 0) || 1;
  const moneyCard = card("Tiền đang ở đâu", w.known ? `<div class="pm-seg4">${parts.filter(p => p[1] > 0).map(p => `<i class="${p[0]}" style="flex:${p[1] / tot}" title="${p[2]}: ${vnd(p[1])}"></i>`).join("")}</div>
      ${parts.map(p => `<div class="fx-line"><span><i class="fx-dot ${p[0]}"></i>${p[2]}</span>${num(vnd(p[1]), p[3], p[1] < 0 ? "fhv-neg" : "")}</div>`).join("")}<div class="fx-line sum"><span>Tổng tài sản</span>${num(vnd(w.total), { t: "own" })}</div>
      <div class="fx-line"><span>Nợ phải trả</span>${w.debtKnown ? num(vnd(w.debt), { t: "owe" }, w.debt ? "fhv-neg" : "") : NA}</div>` : empty("Chưa có số dư nào được khai báo.", openBtn("wealth", "", "Khai báo số dư", "sm pri")), goBtn("assets", "Mở ASSETS"));

  const groupLine = g => { const open = moneyUi.open["g_" + g.id], over = g.plan > 0 && g.actual > g.plan, pct = g.plan ? Math.round(g.actual / g.plan * 100) : 0;
    return `<div class="fx-group"><div class="fx-line tap" data-a="hvmToggle" data-k="g_${g.id}" role="button" tabindex="0" aria-expanded="${!!open}"><span><i class="fx-car ${open ? "on" : ""}"></i><b>${g.id === "fixed" ? "Chi cố định" : "Chi phát sinh"}</b></span><span><b>${vnd(g.actual)}</b>${g.plan ? `<small> / ${vnd(g.plan)}</small>` : ""}</span></div>${g.plan ? bar(pct, over ? "bad" : pct >= 80 ? "warn" : "ok") : ""}
      ${open ? g.items.filter(i => i.plan || i.actual).map(i => `<div class="fx-line sub"><span>${esc(i.name)}</span><span>${num(vnd(i.actual), { t: "out", ym, c: i.name }, i.plan && i.actual > i.plan ? "fhv-neg" : "")}${i.plan ? `<small> / ${vnd(i.plan)}</small>` : ""}</span></div>`).join("") || `<p class="pm-note">Chưa có khoản nào.</p>` : ""}</div>`; };
  const shown = withPlan.sort((a, b) => b.open - a.open || b.pct - a.pct), cut = moneyUi.open.person ? 99 : 4;
  const budgetCard = card(`Chi tiêu ${M}`, `${groups.map(groupLine).join("")}
    ${shown.length ? `<h4>Ngân sách từng người</h4>${shown.slice(0, cut).map(l => `<div class="fx-budget"><div class="fx-line"><span>${who(l.person)} ${esc(l.cat.toLowerCase())}</span><span class="fhv-badge ${l.over ? "bad" : l.pct >= 80 ? "warn" : "ok"}">${l.over ? `Vượt ${vnd(l.over)}` : `Còn ${vnd(l.left)}`}</span></div>${bar(l.pct, l.over ? "bad" : l.pct >= 80 ? "warn" : "ok")}<small>${num(vnd(l.actual), { t: "out", ym, p: l.person, c: l.cat })} / ${vnd(l.limit)}, ${l.pct}%${l.carry ? ` · đã trừ ${vnd(l.carry)} vượt từ tháng trước` : ""}${l.handled.length ? ` · ${openBtn("over", "", "đã xử lý phần vượt", "fx-text", `data-p="${l.person}" data-c="${esc(l.cat)}" data-ym="${ym}"`)}` : ""}</small></div>`).join("")}${shown.length > 4 ? `<button type="button" class="fx-more" data-a="hvmToggle" data-k="person">${moneyUi.open.person ? "Thu gọn" : `Xem thêm ${shown.length - 4} mục`}</button>` : ""}` : `<p class="pm-note">Đặt ngân sách để biết Hiếu và Vi còn được tiêu bao nhiêu.</p>`}`, openBtn("budget", "", "Ngân sách"));

  const funds = f.funds.filter(isOpen).sort(byOrder).map(x => ({ x, m: fundMonth(f, x, ym, today) })).filter(o => o.m.quota || o.m.paid), paid = funds.reduce((a, o) => a + o.m.paid, 0), quota = funds.reduce((a, o) => a + o.m.quota, 0);
  const cell = (x, p, a, q) => `<td class="num">${a ? num(vnd(a), { t: "paid", id: x.id, ym, p }) : "0đ"}${q ? `<small>/ ${vnd(q)}</small>` : ""}</td>`;
  const fundCard = card(`Đóng quỹ ${M}`, funds.length ? `<table class="fhv-tbl fx-tbl"><thead><tr><th>Quỹ</th><th class="num pm-h">Hiếu</th><th class="num pm-v">Vi</th></tr></thead><tbody>${funds.map(({ x, m }) => `<tr><td><i class="fx-st ${m.status}"></i>${esc(x.name)}<small>${m.quota ? (m.paid >= m.quota ? "Đã đủ" : `Thiếu ${vnd(m.quota - m.paid)}`) : ""}</small></td>${cell(x, "Hiếu", m.h, m.qh)}${cell(x, "Vi", m.v, m.qv)}</tr>`).join("")}</tbody></table><div class="fx-line sum"><span>Tổng đã đóng</span><span><b>${vnd(paid)}</b>${quota ? `<small> / ${vnd(quota)}</small>` : ""}</span></div>` : empty("Chưa quỹ nào có mức đóng.", goBtn("funds", "Mở FUNDS")), goBtn("funds", "Mở FUNDS"));

  // Thẻ chính: tiền dùng được, hai việc hay làm nhất và từng tài khoản
  const accs = f.accounts.filter(ready), free = num(vnd(w.free), { t: "free" }, w.free < 0 ? "fhv-neg" : "");
  const mainCard = `<section class="fhv-card sf-main"><span class="sf-label">Dùng được ngay</span><div class="sf-big">${w.hasAccounts ? free : NA}</div><small>Đã trừ tiền trong quỹ và tiết kiệm</small>
      <div class="sf-acts"><button type="button" class="fhv-btn pri" data-a="hvmOpen" data-k="tx">Ghi thu chi</button>${openBtn("batch", "", "Đóng quỹ", "")}</div>
      <div class="sf-well"><p><b>Tài khoản</b><span>${accs.length} nơi giữ tiền</span></p><div class="sf-accs">${accs.slice(0, 3).map(a => { const v = accountBalance(f, a); return `<div class="sf-acc"><span><i class="${a.owner === "Vi" ? "v" : a.owner === "Hiếu" ? "h" : ""}"></i>${esc(a.name)}</span>${num(vnd(v), { t: "acc", id: a.id }, v < 0 ? "fhv-neg" : "")}</div>`; }).join("") || openBtn("wealth", "", "Khai báo số dư", "pri")}</div>${accs.length > 3 ? goBtn("assets", `Xem đủ ${accs.length} tài khoản`) : ""}</div></section>`;
  const tile = (cls, ic, label, value, sub) => `<div class="sf-tile ${cls}"><div><span>${label}</span><i>${icon(ic, 18)}</i></div>${value}<small>${sub}</small></div>`;
  const pct = plan ? Math.round(used / plan * 100) : 0, netOk = w.known && w.debtKnown;
  const tiles = `<section class="fhv-card sf-tiles">${tile("hero", "wallet", "Tài sản ròng", netOk ? num(vnd(w.net), { t: "net" }) : NA, netOk ? `<em>Nợ ${vnd(w.debt)}</em>` : "Tổng tài sản trừ nợ")}${tile("out", "shopping-bag", `Chi ${M}`, num(vnd(s.expense), { t: "out", ym }), plan ? `<em class="${pct > 100 ? "bad" : pct >= 80 ? "warn" : "ok"}">${pct}%</em> ngân sách` : `Hiếu và Vi cùng chi`)}${tile("t-in", "trending-up", `Thu ${M}`, num(vnd(s.income), { t: "in", ym }), `<em class="ok">${s.inc.length} khoản</em>`)}${tile("left", "piggy-bank", "Còn lại", `<b class="${s.left < 0 ? "fhv-neg" : ""}">${vnd(s.left)}</b>`, "Thu trừ chi")}</section>`;
  return `<div class="pm sf"><div class="sf-top">${monthBar(ym)}</div>
    <div class="pm-two">${mainCard}${tiles}</div>
    <div class="pm-two"><div class="pm-col">${todoCard}${budgetCard}</div><div class="pm-col">${moneyCard}${fundCard}</div></div></div>`;
}
