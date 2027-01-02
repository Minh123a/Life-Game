// HISTORY và Cài đặt
import { backupInfo } from "./finBackup.js";
import { state, PRE_KEY, PRE_VERSION, FIN_PRE_KEY } from "../store.js";
import { esc } from "../views.js";
import { vnd, fmtDateVN, USERS, ensureFinanceSchema } from "./finData.js";
import { todayStr } from "./engine.js";
import { getSyncCfg, SPREADSHEET_URL, SNAPSHOT_KEY, hasSheetPass, sheetPassUser, sharing } from "./finSheets.js";
import { cloudCard } from "./finCloudUi.js";
import { cloudLinked } from "./finCloudState.js";
import { renderEntryBoxes } from "./finEntry.js";
import { moneyUi } from "./finMoney.js";
import { amt, catOf, isGift, isGiftBack, monthSummary, typeOf, ymOf } from "./finCalc.js";
import { card, empty, fold, kpi, monthBar, mShort, num, seg, txRow, who } from "./finUi.js";

const F = () => { ensureFinanceSchema(state.finance); return state.finance; };
const sum = (a, fn) => a.reduce((s, x) => s + (Number(fn(x)) || 0), 0);
const ORDER = ["Thu nhập", "Sinh hoạt", "Mua sắm", "Gia đình", "Giải trí", "Du lịch", "Sức khỏe", "Nhà ở", "Di chuyển", "Khác", "Nợ", "Mừng cưới", "Chuyển tiền"];
const groupOf = t => (isGift(t) || isGiftBack(t) ? "Mừng cưới" : typeOf(t) === "Thu" ? "Thu nhập" : t.type === "Chi" ? catOf(t) : t.type === "Chuyển" ? "Chuyển tiền" : "Nợ");

