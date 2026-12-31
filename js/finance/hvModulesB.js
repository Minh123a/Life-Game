// Modules 04 HISTORY, 05 FORECAST, 06 FUNDS, 07 WISHLIST & Settings
import { state, PRE_KEY, PRE_VERSION } from "../store.js";
import { esc } from "../views.js";
import {
  vnd, fmtDateVN, PRESENT_CATEGORIES, USERS,
  FORECAST_KINDS, FORECAST_STATUSES, WISHLIST_GROUPS, WISHLIST_PRIORITIES, WISHLIST_STATUSES,
  nextThreeMonths, filterTransactions, ensureFinanceSchema
} from "./finData.js";
import { filterBar } from "./hvModulesA.js";
import { getSyncCfg, SPREADSHEET_ID, SPREADSHEET_URL, SNAPSHOT_KEY, hasSheetPass, sheetPassUser } from "./finSheets.js";
import { renderEntryBoxes } from "./finEntry.js";
import { placeName } from "./finMoney.js";

const F = () => { ensureFinanceSchema(state.finance); return state.finance; };

export function renderHistory() {
  const f = F();
  const flt = f.filters;
  let rows = filterTransactions(f.historyTx, flt);
  rows = [...rows].sort((a, b) => {
    if (flt.sortBy === "date_asc") return String(a.date).localeCompare(String(b.date));
    if (flt.sortBy === "amt_desc") return Math.abs(b.amount) - Math.abs(a.amount);
    if (flt.sortBy === "amt_asc") return Math.abs(a.amount) - Math.abs(b.amount);
    return String(b.date).localeCompare(String(a.date));
  });

  return `${renderEntryBoxes()}

  ${filterBar(true)}
  <div class="fhv-filters" style="margin-top:-8px">
    <input class="fhv-in" style="flex:1;min-width:180px" placeholder="Tìm theo ID, nội dung, ghi chú..." data-hf="search" value="${esc(flt.search || "")}"/>
    <select class="fhv-in" data-hf="sortBy">
      <option value="date_desc" ${flt.sortBy === "date_desc" ? "selected" : ""}>Ngày mới nhất</option>
      <option value="date_asc" ${flt.sortBy === "date_asc" ? "selected" : ""}>Ngày cũ nhất</option>
      <option value="amt_desc" ${flt.sortBy === "amt_desc" ? "selected" : ""}>Số tiền giảm dần</option>
      <option value="amt_asc" ${flt.sortBy === "amt_asc" ? "selected" : ""}>Số tiền tăng dần</option>
    </select>
  </div>

  <div class="fhv-card">
    <h3 class="fhv-card-title">Danh sách giao dịch (${rows.length})</h3>
    ${rows.length ? `<div class="fhv-tbl-wrap"><table class="fhv-tbl">
      <thead><tr><th>ID</th><th>Ngày</th><th>Người TH / TT</th><th>Phạm vi</th><th>Danh mục</th><th>Nội dung</th><th class="num">Số tiền</th><th>Thao tác</th></tr></thead>
      <tbody>${rows.map(t => `<tr>
        <td style="font-size:11px;color:var(--fhv-muted);white-space:nowrap">${esc(t.id)}</td>
        <td style="white-space:nowrap">${fmtDateVN(t.date)}</td>
        <td><b>${esc(t.actor)}</b>${t.payer && t.payer !== t.actor ? `<div style="font-size:11px;color:var(--fhv-muted)">TT: ${esc(t.payer)}</div>` : ""}</td>
        <td><span class="fhv-badge ${t.scope === "Chung" ? "warn" : "gray"}">${esc(t.scope)}</span></td>
        <td>${esc(t.category)}${t.fundId ? `<div style="font-size:11px;color:var(--fhv-muted)">${esc(f.funds.find(x => x.id === t.fundId)?.name || "")}</div>` : ""}</td>
        <td>${esc(t.content)}${t.accountId ? `<div style="font-size:11px;color:var(--fhv-muted)">${esc(placeName(t.accountId))}${t.toAccountId ? ` → ${esc(placeName(t.toAccountId))}` : ""}</div>` : ""}${t.note ? `<div style="font-size:11px;color:var(--fhv-muted)">${esc(t.note)}</div>` : ""}</td>
        <td class="num ${t.type === "Thu" ? "fhv-pos" : t.type === "Chi" ? "fhv-neg" : ""}"><b>${vnd(t.amount)}</b></td>
        <td style="white-space:nowrap">
          <button class="fhv-btn sm" data-a="hvEditTx" data-id="${esc(t.id)}">Sửa</button>
          <button class="fhv-btn sm bad" data-a="hvDelTx" data-id="${esc(t.id)}">Xóa</button>
        </td>
      </tr>`).join("")}</tbody>
    </table></div>` : `<div class="fhv-empty">Chưa có giao dịch phù hợp bộ lọc. Hãy thêm giao dịch đầu tiên của Hiếu hoặc Vi ở hai ô phía trên.</div>`}
  </div>`;
}

