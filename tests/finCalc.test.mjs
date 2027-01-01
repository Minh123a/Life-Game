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
  assert.equal(C.fundMonth(f, f.funds[0], "2026-01", "2026-01-05").status, "none"); assert.equal(C.fundMonth(f, f.funds[0], "2026-01", "2026-01-06").status, "late"); assert.equal(C.fundMonth(f, f.funds[0], "2026-01", "2026-02-01").status, "late");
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

/* ---------- xếp quỹ, khoản gửi, trừ quỹ theo danh mục (v2.23.0) ---------- */
const dep = (d, o = {}) => ({ id: "g", date: "2026-01-12", person: "Hiếu", fundId: "no", amount: d.p, note: C.depositNote({ r: 9, ...d }), ...o });
test("gửi 20 triệu 9%: 150.000đ/tháng, 4.932đ/ngày; tổng tài sản giữ nguyên, quỹ tăng một lần", () => {
  const f = base(), a = C.wealth(f); f.fundLogs.push(dep({ p: 20e6, note: "VCB" }, { accountId: "bank" }));
  const b = C.wealth(f), d = C.deposits(f, "no").find(o => o.k === "dep"), i = C.interest(d.p, d.r, d.date, d.e, d.m);
  assert.deepEqual([i.month, i.day, d.note], [150000, 4932, "VCB"]);
  assert.deepEqual([b.total, b.bank, b.saving, b.fundTotal, b.fundInAcc], [a.total, 30e6, 20e6, 20e6, 0]); assert.equal(C.paidIn(f, "no", "2026-01"), 20e6);
});
test("gửi tiền có sẵn trong quỹ: số dư quỹ không đổi. Rút về: tiền quay lại tài khoản", () => {
  const f = base(); log(f, { fundId: "no", amount: 20e6 }); const a = C.wealth(f), l = dep({ p: 15e6 }, { amount: 0, accountId: "bank" }); f.fundLogs.push(l);
  let w = C.wealth(f); assert.deepEqual([w.fundTotal, w.total, w.free, w.saving], [20e6, a.total, a.free, 15e6]);
  l.note = C.depositNote({ p: 15e6, r: 9, c: "2026-02-01", to: "bank" }); w = C.wealth(f); assert.deepEqual([w.total, w.bank, w.saving, w.free], [a.total, 50e6, 0, a.free]);
});
test("Quỹ 5 chỉ bắt đầu khi Quỹ 3 đủ", () => {
  const f = base(); f.funds.push({ id: "tk5", fixHieu: 5e6, opening: 0, afterId: "no" }); const x = f.funds[2];
  assert.equal(C.fundMonth(f, x, "2026-01", now).quota, 0); log(f, { fundId: "no", amount: 50e6 }); assert.equal(C.fundMonth(f, x, "2026-01", now).quota, 5e6);
});
test("món tự vào đúng quỹ; quỹ gom cộng giá món", () => {
  const g = name => C.parentOf({ id: "FUND-1", kind: "goal", name });
  assert.deepEqual(["Khám tiền hôn nhân", "Sửa thấm nhà Vi", "Mua Máy giặt", "Mua laptop Hiếu", "Quỹ mua xe ô tô điện", "Mua nhà", "Đám cưới"].map(g), ["fund_sinhcon", "fund_nhacua", "fund_giadinh", "fund_nangcap", "fund_nangcap", "", ""]);
  const f = { funds: [{ id: "fund_nangcap", kind: "goal", opening: 5e6 }, { id: "G1", kind: "goal", name: "Laptop", target: 15e6, opening: 1e6 }], fundLogs: [], historyTx: [] }, p = C.goalPlan(f, f.funds[0], now);
  assert.deepEqual([p.target, p.have, p.missing], [15e6, 6e6, 9e6]);
});
test("quỹ mặc định theo danh mục; khoản cũ chỉ được liệt kê", () => {
  const f = { funds: [{ id: "fund_chung" }, { id: "fund_rieng" }], historyTx: [] };
  assert.deepEqual(["Sinh hoạt", "Nhà ở", "Gia đình", "Mua sắm", "Giải trí", "Du lịch", "Di chuyển", "Sức khỏe", "Khác"].map(c => C.fundFor(f, c)), ["fund_chung", "fund_chung", "fund_chung", "fund_rieng", "fund_rieng", "fund_rieng", "fund_chung", "fund_chung", ""]);
  tx(f, { type: "Chi", amount: -5e5, category: "Sinh hoạt" }); tx(f, { type: "Chi", amount: -5e5, category: "Sinh hoạt" }); tx(f, { type: "Chi", amount: -1, category: "Quỹ chung" });
  assert.deepEqual(C.unassigned(f).map(r => r.dup), [false, true]); assert.equal(C.fundBalance(f, f.funds[0]), 0);
});
test("Dự phòng ốm đau vào Quỹ 5; quỹ chưa đặt mục tiêu thì cộng giá món", () => {
  const f = { funds: [{ id: "fund_tietkiem", kind: "monthly", target: 0 }, { id: "GOAL_fund_tietkiem_1", kind: "goal", name: "Dự phòng ốm đau", target: 20e6 }] };
  assert.equal(C.parentOf(f.funds[1]), "fund_tietkiem"); assert.equal(C.targetOf(f, f.funds[0]), 20e6);
});

