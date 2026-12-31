// PRESENT: mở ra là biết tình hình tiền bạc hiện tại. Mọi con số lấy từ finCalc.js.
import { state } from "../store.js";
import { esc } from "../views.js";
import { vnd, fmtDateVN } from "./finData.js";
import { todayStr } from "./engine.js";
import { wealth, monthSummary, groupSummary, budgetLines, fundMonth, isOpen, unrealised } from "./finCalc.js";
import { moneyUi, openBtn } from "./finMoney.js";

export const mini = (t, v, sub, c = "") => `<div class="fhv-card pm-mini"><div class="fhv-kpi-label">${t}</div><div class="fhv-kpi-val ${c}">${v}</div><div class="fhv-kpi-sub">${sub}</div></div>`;
export const FUND_BADGE = { full: ["ok", "Đủ 100%"], part: ["warn", "Đang đóng"], none: ["gray", "Chưa đóng"], late: ["bad", "Chưa đủ, quá hạn"], off: ["gray", "Không đặt"] };
export const fundBadge = s => `<span class="fhv-badge ${FUND_BADGE[s][0]}">${FUND_BADGE[s][1]}</span>`;
export const who = p => `<b class="${p === "Vi" ? "pm-v" : p === "Hiếu" ? "pm-h" : ""}">${p}</b>`;
const bar = (pct, c) => `<div class="fhv-bar"><i class="${c}" style="width:${Math.max(0, Math.min(100, pct))}%"></i></div>`;
export function monthBar(ym, extra = "") {
  const f = state.finance, last = [...f.historyTx, ...(f.fundLogs || [])].map(x => String(x.updatedAt || x.createdAt || x.date || "")).sort().pop();
  return `<div class="fhv-filters pm-month"><button type="button" class="fhv-btn sm" data-a="hvmMonth" data-d="-1" aria-label="Tháng trước">‹</button><input class="fhv-in" type="month" data-hf="month" value="${esc(ym)}" aria-label="Tháng"/><button type="button" class="fhv-btn sm" data-a="hvmMonth" data-d="1" aria-label="Tháng sau">›</button>
    ${ym !== todayStr().slice(0, 7) ? `<button type="button" class="fhv-btn sm" data-a="hvmMonth" data-d="0">Về tháng này</button>` : ""}${extra}<span class="pm-note">${last ? `Cập nhật ${fmtDateVN(last)}` : "Chưa có dữ liệu"}</span></div>`;
}