export function renderForecast() {
  const f = F();
  const months = nextThreeMonths();
  const cards = months.map(ym => {
    const items = f.forecasts.filter(x => String(x.expectedDate || x.month || "").slice(0, 7) === ym && x.status !== "Hủy");
    const inc = items.filter(x => x.kind === "Thu nhập dự kiến").reduce((s, x) => s + Math.abs(Number(x.amount) || 0), 0);
    const exp = items.filter(x => x.kind !== "Thu nhập dự kiến").reduce((s, x) => s + Math.abs(Number(x.amount) || 0), 0);
    const rem = inc - exp;
    return `<div class="fhv-card">
      <div class="fhv-kpi-label">Tháng ${ym.slice(5)}/${ym.slice(0, 4)}</div>
      <div style="font-size:12px;display:flex;justify-content:space-between"><span>Thu dự kiến</span><b class="fhv-pos">${vnd(inc)}</b></div>
      <div style="font-size:12px;display:flex;justify-content:space-between;margin:3px 0"><span>Chi dự kiến</span><b class="fhv-neg">${vnd(exp)}</b></div>
      <div style="font-size:13px;display:flex;justify-content:space-between;border-top:1px solid var(--fhv-border);padding-top:6px;margin-top:6px"><span>Còn lại</span><b class="${rem < 0 ? "fhv-neg" : "fhv-blue"}">${vnd(rem)}</b></div>
      ${rem < 0 ? `<div class="fhv-badge bad" style="margin-top:8px">⚠ Cảnh báo dòng tiền âm</div>` : ""}
    </div>`;
  }).join("");

  return `<div class="fhv-kpis">${cards}</div>
  <div class="fhv-card" style="margin-bottom:16px">
    <h3 class="fhv-card-title">Thêm khoản dự kiến mới</h3>
    <div class="fhv-form-grid">
      <label class="fhv-field">Ngày dự kiến<input id="fc-date" class="fhv-in" type="date" value="${months[0]}-01"/></label>
      <label class="fhv-field">Tháng<select id="fc-month" class="fhv-in">${months.map(m => `<option value="${m}">${m.slice(5)}/${m.slice(0, 4)}</option>`).join("")}</select></label>
      <label class="fhv-field">Phân loại<select id="fc-kind" class="fhv-in">${FORECAST_KINDS.map(k => `<option>${k}</option>`).join("")}</select></label>
      <label class="fhv-field">Danh mục<select id="fc-cat" class="fhv-in">${PRESENT_CATEGORIES.map(c => `<option>${c}</option>`).join("")}</select></label>
      <label class="fhv-field">Nội dung<input id="fc-content" class="fhv-in" placeholder="VD: Tiền thuê nhà"/></label>
      <label class="fhv-field">Số tiền (VND)<input id="fc-amt" class="fhv-in" type="number" min="1" step="1000" placeholder="VD: 5000000"/></label>
      <label class="fhv-field">Trạng thái<select id="fc-status" class="fhv-in">${FORECAST_STATUSES.map(s => `<option>${s}</option>`).join("")}</select></label>
    </div>
    <button class="fhv-btn pri" style="margin-top:12px" data-a="hvAddForecast">+ Thêm dự kiến</button>
  </div>

  <div class="fhv-card">
    <h3 class="fhv-card-title">Danh sách dòng tiền dự kiến (${f.forecasts.length})</h3>
    ${f.forecasts.length ? `<div class="fhv-tbl-wrap"><table class="fhv-tbl">
      <thead><tr><th>Ngày dự kiến</th><th>Nội dung</th><th>Phân loại</th><th>Danh mục</th><th class="num">Số tiền</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
      <tbody>${f.forecasts.map(fc => {
        const badge = fc.status === "Đã thanh toán" ? "ok" : fc.status === "Hủy" ? "gray" : fc.status === "Hoãn" ? "warn" : "info";
        return `<tr>
          <td style="white-space:nowrap">${fmtDateVN(fc.expectedDate)}</td>
          <td><b>${esc(fc.content)}</b>${fc.historyId ? `<div style="font-size:11px;color:var(--fhv-green)">Đã đồng bộ: ${esc(fc.historyId)}</div>` : ""}</td>
          <td>${esc(fc.kind)}</td>
          <td>${esc(fc.category)}</td>
          <td class="num"><b>${vnd(fc.amount)}</b></td>
          <td><span class="fhv-badge ${badge}">${esc(fc.status)}</span></td>
          <td style="white-space:nowrap">
            ${fc.status !== "Đã thanh toán" && fc.status !== "Hủy" ? `${USERS.map(u => `<button class="fhv-btn sm ok" data-a="hvConfirmForecast" data-p="${u}" data-id="${esc(fc.id)}">✓ ${u} ${fc.kind === "Thu nhập dự kiến" ? "nhận" : "trả"}</button>`).join(" ")}` : ""}
            <button class="fhv-btn sm bad" data-a="hvDelForecast" data-id="${esc(fc.id)}">Xóa</button>
          </td>
        </tr>`;
      }).join("")}</tbody>
    </table></div>` : `<div class="fhv-empty">Chưa có khoản dự kiến nào. Dự báo không tự động ghi vào HISTORY khi chưa xác nhận.</div>`}
  </div>`;
}