/* ---------- lời lỗ chưa bán (số liệu bịa để kiểm thử) ---------- */
test("dán bảng tài sản: đọc đúng, bỏ dòng khác, không trùng; lỗ chia 70/30 và không là chi", () => {
  const r = C.parseAssets("01/02/2026\t🪙 Vàng +1 chỉ \t10.000.000 đ\t-1.000.000 đ\tHiếu\n02/02/2026\t💵 Tiết kiệm 7,5%\t5.000.000 đ\t375.000 đ\tVi\n03/02/2026\t💎 Bạc +2 lượng\t4.000.000 đ\t500.000 đ\tVi\nghi chú 9.000 đ");
  assert.deepEqual(r.rows.map(x => [x.date, x.type, x.name, x.cost, x.value, x.rate, x.qty, x.owner]), [["2026-02-01", "Vàng", "Vàng +1 chỉ", 10e6, 9e6, undefined, "1 chỉ", "Hiếu"], ["2026-02-02", "Tiết kiệm", "Tiết kiệm 7,5%", 5e6, undefined, 7.5, undefined, "Vi"], ["2026-02-03", "Bạc", "Bạc +2 lượng", 4e6, 4.5e6, undefined, "2 lượng", "Vi"]]);
  assert.equal(r.skipped.length, 1);
  const f = base(), t = C.wealth(f).total; [r.rows[0], r.rows[2]].forEach((x, i) => f.assets.push({ id: "g" + i, ...x, buyDate: x.date, openingDate: D, openingTs: T }));
  const u = C.unrealised(f); assert.deepEqual([u.cost, u.value, u.loss, u.gain, u.hieu, u.vi], [14e6, 135e5, 1e6, 5e5, 7e5, 3e5]);
  assert.equal(C.wealth(f).total, t + 135e5); assert.equal(C.monthSummary(f, "2026-01").expense, 0); assert.ok(C.hasAsset(f, r.rows[0])); assert.ok(!C.hasAsset(f, r.rows[1]));
});
test("dán: tiết kiệm có kỳ hạn, tháng đóng quỹ cũ không cộng vào quỹ", () => {
  const r = C.parseAssets("31/08/2026\tTiết kiệm 6%\t10.000.000 đ\t1 đ\tVi\n02/2026\t1,5tr\t2.000.000đ\t3,5tr\n03/2026\t—\t—\t—", 6);
  assert.equal(r.rows[0].end, "2027-02-28"); assert.deepEqual(r.months, [{ month: "2026-02", h: 15e5, v: 2e6 }]);
  const f = base(), w = C.wealth(f); f.fundLogs.push({ id: "o", date: "2026-02-01", person: "Vi", fundId: "", amount: 2e6 });
  assert.deepEqual(C.wealth(f), w); assert.equal(C.paidIn(f, "", "2026-02", "Vi"), 2e6);
});

