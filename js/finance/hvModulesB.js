// Modules 04 HISTORY, 05 FORECAST, 06 FUNDS, 07 WISHLIST & Settings
import { state } from "../store.js";
import { esc } from "../views.js";
import {
  vnd, fmtDateVN, PRESENT_CATEGORIES, USERS, SCOPES,
  FORECAST_KINDS, FORECAST_STATUSES, WISHLIST_GROUPS, WISHLIST_PRIORITIES, WISHLIST_STATUSES,
  nextThreeMonths, filterTransactions, ensureFinanceSchema
} from "./finData.js";
import { filterBar } from "./hvModulesA.js";
import { getSyncCfg, SPREADSHEET_ID, SPREADSHEET_URL, getActiveUser, isLoggedIn } from "./finSheets.js";

const F = () => { ensureFinanceSchema(state.finance); return state.finance; };

export function renderHistory() {
  const f = F();
  const ed = f.editId ? f.historyTx.find(t => t.id === f.editId) : null;
  const flt = f.filters;
  let rows = filterTransactions(f.historyTx, flt);
  rows = [...rows].sort((a, b) => {
    if (flt.sortBy === "date_asc") return String(a.date).localeCompare(String(b.date));
    if (flt.sortBy === "amt_desc") return Math.abs(b.amount) - Math.abs(a.amount);
    if (flt.sortBy === "amt_asc") return Math.abs(a.amount) - Math.abs(b.amount);
    return String(b.date).localeCompare(String(a.date));
  });

  const today = new Date().toISOString().slice(0, 10);

  return `<div class="fhv-card" style="margin-bottom:16px">
    <h3 class="fhv-card-title">${ed ? `Chỉnh sửa giao dịch (${esc(ed.id)})` : "Thêm giao dịch thực tế mới"} <span class="fhv-badge ok">Nguồn dữ liệu gốc HISTORY</span></h3>
    <div class="fhv-form-grid">
      <label class="fhv-field">Ngày<input id="tx-date" class="fhv-in" type="date" value="${esc(ed?.date || today)}"/></label>
      <label class="fhv-field">Người thực hiện<select id="tx-actor" class="fhv-in">${USERS.map(u => `<option ${u === (ed?.actor || getActiveUser()) ? "selected" : ""}>${u}</option>`).join("")}</select></label>
      <label class="fhv-field">Người thanh toán<select id="tx-payer" class="fhv-in">${USERS.map(u => `<option ${u === (ed?.payer || ed?.actor || getActiveUser()) ? "selected" : ""}>${u}</option>`).join("")}</select></label>
      <label class="fhv-field">Phạm vi<select id="tx-scope" class="fhv-in">${SCOPES.map(s => `<option ${s === (ed?.scope || "Cá nhân") ? "selected" : ""}>${s}</option>`).join("")}</select></label>
      <label class="fhv-field">Loại<select id="tx-type" class="fhv-in"><option value="Chi" ${ed?.type !== "Thu" ? "selected" : ""}>Chi (ghi âm)</option><option value="Thu" ${ed?.type === "Thu" ? "selected" : ""}>Thu (ghi dương)</option></select></label>
      <label class="fhv-field">Danh mục<select id="tx-cat" class="fhv-in">${PRESENT_CATEGORIES.map(c => `<option ${c === (ed?.category || "Sinh hoạt") ? "selected" : ""}>${c}</option>`).join("")}</select></label>
      <label class="fhv-field">Số tiền (VND)<input id="tx-amt" class="fhv-in" type="number" min="1" step="1000" placeholder="VD: 2000000" value="${ed ? Math.abs(ed.amount) : ""}"/></label>
      <label class="fhv-field">Nội dung<input id="tx-content" class="fhv-in" placeholder="VD: Tiền nhà tháng 12" value="${esc(ed?.content || "")}"/></label>
      <label class="fhv-field">Ghi chú<input id="tx-note" class="fhv-in" placeholder="Không bắt buộc" value="${esc(ed?.note || "")}"/></label>
    </div>
    <div style="display:flex;gap:8px;margin-top:12px;align-items:center;flex-wrap:wrap">
      <button class="fhv-btn pri" data-a="hvSaveTx">${ed ? "Lưu cập nhật" : "+ Thêm giao dịch"}</button>
      ${ed ? `<button class="fhv-btn" data-a="hvCancelEdit">Hủy sửa</button>` : ""}
      <span style="font-size:11px;color:var(--fhv-muted)">Không tính chuyển khoản nội bộ, phân bổ quỹ hoặc khoản dự kiến vào HISTORY.</span>
    </div>
  </div>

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
        <td>${esc(t.category)}</td>
        <td>${esc(t.content)}${t.note ? `<div style="font-size:11px;color:var(--fhv-muted)">${esc(t.note)}</div>` : ""}</td>
        <td class="num ${t.type === "Thu" ? "fhv-pos" : "fhv-neg"}"><b>${vnd(t.amount)}</b></td>
        <td style="white-space:nowrap">
          <button class="fhv-btn sm" data-a="hvEditTx" data-id="${esc(t.id)}">Sửa</button>
          <button class="fhv-btn sm bad" data-a="hvDelTx" data-id="${esc(t.id)}">Xóa</button>
        </td>
      </tr>`).join("")}</tbody>
    </table></div>` : `<div class="fhv-empty">Chưa có giao dịch phù hợp bộ lọc. Hãy thêm giao dịch đầu tiên của Hiếu hoặc Vi ở biểu mẫu phía trên.</div>`}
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
            ${fc.status !== "Đã thanh toán" && fc.status !== "Hủy" ? `<button class="fhv-btn sm ok" data-a="hvConfirmForecast" data-id="${esc(fc.id)}">✓ Xác nhận TT</button>` : ""}
            <button class="fhv-btn sm bad" data-a="hvDelForecast" data-id="${esc(fc.id)}">Xóa</button>
          </td>
        </tr>`;
      }).join("")}</tbody>
    </table></div>` : `<div class="fhv-empty">Chưa có khoản dự kiến nào. Dự báo không tự động ghi vào HISTORY khi chưa xác nhận.</div>`}
  </div>`;
}

