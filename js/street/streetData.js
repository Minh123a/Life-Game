// SỐ LIỆU CỦA KHU PHỐ — hàm thuần, chỉ đọc Finance qua finCalc.js, không lưu gì và không có công thức tiền riêng.
// Ba loại tiền được tách hẳn: tiền công (thu nhập đã ghi), lãi tiết kiệm (dự kiến), lời lỗ vàng bạc (tạm tính, chưa bán).
import { monthSummary, shiftMonth, deposits, interest, unrealised, assetValue, ready, isSaving, kindOf, amt, isOpen, fundBalance, fundMonth, targetOf } from "../finance/finCalc.js";

const n = x => Number(x) || 0, sum = (a, fn) => a.reduce((s, x) => s + n(fn(x)), 0);
const WORK = ["Lương", "Thưởng"];
/** Số ngày công một tháng, Hiếu và Vi tính như nhau. */
export const WORKDAYS = 26;
/** Công trình đang xây, chưa có tiền thu. % tính theo ngày từ đầu tháng khởi công (tạm đặt) đến đầu tháng dự kiến xong. */
export const RENT = { start: "2026-12", from: "2027-03" };
export const INVEST = { start: "2027-01", from: "2027-06" };
export function buildOf(plan, today) {
  const day = s => Date.parse(`${s}T00:00:00Z`) / 864e5, a = day(`${plan.start}-01`), b = day(`${plan.from}-01`);
  const progress = Math.max(0, Math.min(1, (day(today) - a) / (b - a)));
  return { ...plan, progress, percent: Math.floor(progress * 100), left: Math.max(0, Math.round(b - day(today))) };
}
/** Quỹ để dành cho một công trình ở Khu 3, Khu 4: số đang có và % so với mức cần (null nếu chưa đặt mức). */
export function goalOf(f, id) {
  const x = (f.funds || []).find(q => q.id === id && isOpen(q)); if (!x) return { has: false };
  const balance = fundBalance(f, x), target = n(targetOf(f, x));
  return { has: true, name: x.name, balance, target, progress: target ? Math.max(0, Math.min(1, balance / target)) : null };
}
/** Tiền công của một người: tháng gần nhất có ghi Lương (trong 3 tháng), chưa ghi thì dùng mức tham chiếu ở Finance.
 *  Chia 26 ngày công. src: "tx" đã ghi · "ref" mức tham chiếu · "" chưa có gì. */
export function workOf(f, person, today) {
  const months = [0, -1, -2].map(k => shiftMonth(today.slice(0, 7), k)).map(ym => ({ ym, rows: monthSummary(f, ym).inc.filter(t => WORK.includes(t.category) && (t.actor === "Vi" ? "Vi" : "Hiếu") === person) }));
  const hit = months.find(m => m.rows.some(t => t.category === "Lương")) || months.find(m => m.rows.length);
  if (hit) { const month = sum(hit.rows, amt); return { person, src: "tx", ym: hit.ym, days: WORKDAYS, month, day: Math.round(month / WORKDAYS), salary: sum(hit.rows.filter(t => t.category === "Lương"), amt) }; }
  // 30 và 15 triệu là số ghi sẵn của bản trước 2.21.0, không phải số người dùng nhập, nên coi như chưa có.
  const c = f.config || {}, preset = n(c.incomeHieu) === 30e6 && n(c.incomeVi) === 15e6, month = preset ? 0 : n(person === "Vi" ? c.incomeVi : c.incomeHieu), ym = today.slice(0, 7);
  return { person, src: month > 0 ? "ref" : "", ym, days: WORKDAYS, month, day: Math.round(month / WORKDAYS), salary: 0 };
}
/** Lãi dự kiến của một khoản từ ngày gửi đến hôm nay, không quá ngày đáo hạn. */
const earned = (o, today) => { const end = o.e && o.e < today ? o.e : today; return o.date && o.date < end ? interest(o.p, o.r, o.date, end, o.m).total : 0; };
/** Khoản gửi đang sinh lãi hôm nay: đã gửi, chưa rút, chưa đáo hạn. sofar: lãi cộng dồn của mọi khoản chưa rút, kể cả khoản đã đáo hạn. */
export function savingOf(f, today) {
  const open = deposits(f).filter(o => !o.c && n(o.p) > 0 && String(o.date || "") <= today), due = o => !!o.e && o.e <= today;
  const live = open.filter(o => !due(o)), its = live.map(o => interest(o.p, o.r, o.date, o.e, o.m));
  return { has: open.length > 0, count: live.length, due: open.filter(due).length, noRate: live.filter(o => !n(o.r)).length, principal: sum(open, o => o.p), day: sum(its, i => i.day), month: sum(its, i => i.month), sofar: sum(open, o => earned(o, today)), noDate: deposits(f).filter(o => !o.c && n(o.p) > 0 && !o.date).length };
}
/** Vàng hoặc bạc đang giữ. diff chỉ tính trên món có ghi giá mua; chưa món nào có thì diff = null. */
export function metalOf(f, type) {
  const own = (f.assets || []).filter(a => ready(a) && !isSaving(a) && kindOf(a) === type), items = unrealised(f).items.filter(i => kindOf(i.a) === type);
  return { type, has: own.length > 0, count: own.length, value: sum(own, a => assetValue(f, a)), cost: sum(items, i => i.cost), diff: items.length ? sum(items, i => i.diff) : null, noCost: own.length - items.length };
}
/** Quỹ 1, Quỹ 2 đến thu tiền: số đã đóng và số còn của tháng đang xem. Quỹ đã ẩn thì không có ai đến. */
export function fundOf(f, id, ym, today) {
  const x = (f.funds || []).find(q => q.id === id && isOpen(q)); if (!x) return { has: false };
  const m = fundMonth(f, x, ym, today); return { has: true, name: x.name, ym, paid: m.paid, quota: m.quota, balance: fundBalance(f, x) };
}
export function streetData(f, today) {
  const ym = f.filters?.month || today.slice(0, 7), s = monthSummary(f, ym);
  const hieu = workOf(f, "Hiếu", today), vi = workOf(f, "Vi", today);
  return { hieu, vi, f1: fundOf(f, "fund_chung", ym, today), f2: fundOf(f, "fund_rieng", ym, today), rent: buildOf(RENT, today), invest: buildOf(INVEST, today), baby: goalOf(f, "fund_sinhcon"), family: goalOf(f, "fund_giadinh"), upgrade: goalOf(f, "fund_nangcap"), total: { ym, income: s.income, expense: s.expense, left: s.left }, gold: metalOf(f, "Vàng"), silver: metalOf(f, "Bạc"), saving: savingOf(f, today), work: { has: !!(hieu.src || vi.src), day: hieu.day + vi.day, month: hieu.month + vi.month } };
}
