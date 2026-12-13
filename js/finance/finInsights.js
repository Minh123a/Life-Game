// Tính toán cho Overview — chỉ đọc state.finance, không lưu dữ liệu riêng.
import { state } from "../store.js";
import { toMinor, major, totals, occurrences, nextDue, todayStr, ymd } from "./engine.js";
import { accBalance, summary, monthFlow, lastMonths } from "./finData.js";
const n = x => Number(x) || 0, clamp = x => Math.max(0, Math.min(1, x));
const F = () => state.finance;

export function health() { // 4 yếu tố, mỗi yếu tố chỉ tính khi đủ dữ liệu
  const t = totals(), s = summary(), f = F(), m = monthFlow(lastMonths(1)[0]), L = [];
  const rate = m.income > 0 ? (m.income - m.expense) / m.income : t.incomeM > 0 ? t.remM / t.incomeM : null;
  if (rate !== null) L.push({ k: "Tỷ lệ tiết kiệm", v: Math.round(rate * 100) + "%", p: clamp(rate / 0.2) * 30, max: 30, tip: "Đạt tối đa khi ≥ 20% thu nhập" });
  if (t.incomeM > 0) L.push({ k: "Chi cố định / thu nhập", v: Math.round(t.ratio * 100) + "%", p: clamp((1 - t.ratio) / 0.5) * 20, max: 20, tip: "Tối đa khi ≤ 50%, về 0 khi ≥ 100%" });
  const exp = t.fixedM > 0 ? major(t.fixedM) : m.expense;
  if (f.accounts.length && exp > 0) L.push({ k: "Quỹ khẩn cấp", v: (Math.max(0, s.cash) / exp).toFixed(1) + " tháng chi", p: clamp(s.cash / exp / 6) * 30, max: 30, tip: "Tối đa khi tiền mặt/ngân hàng ≥ 6 tháng chi phí" });
  const hold = s.cash + s.assets;
  if (hold > 0 || s.owe > 0) { const r = hold > 0 ? s.owe / hold : 1; L.push({ k: "Nợ / tài sản", v: Math.round(r * 100) + "%", p: clamp(1 - r / 0.5) * 20, max: 20, tip: "Tối đa khi không nợ, về 0 khi nợ ≥ 50% tài sản" }); }
  if (!L.length) return null;
  const score = Math.round(L.reduce((a, x) => a + x.p, 0) / L.reduce((a, x) => a + x.max, 0) * 100);
  return { score, label: score >= 80 ? "Tốt" : score >= 60 ? "Khá" : score >= 40 ? "Trung bình" : "Cần cải thiện", L };
}
// Tài sản ròng theo tháng: số dư đầu kỳ + thu − chi đến cuối tháng; tài sản/nợ giữ theo giá trị hiện tại (chưa có lịch sử giá).
export function netTrend(k) {
  const f = F(), s = summary();
  if (!f.accounts.length && !s.assets && !s.owe && !s.owed) return null;
  const open = f.accounts.reduce((a, x) => a + n(x.balance), 0), base = s.assets + s.owed - s.owe, cur = lastMonths(1)[0];
  return lastMonths(k).map(m => { const cut = m === cur ? todayStr() : m + "-31"; const d = f.transactions.filter(t => String(t.date) <= cut).reduce((a, t) => a + (t.type === "income" ? n(t.amount) : t.type === "expense" ? -n(t.amount) : 0), 0); return { k: m, v: open + d + base }; });
}
const ACC = { cash: "Tiền mặt", bank: "Ngân hàng", ewallet: "Ví điện tử" };
export function allocation() {
  const f = F(), m = new Map(), add = (k, v) => v > 0 && m.set(k, (m.get(k) || 0) + v);
  f.accounts.forEach(a => add(ACC[a.type] || "Tài khoản khác", accBalance(a))); f.assets.forEach(a => add(a.type || "Tài sản khác", n(a.value)));
  const segs = [...m].map(([k, v]) => ({ k, v })).sort((a, b) => b.v - a.v), total = segs.reduce((a, x) => a + x.v, 0);
  return total ? { segs, total } : null;
}
export function forecast() {
  const f = F(), now = new Date(), today = new Date(now.getFullYear(), now.getMonth(), now.getDate()), end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  const sum = kind => f.recurring.filter(r => r.kind === kind).reduce((a, r) => a + occurrences(r, today, end).length * toMinor(r.amount), 0);
  const inc = major(sum("income")), exp = major(sum("expense")), cash = summary().cash;
  return { has: f.accounts.length > 0 || f.recurring.length > 0, cash, inc, exp, end: cash + inc - exp, days: end.getDate() - today.getDate() };
}
export function upcoming(days = 30) {
  const f = F(), now = new Date(), a = new Date(now.getFullYear(), now.getMonth(), now.getDate()), b = new Date(a.getFullYear(), a.getMonth(), a.getDate() + days), out = [];
  f.recurring.forEach(r => occurrences(r, a, b).forEach(d => out.push({ d, name: r.name, amt: n(r.amount), sign: r.kind === "income" ? 1 : -1 })));
  f.debts.forEach(x => { const d = x.due ? new Date(x.due + "T00:00:00") : null, left = Math.max(0, n(x.principal) - n(x.paid)); if (d && d >= a && d <= b && left > 0) out.push({ d, name: (x.kind === "borrow" ? "Trả nợ: " : "Thu nợ: ") + x.party, amt: left, sign: x.kind === "borrow" ? -1 : 1 }); });
  return out.sort((p, q) => p.d - q.d).map(x => ({ ...x, left: Math.round((x.d - a) / 864e5) }));
}
export function goalsList() {
  const f = F(); return [...f.goals.map(g => ({ name: g.name, cur: n(g.current), target: n(g.target) })), ...f.vaults.map(v => ({ name: v.name, cur: n(v.saved), target: n(v.target) }))].filter(g => g.target > 0);
}
