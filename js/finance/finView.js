import { state } from "../store.js";
import { renderModule, esc } from "../views.js";
import { liveCard, earningCards, fixedSummary, recurringView, settingsView } from "./finPages.js";
import { FIN_MODULES, vnd, short, accBalance, summary, monthFlow, lastMonths } from "./finData.js";

const empty = t => `<p class="mute" style="padding:8px 0">${t}</p>`;
const card = (t, body, extra = "") => `<div class="fp ${extra}"><div class="fp-t">${t}</div>${body}</div>`;
const kpi = (l, v, cls = "") => `<div class="fp"><div class="fp-t">${l}</div><div class="fp-n ${cls}">${v}</div></div>`;

function overview() {
  const f = state.finance, s = summary(), ym = lastMonths(1)[0], m = monthFlow(ym);
  const months = lastMonths(6).map(k => ({ k, ...monthFlow(k) })), max = Math.max(1, ...months.flatMap(x => [x.income, x.expense]));
  const rate = m.income > 0 ? Math.round((m.income - m.expense) / m.income * 100) + "%" : "—";
  const total = s.cash || 1, hasTx = f.transactions.length > 0;
  return liveCard() + earningCards() + fixedSummary() + `
  <div class="f-grid f-top">
    <div class="fp f-hero"><div class="fp-t">Tài sản ròng</div><div class="fp-big">${vnd(s.net)}</div>
      <div class="f-split"><span>Tiền <b>${short(s.cash)}</b></span><span>Tài sản <b>${short(s.assets)}</b></span><span>Cho vay <b>${short(s.owed)}</b></span><span>Nợ <b class="neg">-${short(s.owe)}</b></span></div>
      ${s.vaults ? `<div class="mute" style="margin-top:8px">Trong đó đã dành cho quỹ tiết kiệm: ${vnd(s.vaults)}</div>` : ""}</div>
    ${kpi("Thu tháng này", vnd(m.income), "pos")}${kpi("Chi tháng này", vnd(m.expense), "neg")}${kpi("Tỷ lệ tiết kiệm", rate)}
  </div>
  <div class="f-grid f-two">
    ${card("Dòng tiền 6 tháng", hasTx ? `<div class="f-chart">${months.map(x => `<div class="f-col" title="${x.k}: thu ${vnd(x.income)} · chi ${vnd(x.expense)}"><div class="f-bars"><i class="up" style="height:${x.income / max * 100}%"></i><i class="dn" style="height:${x.expense / max * 100}%"></i></div><small>${x.k.slice(5)}/${x.k.slice(2, 4)}</small></div>`).join("")}</div><div class="f-leg"><span><i class="up"></i> Thu</span><span><i class="dn"></i> Chi</span></div>` : empty("Chưa có giao dịch. Biểu đồ sẽ hiện khi bạn thêm giao dịch ở module Transactions."))}
    ${card("Tài khoản", f.accounts.length ? f.accounts.map(a => { const b = accBalance(a); return `<div class="f-row"><span>${esc(a.name)} <small class="mute">${esc(a.type)}</small></span><b>${vnd(b)}</b></div><div class="bar"><i style="width:${Math.max(0, Math.min(100, b / total * 100))}%"></i></div>`; }).join("") : empty("Chưa có tài khoản. Thêm tiền mặt, ngân hàng, ví điện tử ở module Accounts."))}
  </div>
  <div class="f-grid f-two">
    ${card("Quỹ tiết kiệm", f.vaults.length ? f.vaults.slice(0, 3).map(v => { const p = v.target > 0 ? Math.min(100, v.saved / v.target * 100) : 0; return `<div class="f-row"><span>${esc(v.name)}</span><b>${Math.round(p)}%</b></div><div class="bar"><i style="width:${p}%"></i></div><small class="mute">${vnd(v.saved)} / ${vnd(v.target)}</small>`; }).join("") : empty("Chưa có quỹ. Tạo quỹ theo mục tiêu ở module Vaults."))}
    ${card("Giao dịch gần đây", f.transactions.length ? [...f.transactions].sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 5).map(t => `<div class="f-row"><span>${esc(t.category || ({ income: "Thu nhập", expense: "Chi tiêu", transfer: "Chuyển tiền" })[t.type] || t.type)} <small class="mute">${esc(t.date)}</small></span><b class="${t.type === "income" ? "pos" : t.type === "expense" ? "neg" : ""}">${t.type === "income" ? "+" : t.type === "expense" ? "-" : ""}${vnd(t.amount)}</b></div>`).join("") : empty("Chưa có giao dịch."))}
  </div>`;
}

function placeholder(m) {
  return card(`${m.name} — ${m.vn}`, `<p class="mute" style="margin:6px 0 12px">${m.desc}</p><span class="f-tag">Sẽ triển khai ở bước tiếp theo</span><p class="mute" style="margin-top:12px">Dữ liệu dùng chung: <code>${m.data}</code> — đã sẵn trong kho dữ liệu Finance.</p>`);
}

export function renderFinance() {
  const f = state.finance, tab = f.tab, theme = f.settings.theme, cur = FIN_MODULES.find(m => m.id === tab);
  const body = tab === "legacy" ? renderModule("finance") : tab === "overview" ? overview() : tab === "recurring" ? recurringView() : tab === "settings" ? settingsView() : placeholder(cur);
  return `<div class="fin" data-theme="${theme}">
    <aside class="fnav"><div class="fnav-h">FINANCE<small>VND · Personal Finance OS</small></div>
      ${FIN_MODULES.map(m => `<div class="fn ${tab === m.id ? "on" : ""}" data-a="finTab" data-t="${m.id}"><span class="ic">${m.icon}</span><span>${m.name}</span></div>`).join("")}
      <div class="fn-sep"></div><div class="fn ${tab === "legacy" ? "on" : ""}" data-a="finTab" data-t="legacy"><span class="ic">✦</span><span>Quests &amp; Notes</span></div>
    </aside>
    <section class="fmain">
      <header class="fhead"><div><h1>${cur ? cur.name : "Quests & Notes"}</h1><div class="mute">${cur ? cur.vn + " · " + cur.desc : "Quest, ghi chú và link tài chính (EXP cộng cho nhân vật)."}</div></div>
        <button class="fbtn" data-a="finTheme">${theme === "dark" ? "☀ Light" : "☾ Dark"}</button></header>
      ${body}
    </section></div>`;
}
