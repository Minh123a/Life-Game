// FINANCE ACTIONS — Full CRUD, validation, duplicate protection, Forecast/Wishlist sync & Google Sheets sync
import { state, save, commit, refresh } from "../store.js";
import { download } from "../backup.js";
import { todayStr } from "./engine.js";
import { clearDraft, ownerOf, readBox } from "./finEntry.js";
import {
  uid, currentMonth, ensureFinanceSchema, detectPossibleDuplicate
} from "./finData.js";
import {
  setScriptUrl, testConnection, pullAllFromSheets, pushUpsert, pushDelete, flushPending,
  setSheetPass, restoreRemoved, SNAPSHOT_KEY
} from "./finSheets.js";

import { fundsUi } from "./finFunds.js";

const $ = id => document.getElementById(id);
const val = id => ($(id)?.value || "").trim();
const num = id => Number($(id)?.value || 0);
let lastSave = 0; // chặn bấm đúp nút Lưu
const person = t => (t.dataset.p === "Vi" ? "Vi" : "Hiếu");

export function finAction(a, t) {
  if (!a || !a.startsWith("hv")) return false;
  ensureFinanceSchema(state.finance);
  const f = state.finance;

  if (a === "hvToggleSide") {
    f.sidebarCollapsed = !f.sidebarCollapsed;
    return true;
  }

  if (a === "hvResetFilter") {
    f.filters = {
      month: currentMonth(),
      year: String(new Date().getFullYear()),
      periodMode: "month",
      person: "all",
      category: "",
      search: "",
      dateFrom: "",
      dateTo: "",
      sortBy: "date_desc"
    };
    return true;
  }

  // --- MODULE 02: PLAN CHECKLIST ---
  if (a === "hvCheckToggle") {
    const id = t.dataset.id;
    const item = f.plan.checklist.find(x => x.id === id);
    if (!item) return false;
    item.done = !item.done;
    item.completedDate = item.done ? todayStr() : "";
    pushUpsert("PLAN", item.id);
    return true;
  }

  // --- MODULE 04: HISTORY CRUD ---
  if (a === "hvSaveTx") {
    if (Date.now() - lastSave < 600) return "handled";
    const box = readBox(t), v = box.v;
    const old = f.historyTx.find(x => x.id === box.key); // ô đang ở chế độ sửa
    if (!old && box.key !== box.person) { alert("Giao dịch này vừa bị xóa ở nơi khác."); return "handled"; }
    const type = v.type === "Thu" ? "Thu" : "Chi", rawAmt = Math.abs(Number(v.amount) || 0);

    if (!/^\d{4}-\d{2}-\d{2}$/.test(v.date)) { alert("Vui lòng chọn ngày giao dịch hợp lệ."); return "handled"; }
    if (!v.content) { alert("Vui lòng nhập nội dung giao dịch."); return "handled"; }
    if (!rawAmt) { alert("Số tiền phải lớn hơn 0."); return "handled"; }

    const tx = {
      id: old ? old.id : uid("TX"),
      date: v.date, actor: v.actor || box.person, payer: v.payer || box.person, scope: v.scope || "Cá nhân",
      category: v.category || "Khác", content: v.content,
      amount: type === "Thu" ? rawAmt : -rawAmt, type, note: v.note,
      updatedAt: new Date().toISOString()
    };
    const dup = detectPossibleDuplicate(tx);
    if (dup && !confirm(`Phát hiện giao dịch có thể trùng (${dup.id}: ${dup.content} - ${dup.date}). Bạn vẫn muốn lưu?`)) {
      return "handled";
    }

    lastSave = Date.now();
    if (old) {
      Object.assign(old, tx);
      f.editId = null;
    } else {
      f.historyTx.unshift(tx);
      if (f.filters.periodMode === "month") f.filters.month = tx.date.slice(0, 7);
    }
    clearDraft(box.key);
    pushUpsert("HISTORY", tx.id);
    return true;
  }

  if (a === "hvEditTx") {
    f.editId = t.dataset.id;
    const who = ownerOf(f.historyTx.find(x => x.id === f.editId));
    setTimeout(() => document.querySelector(`[data-person="${who}"]`)?.scrollIntoView({ block: "center" }), 0);
    return true;
  }
  if (a === "hvCancelEdit") {
    clearDraft(f.editId);
    f.editId = null;
    return true;
  }
  if (a === "hvDelTx") {
    const id = t.dataset.id;
    const tx = f.historyTx.find(x => x.id === id);
    if (!tx) return false;
    if (!confirm(`Xác nhận xóa giao dịch "${tx.content}" (${tx.id})?`)) return "handled";
    f.historyTx = f.historyTx.filter(x => x.id !== id);
    pushDelete("HISTORY", id);
    return true;
  }

  // --- MODULE 05: FORECAST ---
  if (a === "hvAddForecast") {
    const expectedDate = val("fc-date");
    const month = expectedDate ? expectedDate.slice(0, 7) : val("fc-month");
    const kind = val("fc-kind") || "Chi cố định";
    const category = val("fc-cat") || "Khác";
    const content = val("fc-content");
    const amount = Math.abs(num("fc-amt"));
    const status = val("fc-status") || "Chưa thanh toán";

    if (!content) { alert("Vui lòng nhập nội dung dự kiến."); return "handled"; }
    if (!amount || amount <= 0) { alert("Số tiền dự kiến phải lớn hơn 0."); return "handled"; }

    const fc = { id: uid("FC"), expectedDate, month, content, category, kind, amount, status, historyId: "", note: "" };
    f.forecasts.push(fc);
    pushUpsert("FORECAST", fc.id);
    return true;
  }

  if (a === "hvConfirmForecast") {
    const fc = f.forecasts.find(x => x.id === t.dataset.id);
    if (!fc) return false;
    if (fc.historyId) { alert(`Khoản này đã được đồng bộ sang HISTORY (${fc.historyId}).`); return "handled"; }
    if (!confirm(`Xác nhận ${person(t)} ${fc.kind === "Thu nhập dự kiến" ? "đã nhận" : "đã trả"} "${fc.content}" và tạo giao dịch thực tế trong HISTORY?`)) return "handled";
    const isInc = fc.kind === "Thu nhập dự kiến";
    const tx = {
      id: uid("TX"),
      date: todayStr(),
      actor: person(t),
      payer: person(t),
      scope: "Chung",
      category: fc.category || "Khác",
      content: `[Dự kiến] ${fc.content}`,
      amount: isInc ? Math.abs(fc.amount) : -Math.abs(fc.amount),
      type: isInc ? "Thu" : "Chi",
      note: `Đồng bộ từ FORECAST ${fc.id}`,
      updatedAt: new Date().toISOString()
    };
    f.historyTx.unshift(tx);
    fc.status = "Đã thanh toán";
    fc.historyId = tx.id;
    pushUpsert("HISTORY", tx.id);
    pushUpsert("FORECAST", fc.id);
    return true;
  }

  if (a === "hvDelForecast") {
    const id = t.dataset.id;
    if (!confirm("Xác nhận xóa khoản dự kiến này?")) return "handled";
    f.forecasts = f.forecasts.filter(x => x.id !== id);
    pushDelete("FORECAST", id);
    return true;
  }

  // --- MODULE 06: FUNDS & CONFIG ---
  if (a === "hvFundMonth") { fundsUi.month = fundsUi.month === t.dataset.m ? "" : t.dataset.m; return true; }
  if (a === "hvFundAdd") { fundsUi.form = { person: person(t) }; return true; }
  if (a === "hvFundClose") { fundsUi.form = null; return true; }
  if (a === "hvFundEdit") { fundsUi.form = (f.fundLogs || []).find(x => x.id === t.dataset.id) || null; return true; }
  const addSaved = (id, x) => {
    const fd = f.funds.find(y => y.id === id);
    if (!fd) return;
    fd.saved = Math.max(0, (Number(fd.saved) || 0) + x);
    pushUpsert("FUNDS", fd.id);
  };
  if (a === "hvFundSave") {
    const date = val("fl-date"), amount = Math.round(num("fl-amt"));
    if (!date || !(amount > 0)) { alert("Nhập ngày đóng và số tiền lớn hơn 0."); return "handled"; }
    const old = fundsUi.form?.id ? f.fundLogs.find(x => x.id === fundsUi.form.id) : null;
    const log = old || { id: uid("FL") };
    if (old) addSaved(old.fundId, -old.amount);
    Object.assign(log, { date, month: date.slice(0, 7), person: val("fl-person"), fundId: val("fl-fund"), amount, note: val("fl-note"), synced: false });
    if (!old) f.fundLogs.unshift(log);
    addSaved(log.fundId, amount);
    pushUpsert("FUND_LOGS", log.id);
    f.filters.fundYear = date.slice(0, 4);
    fundsUi.month = log.month;
    fundsUi.form = null;
    return true;
  }
  if (a === "hvDelFundLog") {
    const log = (f.fundLogs || []).find(x => x.id === t.dataset.id);
    if (!log || !confirm("Xác nhận xóa giao dịch này?")) return "handled";
    f.fundLogs = f.fundLogs.filter(x => x !== log);
    addSaved(log.fundId, -log.amount);
    pushDelete("FUND_LOGS", log.id);
    return true;
  }

  if (a === "hvSaveConfig") {
    f.config.incomeHieu = Math.max(0, num("cfg-inc-h"));
    f.config.incomeVi = Math.max(0, num("cfg-inc-v"));
    f.config.openingAssets = Math.max(0, num("cfg-assets"));
    f.config.debtHieu = Math.max(0, num("cfg-debt-h"));
    f.config.debtVi = Math.max(0, num("cfg-debt-v"));
    ["income_hieu", "income_vi", "opening_assets", "debt_hieu_initial", "debt_vi_initial"].forEach(k => pushUpsert("CONFIG", k));
    return true;
  }

  if (a === "hvSaveFund") {
    const fd = f.funds.find(x => x.id === t.dataset.id);
    if (!fd) return false;
    fd.ratioHieu = Math.max(0, num(`frh-${fd.id}`));
    fd.ratioVi = Math.max(0, num(`frv-${fd.id}`));
    fd.ratio = Math.round((fd.ratioHieu + fd.ratioVi) / 2);
    fd.saved = Math.max(0, num(`fs-${fd.id}`));
    fd.target = Math.max(0, num(`ft-${fd.id}`));
    pushUpsert("FUNDS", fd.id);
    return true;
  }

  // --- MODULE 07: WISHLIST ---
  if (a === "hvAddWish") {
    const name = val("wl-name");
    const estimatedPrice = Math.max(0, num("wl-price"));
    if (!name) { alert("Vui lòng nhập tên khoản mua."); return "handled"; }
    const w = {
      id: uid("WL"),
      name,
      group: val("wl-group") || "Cần thiết",
      estimatedPrice,
      priority: val("wl-pri") || "Trung bình",
      deadline: val("wl-deadline"),
      status: val("wl-status") || "Chưa mua",
      historyId: "",
      note: ""
    };
    f.wishlist.push(w);
    pushUpsert("WISHLIST", w.id);
    return true;
  }

  if (a === "hvBuyWish") {
    const w = f.wishlist.find(x => x.id === t.dataset.id);
    if (!w) return false;
    if (w.historyId) { alert(`Khoản này đã được ghi nhận (${w.historyId}).`); return "handled"; }
    if (!confirm(`Xác nhận ${person(t)} đã mua "${w.name}" (${w.estimatedPrice}đ) và ghi vào HISTORY?`)) return "handled";
    const tx = {
      id: uid("TX"),
      date: todayStr(),
      actor: person(t),
      payer: person(t),
      scope: "Chung",
      category: "Mua sắm",
      content: `[Wishlist] ${w.name}`,
      amount: -Math.abs(w.estimatedPrice),
      type: "Chi",
      note: `Đồng bộ từ WISHLIST ${w.id}`,
      updatedAt: new Date().toISOString()
    };
    f.historyTx.unshift(tx);
    w.status = "Đã mua";
    w.historyId = tx.id;
    pushUpsert("HISTORY", tx.id);
    pushUpsert("WISHLIST", w.id);
    return true;
  }

  if (a === "hvDelWish") {
    const id = t.dataset.id;
    if (!confirm("Xác nhận xóa mục này khỏi Wishlist?")) return "handled";
    f.wishlist = f.wishlist.filter(x => x.id !== id);
    pushDelete("WISHLIST", id);
    return true;
  }

  // --- ĐỒNG BỘ & SAO LƯU ---
  if (a === "hvSaveSyncUrl") {
    const url = val("sync-url");
    setScriptUrl(url);
    f.sync.message = url ? "Đã lưu URL Google Apps Script. Bấm Kiểm tra kết nối." : "Đã xóa URL đồng bộ.";
    return true;
  }
  if (a === "hvTestSync") {
    f.sync.status = "loading"; f.sync.message = "Đang kiểm tra kết nối...";
    testConnection()
      .then(r => { f.sync.status = "ok"; f.sync.message = `Kết nối thành công tới Google Sheet (${(r.tabs || []).length} tab).`; })
      .catch(err => { f.sync.status = "error"; f.sync.message = `Không kết nối được: ${err.message}`; })
      .finally(() => { save(); refresh(); });
    return true;
  }
  if (a === "hvPullSheets") {
    pullAllFromSheets();
    return true;
  }
  if (a === "hvSheetPass") {
    setSheetPass(val("auth-user") || "Hiếu", val("auth-pass"), !!$("auth-keep")?.checked).then(() => {
      f.sync.message = "Đã lưu mật khẩu Sheet. Bấm Đồng bộ ngay để thử.";
      commit(); flushPending();
    });
    return "handled";
  }
  if (a === "hvRestore") { restoreRemoved(+t.dataset.i); return true; }
  if (a === "hvDlSnapshot") { download("finance-truoc-dong-bo.json", localStorage.getItem(SNAPSHOT_KEY) || ""); return "handled"; }
  if (a === "hvExportJson") {
    const blob = new Blob([JSON.stringify(f, null, 2)], { type: "application/json" });
    const aEl = document.createElement("a");
    aEl.href = URL.createObjectURL(blob);
    aEl.download = `finance-hieu-vi-${todayStr()}.json`;
    aEl.click();
    return "handled";
  }

  return false;
}
