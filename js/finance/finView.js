// KHUNG FINANCE – HIẾU & VI: một hàng 4 mục, một nút ghi thu chi có ở mọi nơi, cửa sổ dùng chung.
import { state, save } from "../store.js";
import { esc } from "../views.js";
import { FIN_MODULES, normalizeFinTab, ensureFinanceSchema } from "./finData.js";
import { icon } from "./finIcons.js";
import { monthBar } from "./finUi.js";
import { renderOverview } from "./hvModulesA.js";
import { renderHistory, renderFinSettings } from "./hvModulesB.js";
import { renderPresent } from "./finPresent.js";
import { OLD_TABS, renderWealth } from "./finWealth.js";
import { recordNet } from "./finCalc.js";
import { todayStr } from "./engine.js";
import { moneyUi, renderMoneyModal } from "./finMoney.js";
import { getSyncCfg } from "./finSheets.js";
import { cloudBanner, cloudButton, cloudButtonDup } from "./finCloudUi.js";

const VIEW = { present: renderPresent, history: renderHistory, overview: renderOverview, money: renderWealth, settings: renderFinSettings };
const TITLE = { present: "Tổng quan tài chính", history: "Lịch sử thu chi", overview: "Phân tích thu chi", money: "Tài sản và quỹ" };
const SYNC = { ok: "Đã đồng bộ", loading: "Đang đồng bộ", error: "Lỗi đồng bộ" };
let shown = "";
// Gõ phím trên các dòng bấm được (không phải nút thật) và Esc để đóng cửa sổ.
document.addEventListener("keydown", e => {
  if (state.nav !== "finance") return;
  if (e.key === "Escape" && moneyUi.modal) document.querySelector('.pm-modal [data-a="hvmClose"]')?.click();
  else if ((e.key === "Enter" || e.key === " ") && e.target.matches?.('.fhv [role="button"][data-a]')) { e.preventDefault(); e.target.click(); }
});

export function renderFinance() {
  ensureFinanceSchema(state.finance);
  if (OLD_TABS.includes(state.finance.tab)) state.finance.tab = "money";
  if (recordNet(state.finance, todayStr())) save();
  const f = state.finance, tab = normalizeFinTab(f.tab), cur = FIN_MODULES.find(m => m.id === tab), st = f.sync?.status || "idle", linked = !!getSyncCfg().scriptUrl;
  if (f.tab === "plan") moneyUi.open.plan = true; // link PLAN cũ mở đúng phần thu gọn trong OVERVIEW
  if (shown && shown !== tab) moneyUi.modal = null;
  shown = tab;
  return `<div class="fhv">
    <header class="rf-head"><div><p class="rf-crumb">Finance › <b>${cur ? esc(cur.name) : "CÀI ĐẶT"}</b></p><h1>${TITLE[tab] || "Cài đặt"}</h1></div>
      <div class="fx-act">${tab === "present" ? monthBar(f.filters.month || todayStr().slice(0, 7)) : ""}${tab === "history" ? "" : `<button type="button" class="fhv-btn pri fx-add" data-a="hvmOpen" data-k="tx">${icon("plus", 16)}<span>Ghi thu chi</span></button>`}
        <button type="button" class="fhv-btn fx-close" data-a="hvmOpen" data-k="close" data-ym="${esc(f.filters.month)}">Chốt tháng</button>
        ${cloudButton() || !linked ? (cloudButtonDup() ? "" : cloudButton()) : `<button type="button" class="fhv-btn fx-sync" data-a="hvPullSheets" title="${esc(f.sync.message || "Đồng bộ với Google Sheet")}"><i class="fhv-sync-dot ${st}"></i><span>${SYNC[st] || "Đồng bộ"}</span></button>`}
        <button type="button" class="fhv-btn ${tab === "settings" ? "on" : ""}" data-a="finTab" data-t="settings" aria-label="Cài đặt" title="Cài đặt, sao lưu, Google Sheet">${icon("settings", 16)}</button></div></header>
    <div class="fx-bar"><nav class="fx-tabs" aria-label="Các mục Finance">${FIN_MODULES.map(m => `<button type="button" class="${tab === m.id ? "on" : ""}" data-a="finTab" data-t="${m.id}" ${tab === m.id ? `aria-current="page"` : ""} title="${esc(m.vn)}">${icon(m.icon, 18)}<span>${esc(m.name)}</span></button>`).join("")}</nav></div>
    <div class="fhv-main">
      <div class="fx-title"><h2>${cur ? esc(cur.name) : "CÀI ĐẶT"}</h2></div>
      ${cloudBanner()}
      ${st === "error" ? `<div class="fhv-alert bad"><span>${esc(f.sync.message)}</span></div>` : ""}
      ${VIEW[tab]()}
      ${renderMoneyModal()}
    </div>
  </div>`;
}