export function renderHistory() {
  const f = F(), flt = f.filters, ym = flt.month || todayStr().slice(0, 7), s = monthSummary(f, ym), q = String(flt.search || "").normalize("NFC").trim().toLowerCase(), person = flt.person || "all", type = flt.type || "", byDay = flt.view === "day";
  // Đang tìm chữ thì tìm trong mọi tháng, không thì chỉ tháng đang chọn.
  const rows = f.historyTx.filter(t => (q || ymOf(t) === ym) && (person === "all" || (person === "Chung" ? t.scope === "Chung" : t.actor === person)) && (!type || (type === "Khác" ? !["Thu", "Chi"].includes(typeOf(t)) : typeOf(t) === type)) && (!q || `${t.content} ${t.category} ${t.note} ${t.actor} ${amt(t)}`.normalize("NFC").toLowerCase().includes(q)))
    .sort((a, b) => String(b.date).localeCompare(String(a.date)) || String(b.createdAt || "").localeCompare(String(a.createdAt || "")));
  const filtered = !!q || person !== "all" || !!type, groups = new Map(); rows.forEach(t => { const k = byDay ? t.date : groupOf(t); groups.set(k, [...(groups.get(k) || []), t]); });
  const keys = [...groups.keys()]; if (!byDay) keys.sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b));
  const block = k => { const a = groups.get(k), by = p => sum(a.filter(t => (t.payer || t.actor) === p), amt), all = moneyUi.open["more_" + k];
    if (byDay) return `<div class="fx-date">${fmtDateVN(k)}</div>${a.map(t => txRow(t, false)).join("")}`;
    return fold(moneyUi.open, "h_" + k, `${k} <em class="fx-count">${a.length}</em>`, `<b class="${k === "Thu nhập" ? "fhv-pos" : ""}">${vnd(sum(a, amt))}</b>`, () => `${a.slice(0, all ? 9999 : 30).map(t => txRow(t, false)).join("")}${a.length > 30 && !all ? `<button type="button" class="fx-more" data-a="hvmToggle" data-k="more_${esc(k)}">Xem đủ ${a.length} khoản</button>` : ""}<div class="fx-line sum"><span>${k === "Thu nhập" || k === "Mừng cưới" ? "" : "Đã trả: "}${who("Hiếu")} ${vnd(by("Hiếu"))} &ensp;${who("Vi")} ${vnd(by("Vi"))}</span><b>${vnd(sum(a, amt))}</b></div>`, filtered, "fx-sub"); };
  const pct = v => (s.expense ? Math.round(v / s.expense * 100) : 0);
  return `<div class="pm dx-hist"><div class="dx-strip">${monthBar(ym)}${kpi("Thu", vnd(s.income), { t: "in", ym }, "fhv-pos")}${kpi("Chi", vnd(s.expense), { t: "out", ym }, "fhv-neg")}${kpi("Còn lại", vnd(s.left), null, s.left < 0 ? "fhv-neg" : "")}</div>
    <div class="dx-split"><section class="fhv-card dx-list"><div class="fx-filter"><input class="fhv-in" type="search" data-hf="search" value="${esc(flt.search || "")}" placeholder="Tìm" aria-label="Tìm khoản thu chi trong mọi tháng"/><button type="button" class="fhv-btn ${filtered && !q ? "pri" : ""}" data-a="hvmToggle" data-k="flt" aria-expanded="${!!moneyUi.open.flt}">Lọc</button></div>
      ${moneyUi.open.flt ? `<div class="fx-filter">${seg("person", [["all", "Tất cả"], ["Hiếu", "Hiếu"], ["Vi", "Vi"], ["Chung", "Chung"]], person)}${seg("type", [["", "Mọi loại"], ["Chi", "Chi"], ["Thu", "Thu"], ["Khác", "Khác"]], type)}${seg("view", [["", "Danh mục"], ["day", "Ngày"]], byDay ? "day" : "")}</div><div class="fx-paid"><div class="fx-split"><i class="h" style="flex:${s.expense ? s.paidHieu : 1}"></i><i class="v" style="flex:${s.expense ? s.paidVi : 1}"></i></div><small>Đã trả: ${who("Hiếu")} ${num(`${pct(s.paidHieu)}%`, { t: "out", ym, p: "Hiếu", f: "payer" })} &ensp;${who("Vi")} ${num(`${pct(s.paidVi)}%`, { t: "out", ym, p: "Vi", f: "payer" })}</small></div>` : ""}
      ${q ? `<p class="pm-note">${rows.length} khoản, tổng ${vnd(sum(rows, amt))}.</p>` : ""}
      ${rows.length ? keys.map(block).join("") : empty(filtered ? "Không có khoản nào khớp." : `Tháng ${mShort(ym)} chưa có khoản nào.`, filtered ? `<button type="button" class="fhv-btn sm" data-a="hvResetFilter">Bỏ lọc</button>` : "")}</section><div class="dx-side">${renderEntryBoxes()}</div></div></div>`;
}

