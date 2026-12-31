// Chạy: node --test tests/*.mjs
import test from "node:test";
import assert from "node:assert/strict";
import * as C from "../js/finance/finCalc.js";
const D = "2026-01-10", T = "2026-01-10T08:00:00.000Z", now = "2026-01-15";
const base = () => {
  const f = { config: { incomeHieu: 30e6, incomeVi: 15e6 }, historyTx: [], fundLogs: [], budgets: [],
    accounts: [{ id: "bank", type: "bank", owner: "Hiếu", balance: 50e6, openingDate: D, openingTs: T }, { id: "cash", type: "cash", owner: "Chung", balance: 5e6, openingDate: D, openingTs: T }],
    assets: [{ id: "tk", type: "Tiết kiệm", owner: "Chung", openingPrincipal: 0, rate: 8.9, fundId: "no", openingDate: D, openingTs: T }],
    debts: [{ id: "d1", owner: "Vi", opening: 100e6, openingDate: D, openingTs: T }],
    funds: [{ id: "chung", name: "Chi tiêu", ratioHieu: 0, ratioVi: 0, fixHieu: 3e6, fixVi: 3e6, saved: 0, target: 0 }, { id: "no", name: "Trả nợ", ratioHieu: 0, ratioVi: 30, saved: 0, target: 50e6 }] };
  C.ensureOpening(f); return f;
};
const tx = (f, o) => { const t = { id: "t" + f.historyTx.length, date: "2026-01-12", actor: "Hiếu", payer: "Hiếu", scope: "Cá nhân", category: "Khác", ...o }; f.historyTx.push(t); return t; };
const log = (f, o) => f.fundLogs.push({ id: "l" + f.fundLogs.length, date: "2026-01-12", person: "Hiếu", ...o });

