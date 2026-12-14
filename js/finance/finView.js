import { state } from "../store.js";
import { renderModule, esc } from "../views.js";
import { recurringView, settingsView } from "./finPages.js";
import { plansView, debtsView, modalHtml } from "./finPlans.js";
import { overview } from "./finOverview.js";
import { accountsView, transactionsView, accTxModal } from "./finAccTx.js";
import { FIN_MODULES, vnd, short, accBalance, summary, monthFlow, lastMonths } from "./finData.js";

const empty = t => `<p class="mute" style="padding:8px 0">${t}</p>`;
const card = (t, body, extra = "") => `<div class="fp ${extra}"><div class="fp-t">${t}</div>${body}</div>`;
const kpi = (l, v, cls = "") => `<div class="fp"><div class="fp-t">${l}</div><div class="fp-n ${cls}">${v}</div></div>`;

function placeholder(m) {
  return card(`${m.name} — ${m.vn}`, `<p class="mute" style="margin:6px 0 12px">${m.desc}</p><span class="f-tag">Sẽ triển khai ở bước tiếp theo</span><p class="mute" style="margin-top:12px">Dữ liệu dùng chung: <code>${m.data}</code> — đã sẵn trong kho dữ liệu Finance.</p>`);
}

export function renderFinance() {
  const f = state.finance, tab = f.tab, theme = f.settings.theme, cur = FIN_MODULES.find(m => m.id === tab);
  const body = tab === "legacy" ? renderModule("finance") : tab === "overview" ? overview() : tab === "plans" ? plansView() : tab === "accounts" ? accountsView() : tab === "transactions" ? transactionsView() : tab === "debts" ? debtsView() : tab === "recurring" ? recurringView() : tab === "settings" ? settingsView() : placeholder(cur);
  return `<div class="fin" data-theme="${theme}">
    <aside class="fnav"><div class="fnav-h">FINANCE<small>VND · Personal Finance OS</small></div>
      ${FIN_MODULES.map(m => `<div class="fn ${tab === m.id ? "on" : ""}" data-a="finTab" data-t="${m.id}"><span class="ic">${m.icon}</span><span>${m.name}</span></div>`).join("")}
      <div class="fn-sep"></div><div class="fn ${tab === "legacy" ? "on" : ""}" data-a="finTab" data-t="legacy"><span class="ic">✦</span><span>Quests &amp; Notes</span></div>
    </aside>
    <section class="fmain">
      <header class="fhead"><div><h1>${cur ? cur.name : "Quests & Notes"}</h1><div class="mute">${cur ? cur.vn + " · " + cur.desc : "Quest, ghi chú và link tài chính (EXP cộng cho nhân vật)."}</div></div>
        <button class="fbtn" data-a="finTheme">${theme === "dark" ? "☀ Light" : "☾ Dark"}</button></header>
      ${body}
    </section>${modalHtml()}${accTxModal()}</div>`;
}
