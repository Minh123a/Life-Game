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
import { moneyAction, syncFund, afterTxRemoved } from "./finMoney.js";
import { TX_TYPES, fundBalance } from "./finCalc.js";

const $ = id => document.getElementById(id);
const val = id => ($(id)?.value || "").trim();
const num = id => Number($(id)?.value || 0);
let lastSave = 0; // chặn bấm đúp nút Lưu
const person = t => (t.dataset.p === "Vi" ? "Vi" : "Hiếu");

export function finAction(a, t) {
  if (!a || !a.startsWith("hv")) return false;
  ensureFinanceSchema(state.finance);
  const f = state.finance;
  if (a.startsWith("hvm")) return moneyAction(a, t);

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
    const type = TX_TYPES.includes(v.type) ? v.type : "Chi", rawAmt = Math.abs(Number(v.amount) || 0);

    if (!/^\d{4}-\d{2}-\d{2}$/.test(v.date)) { alert("Vui lòng chọn ngày giao dịch hợp lệ."); return "handled"; }
    if (!v.content) { alert("Vui lòng nhập nội dung giao dịch."); return "handled"; }
    if (!rawAmt) { alert("Số tiền phải lớn hơn 0."); return "handled"; }

    if (type === "Chuyển" && (!v.accountId || !v.toAccountId || v.accountId === v.toAccountId)) { alert("Hãy chọn nơi chuyển đi và nơi nhận khác nhau. Chưa có thì khai báo số dư ở PRESENT."); return "handled"; }
    if ((type === "Trả nợ" || type === "Vay") && !v.debtId) { alert("Hãy chọn khoản nợ. Chưa có thì thêm ở PRESENT, mục Tổng tài sản."); return "handled"; }
    const fundId = type === "Chi" || type === "Trả nợ" ? v.fundId : "", fund = f.funds.find(x => x.id === fundId), wasFund = old?.fundId || "";
    if (fund) {
      const room = fundBalance(f, fund) + (wasFund === fundId ? Math.abs(old.amount) : 0);
      if (rawAmt > room && !confirm(`${fund.name} chỉ còn ${room.toLocaleString("vi-VN")}đ. Vẫn lưu và để quỹ bị âm?`)) return "handled";
    }
    const plain = type === "Chi" || type === "Thu";

    const tx = {
      id: old ? old.id : uid("TX"),
      date: v.date, actor: v.actor || box.person, payer: v.payer || box.person, scope: v.scope || "Cá nhân",
      category: plain ? v.category || "Khác" : type === "Chuyển" ? "Chuyển tiền" : type, content: v.content,
      amount: type === "Chi" || type === "Trả nợ" ? -rawAmt : rawAmt, type, note: v.note,
      accountId: v.accountId || "", toAccountId: type === "Chuyển" ? v.toAccountId : "", fundId, debtId: type === "Trả nợ" || type === "Vay" ? v.debtId : "",
      createdAt: old?.createdAt || old?.updatedAt || new Date().toISOString(),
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
    syncFund(wasFund, fundId);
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
    afterTxRemoved(tx);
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
    if (url && !/^https:\/\/script\.google\.com\/.+\/exec$/.test(url)) {
      alert(/docs\.google\.com/.test(url) ? "Đây là link của Google Sheet. App cần địa chỉ Web App của Apps Script, dạng https://script.google.com/macros/s/.../exec" : "Địa chỉ Web App phải có dạng https://script.google.com/macros/s/.../exec");
      return "handled";
    }
    setScriptUrl(url);
    f.sync.message = url ? "Đã lưu URL Google Apps Script. Bấm Kiểm tra kết nối." : "Đã xóa URL đồng bộ.";
    return true;
  }
  if (a === "hvTestSync") {
    f.sync.status = "loading"; f.sync.message = "Đang kiểm tra kết nối...";
    testConnection()
      .then(r => { f.sync.status = "ok"; f.sync.message = `Kết nối thành công tới Google Sheet.${r.version >= 2 ? "" : " Apps Script là bản cũ: hãy dán lại Code.gs mới để đồng bộ quỹ."}`; })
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