test("đóng quỹ: không đổi tổng tài sản, giảm tiền dùng được, đủ 6/6", () => {
  const f = base(), a = C.wealth(f);
  log(f, { fundId: "chung", amount: 3e6 }); log(f, { fundId: "chung", amount: 3e6, person: "Vi" });
  const b = C.wealth(f), m = C.fundMonth(f, f.funds[0], "2026-01", now);
  assert.equal(b.total, a.total); assert.equal(b.free, a.free - 6e6);
  assert.deepEqual([m.h, m.v, m.quota, m.status], [3e6, 3e6, 6e6, "full"]);
  assert.equal(C.monthSummary(f, "2026-01").expense, 0);
});
test("đóng quỹ có chuyển sang tài khoản khác: hai số dư đổi, tổng giữ nguyên", () => {
  const f = base(), t = C.wealth(f).total; log(f, { fundId: "chung", amount: 2e6, accountId: "bank", toAccountId: "cash" });
  assert.equal(C.accountBalance(f, f.accounts[0]), 48e6); assert.equal(C.accountBalance(f, f.accounts[1]), 7e6); assert.equal(C.wealth(f).total, t);
});
test("gửi tiết kiệm từ quỹ: không cộng hai lần, tiền dùng được không đổi", () => {
  const f = base(); log(f, { fundId: "no", amount: 20e6 }); const a = C.wealth(f);
  tx(f, { type: "Chuyển", amount: 20e6, accountId: "bank", toAccountId: "tk" }); const b = C.wealth(f);
  assert.equal(b.total, a.total); assert.equal(b.saving, 20e6); assert.equal(b.fundInAcc, 0); assert.equal(b.free, a.free); assert.equal(b.fundTotal, 20e6);
  const s = C.monthSummary(f, "2026-01"); assert.deepEqual([s.income, s.expense], [0, 0]);
});
test("bốn phần tiền cộng lại bằng tổng tài sản", () => {
  const f = base(); log(f, { fundId: "no", amount: 20e6 }); log(f, { fundId: "chung", amount: 4e6 }); tx(f, { type: "Chuyển", amount: 12e6, accountId: "bank", toAccountId: "tk" });
  const w = C.wealth(f); assert.equal(w.free + w.fundInAcc + w.saving + w.invest, w.total); assert.equal(w.fundInAcc, 12e6);
});
test("chi từ quỹ: giảm quỹ, giảm tài sản, tiền dùng được giữ nguyên", () => {
  const f = base(); log(f, { fundId: "chung", amount: 6e6 }); const a = C.wealth(f);
  tx(f, { type: "Chi", amount: -1e6, accountId: "bank", fundId: "chung" }); const b = C.wealth(f);
  assert.equal(b.total, a.total - 1e6); assert.equal(b.free, a.free); assert.equal(C.fundBalance(f, f.funds[0]), 5e6); assert.equal(C.monthSummary(f, "2026-01").expense, 1e6);
});
test("vay và trả gốc: tài sản ròng không đổi, không tính vào thu chi", () => {
  const f = base(), a = C.wealth(f); tx(f, { type: "Vay", amount: 10e6, accountId: "bank", debtId: "d1" });
  assert.equal(C.wealth(f).net, a.net); assert.equal(C.wealth(f).debt, 110e6);
  tx(f, { type: "Trả nợ", amount: -4e6, accountId: "bank", debtId: "d1" }); assert.equal(C.wealth(f).net, a.net); assert.equal(C.wealth(f).debtVi, 106e6);
  const s = C.monthSummary(f, "2026-01"); assert.deepEqual([s.income, s.expense], [0, 0]);
});
test("vượt ngân sách 200k: xử lý từng cách, trừ sang tháng sau", () => {
  const f = base(); f.budgets.push({ id: "b1", person: "Hiếu", category: "Giải trí", limit: 1e6, month: "" }, { id: "b2", person: "Vi", category: "Giải trí", limit: 1e6, month: "" });
  tx(f, { type: "Chi", amount: -1.2e6, category: "Giải trí" }); tx(f, { type: "Chi", amount: -8e5, category: "Giải trí", actor: "Vi" });
  let h = C.budgetLine(f, "Hiếu", "Giải trí", "2026-01"), v = C.budgetLine(f, "Vi", "Giải trí", "2026-01");
  assert.deepEqual([h.pct, h.open, v.pct, v.left], [120, 2e5, 80, 2e5]);
  f.budgets.push({ id: "c", kind: "carry", person: "Hiếu", category: "Giải trí", month: "2026-01", toMonth: "2026-02", amount: 2e5 });
  h = C.budgetLine(f, "Hiếu", "Giải trí", "2026-01"); assert.deepEqual([h.over, h.open], [2e5, 0]);
  assert.equal(C.budgetLine(f, "Hiếu", "Giải trí", "2026-02").limit, 8e5); assert.equal(C.budgetLine(f, "Hiếu", "Giải trí", "2026-03").limit, 1e6);
});
test("bù từ quỹ: quỹ giảm, tiền dùng được tăng, không tính là đóng quỹ âm", () => {
  const f = base(); log(f, { fundId: "chung", amount: 3e6 }); const a = C.wealth(f); log(f, { fundId: "chung", amount: -2e5 }); const b = C.wealth(f);
  assert.equal(b.free, a.free + 2e5); assert.equal(b.total, a.total); assert.equal(C.fundTotals(f, f.funds[0]).contributed, 3e6); assert.equal(C.paidIn(f, "chung", "2026-01"), 3e6);
});
test("khoản trước ngày chốt không đổi số dư; cùng ngày thì so giờ", () => {
  const f = base(); tx(f, { type: "Chi", amount: -1e6, accountId: "bank", date: "2026-01-09" }); tx(f, { type: "Chi", amount: -1e6, accountId: "bank", date: D, createdAt: "2026-01-10T07:00:00.000Z" });
  assert.equal(C.accountBalance(f, f.accounts[0]), 50e6); tx(f, { type: "Chi", amount: -1e6, accountId: "bank", date: D, createdAt: "2026-01-10T09:00:00.000Z" }); assert.equal(C.accountBalance(f, f.accounts[0]), 49e6);
});
test("sửa hoặc xóa giao dịch: số dư tự tính lại", () => {
  const f = base(), t = tx(f, { type: "Chi", amount: -1e6, accountId: "bank" }); t.amount = -3e6; assert.equal(C.accountBalance(f, f.accounts[0]), 47e6); f.historyTx = []; assert.equal(C.accountBalance(f, f.accounts[0]), 50e6);
});
test("nâng cấp giữ nguyên số dư quỹ cũ", () => {
  const f = { config: {}, historyTx: [], fundLogs: [{ fundId: "a", amount: 2e6, date: "2025-12-01" }], funds: [{ id: "a", saved: 5e6 }, { id: "b", saved: 0 }] };
  C.ensureOpening(f); assert.equal(C.fundBalance(f, f.funds[0]), 5e6); f.fundLogs.push({ fundId: "a", amount: 1e6, date: "2026-01-01" }); C.ensureOpening(f); assert.equal(C.fundBalance(f, f.funds[0]), 6e6);
});
test("đổi chủ tài sản: tổng giữ nguyên. Mục từ bản cũ chưa có chủ thì chưa cộng", () => {
  const f = base(), t = C.wealth(f).total; f.accounts[0].owner = "Vi"; assert.equal(C.wealth(f).total, t); f.accounts.push({ id: "old", type: "bank", balance: 9e6 }); assert.equal(C.wealth(f).total, t);
});
test("quỹ trả nợ 50 triệu, Hiếu đóng 20: còn thiếu 30; quá hạn khi sang tháng sau", () => {
  const f = base(); log(f, { fundId: "no", amount: 20e6 }); assert.equal(C.fundTotals(f, f.funds[1]).missing, 30e6);
  assert.equal(C.fundMonth(f, f.funds[0], "2026-01", now).status, "none"); assert.equal(C.fundMonth(f, f.funds[0], "2026-01", "2026-02-01").status, "late");
});
test("lãi 8,9% trên 20 triệu", () => {
  const i = C.interest(20e6, 8.9); assert.deepEqual([i.year, i.month, i.day, i.final], [1780000, 148333, 4877, 21780000]);
  assert.equal(C.interest(20e6, 8.9, "2026-01-01", "2026-07-01").total, Math.round(1780000 * 181 / 365));
});
test("nhóm 3 không làm tăng tổng chi", () => {
  const f = base(); log(f, { fundId: "no", amount: 4.5e6, person: "Vi" }); const g = C.groupSummary(f, "2026-01", now)[2];
  assert.equal(g.actual, 4.5e6); assert.equal(g.plan, 4.5e6); assert.equal(C.monthSummary(f, "2026-01").expense, 0);
});

