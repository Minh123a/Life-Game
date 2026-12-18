import { state } from "../store.js";
import { esc } from "../views.js";
import { recurringView, settingsView } from "./finPages.js";
import { plansView, debtsView, modalHtml } from "./finPlans.js";
import { overview } from "./finOverview.js";
import { accountsView, transactionsView, accTxModal } from "./finAccTx.js";
import { budgetsView } from "./finBudgets.js";
import { historyView } from "./finHistory.js";
import { FIN_MODULES, normalizeFinTab, vnd } from "./finData.js";

function planSection() {
  return `<div style="display:flex;flex-direction:column;gap:20px">
    <div><h3 style="margin:0 0 10px;font-size:14px;letter-spacing:.4px">A. HIỆN TẠI</h3>
      <div style="display:flex;flex-direction:column;gap:14px">
        <section><div class="mute" style="font-size:12px;margin-bottom:6px;font-weight:600">BẢNG 1 – CÁC KHOẢN ĐANG NỢ</div>${debtsView()}</section>
        <section><div class="mute" style="font-size:12px;margin-bottom:6px;font-weight:600">BẢNG 2 – SỐ TIỀN ĐANG CÓ</div>${accountsView()}</section>
      </div>
    </div>
    <div><h3 style="margin:0 0 10px;font-size:14px;letter-spacing:.4px">B. TƯƠNG LAI</h3>
      <section><div class="mute" style="font-size:12px;margin-bottom:6px;font-weight:600">BẢNG 3 – ĐỒ CẦN MUA / KẾ HOẠCH CHI</div>${plansView()}</section>
    </div>
  </div>`;
}

function transactionsSection() {
  return `<div style="display:flex;flex-direction:column;gap:18px">
    <section><h3 style="margin:0 0 8px;font-size:14px;opacity:.85">A. NHẬP THU CHI</h3>${transactionsView()}</section>
    <section><h3 style="margin:0 0 8px;font-size:14px;opacity:.85">B. NGÂN SÁCH THÁNG – BUDGET</h3>${budgetsView()}</section>
    <section><h3 style="margin:0 0 8px;font-size:14px;opacity:.85">C. THU CHI ĐỊNH KỲ</h3>${recurringView()}</section>
  </div>`;
}

function historyPreview() {
  const f = state.finance;
  const paidPlans = (f.plans || []).filter(p => p.status === "paid");
  const paidDebts = (f.debts || []).filter(d => (+d.principal || 0) > 0 && (+d.paid || 0) >= (+d.principal || 0));
  return `<div class="fp"><div class="fp-t">HISTORY — Lịch sử (khung sơ bộ)</div>
    <p class="mute" style="margin:6px 0 12px">Dữ liệu hiện có: <b>${(f.transactions || []).length}</b> giao dịch · <b>${paidPlans.length}</b> kế hoạch đã hoàn thành · <b>${paidDebts.length}</b> khoản nợ đã thanh toán.</p>
    <p class="mute">Chi tiết bảng Thu/Chi theo tháng và chi tiết từng món trong Kế hoạch đã hoàn thành sẽ được triển khai ở Nhiệm vụ 6.</p>
  </div>`;
}

export function renderFinance() {
  const f = state.finance, tab = normalizeFinTab(f.tab), theme = f.settings.theme, cur = FIN_MODULES.find(m => m.id === tab);
  const body = tab === "overview" ? overview()
    : tab === "plan" ? planSection()
    : tab === "transactions" ? transactionsSection()
    : tab === "history" ? historyView()
    : `<div style="margin-bottom:10px"><button class="fbtn" data-a="finTab" data-t="overview">← Quay lại Tổng quan</button></div>${settingsView()}`;
  return `<div class="fin" data-theme="${theme}">
    <aside class="fnav"><div class="fnav-h">FINANCE<small>VND · Quản lý tài chính</small></div>
      ${FIN_MODULES.map(m => `<div class="fn ${tab === m.id ? "on" : ""}" data-a="finTab" data-t="${m.id}"><span class="ic">${m.icon}</span><span>${m.name}</span></div>`).join("")}
    </aside>
    <section class="fmain">
      <header class="fhead"><div><h1>${cur ? cur.name : "Cài đặt"}</h1><div class="mute">${cur ? cur.vn + " · " + cur.desc : "Cài đặt tiền tệ, lịch làm việc & sao lưu JSON/CSV."}</div></div>
        <div style="display:flex;gap:8px;align-items:center">
          <button class="fbtn" data-a="finTab" data-t="settings">⚙ Cài đặt</button>
          <button class="fbtn" data-a="finTheme">${theme === "dark" ? "☀ Light" : "☾ Dark"}</button>
        </div></header>
      ${body}
    </section>${modalHtml()}${accTxModal()}</div>`;
}