export function renderWishlist() {
  const f = F();
  const total = f.wishlist.reduce((s, w) => s + (Number(w.estimatedPrice) || 0), 0);
  const bought = f.wishlist.filter(w => w.status === "Đã mua").reduce((s, w) => s + (Number(w.estimatedPrice) || 0), 0);
  const pending = f.wishlist.filter(w => w.status !== "Đã mua" && w.status !== "Hủy").reduce((s, w) => s + (Number(w.estimatedPrice) || 0), 0);

  return `<div class="fhv-kpis">
    <div class="fhv-card"><div class="fhv-kpi-label">Tổng giá trị Wishlist</div><div class="fhv-kpi-val">${vnd(total)}</div></div>
    <div class="fhv-card"><div class="fhv-kpi-label">Đã mua</div><div class="fhv-kpi-val fhv-pos">${vnd(bought)}</div></div>
    <div class="fhv-card"><div class="fhv-kpi-label">Chưa mua (đang kế hoạch)</div><div class="fhv-kpi-val fhv-warn">${vnd(pending)}</div></div>
  </div>
  <div class="fhv-card" style="margin-bottom:16px">
    <h3 class="fhv-card-title">Thêm mục mua sắm / mục tiêu mới</h3>
    <div class="fhv-form-grid">
      <label class="fhv-field">Tên khoản mua<input id="wl-name" class="fhv-in" placeholder="VD: Tủ lạnh inverter"/></label>
      <label class="fhv-field">Nhóm<select id="wl-group" class="fhv-in">${WISHLIST_GROUPS.map(g => `<option>${g}</option>`).join("")}</select></label>
      <label class="fhv-field">Giá dự kiến (VND)<input id="wl-price" class="fhv-in" type="number" min="0" step="100000" placeholder="VD: 12000000"/></label>
      <label class="fhv-field">Ưu tiên<select id="wl-pri" class="fhv-in">${WISHLIST_PRIORITIES.map(p => `<option>${p}</option>`).join("")}</select></label>
      <label class="fhv-field">Thời hạn<input id="wl-deadline" class="fhv-in" type="date"/></label>
      <label class="fhv-field">Trạng thái<select id="wl-status" class="fhv-in">${WISHLIST_STATUSES.map(s => `<option>${s}</option>`).join("")}</select></label>
    </div>
    <button class="fhv-btn pri" style="margin-top:12px" data-a="hvAddWish">+ Thêm vào Wishlist</button>
  </div>
  <div class="fhv-card">
    <h3 class="fhv-card-title">Danh sách mua sắm (${f.wishlist.length})</h3>
    ${f.wishlist.length ? `<div class="fhv-tbl-wrap"><table class="fhv-tbl">
      <thead><tr><th>Tên khoản mua</th><th>Nhóm</th><th class="num">Giá dự kiến</th><th style="text-align:center">Ưu tiên</th><th>Thời hạn</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
      <tbody>${f.wishlist.map(w => {
        const pc = w.priority === "Cao" ? "bad" : w.priority === "Thấp" ? "gray" : "warn";
        const sc = w.status === "Đã mua" ? "ok" : w.status === "Hủy" ? "gray" : "info";
        return `<tr>
          <td><b>${esc(w.name)}</b>${w.historyId ? `<div style="font-size:11px;color:var(--fhv-green)">Đã ghi HISTORY: ${esc(w.historyId)}</div>` : ""}</td>
          <td>${esc(w.group)}</td>
          <td class="num"><b>${vnd(w.estimatedPrice)}</b></td>
          <td style="text-align:center"><span class="fhv-badge ${pc}">${esc(w.priority)}</span></td>
          <td>${fmtDateVN(w.deadline)}</td>
          <td><span class="fhv-badge ${sc}">${esc(w.status)}</span></td>
          <td style="white-space:nowrap">
            ${w.status !== "Đã mua" && w.status !== "Hủy" ? `${USERS.map(u => `<button class="fhv-btn sm ok" data-a="hvBuyWish" data-p="${u}" data-id="${esc(w.id)}">✓ ${u} mua</button>`).join(" ")}` : ""}
            <button class="fhv-btn sm bad" data-a="hvDelWish" data-id="${esc(w.id)}">Xóa</button>
          </td>
        </tr>`;
      }).join("")}</tbody>
    </table></div>` : `<div class="fhv-empty">Wishlist đang trống. Khi mua xong, bấm "Hiếu mua" hoặc "Vi mua" để ghi thêm vào HISTORY.</div>`}
  </div>`;
}