/* ---------- nối các mục (v3.0.0) ---------- */
test("dự báo: chi lấy từ quỹ không tính hai lần, lương dự kiến chỉ thay phần của người đó", () => {
  const f = base(); f.funds = [{ id: "fund_chung", name: "Quỹ 1", fixHieu: 3e6, fixVi: 3e6, opening: 0 }]; f.budgets = [{ id: "b", person: "Chung", category: "Sinh hoạt", limit: 4e6 }];
  let x = C.forecast(f, "2026-02", now); assert.deepEqual([x.income, x.spend, x.fund, x.covered, x.need, x.left], [45e6, 4e6, 6e6, 4e6, 6e6, 39e6]);
  f.forecasts = [{ id: "1", expectedDate: "2026-02-05", content: "Lương Hiếu", category: "Lương", kind: "Thu nhập dự kiến", amount: 32e6 }, { id: "2", expectedDate: "2026-02-10", content: "Tết", category: "Sinh hoạt", kind: "Chi phát sinh", amount: 9e6 }, { id: "3", expectedDate: "2026-02-10", content: "x", category: "Khác", amount: 1e6, status: "Hủy" }];
  x = C.forecast(f, "2026-02", now); assert.deepEqual([x.income, x.spend, x.covered, x.need], [47e6, 9e6, 6e6, 9e6]);
  f.forecasts[0].content = "Lương hai vợ chồng"; assert.equal(C.forecast(f, "2026-02", now).income, 32e6);
});
test("tổng quan: trung bình chỉ chia tháng có ghi, cộng dồn đúng, mừng cưới không phải thu", () => {
  const f = base(); tx(f, { type: "Thu", amount: 10e6, date: "2026-01-12" }); tx(f, { type: "Chi", amount: -4e6, date: "2026-01-12", category: "Sinh hoạt", scope: "Chung", payer: "Vi" }); tx(f, { type: "Chi", amount: -2e6, date: "2026-03-01", category: "Giải trí" }); tx(f, { type: "Thu", amount: 9e6, date: "2026-03-01", category: "Mừng cưới" });
  const o = C.overview(f, "2026-03", 3); assert.deepEqual([o.active, o.income, o.expense, o.avgExpense, o.months.map(m => m.sum)], [2, 10e6, 6e6, 3e6, [6e6, 6e6, 4e6]]);
  assert.deepEqual(o.people.map(p => [p.own, p.shared]), [[2e6, 0], [0, 4e6]]); assert.equal(C.shiftMonth("2026-01", -1), "2025-12");
});
test("bấm vào số dư: các khoản ra vào cộng với số khai báo bằng số dư; xem trước trùng với kết quả lưu", () => {
  const f = base(); tx(f, { type: "Chi", amount: -1e6, accountId: "bank" }); tx(f, { type: "Chuyển", amount: 2e6, accountId: "bank", toAccountId: "cash" }); log(f, { fundId: "chung", amount: 3e6, accountId: "bank", toAccountId: "cash" });
  f.accounts.forEach(a => assert.equal(a.balance + C.movesOf(f, a).reduce((s, m) => s + m.diff, 0), C.accountBalance(f, a)));
  const t = { id: "new", type: "Chi", amount: -5e5, date: "2026-01-13", accountId: "bank", fundId: "chung", category: "Khác", actor: "Hiếu", scope: "Cá nhân" }, e = C.effects(f, t); f.historyTx.push(t);
  assert.deepEqual(e.map(x => x.value), [C.accountBalance(f, f.accounts[0]), C.fundBalance(f, f.funds[0])]);
  assert.equal(C.defaultPlace(f, "Hiếu"), "bank"); assert.equal(C.defaultPlace(f, "Vi"), "");
});
test("của ai bao nhiêu cộng lại bằng tổng tài sản; khai báo trùng được phát hiện; bán lỗ chia 70/30", () => {
  const f = base(); f.assets.push({ id: "g", type: "Vàng", name: "Nhẫn", owner: "Vi", value: 7e6, cost: 8e6, openingDate: D, openingTs: T });
  assert.equal(C.byOwner(f).reduce((s, o) => s + o.total, 0), C.wealth(f).total); assert.equal(C.twins(f).length, 0);
  f.assets.push({ ...f.assets[1], id: "g2" }); assert.deepEqual(C.twins(f).map(x => x.a.id), ["g2"]);
  Object.assign(f.assets[1], { soldDate: "2026-01-20", soldPrice: 7e6 }); const s = C.sales(f)[0]; assert.deepEqual([s.diff, s.hieu, s.vi], [-1e6, 7e5, 3e5]);
});

test("lịch sử tài sản: mỗi ngày một dòng, chưa đủ khai báo thì không ghi", () => {
  const f = base(); assert.equal(C.recordNet(f, "2026-01-15"), true); assert.equal(C.recordNet(f, "2026-01-15"), false);
  tx(f, { type: "Chi", amount: -1e6, accountId: "bank" }); assert.equal(C.recordNet(f, "2026-01-15"), true); assert.equal(f.netLog.length, 1);
  C.recordNet(f, "2026-01-16"); assert.deepEqual(f.netLog.map(x => x.d), ["2026-01-15", "2026-01-16"]); assert.equal(f.netLog[1].t, C.wealth(f).total);
  assert.equal(C.recordNet({ accounts: [], assets: [], debts: [], funds: [], config: {} }, "2026-01-15"), false);
});

