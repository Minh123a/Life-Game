// Chạy: node --test tests/finBoard.test.mjs · số và tên đều bịa.
import test from "node:test";
import assert from "node:assert/strict";
import { debtBoard, isBoard, monthRow, parseBoard, saveRow } from "../js/finance/finBoardData.js";
import { depositNote } from "../js/finance/finCalc.js";
const T = "2030-01-01T00:00:00Z", D = "2030-01-01";
const base = () => ({ accounts: [], assets: [], budgets: [], forecasts: [], config: {}, fundLogs: [], historyTx: [], debts: [], funds: [["fund_chung", "Quỹ 1 – Sinh hoạt"], ["fund_rieng", "Quỹ 2 – Cá nhân"], ["fund_trano", "Quỹ 3 – Trả nợ"], ["fund_dautu", "Quỹ 4 – Đầu tư"], ["fund_muncuoi", "Quỹ 10 – Mừng cưới"]].map(([id, name]) => ({ id, name, opening: 0 })) });
const text = ["1. Hàng tháng", "Tháng 1\t\tHiếu đóng\tVi đóng\tTổng\tĐã chi\tCòn lại", "Quỹ 1 – Chi tiêu chung\t\t2.000.000 đ\t1.000.000 đ\t3.000.000 đ\t\t", "Quỹ 2 – Chi tiêu riêng\t\t\t500.000 đ\t500.000 đ", "", "2. Đầu tư\t\tTổng Hiếu\t12.000.000 đ\tTổng Vi\t6.000.000 đ",
  "Tháng 1\t\tHiếu đóng\tVi đóng\tLãi\t6 tháng\t1 tháng\tNgày đóng", "Quỹ 3 – Trả nợ\t\t12.000.000 đ\t\t8,5%\t510.000 đ\t1 đ\t05/01/2030", "Quỹ 4 – Đầu tư\t\t\t6.000.000 đ\t8,5%\t255.000 đ\t1 đ\t05/01/2030", "Quỹ 5 – Tiết kiệm\t\t",
  "3. Nọ\t\tĐã tiết kiệm\t1 / 2 đ\t\tThanh %", "\t\tĐã tiết kiệm\tTiền nọ\tNgày trả", "No 1 - Bác Tám\t\t12.000.000 đ\t20.000.000 đ\t01/07/2030", "No 2 - Cô Ba\t\t\t5.000.000 đ\t01/02/2030", "No 3 - Mùng cuói\t\t\t9.000.000 đ\t01/12/2030", "5. Mục tiêu", "Quỹ 6 – Sinh con"].join("\n");
test("đọc bảng: đúng quỹ, người, tiền, ngày, lãi suất; không lấy cột tổng và cột lãi", () => {
  const r = parseBoard(base(), text, "2031"); assert.ok(isBoard(text)); assert.ok(!isBoard("01/02/2030\tVàng\t1.000.000 đ"));
  assert.deepEqual(r.pays.map(o => [o.x.id, o.person, o.v, o.date, o.has]), [["fund_chung", "Hiếu", 2e6, "2030-01-01", false], ["fund_chung", "Vi", 1e6, "2030-01-01", false], ["fund_rieng", "Vi", 5e5, "2030-01-01", false]]);
  assert.deepEqual(r.deps.map(o => [o.x.id, o.person, o.v, o.date, o.rate, o.end]), [["fund_trano", "Hiếu", 12e6, "2030-01-05", 8.5, "2030-07-05"], ["fund_dautu", "Vi", 6e6, "2030-01-05", 8.5, "2030-07-05"]]);
  assert.deepEqual(r.debts.map(o => [o.name, o.v, o.due, o.has, o.warn]), [["Bác Tám", 20e6, "2030-07-01", false, false], ["Cô Ba", 5e6, "2030-02-01", false, false]]);
  assert.deepEqual([r.gift.v, r.gift.due, r.gift.now], [9e6, "2030-12-01", 0]); assert.deepEqual(r.skipped, []);
});
test("dán lại lần hai: mọi dòng đều báo đã có; đóng tay cùng tháng thì cảnh báo trùng", () => {
  const f = base(), r = parseBoard(f, text, "2030");
  r.pays.forEach((o, i) => f.fundLogs.push({ id: "p" + i, date: o.date, person: o.person, fundId: o.x.id, amount: o.v, note: "" }));
  r.deps.forEach((o, i) => f.fundLogs.push({ id: "d" + i, date: o.date, person: o.person, fundId: o.x.id, amount: o.v, note: depositNote({ p: o.v, r: o.rate, e: o.end }) }));
  r.debts.forEach((o, i) => f.debts.push({ id: "n" + i, party: o.name, owner: "Chung", opening: o.v, due: o.due, openingDate: D, openingTs: T }));
  const again = parseBoard(f, text, "2030"); assert.ok([...again.pays, ...again.deps, ...again.debts].every(o => o.has));
  const g = base(); g.fundLogs.push({ id: "x", date: "2030-01-03", person: "Hiếu", fundId: "fund_trano", amount: 12e6, note: "" }); assert.deepEqual([parseBoard(g, text, "2030").deps[0].has, parseBoard(g, text, "2030").deps[0].warn], [false, true]);
  const s = saveRow(f, f.funds[2], "2030-01"); assert.deepEqual([s.h, s.six, s.one, s.date], [12e6, 510000, 85000, "2030-01-05"]);
  const b = debtBoard(f); assert.deepEqual([b.total, b.saved, b.pct, b.rows.map(x => x.saved)], [25e6, 12e6, 48, [12e6, 0]]);
});
test("hằng tháng: còn lại = đóng trong tháng trừ chi trong tháng; tiết kiệm không vượt số nợ", () => {
  const f = base(); f.fundLogs.push({ id: "a", date: "2030-01-01", person: "Hiếu", fundId: "fund_chung", amount: 3e6 }, { id: "b", date: "2030-02-01", person: "Vi", fundId: "fund_chung", amount: 9e6 }, { id: "c", date: "2030-01-01", person: "Vi", fundId: "fund_trano", amount: 30e6 });
  f.historyTx.push({ id: "t", date: "2030-01-09", type: "Chi", amount: -1e6, category: "Sinh hoạt", fundId: "fund_chung" }); const r = monthRow(f, f.funds[0], "2030-01"); assert.deepEqual([r.paid, r.spent, r.left], [3e6, 1e6, 2e6]);
  f.debts.push({ id: "d", party: "A", owner: "Vi", opening: 10e6, openingDate: D, openingTs: T }); assert.deepEqual([debtBoard(f).saved, debtBoard(f).pct], [10e6, 100]);
});
