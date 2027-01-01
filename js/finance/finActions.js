// FINANCE ACTIONS — Full CRUD, validation, duplicate protection, Forecast sync & Google Sheets sync
import { backupNow, downloadXlsx } from "./finBackup.js";
import { state, save, commit, refresh, FIN_PRE_KEY } from "../store.js";
import { download } from "../backup.js";
import { todayStr } from "./engine.js";
import { toast } from "../ui/ambient.js";
import { buildTx, clearDraft, effectText, readBox } from "./finEntry.js";
import {
  uid, ensureFinanceSchema, detectPossibleDuplicate
} from "./finData.js";
import {
  setScriptUrl, testConnection, pullAllFromSheets, pushUpsert, pushDelete, flushPending,
  setSheetPass, restoreRemoved, setSharing, SNAPSHOT_KEY
} from "./finSheets.js";

import { cloudAction } from "./finCloudUi.js";
import { BEFORE_KEY } from "./finCloud.js";
import { fundsUi } from "./finFunds.js";
import { moneyAction, moneyUi, syncFund, afterTxRemoved } from "./finMoney.js";
import { OUT_TAG, isFundPlan, isOutside, fundBalance, fundFor, fundIdOf, isGift, isGiftBack, gifts, GIFT_FUND, defaultPlace, scopeFor, effects } from "./finCalc.js";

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
  if (a === "hvcBefore") { download("life-game-finance-truoc-kho-chung.json", localStorage.getItem(BEFORE_KEY)); return "handled"; }
  if (a.startsWith("hvc")) return cloudAction(a, t);

  if (a === "hvResetFilter") { Object.assign(f.filters, { person: "all", type: "", search: "" }); return true; }
  if (a === "hvPerson") { f.ui.person = person(t); return true; }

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
    const wasFund = old?.fundId || "", wasGift = !!old && isGift(old), tx = buildTx(v, box.person, old), type = tx.type, rawAmt = Math.abs(tx.amount);

    if (!/^\d{4}-\d{2}-\d{2}$/.test(v.date)) { alert("Vui lòng chọn ngày giao dịch hợp lệ."); return "handled"; }
    if (!v.content) { alert("Vui lòng nhập nội dung giao dịch."); return "handled"; }
    if (!rawAmt) { alert("Số tiền phải lớn hơn 0."); return "handled"; }
    if (type === "Chuyển" && (!v.accountId || !v.toAccountId || v.accountId === v.toAccountId)) { alert("Hãy chọn nơi chuyển đi và nơi nhận khác nhau. Chưa có thì khai báo số dư ở Tài sản & Quỹ."); return "handled"; }
    if ((type === "Trả nợ" || type === "Vay") && !v.debtId) { alert("Hãy chọn khoản nợ. Chưa có thì thêm ở Tài sản & Quỹ."); return "handled"; }
    const fund = f.funds.find(x => x.id === tx.fundId);
    if (fund) {
      const room = fundBalance(f, fund) + (wasFund === tx.fundId ? Math.abs(old.amount) : 0);
      if (rawAmt > room && !confirm(`${fund.name} chỉ còn ${room.toLocaleString("vi-VN")}đ. Vẫn lưu và để quỹ bị âm?`)) return "handled";
    }
    const dup = detectPossibleDuplicate(tx);
    if (dup && !confirm(`Đã có một khoản giống hệt: ${dup.content}, ${dup.date}. Vẫn lưu?`)) return "handled";

    lastSave = Date.now();
    if (old) {
      Object.assign(old, tx, isGiftBack(old) ? { category: old.category } : {});
    } else {
      f.historyTx.unshift(tx);
      f.filters.month = tx.date.slice(0, 7); f.ui.person = box.person;
    }
    clearDraft(box.key);
    pushUpsert("HISTORY", tx.id);
    syncFund(wasFund, fundIdOf(tx), wasGift ? GIFT_FUND : "");
    if (moneyUi.modal?.k === "tx") moneyUi.modal = moneyUi.modal.back || null;
    toast(`Đã lưu ${tx.content}. ${effectText(effects(f, tx))}`, "ok", 6000);
    return true;
  }

  if (a === "hvDelTx") {
    const id = t.dataset.id;
    const tx = f.historyTx.find(x => x.id === id);
    if (!tx) return false;
    if (isGift(tx) && gifts(f).find(g => g.t === tx)?.mine.length) { alert("Khoản này đã có lần mừng lại. Hãy xóa lần mừng lại trước."); return "handled"; }
    if (!confirm(`Xóa khoản "${tx.content}"? Số dư tài khoản và quỹ liên quan sẽ trở lại như trước.`)) return "handled";
    f.historyTx = f.historyTx.filter(x => x.id !== id);
    pushDelete("HISTORY", id);
    afterTxRemoved(tx); clearDraft(id);
    if (moneyUi.modal?.k === "tx") moneyUi.modal = moneyUi.modal.back || null;
    return true;
  }

  // --- MODULE 05: FORECAST ---
  if (a === "hvConfirmForecast") {
    const fc = f.forecasts.find(x => x.id === t.dataset.id);
    if (!fc || isFundPlan(fc)) return false;
    if (fc.historyId) { alert(`Khoản này đã được đồng bộ sang HISTORY (${fc.historyId}).`); return "handled"; }
    const isInc = fc.kind === "Thu nhập dự kiến", fundId = isInc || isOutside(fc) ? "" : fundFor(f, fc.category), fund = f.funds.find(x => x.id === fundId);
    const accountId = defaultPlace(f, person(t)), acc = f.accounts.find(x => x.id === accountId);
    if (!confirm(`Xác nhận ${person(t)} ${fc.kind === "Thu nhập dự kiến" ? "đã nhận" : "đã trả"} "${fc.content}" và ghi vào HISTORY hôm nay?${acc ? `\n${acc.name} sẽ ${isInc ? "tăng" : "giảm"} ${Math.abs(fc.amount).toLocaleString("vi-VN")}đ.` : ""}${fund ? `\n${fund.name} sẽ giảm ${Math.abs(fc.amount).toLocaleString("vi-VN")}đ.` : ""}`)) return "handled";
    const tx = {
      id: uid("TX"),
      date: todayStr(),
      actor: person(t),
      payer: person(t),
      scope: isInc ? "Cá nhân" : scopeFor(fc.category),
      category: fc.category || "Khác",
      content: fc.content,
      amount: isInc ? Math.abs(fc.amount) : -Math.abs(fc.amount),
      type: isInc ? "Thu" : "Chi",
      note: !isInc && isOutside(fc) ? OUT_TAG : "",
      fundId, accountId, toAccountId: "", debtId: "",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    f.historyTx.unshift(tx);
    fc.status = "Đã thanh toán";
    fc.historyId = tx.id;
    pushUpsert("HISTORY", tx.id);
    syncFund(fundId);
    pushUpsert("FORECAST", fc.id);
    if (moneyUi.modal?.k === "fc") moneyUi.modal = moneyUi.modal.back || null;
    return true;
  }

  if (a === "hvShare") {
    const on = t.dataset.v === "1";
    if (!confirm(on ? "Bật đồng bộ tài khoản, tài sản, nợ và ngân sách?\nSố dư sẽ được ghi vào tab CONFIG của Google Sheet. Ai mở được Sheet thì xem được, nên hãy tắt chia sẻ công khai của Sheet trước." : "Ngừng đồng bộ tài khoản, tài sản, nợ và ngân sách trên cả hai máy? Dữ liệu trên từng máy giữ nguyên, các dòng đã gửi vẫn còn trong Sheet.")) return "handled";
    setSharing(on); return true;
  }

  // --- MODULE 06: FUNDS & CONFIG ---
  if (a === "hvFundMonth") { fundsUi.month = fundsUi.month === t.dataset.m ? "" : t.dataset.m; return true; }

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
  if (a === "hvDlPre") { download("finance-truoc-3.0.0.json", localStorage.getItem(FIN_PRE_KEY) || ""); return "handled"; }
  if (a === "hvDlSnapshot") { download("finance-truoc-dong-bo.json", localStorage.getItem(SNAPSHOT_KEY) || ""); return "handled"; }
  if (a === "hvBackupSheet") { backupNow(); return "handled"; }
  if (a === "hvBackupXlsx") { downloadXlsx(); return "handled"; }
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
