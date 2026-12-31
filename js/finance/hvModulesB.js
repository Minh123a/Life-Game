// HISTORY, FORECAST và Cài đặt
import { state, PRE_KEY, PRE_VERSION, FIN_PRE_KEY } from "../store.js";
import { esc } from "../views.js";
import { vnd, fmtDateVN, USERS, ensureFinanceSchema } from "./finData.js";
import { todayStr } from "./engine.js";
import { getSyncCfg, SPREADSHEET_URL, SNAPSHOT_KEY, hasSheetPass, sheetPassUser, sharing } from "./finSheets.js";
import { renderEntryBoxes } from "./finEntry.js";
import { moneyUi } from "./finMoney.js";
import { amt, catOf, forecast, isGift, isGiftBack, isIncomePlan, monthSummary, personOf, shiftMonth, typeOf, ymOf } from "./finCalc.js";
import { card, empty, fold, kpi, monthBar, mShort, num, openBtn, seg, txRow, who } from "./finUi.js";

const F = () => { ensureFinanceSchema(state.finance); return state.finance; };
const sum = (a, fn) => a.reduce((s, x) => s + (Number(fn(x)) || 0), 0);
const ORDER = ["Thu nhập", "Sinh hoạt", "Mua sắm", "Gia đình", "Giải trí", "Sức khỏe", "Nhà ở", "Di chuyển", "Khác", "Nợ", "Mừng cưới", "Chuyển tiền"];
const groupOf = t => (isGift(t) || isGiftBack(t) ? "Mừng cưới" : typeOf(t) === "Thu" ? "Thu nhập" : t.type === "Chi" ? catOf(t) : t.type === "Chuyển" ? "Chuyển tiền" : "Nợ");

export function renderHistory() {
  const f = F(), flt = f.filters, ym = flt.month || todayStr().slice(0, 7), s = monthSummary(f, ym), q = String(flt.search || "").normalize("NFC").trim().toLowerCase(), person = flt.person || "all", type = flt.type || "", byDay = flt.view === "day";
  // Đang tìm chữ thì tìm trong mọi tháng, không thì chỉ tháng đang chọn.
  const rows = f.historyTx.filter(t => (q || ymOf(t) === ym) && (person === "all" || (person === "Chung" ? t.scope === "Chung" : t.actor === person)) && (!type || (type === "Khác" ? !["Thu", "Chi"].includes(typeOf(t)) : typeOf(t) === type)) && (!q || `${t.content} ${t.category} ${t.note} ${t.actor} ${amt(t)}`.normalize("NFC").toLowerCase().includes(q)))
    .sort((a, b) => String(b.date).localeCompare(String(a.date)) || String(b.createdAt || "").localeCompare(String(a.createdAt || "")));
  const filtered = !!q || person !== "all" || !!type, groups = new Map(); rows.forEach(t => { const k = byDay ? t.date : groupOf(t); groups.set(k, [...(groups.get(k) || []), t]); });
  const keys = [...groups.keys()]; if (!byDay) keys.sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b));
  const block = k => { const a = groups.get(k), by = p => sum(a.filter(t => (t.payer || t.actor) === p), amt), all = moneyUi.open["more_" + k];
    if (byDay) return `<div class="fx-date">${fmtDateVN(k)}</div>${a.map(t => txRow(t)).join("")}`;
    return fold(moneyUi.open, "h_" + k, `${k} <em class="fx-count">${a.length}</em>`, `<b class="${k === "Thu nhập" ? "fhv-pos" : ""}">${vnd(sum(a, amt))}</b>`, () => `${a.slice(0, all ? 9999 : 30).map(t => txRow(t, k !== "Chuyển tiền" && ["Thu nhập", "Khác", "Nợ"].includes(k))).join("")}${a.length > 30 && !all ? `<button type="button" class="fx-more" data-a="hvmToggle" data-k="more_${esc(k)}">Xem đủ ${a.length} khoản</button>` : ""}<div class="fx-line sum"><span>${k === "Thu nhập" || k === "Mừng cưới" ? "" : "Đã trả: "}${who("Hiếu")} ${vnd(by("Hiếu"))} &ensp;${who("Vi")} ${vnd(by("Vi"))}</span><b>${vnd(sum(a, amt))}</b></div>`, filtered || rows.length <= 12, "fx-sub"); };
  const pct = v => (s.expense ? Math.round(v / s.expense * 100) : 0);
  return `<div class="pm">${renderEntryBoxes()}${monthBar(ym)}
    <div class="fx-kpis">${kpi(`Thu tháng ${+ym.slice(5)}`, vnd(s.income), `${s.inc.length} khoản`, { t: "in", ym }, "fhv-pos")}${kpi(`Chi tháng ${+ym.slice(5)}`, vnd(s.expense), `${s.exp.length} khoản`, { t: "out", ym }, "fhv-neg")}${kpi("Còn lại", vnd(s.left), "Thu trừ chi", null, s.left < 0 ? "fhv-neg" : "")}
      <div class="fhv-card fx-kpi"><span>Ai đã trả tiền</span><div class="fx-split"><i class="h" style="flex:${s.expense ? s.paidHieu : 1}"></i><i class="v" style="flex:${s.expense ? s.paidVi : 1}"></i></div><small>${who("Hiếu")} ${num(`${pct(s.paidHieu)}%`, { t: "out", ym, p: "Hiếu", f: "payer" })} &ensp;${who("Vi")} ${num(`${pct(s.paidVi)}%`, { t: "out", ym, p: "Vi", f: "payer" })}</small></div></div>
    <section class="fhv-card"><div class="fx-filter">${seg("person", [["all", "Tất cả"], ["Hiếu", "Hiếu"], ["Vi", "Vi"], ["Chung", "Chung"]], person)}${seg("type", [["", "Mọi loại"], ["Chi", "Chi"], ["Thu", "Thu"], ["Khác", "Khác"]], type)}<input class="fhv-in" type="search" data-hf="search" value="${esc(flt.search || "")}" placeholder="Tìm trong mọi tháng" aria-label="Tìm khoản thu chi"/>${seg("view", [["", "Theo danh mục"], ["day", "Theo ngày"]], byDay ? "day" : "")}</div>
      ${q ? `<p class="pm-note">${rows.length} khoản có "${esc(flt.search)}", tổng ${vnd(sum(rows, amt))}.</p>` : ""}
      ${rows.length ? keys.map(block).join("") : empty(filtered ? "Không có khoản nào khớp." : `Tháng ${mShort(ym)} chưa có khoản nào.`, filtered ? `<button type="button" class="fhv-btn sm" data-a="hvResetFilter">Bỏ lọc</button>` : "")}</section></div>`;
}

