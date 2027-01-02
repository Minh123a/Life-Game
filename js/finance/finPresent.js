// PRESENT: mở ra là biết tiền đang có bao nhiêu, tháng này thế nào và còn việc gì phải làm. Mọi con số lấy từ finCalc.js.
import { state } from "../store.js";
import { esc } from "../views.js";
import { vnd, fmtDateVN } from "./finData.js";
import { todayStr } from "./engine.js";
import { isFundPlan, fundBalance, amt, wealth, monthSummary, groupSummary, budgetLines, fundMonth, isOpen, unrealised, noAccount, twins, deposits, debtLeft, ready, isIncomePlan } from "./finCalc.js";
import { byOrder, moneyUi } from "./finMoney.js";
import { bar, empty, fold, goBtn, kpi, monthBar, num, openBtn, pie, who } from "./finUi.js";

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
  if (!w.known && w.hasAccounts) add("info", `Khai báo số dư đang có`, openBtn("wealth", "", "Khai báo", "sm pri"));
  if (!w.debtKnown) add("warn", `Nợ Hiếu ${vnd(f.config.debtHieu)}, Vi ${vnd(f.config.debtVi)}, đúng chưa?`, `<button type="button" class="fhv-btn sm" data-a="hvmDebtOk" data-v="use">Đúng</button>${openBtn("debt", "", "Nhập số khác")}<button type="button" class="fhv-btn sm" data-a="hvmDebtOk" data-v="none">Không còn nợ</button>`);
  if (w.hasAccounts && w.free < 0) add("bad", `Tài khoản thiếu <b>${vnd(-w.free)}</b> so với quỹ`, openBtn("drill", "", "Kiểm tra", "sm", `data-t="free"`));
  lines.filter(l => l.open > 0).forEach(l => add("bad", `${who(l.person)} vượt ${esc(l.cat)} <b>${vnd(l.open)}</b>`, openBtn("over", "", "Xử lý", "sm", `data-p="${l.person}" data-c="${esc(l.cat)}" data-ym="${ym}"`)));
  f.forecasts.filter(x => x.status === "Chưa thanh toán" && !isFundPlan(x) && inDays(x.expectedDate, 7)).sort((p, q) => String(p.expectedDate).localeCompare(q.expectedDate)).forEach(x => add(x.expectedDate < today ? "bad" : "warn", `${esc(x.content)} <b>${vnd(amt(x))}</b>, ${fmtDateVN(x.expectedDate).slice(0, 5)}`, openBtn("fc", x.id, "Mở")));
  f.debts.filter(d => ready(d) && inDays(d.due, 30) && debtLeft(f, d) > 0).forEach(d => add(d.due < today ? "bad" : "warn", `Nợ ${esc(d.party)} <b>${vnd(debtLeft(f, d))}</b>, hạn ${fmtDateVN(d.due)}`, openBtn("drill", d.id, "Xem", "sm", `data-t="debt"`)));
  deposits(f).filter(o => !o.c && inDays(o.e, 14)).forEach(o => add("warn", `Tiết kiệm <b>${vnd(o.p)}</b> ${o.e < today ? "đã đáo hạn" : "sắp đáo hạn"} ${fmtDateVN(o.e)}`, o.k === "asset" ? openBtn("sell", o.id, "Rút tiền") : openBtn("dep", o.id, "Mở")));
  // Quỹ đã chi quá số đang có: luôn báo, không phải ấn mới thấy
  f.funds.filter(x => isOpen(x) && fundBalance(f, x) < 0).forEach(x => add("bad", `${esc(x.name)} âm <b>${vnd(-fundBalance(f, x))}</b>`, openBtn("drill", x.id, "Xem", "sm", `data-t="fund"`)));
  const lost = noAccount(f).length; if (lost) add("info", `${lost} khoản chưa chọn tài khoản`, openBtn("drill", "", "Chọn", "sm", `data-t="noacc"`));
  const dup = twins(f).length; if (dup) add("warn", `${dup} mục khai báo hai lần`, goBtn("assets", "Mở"));
  return a.sort((p, q) => "bad warn info".indexOf(p.lv) - "bad warn info".indexOf(q.lv));
}

