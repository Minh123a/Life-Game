import { state } from "../store.js";
import { esc } from "../views.js";
import { money, major, todayStr, fmtDate } from "./engine.js";
import { vnd, short, accBalance, summary, monthFlow, lastMonths } from "./finData.js";
import { health, netTrend, allocation, forecast, upcoming, goalsList } from "./finInsights.js";
import { ring, donut, lineChart, PALETTE } from "./finCharts.js";
import { liveCard, earningCards, fixedSummary } from "./finPages.js";

const card = (t, b, x = "", r = "") => `<div class="fp ${x}"><div class="fp-h"><div class="fp-t">${t}</div>${r}</div>${b}</div>`;
const empty = t => `<p class="mute" style="padding:6px 0;font-size:13px">${t}</p>`;
const row = (l, v, c = "") => `<div class="f-row"><span>${l}</span><b class="${c}">${v}</b></div>`;
const rng = () => { const r = state.finance.range; return `<span class="f-seg2">${[6, 12].map(k => `<b class="${r === k ? "on" : ""}" data-a="finRange" data-r="${k}">${k}T</b>`).join("")}</span>`; };
const sgn = (x, f = vnd) => (x > 0 ? "+" : x < 0 ? "-" : "") + f(Math.abs(x));

function healthCard() {
  const h = health();
  if (!h) return card("Điểm sức khỏe tài chính", empty("Chưa đủ dữ liệu. Thêm thu nhập/chi phí cố định (Recurring) hoặc tài khoản để tính điểm."));
  return card("Điểm sức khỏe tài chính", `<div class="f-hs">${ring(h.score)}<div><div class="fp-n">${h.label}</div><div class="mute" style="font-size:12px">${h.L.length}/4 yếu tố có dữ liệu</div></div></div>
    ${h.L.map(x => `<div class="f-row" title="${x.tip}"><span>${x.k} <small class="mute">${x.v}</small></span><b>${Math.round(x.p)}/${x.max}</b></div>`).join("")}`);
}
function trendCard() {
  const k = state.finance.range, p = netTrend(k);
  if (!p) return card("Xu hướng tài sản ròng", empty("Chưa có tài khoản hoặc tài sản để vẽ biểu đồ."), "", rng());
  const d = p[p.length - 1].v - p[0].v, lb = i => p[i].k.slice(5) + "/" + p[i].k.slice(2, 4);
  return card("Xu hướng tài sản ròng", `${lineChart(p)}<div class="f-ax"><span>${lb(0)}</span><span>${lb(Math.floor(p.length / 2))}</span><span>${lb(p.length - 1)}</span></div>
    <div class="f-row"><span>Hiện tại</span><b>${vnd(p[p.length - 1].v)}</b></div><div class="f-row"><span>Thay đổi ${k} tháng</span><b class="${d >= 0 ? "pos" : "neg"}">${sgn(d)}</b></div>
    <p class="mute" style="font-size:11px">Tính từ số dư đầu kỳ + thu − chi; tài sản và nợ giữ theo giá trị hiện tại (chưa lưu lịch sử giá).</p>`, "", rng());
}
function flowCard() {
  const k = state.finance.range, ms = lastMonths(k).map(m => ({ m, ...monthFlow(m) })), mx = Math.max(1, ...ms.flatMap(x => [x.income, x.expense]));
  const ti = ms.reduce((a, x) => a + x.income, 0), te = ms.reduce((a, x) => a + x.expense, 0);
  if (!state.finance.transactions.length) return card("Dòng tiền", empty("Chưa có giao dịch. Dùng Nhập nhanh bên trên để ghi thu/chi."), "", rng());
  return card("Dòng tiền", `<div class="f-chart">${ms.map(x => `<div class="f-col" title="${x.m}: thu ${vnd(x.income)} · chi ${vnd(x.expense)}"><div class="f-bars"><i class="up" style="height:${x.income / mx * 100}%"></i><i class="dn" style="height:${x.expense / mx * 100}%"></i></div><small>${x.m.slice(5)}</small></div>`).join("")}</div>
    <div class="f-leg"><span><i class="up"></i> Thu ${short(ti)}</span><span><i class="dn"></i> Chi ${short(te)}</span><span>Chênh lệch <b class="${ti - te >= 0 ? "pos" : "neg"}">${sgn(ti - te, short)}</b></span></div>`, "", rng());
}
function allocCard() {
  const a = allocation();
  if (!a) return card("Phân bổ tài sản", empty("Chưa có số dư dương hoặc tài sản để phân bổ."));
  return card("Phân bổ tài sản", `<div class="f-al">${donut(a.segs)}<div style="flex:1">${a.segs.map((s, i) => `<div class="f-row"><span><i class="dot" style="background:${PALETTE[i % PALETTE.length]}"></i>${esc(s.k)}</span><b>${(s.v / a.total * 100).toFixed(1)}%</b></div>`).join("")}</div></div>`);
}
function forecastCard() {
  const f = forecast();
  if (!f.has) return card("Dự báo cuối tháng", empty("Cần có tài khoản hoặc khoản định kỳ để dự báo."));
  return card("Dự báo cuối tháng", row("Số dư hiện tại", vnd(f.cash)) + row("Thu dự kiến còn lại", "+" + vnd(f.inc), "pos") + row("Chi cố định còn lại", "-" + vnd(f.exp), "neg") + `<div class="f-row f-sum"><span>Dự báo ngày cuối tháng (còn ${f.days} ngày)</span><b class="${f.end >= 0 ? "pos" : "neg"}">${vnd(f.end)}</b></div>
    ${f.end < 0 ? `<p class="neg" style="font-size:12px">Cảnh báo: dự báo số dư âm.</p>` : ""}<p class="mute" style="font-size:11px">Chỉ gồm khoản định kỳ chưa đến hạn (tính từ hôm nay), chưa gồm chi phát sinh.</p>`);
}
function goalsCard() {
  const g = goalsList();
  return card("Mục tiêu tiết kiệm", g.length ? g.slice(0, 4).map(x => { const p = Math.min(100, x.cur / x.target * 100); return `<div class="f-row"><span>${esc(x.name)}</span><b>${Math.round(p)}%</b></div><div class="bar"><i style="width:${p}%"></i></div><small class="mute">${vnd(x.cur)} / ${vnd(x.target)}</small>`; }).join("") : empty("Chưa có mục tiêu hoặc quỹ. Sẽ tạo ở module Goals/Vaults."));
}
function upCard() {
  const u = upcoming(30);
  return card("Sắp đến hạn (30 ngày)", u.length ? u.slice(0, 6).map(x => `<div class="f-row"><span>${esc(x.name)} <small class="mute">${fmtDate(x.d)} · ${x.left === 0 ? "hôm nay" : x.left + " ngày"}</small></span><b class="${x.sign > 0 ? "pos" : "neg"}">${x.sign > 0 ? "+" : "-"}${vnd(x.amt)}</b></div>`).join("") + (u.length > 6 ? `<small class="mute">+${u.length - 6} khoản khác</small>` : "") : empty("Không có khoản nào đến hạn trong 30 ngày tới."));
}
function quickCard() {
  const f = state.finance, ty = f.quick.type, ac = f.accounts, opt = (sel) => ac.map(a => `<option value="${a.id}" ${a.id === sel ? "selected" : ""}>${esc(a.name)} (${vnd(accBalance(a))})</option>`).join("");
  const T = { income: "Thu", expense: "Chi", transfer: "Chuyển tiền" };
  const body = !ac.length ? `<p class="mute" style="font-size:13px">Tạo tài khoản đầu tiên để bắt đầu ghi giao dịch (sau này quản lý đầy đủ ở module Accounts).</p><div class="f-form f-qa"><input id="ac-n" class="in" placeholder="Tên (vd: Vietcombank)"/><select id="ac-t" class="in"><option value="bank">Ngân hàng</option><option value="cash">Tiền mặt</option><option value="ewallet">Ví điện tử</option></select><input id="ac-b" class="in" type="number" step="0.01" placeholder="Số dư hiện có"/><button class="btn pri" data-a="qaAcc">Tạo tài khoản</button></div>`
    : `<div class="f-form f-qa"><input id="qa-a" class="in" type="number" min="0" step="0.01" placeholder="Số tiền"/><select id="qa-ac" class="in">${opt()}</select>${ty === "transfer" ? `<select id="qa-to" class="in">${opt(ac[1]?.id)}</select>` : `<input id="qa-c" class="in" placeholder="Danh mục"/>`}<input id="qa-d" class="in" type="date" value="${todayStr()}"/><input id="qa-n" class="in" placeholder="Ghi chú"/><button class="btn pri" data-a="qaSave">Lưu ${T[ty].toLowerCase()}</button></div>`;
  return card("Nhập nhanh", body, "", `<span class="f-seg2">${Object.entries(T).map(([k, l]) => `<b class="${ty === k ? "on" : ""}" data-a="qaType" data-t="${k}">${l}</b>`).join("")}</span>`);
}
function recentCard() {
  const f = state.finance, L = { income: "Thu nhập", expense: "Chi tiêu", transfer: "Chuyển tiền", borrow: "Vay tiền", debt_pay: "Trả nợ" }, IN = ["income", "borrow"], OUT = ["expense", "debt_pay"], nm = id => esc(f.accounts.find(a => a.id === id)?.name || "?");
  return card("Giao dịch gần đây", f.transactions.length ? f.transactions.map((t, i) => ({ ...t, i })).sort((a, b) => String(b.date).localeCompare(String(a.date)) || b.i - a.i).slice(0, 5).map(t => `<div class="f-row"><span>${esc(t.category || L[t.type] || t.type)} <small class="mute">${esc(t.date)} · ${nm(t.accountId)}${t.type === "transfer" ? " → " + nm(t.toAccountId) : ""}</small></span><span><b class="${IN.includes(t.type) ? "pos" : OUT.includes(t.type) ? "neg" : ""}">${IN.includes(t.type) ? "+" : OUT.includes(t.type) ? "-" : ""}${vnd(t.amount)}</b> <small class="x" data-a="txDel" data-id="${t.id}">xóa</small></span></div>`).join("") : empty("Chưa có giao dịch."));
}
function acctCard() {
  const a = state.finance.accounts, tot = summary().cash || 1;
  return card("Tài khoản", a.length ? a.map(x => { const b = accBalance(x); return row(`${esc(x.name)} <small class="mute">${esc(x.type)}</small>`, vnd(b), b < 0 ? "neg" : "") + `<div class="bar"><i style="width:${Math.max(0, Math.min(100, b / tot * 100))}%"></i></div>`; }).join("") : empty("Chưa có tài khoản."));
}