export function renderForecast() {
  const f = F(), today = todayStr(), cur = today.slice(0, 7), k = +f.filters.ahead === 6 ? 6 : 3, months = Array.from({ length: k }, (_, i) => shiftMonth(cur, i + 1)), data = months.map(m => forecast(f, m, today)), next = data[0];
  const row = (label, fn, link, cls = "") => `<tr class="${cls}"><td>${label}</td>${data.map(x => { const v = fn(x); return `<td class="num" data-l="${mShort(x.ym)}">${link ? num(vnd(v), { t: "fc", ym: x.ym, c: link }) : `<b class="${cls === "sum" && v < 0 ? "fhv-neg" : ""}">${vnd(v)}</b>`}</td>`; }).join("")}</tr>`;
  const table = `<div class="fhv-tbl-wrap"><table class="fhv-tbl fx-tbl fx-fc" data-n="${k}"><thead><tr><th></th>${data.map(x => `<th class="num">${mShort(x.ym)}</th>`).join("")}</tr></thead><tbody>${row("Thu dự kiến", x => x.income, "in")}${row("Chi dự kiến", x => x.spend, "out")}${row("Đóng quỹ", x => x.fund, "fund")}${data.some(x => x.covered) ? row(`Chi đã lấy từ quỹ<small>trừ ra để không tính hai lần</small>`, x => -x.covered) : ""}${row("Cần chuẩn bị", x => x.need, "", "strong")}${row("Còn lại", x => x.left, "", "sum")}</tbody></table></div>`;
  const bad = data.filter(x => x.left < 0), due = data.flatMap(x => x.due);
  const open = f.forecasts.filter(x => ["Chưa thanh toán", "Hoãn"].includes(x.status || "Chưa thanh toán")).sort((a, b) => String(a.expectedDate).localeCompare(String(b.expectedDate))), done = f.forecasts.filter(x => !open.includes(x)), all = moneyUi.open.fcAll;
  const item = x => `<div class="fx-line row ${x.status === "Hoãn" ? "off" : ""}"><span><b>${esc(x.content)}</b><small>${fmtDateVN(x.expectedDate)}, ${esc(x.category.toLowerCase())}${x.status === "Hoãn" ? ", tạm hoãn" : x.expectedDate < today ? `, <b class="fhv-neg">đã quá ngày</b>` : ""}</small></span><span>${num(`${isIncomePlan(x) ? "+" : "−"}${vnd(amt(x))}`, { k: "fc", id: x.id }, isIncomePlan(x) ? "fhv-pos" : "")}${x.status === "Hoãn" ? "" : USERS.map(u => `<button type="button" class="fhv-btn sm" data-a="hvConfirmForecast" data-p="${u}" data-id="${esc(x.id)}">${u} đã ${isIncomePlan(x) ? "nhận" : "trả"}</button>`).join("")}</span></div>`;
  // So sánh dự kiến và thực tế của tháng đang chọn
  const ym = f.filters.month || cur, p = forecast(f, ym, today), s = monthSummary(f, ym), real = c => sum(s.exp.filter(t => catOf(t) === c), amt);
  const cats = p.cats.map(c => ({ ...c, real: real(c.c) })).filter(c => c.amount || c.real), cmp = (l, a, b, good, link) => `<tr><td>${l}</td><td class="num">${vnd(a)}</td><td class="num">${b ? num(vnd(b), link) : "0đ"}</td><td class="num ${good ? "" : "fhv-neg"}">${a === b ? "0đ" : `${b > a ? "+" : "−"}${vnd(Math.abs(a - b))}`}</td></tr>`;
  return `<div class="pm">
    <div class="fx-kpis k3">${kpi(`Cần chuẩn bị tháng ${+next.ym.slice(5)}`, vnd(next.need), "Chi và đóng quỹ", { t: "fc", ym: next.ym, c: "out" })}${kpi(`Dự kiến thu tháng ${+next.ym.slice(5)}`, vnd(next.income), next.ref ? (next.inc.length ? "Mức chung và khoản đã nhập" : "Theo mức thu nhập chung") : "Theo khoản đã nhập", { t: "fc", ym: next.ym, c: "in" }, "fhv-pos")}${kpi(next.left < 0 ? "Thiếu" : "Còn lại", vnd(Math.abs(next.left)), "Thu trừ số cần chuẩn bị", null, next.left < 0 ? "fhv-neg" : "")}</div>
    ${bad.length ? `<div class="fhv-alert bad"><span>${bad.map(x => `Tháng ${mShort(x.ym)} thiếu <b>${vnd(-x.left)}</b>`).join(", ")}. Bấm vào số chi để xem khoản nào làm vượt.</span></div>` : ""}
    ${card(`${k} tháng tới`, `${table}<p class="pm-note">Bấm vào số để xem và sửa. Chi lấy theo ngân sách, khoản dự kiến lớn hơn ngân sách cùng danh mục thì lấy theo khoản dự kiến.</p>${due.length ? `<h4>Đến hạn trong thời gian này <small>chưa cộng vào bảng trên</small></h4>${due.map(x => `<div class="fx-line"><span>${esc(x.text)}, ${fmtDateVN(x.date)}</span>${num(vnd(x.amount), x.k === "dep" ? { k: "dep", id: x.id } : { t: x.k === "debt" ? "debt" : "acc", id: x.id })}</div>`).join("")}` : ""}`, seg("ahead", [["3", "3 tháng"], ["6", "6 tháng"]], String(k)))}
    ${card("Khoản dự kiến", `${open.slice(0, all ? 999 : 8).map(item).join("") || empty("Chưa có khoản nào. Thêm tiền Tết, học phí, khoản lớn sắp tới để không bị bất ngờ.")}${open.length > 8 ? `<button type="button" class="fx-more" data-a="hvmToggle" data-k="fcAll">${all ? "Thu gọn" : `Xem thêm ${open.length - 8} khoản`}</button>` : ""}${done.length ? fold(moneyUi.open, "fcDone", "Đã xong hoặc đã hủy", String(done.length), () => done.map(x => `<div class="fx-line row"><span><b>${esc(x.content)}</b><small>${fmtDateVN(x.expectedDate)}, ${esc(x.status.toLowerCase())}</small></span><span>${x.historyId ? num(vnd(amt(x)), { k: "tx", id: x.historyId }) : `<b>${vnd(amt(x))}</b>`}<button type="button" class="fhv-btn sm bad" data-a="hvmOpen" data-k="fc" data-id="${esc(x.id)}">Mở</button></span></div>`).join(""), false, "fx-sub") : ""}`, openBtn("fc", "", "+ Khoản dự kiến", "sm pri"))}
    ${card("Dự kiến và thực tế", `${monthBar(ym)}<table class="fhv-tbl fx-tbl"><thead><tr><th></th><th class="num">Dự kiến</th><th class="num">Thực tế</th><th class="num">Lệch</th></tr></thead><tbody>${cmp("<b>Thu</b>", p.income, s.income, s.income >= p.income, { t: "in", ym })}${cmp("<b>Chi</b>", p.spend, s.expense, s.expense <= p.spend, { t: "out", ym })}${cats.map(c => cmp(`<span class="fx-in">${c.c}</span>`, c.amount, c.real, c.real <= c.amount, { t: "out", ym, c: c.c })).join("")}</tbody></table>${p.cats.some(c => c.amount) ? "" : `<p class="pm-note">Tháng này chưa có ngân sách. ${openBtn("budget", "", "Đặt ngân sách", "sm", `data-ym="${ym}"`)}</p>`}`)}</div>`;
}