export function renderFinSettings() {
  const f = F();
  const cfg = getSyncCfg();
  const pendingCount = (f.sync?.pending || []).length, removed = f.sync?.removed || [];
  return `<div class="fhv-grid-2">
    <div class="fhv-card">
      <h3 class="fhv-card-title">Kết nối Google Sheets</h3>
      <p style="font-size:13px;margin:0 0 10px">Cần khi Hiếu và Vi nhập trên hai máy khác nhau. Dùng chung một máy thì không cần.</p>
      <p style="font-size:12px;color:var(--fhv-muted);margin:0 0 10px">
        Spreadsheet ID: <code>${SPREADSHEET_ID}</code> ·
        <a href="${SPREADSHEET_URL}" target="_blank" rel="noopener">Mở Google Sheet ↗</a>
      </p>
      <label class="fhv-field" style="margin-bottom:10px">URL Google Apps Script Web App
        <input id="sync-url" class="fhv-in" placeholder="https://script.google.com/macros/s/.../exec" value="${esc(cfg.scriptUrl || "")}"/>
      </label>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="fhv-btn pri" data-a="hvSaveSyncUrl">Lưu URL</button>
        <button class="fhv-btn" data-a="hvTestSync">Kiểm tra kết nối</button>
        <button class="fhv-btn ok" data-a="hvPullSheets">↻ Đồng bộ ngay</button>
      </div>
      <div class="fhv-alert ${f.sync?.status === "error" ? "bad" : f.sync?.status === "ok" ? "ok" : "info"}" style="margin-top:12px;margin-bottom:0">
        <span>${esc(f.sync?.message || "Sẵn sàng.")}${pendingCount ? ` (${pendingCount} mục chờ gửi)` : ""}</span>
      </div>
      <p style="font-size:11px;color:var(--fhv-muted);margin:10px 0 0">
        Mã backend đã tạo sẵn tại <code>google-apps-script/Code.gs</code>. Không đưa API key hay secret vào frontend.
      </p>
    </div>

    <div class="fhv-card">
      <h3 class="fhv-card-title">Sao lưu & khôi phục</h3>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="fhv-btn pri" data-a="exportFull">Sao lưu đầy đủ</button>
        <button class="fhv-btn" data-a="hvExportJson">Xuất JSON Finance</button>
        ${localStorage.getItem(PRE_KEY) ? `<button class="fhv-btn" data-a="sfPre">Tải dữ liệu trước bản ${PRE_VERSION}</button>` : ""}
        ${localStorage.getItem(SNAPSHOT_KEY) ? `<button class="fhv-btn" data-a="hvDlSnapshot">Tải bản trước lần đồng bộ gần nhất</button>` : ""}
      </div>
      <details style="margin-top:14px"><summary>Đã gỡ khi đồng bộ (${removed.length})</summary>
        <p style="font-size:12px;color:var(--fhv-muted)">Các mục đã bị xóa ở máy khác hoặc trên Sheet. Bấm Khôi phục để đưa trở lại.</p>
        ${removed.slice(0, 50).map((x, i) => `<div class="fe-removed"><span>${esc(x.row.content || x.row.name || x.row.note || x.row.id)} · ${vnd(x.row.amount ?? x.row.estimatedPrice ?? x.row.saved)} · ${fmtDateVN(x.row.date || x.row.expectedDate || x.at)}</span><button class="fhv-btn sm" data-a="hvRestore" data-i="${i}">Khôi phục</button></div>`).join("")}
      </details>
      <details style="margin-top:10px"><summary>Mật khẩu của Google Sheet (${hasSheetPass() ? "đã nhập" : "chỉ khi script có đặt mật khẩu"})</summary>
        <p style="font-size:12px;color:var(--fhv-muted)">App không cần đăng nhập. Mật khẩu này chỉ để bảo vệ Google Sheet khỏi người lạ.</p>
        <div class="fhv-form-grid">
          <label class="fhv-field">Mật khẩu của<select id="auth-user" class="fhv-in">${USERS.map(u => `<option ${u === sheetPassUser() ? "selected" : ""}>${u}</option>`).join("")}</select></label>
          <label class="fhv-field">Mật khẩu<input id="auth-pass" class="fhv-in" type="password" autocomplete="off"/></label>
        </div>
        <label style="display:flex;gap:8px;align-items:center;font-size:13px;margin:10px 0"><input id="auth-keep" type="checkbox"/> Nhớ trên máy này (chỉ chọn trên máy riêng của hai bạn)</label>
        <button class="fhv-btn" data-a="hvSheetPass">Lưu mật khẩu Sheet</button>
      </details>
    </div>
  </div>`;
}