/* ---------- Mừng cưới và mục tiêu (v2.22.0) ---------- */
const giftTx = (id, content, amount, type, extra = {}) => ({ id, date: "2026-12-26", actor: "Hiếu", payer: "Hiếu", scope: "Chung", category: "Mừng cưới", content, amount, type, ...extra });
const giftState = rows => ({ config: {}, accounts: [], assets: [], debts: [], budgets: [], fundLogs: [], funds: [{ id: C.GIFT_FUND, name: "Mừng cưới", opening: 0 }], historyTx: rows });
test("Tiền mừng gõ kiểu Thu trên Sheet: là nợ và nằm trong quỹ, không phải thu nhập", () => {
  const f = giftState([giftTx("1", "Anh A", 2e6, "Thu"), giftTx("2", "Chị B", 5e5, "Vay")]), w = C.wealth(f);
  assert.equal(C.monthSummary(f, "2026-12").income, 0); assert.equal(w.debt, 25e5); assert.equal(w.fundTotal, 25e5);
});
test("Mừng lại nhiều hơn: nợ và quỹ cùng giảm, chỉ phần thêm là chi", () => {
  const f = giftState([giftTx("1", "Anh A", 1e6, "Thu"), giftTx("2", "Anh A", -1e6, "Trả nợ", { giftId: "1" }), giftTx("3", "Anh A (mừng thêm)", -5e5, "Chi")]), w = C.wealth(f);
  assert.equal(w.debt, 0); assert.equal(w.fundTotal, 0); assert.equal(C.monthSummary(f, "2026-12").expense, 5e5);
});
test("Mất mã liên kết thì khớp theo tên, không trừ cho hai người trùng tên", () => {
  const f = giftState([giftTx("1", "Anh A", 1e6, "Thu"), giftTx("2", "anh a", 1e6, "Thu"), giftTx("3", "Anh A ", -1e6, "Trả nợ")]);
  assert.deepEqual(C.gifts(f).map(g => g.left), [0, 1e6]);
});
test("Khép khoản mừng: hết nợ, tiền trong quỹ vẫn còn", () => {
  const w = C.wealth(giftState([giftTx("1", "Anh A", 1e6, "Vay", { giftClosed: true })])); assert.equal(w.debt, 0); assert.equal(w.fundTotal, 1e6);
});
test("Chuyển giữa hai quỹ không tính là đóng mới", () => {
  const f = { ...giftState([]), funds: [{ id: "a", opening: 0 }, { id: "b", opening: 0, target: 1e7, deadline: "2027-02-28" }], fundLogs: [{ id: "1", date: "2026-12-01", fundId: "a", person: "Hiếu", amount: 4e6 }, { id: "2", date: "2026-12-02", fundId: "a", person: "Hiếu", amount: -1e6, note: "[Chuyển quỹ] sang b" }, { id: "3", date: "2026-12-02", fundId: "b", person: "Hiếu", amount: 1e6, note: "[Chuyển quỹ] từ a" }] };
  assert.equal(C.paidIn(f, "a", "2026-12") + C.paidIn(f, "b", "2026-12"), 4e6);
  const g = C.goalPlan(f, f.funds[1], "2026-12-31"); assert.equal(g.pct, 10); assert.equal(g.perMonth, 3e6);
});
