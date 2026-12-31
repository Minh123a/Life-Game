// FINANCE MANAGEMENT SYSTEM – HIẾU & VI
// Dark Sidebar + 7 independent module views (single source of truth).
import { state } from "../store.js";
import { esc } from "../views.js";
import { FIN_MODULES, normalizeFinTab, ensureFinanceSchema } from "./finData.js";
import { icon } from "./finIcons.js";
import { renderOverview, renderPlan } from "./hvModulesA.js";
import { renderPresent } from "./finPresent.js";
import { renderMoneyModal } from "./finMoney.js";
import { renderHistory, renderForecast, renderWishlist, renderFinSettings } from "./hvModulesB.js";
import { renderFunds } from "./finFunds.js";

export function renderFinance() {
  ensureFinanceSchema(state.finance);
  const f = state.finance;
  const tab = normalizeFinTab(f.tab);
  const cur = FIN_MODULES.find(m => m.id === tab);
  const collapsed = !!f.sidebarCollapsed;
  const syncStatus = f.sync?.status || "idle";

  const body = tab === "overview" ? renderOverview()
    : tab === "plan" ? renderPlan()
    : tab === "present" ? renderPresent()
    : tab === "history" ? renderHistory()
    : tab === "forecast" ? renderForecast()
    : tab === "funds" ? renderFunds()
    : tab === "wishlist" ? renderWishlist()
    : renderFinSettings();

  const headerTitle = cur ? `${cur.name}` : "CÀI ĐẶT & ĐỒNG BỘ";
  const headerSub = cur ? `${cur.vn} · ${cur.desc}` : "Kết nối Google Sheets & sao lưu dữ liệu.";

  return `<div class="fhv ${collapsed ? "collapsed" : ""}">
    <aside class="fhv-side" aria-label="Finance Navigation">
      <div class="fhv-brand">
        <div class="fhv-brand-text">
          <div class="fhv-brand-title">FINANCE</div>
          <div class="fhv-brand-sub">VND – Quản lý tài chính</div>
        </div>
        <button type="button" class="fhv-collapse-btn" data-a="hvToggleSide" title="${collapsed ? "Mở rộng Sidebar" : "Thu gọn Sidebar"}">
          ${icon(collapsed ? "panel-left-open" : "panel-left-close", 16)}
        </button>
      </div>
      ${FIN_MODULES.map(m => `
        <div class="fhv-nav ${tab === m.id ? "on" : ""}" data-a="finTab" data-t="${m.id}" role="button" tabindex="0" title="${esc(m.name)} – ${esc(m.vn)}">
          ${icon(m.icon, 18)}
          <span class="fhv-nav-label">${esc(m.name)}<span class="fhv-nav-sub">${esc(m.vn)}</span></span>
        </div>`).join("")}
      <div class="fhv-side-foot">
        <div class="fhv-nav ${tab === "settings" ? "on" : ""}" data-a="finTab" data-t="settings" role="button" tabindex="0" title="Cài đặt & Google Sheets">
          ${icon("settings", 18)}
          <span class="fhv-nav-label">CÀI ĐẶT<span class="fhv-nav-sub">Google Sheets & sao lưu</span></span>
        </div>
        <div class="fhv-side-foot-text" style="font-size:11px;color:var(--fhv-side-muted);padding:4px 10px;display:flex;align-items:center;gap:6px">
          <span class="fhv-sync-dot ${syncStatus}"></span>
          <span>${syncStatus === "ok" ? "Đã đồng bộ" : syncStatus === "loading" ? "Đang đồng bộ..." : syncStatus === "error" ? "Lỗi đồng bộ" : "Chế độ cục bộ"}</span>
        </div>
      </div>
    </aside>
    <section class="fhv-main">
      <header class="fhv-head">
        <div>
          <h2>${esc(headerTitle)}</h2>
          <p>${esc(headerSub)}</p>
        </div>
        <div class="fhv-actions">
          ${tab === "history" ? "" : `<button type="button" class="fhv-btn sm pri" data-a="finTab" data-t="history">+ Nhập thu chi</button>`}
          <button type="button" class="fhv-btn sm" data-a="hvPullSheets" title="Đồng bộ từ Google Sheets">${icon("refresh", 14)} Đồng bộ</button>
          <button type="button" class="fhv-btn sm" data-a="finTab" data-t="settings">${icon("settings", 14)} Cài đặt</button>
        </div>
      </header>
      ${syncStatus === "error" ? `<div class="fhv-alert bad"><span>${esc(f.sync.message)}</span></div>` : ""}
      ${body}
      ${renderMoneyModal()}
    </section>
  </div>`;
}