function overBox(l, ym) {
  const D = `data-p="${l.person}" data-c="${esc(l.cat)}" data-ym="${ym}"`, KIND = { carry: "Đã trừ sang tháng sau", cover: "Đã bù từ quỹ", note: "Đã ghi nhận vượt" };
  return `${l.open ? `<div class="pm-over"><span>Vượt <b>${vnd(l.open)}</b>, xử lý thế nào?</span><button type="button" class="fhv-btn sm" data-a="hvmOver" data-v="carry" ${D}>Trừ tháng sau</button><button type="button" class="fhv-btn sm" data-a="hvmOpen" data-k="cover" ${D}>Bù từ quỹ</button><button type="button" class="fhv-btn sm" data-a="hvmOver" data-v="note" ${D}>Chỉ ghi nhận</button></div>` : ""}
    ${l.handled.map(b => `<div class="pm-done"><span>${KIND[b.kind] || ""}: ${vnd(b.amount)}</span><button type="button" class="fhv-btn sm" data-a="hvmUndo" data-id="${esc(b.id)}">Hoàn tác</button></div>`).join("")}`;
}
function personCard(lines, ym) {
  const mine = lines.filter(l => l.base > 0).sort((a, b) => b.open - a.open || b.pct - a.pct), LIMIT = 4, all = moneyUi.open.person;
  if (!mine.length) return `<div class="fhv-empty">Chưa đặt ngân sách nên chưa biết ai vượt.<br>${openBtn("budget", "", "Đặt ngân sách cho Hiếu và Vi", "sm pri")}</div>`;
  const total = p => { const a = mine.filter(l => l.person === p), lim = a.reduce((s, l) => s + l.limit, 0), act = a.reduce((s, l) => s + l.actual, 0); return a.length ? `<span>${who(p)} đã tiêu <b class="${act > lim ? "fhv-neg" : ""}">${lim ? Math.round(act / lim * 100) : 0}%</b> ngân sách</span>` : ""; };
  return `<div class="pm-sum">${["Hiếu", "Vi", "Chung"].map(total).join("")}</div>${mine.slice(0, all ? 99 : LIMIT).map(l => `<div class="pm-budget"><div class="pm-row"><span>${who(l.person)} · ${esc(l.cat)}</span><span class="fhv-badge ${l.over ? "bad" : l.pct >= 80 ? "warn" : "gray"}">${l.over ? `Vượt ${vnd(l.over)}` : `Còn ${vnd(l.left)}`}</span></div>
      ${bar(l.pct, l.over ? "bad" : l.pct >= 80 ? "warn" : "")}<small>${vnd(l.actual)} / ${vnd(l.limit)} · ${l.pct}%${l.carry ? ` · đã trừ ${vnd(l.carry)} vượt từ tháng trước` : ""}</small>${overBox(l, ym)}</div>`).join("")}
    ${mine.length > LIMIT ? `<button type="button" class="fhv-btn sm" data-a="hvmToggle" data-k="person">${all ? "Thu gọn" : `Xem thêm ${mine.length - LIMIT} mục`}</button>` : ""}`;
}

/** Lời lỗ tạm tính của vàng, bạc, đầu tư chưa bán. */
export function lossBox(f) {
  const u = unrealised(f);
  return u.items.length ? `<div class="pm-loss"><div class="pm-row"><span>Vàng, bạc, đầu tư chưa bán</span><b class="${u.loss > u.gain ? "fhv-neg" : "fhv-pos"}">${u.value < u.cost ? `Đang lỗ ${vnd(u.cost - u.value)}` : `Đang lời ${vnd(u.value - u.cost)}`}</b></div>
      <p class="pm-note">Mua ${vnd(u.cost)}, giờ còn ${vnd(u.value)}. Chưa bán nên chưa tính là chi.${u.loss ? ` Nếu bán các món đang lỗ lúc này: Hiếu chịu ${vnd(u.hieu)}, Vi chịu ${vnd(u.vi)}.` : ""}</p></div>` : "";
}