/* ---------- hai quỹ chi tiêu (3.6.0) ---------- */
const two = () => ({ funds: [{ id: "fund_chung", opening: 10e6 }, { id: "fund_rieng", opening: 5e6 }, { id: "fund_dautu", opening: 1e6 }], fundLogs: [], historyTx: [] });
const left = f => f.funds.map(x => C.fundBalance(f, x));
test("cấu hình loại chi: đè lên mặc định, để trống là tự chọn, không đổi khoản đã lưu và phạm vi", () => {
  const f = two(); tx(f, { type: "Chi", amount: -1e6, category: "Mua sắm", fundId: C.fundFor(f, "Mua sắm") });
  const before = left(f); f.catFund = { "Mua sắm": "fund_chung", "Sinh hoạt": "", "Giải trí": "khong_co" };
  assert.deepEqual(["Mua sắm", "Sinh hoạt", "Giải trí", "Nhà ở"].map(c => C.fundFor(f, c)), ["fund_chung", "", "", "fund_chung"]);
  assert.deepEqual(left(f), before); assert.equal(C.scopeFor("Mua sắm"), "Cá nhân"); assert.equal(C.scopeFor("Sinh hoạt"), "Chung");
});
test("ghi, sửa tiền, đổi quỹ, đổi loại, xóa: số dư quỹ luôn bằng đã phân bổ trừ chi", () => {
  const f = two(), t = tx(f, { type: "Chi", amount: -2e6, category: "Sinh hoạt", fundId: "fund_chung" }); assert.deepEqual(left(f), [8e6, 5e6, 1e6]);
  t.amount = -3e6; assert.deepEqual(left(f), [7e6, 5e6, 1e6]);
  t.fundId = "fund_rieng"; assert.deepEqual(left(f), [10e6, 2e6, 1e6]);
  t.type = "Thu"; t.amount = 3e6; t.fundId = ""; assert.deepEqual(left(f), [10e6, 5e6, 1e6]);
  f.historyTx = []; assert.deepEqual(left(f), [10e6, 5e6, 1e6]);
});
test("sửa khoản: đổi danh mục thì quỹ tự đổi theo, quỹ chọn tay và khoản cũ chưa trừ thì giữ nguyên", () => {
  const f = two(), old = o => ({ type: "Chi", category: "Sinh hoạt", fundId: "fund_chung", ...o });
  assert.equal(C.autoFund(f, "Chi", "Mua sắm", old()), "fund_rieng"); assert.equal(C.autoFund(f, "Thu", "Lương", old()), "");
  assert.equal(C.autoFund(f, "Chi", "Mua sắm", old({ fundId: "fund_dautu" })), "fund_dautu");
  assert.equal(C.autoFund(f, "Chi", "Mua sắm", old({ fundId: "" })), ""); assert.equal(C.autoFund(f, "Chi", "Sinh hoạt", old({ fundId: "" })), "");
  assert.equal(C.autoFund(f, "Chi", "Sinh hoạt", old({ type: "Thu", category: "Lương", fundId: "" })), "fund_chung"); assert.equal(C.autoFund(f, "Chi", "Du lịch"), "fund_rieng");
});

test("mục cũ: xóa và khôi phục không đổi tổng; món đã bán không nằm trong phần đã xóa", () => {
  const f = base(); f.accounts.push({ id: "o1", name: "Cũ", balance: 7e6 }); f.debts.push({ id: "o2", party: "Cũ", principal: 9e6, paid: 2e6 }); f.assets.push({ id: "s", type: "Vàng", owner: "Vi", value: 1, archived: true, soldDate: D });
  const w = C.wealth(f); assert.deepEqual(C.oldItems(f).map(o => [o.k, o.x.id, o.v]), [["account", "o1", 7e6], ["debt", "o2", 7e6]]); assert.equal(C.binItems(f).length, 0);
  f.accounts.at(-1).archived = true; f.debts.at(-1).archived = true;
  assert.equal(C.oldItems(f).length, 0); assert.deepEqual(C.binItems(f).map(o => o.x.id), ["o1", "o2"]); assert.deepEqual([C.wealth(f).total, C.wealth(f).debt], [w.total, w.debt]);
});
