// FINANCE — cấu hình + hàm tính toán dùng chung. Mọi module Finance đọc từ state.finance (một nguồn dữ liệu).
// Quy ước: Vaults là phần tiền đã trích từ Accounts → KHÔNG cộng thêm vào tài sản ròng.
import { state } from "../store.js";
import { money } from "./engine.js";

export const FIN_MODULES = [
  { id: "overview", icon: "◧", name: "Overview", vn: "Tổng quan", desc: "Tổng quan tài chính, tài sản ròng, dòng tiền.", data: "tất cả" },
  { id: "transactions", icon: "⇄", name: "Transactions", vn: "Giao dịch", desc: "Quản lý thu nhập, chi tiêu, chuyển tiền.", data: "finance.transactions" },
  { id: "plans", icon: "▦", name: "Plans", vn: "Kế hoạch chi", desc: "Khoản phải chi: cưới hỏi, nhà cửa, kế hoạch theo giai đoạn.", data: "finance.plans" },
  { id: "accounts", icon: "▣", name: "Accounts", vn: "Tài khoản", desc: "Tiền mặt, ngân hàng, ví điện tử.", data: "finance.accounts" },
  { id: "vaults", icon: "◍", name: "Vaults", vn: "Quỹ tiết kiệm", desc: "Các quỹ tiết kiệm theo mục tiêu.", data: "finance.vaults" },
  { id: "analytics", icon: "↗", name: "Analytics", vn: "Phân tích", desc: "Phân tích thu nhập, chi tiêu, tiết kiệm.", data: "finance.transactions" },
  { id: "debts", icon: "⇅", name: "Debts", vn: "Vay & cho vay", desc: "Quản lý các khoản vay và cho vay.", data: "finance.debts" },
  { id: "recurring", icon: "↻", name: "Recurring", vn: "Định kỳ", desc: "Thu nhập và chi phí định kỳ.", data: "finance.recurring" },
  { id: "budgets", icon: "◫", name: "Budgets", vn: "Ngân sách", desc: "Ngân sách và hạn mức chi tiêu.", data: "finance.budgets" },
  { id: "assets", icon: "◆", name: "Assets", vn: "Tài sản", desc: "Cổ phiếu, vàng, crypto, bất động sản.", data: "finance.assets" },
  { id: "goals", icon: "◎", name: "Goals", vn: "Mục tiêu", desc: "Mục tiêu tài chính và tiến độ hoàn thành.", data: "finance.goals" },
  { id: "reports", icon: "▤", name: "Reports", vn: "Báo cáo", desc: "Báo cáo tài chính tháng/năm.", data: "finance.transactions" },
  { id: "settings", icon: "⚙", name: "Settings", vn: "Cài đặt", desc: "Cài đặt và quản lý dữ liệu.", data: "finance.settings" }
];

export const defaultFinance = () => ({
  tab: "overview", editId: null, range: 6, quick: { type: "expense" }, ui: { modal: null, filters: {}, collapsed: {}, hist: {} }, seeded: [], historicalSpent: null, legacySnapshot: null,
  settings: { theme: "dark", currency: "VND", schedule: { hoursPerDay: 8, daysPerWeek: 5, weeksPerYear: 52, startTime: "08:00" }, counter: { mode: "working", running: false, seconds: 0 } },
  plans: [],        // {id,name,amount,date?,dateText,cat,grp,status:unpaid|paid|deposit|postponed,paidDate,accountId,txId?,note,seedKey?}
  accounts: [],     // {id,name,type:cash|bank|ewallet,balance(số dư đầu kỳ)}
  transactions: [], // {id,date:YYYY-MM-DD,type:income|expense|transfer,amount,accountId,toAccountId?,category,note}
  vaults: [],       // {id,name,target,saved,deadline?}
  debts: [],        // {id,kind:borrow,party,principal,paid,due?,dueNote,note,history:[{id,date,amount,accountId?,txId?}]}; giao dịch: income|expense|transfer|borrow(+)|debt_pay(−), có thể kèm planId/debtId
  recurring: [],    // {id,kind:income|expense,name,category,amount,frequency:daily|weekly|monthly|quarterly|yearly,day,startDate?,endDate?,status:active|paused|cancelled,method,notes}
  budgets: [], assets: [], goals: [] // assets:{id,type,name,value}; goals:{id,name,target,current,deadline?}
});

const F = () => state.finance;
const n = x => Number(x) || 0;
export const vnd = x => money(x); // tên cũ giữ lại; thực tế theo tiền tệ trong Settings
export function short(x) {
  const a = Math.abs(n(x)), s = x < 0 ? "-" : "", f = v => String(+v.toFixed(1)).replace(".", ",");
  if (state.finance.settings.currency !== "VND") return s + (a >= 1e9 ? f(a / 1e9) + "B" : a >= 1e6 ? f(a / 1e6) + "M" : a >= 1e3 ? f(a / 1e3) + "K" : a);
  return s + (a >= 1e9 ? f(a / 1e9) + " tỷ" : a >= 1e6 ? f(a / 1e6) + " tr" : a >= 1e3 ? Math.round(a / 1e3) + "k" : a);
}

export function accBalance(a) {
  return n(a.balance) + F().transactions.reduce((s, t) => {
    if (t.accountId === a.id) s += (t.type === "income" || t.type === "borrow") ? n(t.amount) : -n(t.amount);
    if (t.type === "transfer" && t.toAccountId === a.id) s += n(t.amount);
    return s;
  }, 0);
}
const left = d => Math.max(0, n(d.principal) - n(d.paid));
export function summary() {
  const f = F(), sum = (arr, g) => arr.reduce((s, x) => s + g(x), 0);
  const cash = sum(f.accounts, accBalance), assets = sum(f.assets, a => n(a.value));
  const owe = sum(f.debts.filter(d => d.kind === "borrow"), left), owed = sum(f.debts.filter(d => d.kind === "lend"), left);
  return { cash, assets, owe, owed, vaults: sum(f.vaults, v => n(v.saved)), net: cash + assets + owed - owe };
}
export function monthFlow(ym) {
  return F().transactions.reduce((r, t) => {
    if (String(t.date).slice(0, 7) !== ym) return r;
    if (t.type === "income") r.income += n(t.amount); else if (t.type === "expense") r.expense += n(t.amount);
    return r;
  }, { income: 0, expense: 0 });
}
export function lastMonths(k = 6) {
  const d = new Date(), out = [];
  for (let i = k - 1; i >= 0; i--) { const x = new Date(d.getFullYear(), d.getMonth() - i, 1); out.push(`${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}`); }
  return out;
}