export function renderPresent() {
  const f = state.finance, today = todayStr(), ym = f.filters.month || today.slice(0, 7);
  const w = wealth(f), s = monthSummary(f, ym), lines = budgetLines(f, ym), groups = groupSummary(f, ym, today);
  const plan = lines.reduce((a, l) => a + l.limit, 0), used = lines.filter(l => l.base > 0).reduce((a, l) => a + l.actual, 0), NA = `<span class="fhv-warn">Chưa khai báo</span>`;
  const debtHint = !w.debtKnown ? `<div class="fhv-alert warn"><span>App đang ghi sẵn khoản nợ: Hiếu ${vnd(f.config.debtHieu)}, Vi ${vnd(f.config.debtVi)}. Số này có đúng không?</span><span class="pm-btns"><button type="button" class="fhv-btn sm" data-a="hvmDebtOk" data-v="use">Đúng, dùng số này</button>${openBtn("debt", "", "Nhập số khác")}<button type="button" class="fhv-btn sm" data-a="hvmDebtOk" data-v="none">Không còn nợ</button></span></div>` : "";
  const setup = !w.known ? `<div class="fhv-alert info"><span><b>Bắt đầu:</b> nhập số dư thật của tiền mặt, ngân hàng và tiết kiệm để app tính được tổng tài sản.${f.config.openingAssets ? ` Số "Tài sản đầu kỳ" cũ là ${vnd(f.config.openingAssets)}.` : ""}</span>${openBtn("wealth", "", "Khai báo số dư", "sm pri")}</div>` : "";
  const short = w.hasAccounts && w.free < 0 ? `<div class="fhv-alert bad"><span>Các quỹ đang nhiều hơn tiền trong tài khoản ${vnd(-w.free)}. Hãy kiểm tra số dư tài khoản hoặc số dư quỹ.</span>${openBtn("wealth", "", "Kiểm tra")}</div>` : "";
  const parts = [["free", Math.max(0, w.free), "Dùng được ngay"], ["fund", w.fundInAcc, "Đã dành cho quỹ"], ["sav", w.saving, "Khóa trong tiết kiệm"], ["inv", w.invest, "Đầu tư, chưa rút ngay"]], tot = parts.reduce((a, p) => a + Math.max(0, p[1]), 0) || 1;
  const tr = (l, v, b) => `<tr${b ? ` class="pm-strong"` : ""}><td>${l}</td><td class="num">${vnd(v)}</td></tr>`;

  const assetCard = `<div class="fhv-card"><h3 class="fhv-card-title">Tổng tài sản${openBtn("wealth", "", w.known ? "Chi tiết, sửa" : "Khai báo")}</h3>
    ${w.known ? `<div class="pm-seg4">${parts.filter(p => p[1] > 0).map(p => `<i class="${p[0]}" style="width:${p[1] / tot * 100}%"></i>`).join("")}</div>
      <div class="pm-legend">${parts.map(p => `<span><i class="${p[0]}"></i>${p[2]}<b>${vnd(p[1])}</b></span>`).join("")}</div>
      <table class="fhv-tbl pm-tbl"><tbody>${tr("Tiền mặt", w.cash)}${tr("Ngân hàng", w.bank)}${tr("Tiết kiệm", w.saving)}${tr("Đầu tư, tài sản khác", w.invest)}${tr("Tổng tài sản", w.total, 1)}</tbody></table>
      <p class="pm-note">Tổng các quỹ: <b>${vnd(w.fundTotal)}</b>, đã nằm trong các dòng trên nên không cộng thêm.</p>${lossBox(f)}` : `<div class="fhv-empty">Chưa có số dư nào được khai báo.</div>`}</div>`;

  const lucky = s.inc.filter(t => ["Lương", "Thưởng"].includes(t.category)).reduce((a, t) => a + Math.abs(t.amount), 0);
  const groupCard = `<div class="fhv-card"><h3 class="fhv-card-title">Chi theo ba nhóm${openBtn("budget", "", "Sửa ngân sách")}</h3><div class="fhv-tbl-wrap"><table class="fhv-tbl pm-tbl pm-groups"><thead><tr><th>Nhóm</th><th class="num">Dự kiến</th><th class="num">Thực tế</th><th class="num">Còn lại</th></tr></thead><tbody>
    ${groups.map(g => { const open = moneyUi.open["g_" + g.id], over = g.plan > 0 && g.actual > g.plan, pct = g.plan ? Math.round(g.actual / g.plan * 100) : 0, goal = g.id === "goal";
      return `<tr class="fd-month" data-a="hvmToggle" data-k="g_${g.id}" tabindex="0"><td>${open ? "▾" : "▸"} <b>${g.name}</b>${g.plan ? `${bar(pct, goal ? (pct >= 100 ? "ok" : "warn") : over ? "bad" : pct >= 80 ? "warn" : "")}<small>${pct}%</small>` : ""}</td><td class="num">${g.plan ? vnd(g.plan) : "—"}</td><td class="num">${vnd(g.actual)}</td><td class="num">${!g.plan ? "—" : over && !goal ? `<span class="fhv-badge bad">Vượt ${vnd(g.actual - g.plan)}</span>` : vnd(Math.max(0, g.plan - g.actual))}</td></tr>
        ${open ? g.items.map(i => `<tr class="pm-sub"><td>${esc(i.name)}</td><td class="num">${i.plan ? vnd(i.plan) : "—"}</td><td class="num">${vnd(i.actual)}</td><td class="num ${i.plan && i.actual > i.plan && !i.transfer ? "fhv-neg" : ""}">${i.plan ? vnd(i.plan - i.actual) : "—"}</td></tr>`).join("") : ""}`; }).join("")}</tbody></table></div>
    <p class="pm-note">Lương và thưởng tháng này: <b class="fhv-pos">${vnd(lucky)}</b>, là khoản thu nên không cộng vào chi. Tiền đóng quỹ và trả nợ gốc cũng không nằm trong tổng chi.</p></div>`;

  const funds = f.funds.filter(isOpen).map(x => ({ x, m: fundMonth(f, x, ym, today) })).filter(o => o.m.quota || o.m.paid);
  const fundCard = `<div class="fhv-card"><h3 class="fhv-card-title">Đóng quỹ tháng ${+ym.slice(5)}<span class="pm-btns">${openBtn("log", "", "+ Hiếu đóng", "sm", `data-p="Hiếu"`)}${openBtn("log", "", "+ Vi đóng", "sm", `data-p="Vi"`)}</span></h3>
    <div class="pm-funds">${funds.map(({ x, m }) => `<div class="pm-fund"><div class="pm-row"><b>${esc(x.name)}</b>${fundBadge(m.status)}</div>${m.quota ? bar(m.paid / m.quota * 100, m.status === "full" ? "ok" : m.status === "late" ? "bad" : "warn") : ""}
      <small>${who("Hiếu")} ${vnd(m.h)}${m.qh ? ` / ${vnd(m.qh)}` : ""} · ${who("Vi")} ${vnd(m.v)}${m.qv ? ` / ${vnd(m.qv)}` : ""}</small><small>Tổng <b>${vnd(m.paid)}</b>${m.quota ? ` / ${vnd(m.quota)}${m.paid < m.quota ? ` · còn thiếu ${vnd(m.quota - m.paid)}` : ""}` : ""}</small></div>`).join("")}</div></div>`;

  return `<div class="pm">${monthBar(ym)}${setup}${debtHint}${short}
    <div class="pm-kpis">${mini("Tài sản ròng", w.known && w.debtKnown ? vnd(w.net) : NA, "Tổng tài sản − nợ", w.net < 0 ? "fhv-neg" : "")}${mini("Dùng được ngay", w.hasAccounts ? vnd(w.free) : NA, "Ngoài quỹ, không khóa", w.free < 0 ? "fhv-neg" : "fhv-pos")}${mini("Nợ phải trả", w.debtKnown ? vnd(w.debt) : `<span class="fhv-warn">Chưa xác nhận</span>`, w.debtKnown ? `Hiếu ${vnd(w.debtHieu)} · Vi ${vnd(w.debtVi)}${w.giftDebt ? ` · Mừng cưới ${vnd(w.giftDebt)}` : ""}` : "Xem câu hỏi phía trên", "fhv-neg")}
      ${mini("Thu trong tháng", vnd(s.income), `Còn lại sau chi: ${vnd(s.left)}`, "fhv-pos")}${mini("Chi trong tháng", vnd(s.expense), plan ? `Đã dùng ${Math.round(used / plan * 100)}% ngân sách ${vnd(plan)}` : `Hiếu trả ${vnd(s.paidHieu)} · Vi trả ${vnd(s.paidVi)}`, "fhv-neg")}</div>
    <div class="pm-two">${assetCard}${groupCard}</div>
    <div class="pm-two">${fundCard}<div class="fhv-card"><h3 class="fhv-card-title">Chi tiêu Hiếu và Vi${openBtn("budget", "", "Ngân sách")}</h3>${personCard(lines, ym)}</div></div></div>`;
}