export function renderFunds() {
  const f = F();
  const incH = Number(f.config.incomeHieu) || 0;
  const incV = Number(f.config.incomeVi) || 0;
  const totalInc = incH + incV;
  const ratioSum = f.funds.reduce((s, fd) => s + (Number(fd.ratio) || 0), 0);
  const flMonth = f.filters.month || new Date().toISOString().slice(0, 7);
  const today = new Date().toISOString().slice(0, 10);
  const logs = (f.fundLogs || []).filter(l => (l.month || String(l.date || "").slice(0, 7)) === flMonth);
  const paidBy = (fundId, person) => logs.filter(l => l.fundId === fundId && l.person === person).reduce((s, l) => s + (Number(l.amount) || 0), 0);
  const fundName = id => (f.funds.find(x => x.id === id)?.name || id);
  const targetFor = (fundId, person) => {
    const fd = f.funds.find(x => x.id === fundId);
    if (!fd) return 0;
    const base = person === "Vi" ? incV : incH;
    return Math.round(base * ((Number(fd.ratio) || 0) / 100));
  };

  return `<div class="fhv-card" style="margin-bottom:16px">
    <h3 class="fhv-card-title">Ghi nhận đóng tiền vào quỹ (theo tháng) <input class="fhv-in" type="month" data-hf="month" value="${esc(flMonth)}" style="width:155px"/></h3>
    <div class="fhv-form-grid">
      <label class="fhv-field">Ngày đóng<input id="fl-date" class="fhv-in" type="date" value="${today}"/></label>
      <label class="fhv-field">Người đóng<select id="fl-person" class="fhv-in">${USERS.map(u => `<option ${u === getActiveUser() ? "selected" : ""}>${u}</option>`).join("")}</select></label>
      <label class="fhv-field">Chọn quỹ<select id="fl-fund" class="fhv-in">${f.funds.map(fd => `<option value="${esc(fd.id)}">${esc(fd.name)}</option>`).join("")}</select></label>
      <label class="fhv-field">Số tiền đóng (VND)<input id="fl-amt" class="fhv-in" type="number" min="1" step="100000" placeholder="VD: 5000000"/></label>
      <label class="fhv-field">Ghi chú<input id="fl-note" class="fhv-in" placeholder="Không bắt buộc"/></label>
    </div>
    <div style="display:flex;align-items:center;gap:10px;margin-top:12px;flex-wrap:wrap">
      <button class="fhv-btn ok" data-a="hvAddFundLog">+ Đóng tiền vào quỹ</button>
      <span style="font-size:11px;color:var(--fhv-muted)">Ghi nhận đóng quỹ <b>không</b> bị tính thành chi tiêu thực tế.</span>
    </div>
    ${logs.length ? `<div class="fhv-tbl-wrap" style="margin-top:14px"><table class="fhv-tbl">
      <thead><tr><th>Ngày</th><th>Người đóng</th><th>Quỹ</th><th class="num">Số tiền / Định mức tháng</th><th>Ghi chú</th><th>Thao tác</th></tr></thead>
      <tbody>${logs.map(l => {
        const tgt = targetFor(l.fundId, l.person);
        const totPaid = paidBy(l.fundId, l.person);
        return `<tr>
          <td style="white-space:nowrap">${fmtDateVN(l.date)}</td>
          <td><b>${esc(l.person)}</b></td>
          <td>${esc(fundName(l.fundId))}</td>
          <td class="num fhv-blue"><b>${vnd(l.amount)}</b>${tgt > 0 ? `<div style="font-size:11px;color:var(--fhv-muted)">Tổng tháng: ${vnd(totPaid)} / ${vnd(tgt)}</div>` : ""}</td>
          <td>${esc(l.note || "—")}</td>
          <td><button class="fhv-btn sm bad" data-a="hvDelFundLog" data-id="${esc(l.id)}">Xóa</button></td>
        </tr>`;
      }).join("")}</tbody>
    </table></div>` : `<div class="fhv-empty" style="margin-top:14px">Chưa có lượt đóng quỹ nào trong tháng ${flMonth.slice(5)}/${flMonth.slice(0, 4)}.</div>`}
  </div>

  <div class="fhv-card" style="margin-bottom:16px">
    <h3 class="fhv-card-title">Thu nhập tham chiếu & Công nợ đầu kỳ</h3>
    <div class="fhv-form-grid">
      <label class="fhv-field">Thu nhập Hiếu / tháng (VND)<input id="cfg-inc-h" class="fhv-in" type="number" step="100000" value="${incH}"/></label>
      <label class="fhv-field">Thu nhập Vi / tháng (VND)<input id="cfg-inc-v" class="fhv-in" type="number" step="100000" value="${incV}"/></label>
      <label class="fhv-field">Tài sản đầu kỳ (VND)<input id="cfg-assets" class="fhv-in" type="number" step="100000" value="${Number(f.config.openingAssets) || 0}"/></label>
      <label class="fhv-field">Nợ riêng Hiếu (VND)<input id="cfg-debt-h" class="fhv-in" type="number" step="100000" value="${Number(f.config.debtHieu) || 0}"/></label>
      <label class="fhv-field">Nợ riêng Vi (VND)<input id="cfg-debt-v" class="fhv-in" type="number" step="100000" value="${Number(f.config.debtVi) || 0}"/></label>
    </div>
    <div style="display:flex;align-items:center;gap:12px;margin-top:12px;flex-wrap:wrap">
      <button class="fhv-btn pri" data-a="hvSaveConfig">Lưu thu nhập & công nợ</button>
      <span style="font-size:13px">Tổng thu nhập tham chiếu: <b class="fhv-pos">${vnd(totalInc)}/tháng</b></span>
    </div>
  </div>

  const sumH = f.funds.reduce((s, fd) => s + (Number(fd.ratioHieu ?? fd.ratio) || 0), 0);
  const sumV = f.funds.reduce((s, fd) => s + (Number(fd.ratioVi ?? fd.ratio) || 0), 0);

  return `<div class="fhv-card" style="margin-bottom:16px">
    <h3 class="fhv-card-title">Thu nhập tham chiếu & Công nợ đầu kỳ</h3>
    <div class="fhv-form-grid">
      <label class="fhv-field">Thu nhập Hiếu / tháng (VND)<input id="cfg-inc-h" class="fhv-in" type="number" step="100000" value="${incH}"/></label>
      <label class="fhv-field">Thu nhập Vi / tháng (VND)<input id="cfg-inc-v" class="fhv-in" type="number" step="100000" value="${incV}"/></label>
      <label class="fhv-field">Tài sản đầu kỳ (VND)<input id="cfg-assets" class="fhv-in" type="number" step="100000" value="${Number(f.config.openingAssets) || 0}"/></label>
      <label class="fhv-field">Nợ riêng Hiếu (VND)<input id="cfg-debt-h" class="fhv-in" type="number" step="100000" value="${Number(f.config.debtHieu) || 0}"/></label>
      <label class="fhv-field">Nợ riêng Vi (VND)<input id="cfg-debt-v" class="fhv-in" type="number" step="100000" value="${Number(f.config.debtVi) || 0}"/></label>
    </div>
    <div style="display:flex;align-items:center;gap:12px;margin-top:12px;flex-wrap:wrap">
      <button class="fhv-btn pri" data-a="hvSaveConfig">Lưu thu nhập & công nợ</button>
      <span style="font-size:13px">Tổng thu nhập tham chiếu: <b class="fhv-pos">${vnd(totalInc)}/tháng</b></span>
    </div>
  </div>

  ${(Math.abs(sumH - 100) > 0.01 || Math.abs(sumV - 100) > 0.01) ? `<div class="fhv-alert warn">⚠ Tổng tỷ lệ: Hiếu <b>${sumH}%</b> · Vi <b>${sumV}%</b> (mỗi người nên bằng 100%).</div>` : ""}

  <div class="fhv-card" style="margin-bottom:16px">
    <h3 class="fhv-card-title">Phân bổ đóng góp hàng tháng (Hiếu: ${sumH}% · Vi: ${sumV}%)</h3>
    <div class="fhv-tbl-wrap"><table class="fhv-tbl">
      <thead><tr><th>Quỹ</th><th class="num">% Hiếu</th><th class="num">Hiếu / tháng</th><th class="num">% Vi</th><th class="num">Vi / tháng</th><th class="num">Tổng / tháng</th><th class="num">Đã tích lũy</th><th class="num">Mục tiêu</th><th>Lưu</th></tr></thead>
      <tbody>${f.funds.map(fd => {
        const rH = Number(fd.ratioHieu ?? fd.ratio) || 0;
        const rV = Number(fd.ratioVi ?? fd.ratio) || 0;
        const hA = Math.round(incH * (rH / 100));
        const vA = Math.round(incV * (rV / 100));
        const totA = hA + vA;
        const target = Number(fd.target) || 0;
        const saved = Number(fd.saved) || 0;
        return `<tr>
          <td><b>${esc(fd.name)}</b><div style="font-size:11px;color:var(--fhv-muted)">${(Array.isArray(fd.details) ? fd.details.join(" · ") : esc(fd.details || ""))}</div></td>
          <td class="num"><input id="frh-${fd.id}" class="fhv-in" style="width:62px;text-align:right" type="number" step="1" value="${rH}"/></td>
          <td class="num">${vnd(hA)}</td>
          <td class="num"><input id="frv-${fd.id}" class="fhv-in" style="width:62px;text-align:right" type="number" step="1" value="${rV}"/></td>
          <td class="num">${vnd(vA)}</td>
          <td class="num fhv-blue"><b>${vnd(totA)}</b></td>
          <td class="num"><input id="fs-${fd.id}" class="fhv-in" style="width:112px;text-align:right" type="number" step="100000" value="${saved}"/></td>
          <td class="num"><input id="ft-${fd.id}" class="fhv-in" style="width:112px;text-align:right" type="number" step="1000000" value="${target}"/></td>
          <td><button class="fhv-btn sm pri" data-a="hvSaveFund" data-id="${esc(fd.id)}">Lưu</button></td>
        </tr>`;
      }).join("")}</tbody>
    </table></div>
    <p style="font-size:11px;color:var(--fhv-muted);margin:10px 0 0">
      Quy tắc: Phân bổ tiền vào quỹ không bị tính thành chi tiêu thực tế.
    </p>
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
            ${w.status !== "Đã mua" && w.status !== "Hủy" ? `<button class="fhv-btn sm ok" data-a="hvBuyWish" data-id="${esc(w.id)}">✓ Ghi nhận đã mua</button>` : ""}
            <button class="fhv-btn sm bad" data-a="hvDelWish" data-id="${esc(w.id)}">Xóa</button>
          </td>
        </tr>`;
      }).join("")}</tbody>
    </table></div>` : `<div class="fhv-empty">Wishlist đang trống. Khi mua xong, bấm "Ghi nhận đã mua" để xác nhận thêm vào HISTORY.</div>`}
  </div>`;
}

export function renderFinSettings() {
  const f = F();
  const cfg = getSyncCfg();
  const pendingCount = (f.sync?.pending || []).length;
  return `<div class="fhv-grid-2">
    <div class="fhv-card">
      <h3 class="fhv-card-title">Kết nối Google Sheets (Single Source of Truth)</h3>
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
        <button class="fhv-btn ok" data-a="hvPullSheets">↻ Kéo dữ liệu từ Sheets</button>
      </div>
      <div class="fhv-alert ${f.sync?.status === "error" ? "bad" : f.sync?.status === "ok" ? "ok" : "info"}" style="margin-top:12px;margin-bottom:0">
        <span>${esc(f.sync?.message || "Sẵn sàng.")}${pendingCount ? ` (${pendingCount} mục chờ đồng bộ)` : ""}</span>
      </div>
      <p style="font-size:11px;color:var(--fhv-muted);margin:10px 0 0">
        Mã backend đã tạo sẵn tại <code>google-apps-script/Code.gs</code>. Không đưa API key hay secret vào frontend.
      </p>
    </div>

    <div class="fhv-card">
      <h3 class="fhv-card-title">Đăng nhập tài khoản (Hiếu / Vi)</h3>
      <p style="font-size:12px;color:var(--fhv-muted);margin:0 0 10px">
        Trạng thái: <b>${isLoggedIn() ? `Đã xác thực phiên: ${esc(getActiveUser())}` : `Chế độ cục bộ (${esc(getActiveUser())})`}</b>
      </p>
      <div class="fhv-form-grid">
        <label class="fhv-field">Tài khoản<select id="auth-user" class="fhv-in">${USERS.map(u => `<option ${u === getActiveUser() ? "selected" : ""}>${u}</option>`).join("")}</select></label>
        <label class="fhv-field">Mật khẩu (băm SHA-256 trước khi gửi)<input id="auth-pass" class="fhv-in" type="password" placeholder="Không lưu dạng văn bản"/></label>
      </div>
      <div style="display:flex;gap:8px;margin-top:12px">
        <button class="fhv-btn pri" data-a="hvLogin">Đăng nhập phiên</button>
        <button class="fhv-btn" data-a="hvLogout">Đăng xuất</button>
      </div>
      <div style="border-top:1px solid var(--fhv-border);margin-top:14px;padding-top:12px;display:flex;gap:8px;flex-wrap:wrap">
        <button class="fhv-btn" data-a="hvExportJson">Xuất JSON sao lưu</button>
      </div>
    </div>
  </div>`;
}