export function renderFinSettings() {
  const f = F();
  const cfg = getSyncCfg();
  const pendingCount = (f.sync?.pending || []).length, removed = f.sync?.removed || [];
  return `<div class="fhv-grid-2">
    <div class="fhv-card">
      <h3 class="fhv-card-title">Kết nối Google Sheets</h3>
      <p style="font-size:13px;margin:0 0 10px">Cần khi Hiếu và Vi nhập trên hai máy khác nhau. Dùng chung một máy thì không cần.</p>
      <p class="pm-note" style="margin-bottom:10px"><a href="${SPREADSHEET_URL}" target="_blank" rel="noopener">Mở Google Sheet</a> · App tự lấy dữ liệu máy kia khi mở trang và mỗi 5 phút.</p>
      ${f.sync?.oldScript ? `<div class="fhv-alert warn"><span><b>Apps Script đang là bản cũ</b> nên quỹ chưa sang được máy kia. Mở Sheet, Tiện ích mở rộng, Apps Script, dán <a href="https://raw.githubusercontent.com/Minh123a/Life-Game/main/google-apps-script/Code.gs" target="_blank" rel="noopener">Code.gs mới</a>, lưu, rồi Deploy, Manage deployments, bút chì, New version, Deploy.</span></div>` : ""}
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
      ${cfg.scriptUrl ? `<p class="pm-note">Tài khoản, tài sản, nợ, ngân sách: ${sharing() ? "đang đồng bộ" : "chỉ trên máy này"}. <button type="button" class="fhv-btn sm" data-a="hvShare" data-v="${sharing() ? 0 : 1}">${sharing() ? "Ngừng" : "Bật đồng bộ"}</button></p>` : ""}
    </div>

    <div class="fhv-card">
      <h3 class="fhv-card-title">Sao lưu & khôi phục</h3>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="fhv-btn pri" data-a="exportFull">Sao lưu đầy đủ</button>
        <button class="fhv-btn" data-a="hvExportJson">Xuất JSON Finance</button>
        ${localStorage.getItem(FIN_PRE_KEY) ? `<button class="fhv-btn" data-a="hvDlPre">Tải Finance trước bản 3.0.0</button>` : ""}
        ${localStorage.getItem(PRE_KEY) ? `<button class="fhv-btn" data-a="sfPre">Tải dữ liệu trước bản ${PRE_VERSION}</button>` : ""}
        ${localStorage.getItem(SNAPSHOT_KEY) ? `<button class="fhv-btn" data-a="hvDlSnapshot">Tải bản trước lần đồng bộ gần nhất</button>` : ""}
      </div>
      <details style="margin-top:14px"><summary>Đã gỡ khi đồng bộ (${removed.length})</summary>
        <p style="font-size:12px;color:var(--fhv-muted)">Các mục đã bị xóa ở máy khác hoặc trên Sheet. Bấm Khôi phục để đưa trở lại.</p>
        ${removed.slice(0, 50).map((x, i) => `<div class="fe-removed"><span>${esc(x.row.content || x.row.name || x.row.party || x.row.category || x.row.note || x.row.id)} · ${vnd(x.row.amount ?? x.row.estimatedPrice ?? x.row.saved ?? x.row.balance ?? x.row.value ?? x.row.openingPrincipal ?? x.row.opening ?? x.row.limit)} · ${fmtDateVN(x.row.date || x.row.expectedDate || x.at)}</span><button class="fhv-btn sm" data-a="hvRestore" data-i="${i}">Khôi phục</button></div>`).join("")}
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
