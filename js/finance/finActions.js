// FINANCE ACTIONS — Full CRUD, validation, duplicate protection, Forecast/Wishlist sync & Google Sheets sync
import { state, commit } from "../store.js";
import {
  uid, currentMonth, ensureFinanceSchema, detectPossibleDuplicate
} from "./finData.js";
import {
  saveSyncCfg, testConnection, pullAllFromSheets, pushUpsert, pushDelete,
  loginLocal, logoutLocal, getActiveUser
} from "./finSheets.js";

const $ = id => document.getElementById(id);
const val = id => ($(id)?.value || "").trim();
const num = id => Number($(id)?.value || 0);
let busy = false; // prevent double-submit

function safeCommit() { commit(); }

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
    item.completedDate = item.done ? new Date().toISOString().slice(0, 10) : "";
    pushUpsert("PLAN", {
      section: "checklist",
      id: item.id,
      level: item.level,
      title: item.title,
      targetOrRule: item.stage,
      done: item.done ? "TRUE" : "FALSE",
      completedDate: item.completedDate
    }).then(() => safeCommit());
    return true;
  }

  // --- MODULE 04: HISTORY CRUD ---
  if (a === "hvSaveTx") {
    if (busy) return "handled";
    const date = val("tx-date");
    const actor = val("tx-actor") || getActiveUser();
    const payer = val("tx-payer") || actor;
    const scope = val("tx-scope") || "Cá nhân";
    const type = val("tx-type") === "Thu" ? "Thu" : "Chi";
    const category = val("tx-cat") || "Khác";
    const rawAmt = Math.abs(num("tx-amt"));
    const content = val("tx-content");
    const note = val("tx-note");

    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) { alert("Vui lòng chọn ngày giao dịch hợp lệ."); return "handled"; }
    if (!content) { alert("Vui lòng nhập nội dung giao dịch."); return "handled"; }
    if (!rawAmt || rawAmt <= 0) { alert("Số tiền phải lớn hơn 0."); return "handled"; }

    const signedAmount = type === "Thu" ? rawAmt : -rawAmt;
    const isEdit = !!f.editId;
    const tx = {
      id: isEdit ? f.editId : uid("TX"),
      date, actor, payer, scope, category, content,
      amount: signedAmount, type, note,
      updatedAt: new Date().toISOString()
    };

    const dup = detectPossibleDuplicate(tx);
    if (dup && !confirm(`Phát hiện giao dịch có thể trùng (${dup.id}: ${dup.content} - ${dup.date}). Bạn vẫn muốn lưu?`)) {
      return "handled";
    }

    busy = true;
    if (isEdit) {
      const idx = f.historyTx.findIndex(x => x.id === f.editId);
      if (idx >= 0) f.historyTx[idx] = tx;
      f.editId = null;
    } else {
      f.historyTx.unshift(tx);
      if (f.filters.periodMode === "month") f.filters.month = date.slice(0, 7);
    }
    safeCommit();
    pushUpsert("HISTORY", tx).finally(() => { busy = false; safeCommit(); });
    return "handled";
  }

  if (a === "hvEditTx") {
    f.editId = t.dataset.id;
    return true;
  }
  if (a === "hvCancelEdit") {
    f.editId = null;
    return true;
  }
  if (a === "hvDelTx") {
    const id = t.dataset.id;
    const tx = f.historyTx.find(x => x.id === id);
    if (!tx) return false;
    if (!confirm(`Xác nhận xóa giao dịch "${tx.content}" (${tx.id})?`)) return "handled";
    f.historyTx = f.historyTx.filter(x => x.id !== id);
    pushDelete("HISTORY", id).then(() => safeCommit());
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
    pushUpsert("FORECAST", fc).then(() => safeCommit());
    return true;
  }

  if (a === "hvConfirmForecast") {
    const fc = f.forecasts.find(x => x.id === t.dataset.id);
    if (!fc) return false;
    if (fc.historyId) { alert(`Khoản này đã được đồng bộ sang HISTORY (${fc.historyId}).`); return "handled"; }
    if (!confirm(`Xác nhận thanh toán "${fc.content}" và tạo giao dịch thực tế trong HISTORY?`)) return "handled";
    const isInc = fc.kind === "Thu nhập dự kiến";
    const tx = {
      id: uid("TX"),
      date: new Date().toISOString().slice(0, 10),
      actor: getActiveUser(),
      payer: getActiveUser(),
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
    Promise.all([pushUpsert("HISTORY", tx), pushUpsert("FORECAST", fc)]).then(() => safeCommit());
    return true;
  }

  if (a === "hvDelForecast") {
    const id = t.dataset.id;
    if (!confirm("Xác nhận xóa khoản dự kiến này?")) return "handled";
    f.forecasts = f.forecasts.filter(x => x.id !== id);
    pushDelete("FORECAST", id).then(() => safeCommit());
    return true;
  }

  // --- MODULE 06: FUNDS & CONFIG ---
  if (a === "hvAddFundLog") {
    const date = val("fl-date") || new Date().toISOString().slice(0, 10);
    const month = date.slice(0, 7);
    const person = val("fl-person") || getActiveUser();
    const fundId = val("fl-fund");
    const amount = Math.abs(num("fl-amt"));
    const note = val("fl-note");
    if (!fundId) { alert("Vui lòng chọn quỹ."); return "handled"; }
    if (!amount || amount <= 0) { alert("Số tiền đóng quỹ phải lớn hơn 0."); return "handled"; }
    f.fundLogs = f.fundLogs || [];
    const log = { id: uid("FL"), date, month, person, fundId, amount, note };
    f.fundLogs.unshift(log);
    const fd = f.funds.find(x => x.id === fundId);
    if (fd) {
      fd.saved = (Number(fd.saved) || 0) + amount;
      const r = (Number(fd.ratio) || 0) / 100;
      pushUpsert("FUNDS", {
        id: fd.id, name: fd.name, ratio: fd.ratio, target: fd.target, saved: fd.saved,
        hieuAlloc: f.config.incomeHieu * r, viAlloc: f.config.incomeVi * r,
        details: Array.isArray(fd.details) ? fd.details.join(" | ") : fd.details
      });
    }
    return true;
  }

  if (a === "hvDelFundLog") {
    const id = t.dataset.id;
    const log = (f.fundLogs || []).find(x => x.id === id);
    if (!log) return false;
    if (!confirm("Xác nhận xóa lượt đóng quỹ này?")) return "handled";
    f.fundLogs = f.fundLogs.filter(x => x.id !== id);
    const fd = f.funds.find(x => x.id === log.fundId);
    if (fd) fd.saved = Math.max(0, (Number(fd.saved) || 0) - (Number(log.amount) || 0));
    return true;
  }

  if (a === "hvSaveConfig") {
    f.config.incomeHieu = Math.max(0, num("cfg-inc-h"));
    f.config.incomeVi = Math.max(0, num("cfg-inc-v"));
    f.config.openingAssets = Math.max(0, num("cfg-assets"));
    f.config.debtHieu = Math.max(0, num("cfg-debt-h"));
    f.config.debtVi = Math.max(0, num("cfg-debt-v"));
    Promise.all([
      pushUpsert("CONFIG", { key: "income_hieu", value: f.config.incomeHieu, note: "Thu nhập tham chiếu - Hiếu" }),
      pushUpsert("CONFIG", { key: "income_vi", value: f.config.incomeVi, note: "Thu nhập tham chiếu - Vi" }),
      pushUpsert("CONFIG", { key: "opening_assets", value: f.config.openingAssets, note: "Tài sản đầu kỳ" }),
      pushUpsert("CONFIG", { key: "debt_hieu_initial", value: f.config.debtHieu, note: "Nợ riêng - Hiếu" }),
      pushUpsert("CONFIG", { key: "debt_vi_initial", value: f.config.debtVi, note: "Nợ riêng - Vi" })
    ]).then(() => safeCommit());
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
    pushUpsert("FUNDS", {
      id: fd.id,
      name: fd.name,
      ratio: fd.ratio,
      target: fd.target,
      saved: fd.saved,
      hieuAlloc: Math.round(f.config.incomeHieu * (fd.ratioHieu / 100)),
      viAlloc: Math.round(f.config.incomeVi * (fd.ratioVi / 100)),
      details: Array.isArray(fd.details) ? fd.details.join(" | ") : fd.details
    }).then(() => safeCommit());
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
    pushUpsert("WISHLIST", w).then(() => safeCommit());
    return true;
  }

  if (a === "hvBuyWish") {
    const w = f.wishlist.find(x => x.id === t.dataset.id);
    if (!w) return false;
    if (w.historyId) { alert(`Khoản này đã được ghi nhận (${w.historyId}).`); return "handled"; }
    if (!confirm(`Xác nhận đã mua "${w.name}" (${w.estimatedPrice}đ) và ghi vào HISTORY?`)) return "handled";
    const tx = {
      id: uid("TX"),
      date: new Date().toISOString().slice(0, 10),
      actor: getActiveUser(),
      payer: getActiveUser(),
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
    Promise.all([pushUpsert("HISTORY", tx), pushUpsert("WISHLIST", w)]).then(() => safeCommit());
    return true;
  }

  if (a === "hvDelWish") {
    const id = t.dataset.id;
    if (!confirm("Xác nhận xóa mục này khỏi Wishlist?")) return "handled";
    f.wishlist = f.wishlist.filter(x => x.id !== id);
    pushDelete("WISHLIST", id).then(() => safeCommit());
    return true;
  }

  // --- SYNC & AUTH ---
  if (a === "hvSaveSyncUrl") {
    const url = val("sync-url");
    saveSyncCfg({ scriptUrl: url });
    f.sync.message = url ? "Đã lưu URL Google Apps Script. Bấm Kiểm tra kết nối." : "Đã xóa URL đồng bộ.";
    return true;
  }
  if (a === "hvTestSync") {
    f.sync.status = "loading"; f.sync.message = "Đang kiểm tra kết nối...";
    testConnection()
      .then(r => { f.sync.status = "ok"; f.sync.message = `Kết nối thành công tới Google Sheet (${(r.tabs || []).length} tab).`; })
      .catch(err => { f.sync.status = "error"; f.sync.message = `Không kết nối được: ${err.message}`; })
      .finally(() => safeCommit());
    return true;
  }
  if (a === "hvPullSheets") {
    pullAllFromSheets()
      .catch(() => {})
      .finally(() => safeCommit());
    return true;
  }
  if (a === "hvLogin") {
    const user = val("auth-user") || "Hiếu";
    const pass = val("auth-pass");
    loginLocal(user, pass).then(() => {
      f.sync.message = `Đã đăng nhập phiên làm việc: ${user}.`;
      safeCommit();
    });
    return "handled";
  }
  if (a === "hvLogout") {
    logoutLocal();
    f.sync.message = "Đã đăng xuất phiên.";
    return true;
  }
  if (a === "hvExportJson") {
    const blob = new Blob([JSON.stringify(f, null, 2)], { type: "application/json" });
    const aEl = document.createElement("a");
    aEl.href = URL.createObjectURL(blob);
    aEl.download = `finance-hieu-vi-${new Date().toISOString().slice(0, 10)}.json`;
    aEl.click();
    return "handled";
  }

  return false;
}