export function renderFinSettings() {
  const f = F();
  const linked = cloudLinked(), cfg = getSyncCfg(), bk = backupInfo();
  const pendingCount = (f.sync?.pending || []).length, removed = f.sync?.removed || [];
  return `<div class="fhv-grid-2">
    ${cloudCard()}
    <div class="fhv-card">
      <h3 class="fhv-card-title"><span>Google Sheet</span><span class="pm-btns"><a class="fhv-btn sm" href="${SPREADSHEET_URL}" target="_blank" rel="noopener">Mở</a></span></h3>
      ${f.sync?.oldScript ? `<div class="fhv-alert warn"><span><b>Apps Script đang là bản cũ</b>, quỹ chưa sang máy kia.</span></div><details style="margin-bottom:12px"><summary>Cách cập nhật</summary><p class="pm-note">Mở Sheet, Tiện ích mở rộng, Apps Script, dán <a href="https://raw.githubusercontent.com/Minh123a/Life-Game/main/google-apps-script/Code.gs" target="_blank" rel="noopener">Code.gs mới</a>, lưu, rồi Deploy, Manage deployments, bút chì, New version, Deploy.</p></details>` : ""}
      ${linked ? `<p class="pm-note">Đã có dữ liệu chung, nên Sheet chỉ nhận bản sao. Sửa hoặc xóa trên Sheet không đổi trong app.</p>` : ""}<button class="fhv-btn pri" data-a="hvPullSheets">${linked ? "Gửi bản sao ngay" : "Đồng bộ ngay"}</button>
      <details style="margin-top:14px" ${cfg.scriptUrl ? "" : "open"}><summary>Kết nối</summary>
      <label class="fhv-field" style="margin:10px 0">URL Google Apps Script Web App
        <input id="sync-url" class="fhv-in" placeholder="https://script.google.com/macros/s/.../exec" value="${esc(cfg.scriptUrl || "")}"/>
      </label>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="fhv-btn" data-a="hvSaveSyncUrl">Lưu URL</button>
        <button class="fhv-btn" data-a="hvTestSync">Kiểm tra</button>
      </div></details>
      <div class="fhv-alert ${f.sync?.status === "error" ? "bad" : f.sync?.status === "ok" ? "ok" : "info"}" style="margin-top:12px;margin-bottom:0">
        <span>${esc(f.sync?.message || "Sẵn sàng.")}${pendingCount ? ` (${pendingCount} mục chờ gửi)` : ""}</span>
      </div>
      ${cfg.scriptUrl && !linked ? `<p class="pm-note">Số dư: ${sharing() ? "đang đồng bộ" : "chỉ trên máy này"} <button type="button" class="fhv-btn sm" data-a="hvShare" data-v="${sharing() ? 0 : 1}">${sharing() ? "Ngừng" : "Bật đồng bộ"}</button></p>` : ""}
    </div>

    <div class="fhv-card">
      <h3 class="fhv-card-title"><span>Sao lưu</span>${bk.link ? `<span class="pm-btns"><a class="fhv-btn sm" href="${esc(bk.link)}" target="_blank" rel="noopener">Mở Sheet</a></span>` : ""}</h3>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        ${bk.ready ? `<button class="fhv-btn pri" data-a="hvBackupSheet">Sao lưu ra Google Sheet</button>` : ""}
        <button class="fhv-btn ${bk.ready ? "" : "pri"}" data-a="exportFull">Sao lưu đầy đủ</button></div>
      <p class="pm-note">${bk.at ? `Google Sheet lần cuối: ${new Date(bk.at).toLocaleString("vi-VN")}, ${bk.rows} dòng.` : bk.ready ? "Chưa sao lưu ra Google Sheet lần nào." : "Muốn sao lưu ra Google Sheet, hãy kết nối Google Drive ở Experience trước."}</p>
      <details style="margin-top:14px"><summary>Bản khác</summary><div class="pm-btns" style="margin-top:10px">
        <button class="fhv-btn" data-a="hvBackupXlsx">Tải file Excel</button>
        <button class="fhv-btn" data-a="hvExportJson">Xuất JSON Finance</button>
        ${localStorage.getItem(FIN_PRE_KEY) ? `<button class="fhv-btn" data-a="hvDlPre">Tải Finance trước bản 3.0.0</button>` : ""}
        ${localStorage.getItem(PRE_KEY) ? `<button class="fhv-btn" data-a="sfPre">Tải dữ liệu trước bản ${PRE_VERSION}</button>` : ""}
        ${localStorage.getItem(SNAPSHOT_KEY) ? `<button class="fhv-btn" data-a="hvDlSnapshot">Tải bản trước lần đồng bộ gần nhất</button>` : ""}
      </div></details>
      <details style="margin-top:14px"><summary>Mục đã xóa (${removed.length})</summary>
        <p style="font-size:12px;color:var(--fhv-muted)">Xóa ở máy khác hoặc trên Sheet.</p>
        ${removed.slice(0, 50).map((x, i) => `<div class="fe-removed"><span>${esc(x.row.content || x.row.name || x.row.party || x.row.category || x.row.note || x.row.id)} · ${vnd(x.row.amount ?? x.row.estimatedPrice ?? x.row.saved ?? x.row.balance ?? x.row.value ?? x.row.openingPrincipal ?? x.row.opening ?? x.row.limit)} · ${fmtDateVN(x.row.date || x.row.expectedDate || x.at)}</span><button class="fhv-btn sm" data-a="hvRestore" data-i="${i}">Khôi phục</button></div>`).join("")}
      </details>
      <details style="margin-top:10px"><summary>Mật khẩu Sheet${hasSheetPass() ? " (đã nhập)" : ""}</summary>
        <p style="font-size:12px;color:var(--fhv-muted)">Chỉ cần khi script có đặt mật khẩu.</p>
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