export function overview() {
  const f = state.finance, s = summary(), m = monthFlow(lastMonths(1)[0]), rate = m.income > 0 ? Math.round((m.income - m.expense) / m.income * 100) + "%" : "—";
  const kpi = (l, v, c = "") => `<div class="fp"><div class="fp-t">${l}</div><div class="fp-n ${c}">${v}</div></div>`;
  return liveCard() + earningCards() + `
  <div class="f-grid f-two">
    <div class="fp f-hero"><div class="fp-t">Tài sản ròng</div><div class="fp-big">${vnd(s.net)}</div>
      <div class="f-split"><span>Tiền <b>${short(s.cash)}</b></span><span>Tài sản <b>${short(s.assets)}</b></span><span>Cho vay <b>${short(s.owed)}</b></span><span>Nợ <b class="neg">-${short(s.owe)}</b></span></div>
      ${s.vaults ? `<div class="mute" style="margin-top:8px">Trong đó đã dành cho quỹ tiết kiệm: ${vnd(s.vaults)}</div>` : ""}</div>
    ${healthCard()}</div>
  <div class="f-grid f-three">${kpi("Thu tháng này", vnd(m.income), "pos")}${kpi("Chi tháng này", vnd(m.expense), "neg")}${kpi("Tỷ lệ tiết kiệm", rate)}</div>
  ${quickCard()}
  <div class="f-grid f-two" style="margin-top:14px">${trendCard()}${flowCard()}</div>
  <div class="f-grid f-two">${allocCard()}${forecastCard()}</div>
  <div class="f-grid f-two">${goalsCard()}${upCard()}</div>
  <div class="f-grid f-two">${fixedSummary()}${acctCard()}</div>
  ${recentCard()}`;
}
