import { state } from "../store.js";
import { planAction } from "./finPlanActions.js";
import { accTxAction } from "./finAccTx.js";
import { gridAction } from "./finGrid.js";
import { budgetAction, vaultAction } from "./finBudgets.js";
import { historyAction } from "./finHistory.js";
const f = () => state.finance, v = id => (document.getElementById(id)?.value ?? "").trim();
const uid = () => "r" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const bal = a => { const x = a.id; return (+a.balance || 0) + f().transactions.reduce((s, t) => (t.accountId === x ? s + (t.type === "income" || t.type === "borrow" ? +t.amount : -t.amount) : s) + (t.type === "transfer" && t.toAccountId === x ? +t.amount : 0), 0); };
const bad = m => { alert(m); return "skip"; };
// Trả về: false = không phải việc của Finance · true = đã xử lý (cần vẽ lại) · "skip" = đã xử lý, không vẽ lại
export function finAction(a, t) {
  const gd = gridAction(a); if (gd !== undefined) return gd;
  const pr = planAction(a, t); if (pr !== undefined) return pr;
  const xr = accTxAction(a, t); if (xr !== undefined) return xr;
  const br = budgetAction(a, t); if (br !== undefined) return br;
  const vr = vaultAction(a, t); if (vr !== undefined) return vr;
  const hr = historyAction(a, t); if (hr !== undefined) return hr;
  const c = f().settings.counter, id = t.dataset.id, i = f().recurring.findIndex(r => r.id === id);
  if (a === "finRange") { f().range = +t.dataset.r === 12 ? 12 : 6; return true; }
  if (a === "qaType") { f().quick.type = t.dataset.t; return true; }
  if (a === "qaAcc") {
    if (!v("ac-n")) return bad("Vui lòng nhập tên tài khoản."); const b = parseFloat(v("ac-b") || "0"); if (isNaN(b)) return bad("Số dư không hợp lệ.");
    f().accounts.push({ id: "a" + uid(), name: v("ac-n"), type: v("ac-t"), balance: b }); return true;
  }
  if (a === "qaSave") {
    const type = f().quick.type, amt = parseFloat(v("qa-a")), from = f().accounts.find(x => x.id === v("qa-ac")), to = type === "transfer" ? v("qa-to") : "", date = v("qa-d") || today();
    if (!(amt > 0)) return bad("Số tiền phải lớn hơn 0."); if (!from) return bad("Hãy chọn tài khoản.");
    if (type === "transfer" && (!to || to === from.id)) return bad("Chuyển tiền cần hai tài khoản khác nhau.");
    if (type !== "income" && bal(from) - amt < 0 && !confirm("Số dư tài khoản sẽ âm. Vẫn ghi giao dịch này?")) return "skip";
    f().transactions.push({ id: "t" + uid(), date, type, amount: amt, accountId: from.id, toAccountId: to, category: v("qa-c"), note: v("qa-n") }); return true;
  }
  if (a === "txDel") { if (!confirm("Xóa giao dịch này?")) return "skip"; f().transactions = f().transactions.filter(x => x.id !== id); return true; }
  if (a === "liveToggle") { c.running = !c.running; return true; }
  if (a === "liveReset") { c.seconds = 0; return true; }
  if (a === "liveMode") { c.mode = t.dataset.m; return true; }
  if (a === "finEdit") { f().editId = id; return true; }
  if (a === "finCancel") { f().editId = null; return true; }
  if (a === "finPause" && i >= 0) { const r = f().recurring[i]; r.status = r.status === "active" ? "paused" : "active"; return true; }
  if (a === "finDup" && i >= 0) { f().recurring.push({ ...f().recurring[i], id: uid(), name: f().recurring[i].name + " (bản sao)" }); return true; }
  if (a === "finDel" && i >= 0) { if (!confirm("Xóa mục này? Không thể hoàn tác.")) return "skip"; f().recurring.splice(i, 1); if (f().editId === id) f().editId = null; return true; }
  if (a === "recPost" && i >= 0) {
    const r = f().recurring[i], period = t.dataset.period || today();
    if (!f().accounts.length) return bad("Vui lòng tạo ít nhất 1 tài khoản (mục PLAN) trước khi ghi nhận giao dịch.");
    const exists = r.lastPeriod === period || f().transactions.some(tx => tx.recurringId === r.id && tx.periodKey === period);
    if (exists) return bad("Khoản định kỳ này đã được ghi nhận trong kỳ hiện tại.");
    f().transactions.push({ id: "t" + uid(), date: today(), type: r.kind, amount: +r.amount || 0, accountId: f().accounts[0].id, category: r.category || r.name, note: r.name + " (định kỳ)", recurringId: r.id, periodKey: period });
    r.lastPeriod = period; return true;
  }
  if (a === "finSave") {
    const amount = parseFloat(v("r-a")), day = parseInt(v("r-d"), 10) || 1;
    if (!v("r-n")) return bad("Vui lòng nhập tên."); if (!(amount > 0)) return bad("Số tiền phải lớn hơn 0.");
    if (day < 1 || day > 31) return bad("Ngày thanh toán phải từ 1 đến 31.");
    if (v("r-s") && v("r-e") && v("r-e") < v("r-s")) return bad("Ngày kết thúc phải sau ngày bắt đầu.");
    const o = { kind: v("r-k"), name: v("r-n"), category: v("r-c"), amount, frequency: v("r-f"), day, startDate: v("r-s"), endDate: v("r-e"), status: v("r-st"), method: v("r-m"), notes: v("r-note") };
    if (f().editId) Object.assign(f().recurring.find(r => r.id === f().editId) || {}, o); else f().recurring.push({ id: uid(), ...o });
    f().editId = null; return true;
  }
  if (a === "finSettings") {
    const h = parseFloat(v("sc-h")), d = parseInt(v("sc-d"), 10), w = parseInt(v("sc-w"), 10);
    if (!(h > 0 && h <= 24)) return bad("Giờ làm mỗi ngày phải trong khoảng 1–24."); if (!(d >= 1 && d <= 7)) return bad("Số ngày làm mỗi tuần phải từ 1 đến 7."); if (!(w >= 1 && w <= 53)) return bad("Số tuần làm mỗi năm phải từ 1 đến 53.");
    Object.assign(f().settings.schedule, { hoursPerDay: h, daysPerWeek: d, weeksPerYear: w, startTime: v("sc-t") || "08:00" }); f().settings.currency = v("sc-cur"); return true;
  }
  return false;
}