export function renderPresent() {
  const f = state.finance, today = todayStr(), ym = f.filters.month || today.slice(0, 7), w = wealth(f), s = monthSummary(f, ym), lines = budgetLines(f, ym), groups = groupSummary(f, ym, today).filter(g => g.id !== "goal");
  const withPlan = lines.filter(l => l.base > 0), plan = withPlan.reduce((a, l) => a + l.limit, 0), used = withPlan.reduce((a, l) => a + l.actual, 0), NA = `<span class="fx-na">Chưa khai báo</span>`;
  const list = todos(f, w, lines, ym), urgent = list.filter(t => t.lv === "bad"), later = list.filter(t => t.lv !== "bad"), O = moneyUi.open;
  const todo = t => `<div class="fx-todo ${t.lv}"><i></i><span>${t.text}</span><span class="pm-btns">${t.btn}</span></div>`;

  // Cảnh báo và việc cần làm nằm chung một khối, việc gấp đứng trước.
  const alerts = list.length ? `<section class="fhv-card sf-alerts${list.some(t => t.lv === "bad") ? " hot" : ""}">${list.map(todo).join("")}</section>` : "";

  const parts = [["free", w.free, "Dùng được ngay", { t: "free" }, "#3b6cf6"], ["fund", w.fundInAcc, "Trong quỹ", { t: "funds" }, "#d9a92e"], ["sav", w.saving, "Tiết kiệm", { t: "own", c: "saving" }, "#1fa463"], ["inv", w.invest, "Vàng, bạc, đầu tư", { t: "own", c: "other" }, "#7c5cd6"]];
  const moneyCard = w.known ? fold(O, "where", "Tiền đang ở đâu", `<b>${vnd(w.total)}</b>`, () => `${pie(parts.map(p => [p[4], p[1]]))}${parts.map(p => `<div class="fx-line"><span><i class="fx-dot" style="background:${p[4]}"></i>${p[2]}</span>${num(vnd(p[1]), p[3], p[1] < 0 ? "fhv-neg" : "")}</div>`).join("")}
      <div class="fx-line"><span>Nợ</span>${w.debtKnown ? num(vnd(w.debt), { t: "owe" }, w.debt ? "fhv-neg" : "") : NA}</div>`, true) : "";

  const pct = plan ? Math.round(used / plan * 100) : 0, tone = v => (v > 100 ? "bad" : v >= 80 ? "warn" : "ok");
  const groupLine = g => { const open = O["g_" + g.id], over = g.plan > 0 && g.actual > g.plan, gp = g.plan ? Math.round(g.actual / g.plan * 100) : 0;
    return `<div class="fx-group"><div class="fx-line tap" data-a="hvmToggle" data-k="g_${g.id}" role="button" tabindex="0" aria-expanded="${!!open}"><span><i class="fx-car ${open ? "on" : ""}"></i>${g.id === "fixed" ? "Cố định" : "Phát sinh"}</span><span><b class="${over ? "fhv-neg" : ""}">${vnd(g.actual)}</b>${g.plan ? `<small> / ${vnd(g.plan)}</small>` : ""}</span></div>
      ${open ? g.items.filter(i => i.plan || i.actual).map(i => `<div class="fx-line sub"><span>${esc(i.name)}</span><span>${num(vnd(i.actual), { t: "out", ym, c: i.name }, i.plan && i.actual > i.plan ? "fhv-neg" : "")}${i.plan ? `<small> / ${vnd(i.plan)}</small>` : ""}</span></div>`).join("") || `<p class="pm-note">Chưa có khoản nào.</p>` : ""}</div>`; };
  const shown = withPlan.sort((a, b) => b.open - a.open || b.pct - a.pct);
  const budgetCard = fold(O, "budget", "Ngân sách", plan ? `<b class="${pct > 100 ? "fhv-neg" : ""}">${pct}%</b>` : "Chưa đặt", () => `${groups.map(groupLine).join("")}
    ${shown.map(l => `<div class="fx-budget"><div class="fx-line"><span>${who(l.person)} ${esc(l.cat.toLowerCase())}</span><span class="fhv-badge ${l.over ? "bad" : l.pct >= 80 ? "warn" : "ok"}">${l.over ? `Vượt ${vnd(l.over)}` : `Còn ${vnd(l.left)}`}</span></div>${bar(l.pct, l.over ? "bad" : l.pct >= 80 ? "warn" : "ok")}<small>${num(vnd(l.actual), { t: "out", ym, p: l.person, c: l.cat })} / ${vnd(l.limit)}${l.carry ? `, trừ ${vnd(l.carry)} vượt tháng trước` : ""}${l.handled.length ? ` ${openBtn("over", "", "đã xử lý", "fx-text", `data-p="${l.person}" data-c="${esc(l.cat)}" data-ym="${ym}"`)}` : ""}</small></div>`).join("")}<div class="pm-btns">${openBtn("budget", "", "Sửa ngân sách")}</div>`, false, "", plan ? bar(pct, tone(pct)) : "");

  const funds = f.funds.filter(isOpen).sort(byOrder).map(x => ({ x, m: fundMonth(f, x, ym, today) })).filter(o => o.m.quota || o.m.paid), paid = funds.reduce((a, o) => a + o.m.paid, 0), quota = funds.reduce((a, o) => a + o.m.quota, 0);
  const cell = (x, p, a, q) => `<td class="num">${a ? num(vnd(a), { t: "paid", id: x.id, ym, p }) : "0đ"}${q ? `<small>/ ${vnd(q)}</small>` : ""}</td>`;
  const missing = funds.reduce((a, o) => a + Math.max(0, o.m.quota - o.m.paid), 0), late = funds.some(o => o.m.status === "late");
  const fundCard = fold(O, "pay", "Đóng quỹ", !funds.length ? "Chưa đặt" : missing ? `<b class="${late ? "fhv-neg" : ""}">Thiếu ${vnd(missing)}</b>` : `<b class="fhv-pos">Đã đủ</b>`, () => (funds.length ? `<table class="fhv-tbl fx-tbl"><thead><tr><th></th><th class="num pm-h">Hiếu</th><th class="num pm-v">Vi</th></tr></thead><tbody>${funds.map(({ x, m }) => `<tr><td><i class="fx-st ${m.status}"></i>${esc(x.name)}</td>${cell(x, "Hiếu", m.h, m.qh)}${cell(x, "Vi", m.v, m.qv)}</tr>`).join("")}</tbody></table><div class="fx-line sum"><span>Đã đóng</span><span><b>${vnd(paid)}</b>${quota ? `<small> / ${vnd(quota)}</small>` : ""}</span></div>` : empty("Chưa quỹ nào có mức đóng.", goBtn("funds", "Mở Quỹ"))) + `<div class="pm-btns">${openBtn("batch", "", "Đóng quỹ")}</div>`, false, "", quota ? bar(paid / quota * 100, missing ? (late ? "bad" : "warn") : "ok") : "");

  const free = num(vnd(w.free), { t: "free" }, w.free < 0 ? "fhv-neg" : "");
  const kpis = `<div class="dx-strip">
    <section class="fhv-card fx-kpi dx-main"><span>Dùng được ngay</span>${w.hasAccounts ? free : openBtn("wealth", "", "Khai báo số dư", "pri")}
      <div class="sf-acts"><button type="button" class="fhv-btn ${w.hasAccounts ? "pri" : ""}" data-a="hvmOpen" data-k="tx">Ghi thu chi</button></div></section>
    ${w.known && w.debtKnown ? kpi("Tài sản ròng", vnd(w.net), { t: "net" }) : kpi("Tài sản ròng", NA)}${kpi("Thu", vnd(s.income), { t: "in", ym }, "fhv-pos")}${kpi("Chi", vnd(s.expense), { t: "out", ym }, "fhv-neg")}${kpi("Còn lại", vnd(s.left), null, s.left < 0 ? "fhv-neg" : "")}</div>`;
  return `<div class="pm sf"><div class="sf-top">${monthBar(ym)}</div>
    ${kpis}${alerts}
    <div class="dx-three fx-list">${budgetCard}${fundCard}${moneyCard}</div>
    <section id="street-slot" class="st-stage" aria-label="Khu phố tài chính"></section></div>`;
}
