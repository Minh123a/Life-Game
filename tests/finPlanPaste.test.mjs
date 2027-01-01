// Chạy: node --test tests/finPlanPaste.test.mjs · số và tên đều bịa.
import test from "node:test";
import assert from "node:assert/strict";
import { applyPlan, isPlanTable, parsePlan } from "../js/finance/finPlanPaste.js";
import { isBoard } from "../js/finance/finBoardData.js";
import { forecast, fundBalance, unassigned } from "../js/finance/finCalc.js";
const today = "2030-01-03";
const base = () => ({ accounts: [], assets: [], debts: [], config: { incomeHieu: 9e6, incomeVi: 9e6 }, historyTx: [], fundLogs: [], forecasts: [], budgets: [{ id: "b", person: "Chung", category: "Nhà ở", limit: 7e6 }],
  funds: [["fund_chung", "Quỹ 1 – Chi tiêu chung", 2e6], ["fund_rieng", "Quỹ 2 – Chi tiêu riêng", 1e6], ["fund_trano", "Quỹ 3 – Trả nợ", 1e6]].map(([id, name, v]) => ({ id, name, fixHieu: v, fixVi: v, opening: 0 })) });
const text = ["Tháng 1\t\t\t\t\tTháng 2\t\t\t", "Luong tháng 1\t\tThu\t12.000.000 đ\t\tLuong tháng 1\t\tThu\t21.000.000 đ", "Quỹ 1 – Chi tiêu chung\t\tSinh hoạt\t-3.000.000 đ\t\tQuỹ 1 – Chi tiêu chung\t\tSinh hoạt\t-3.000.000 đ", "Quỹ 2 – Chi tiêu riêng\t\tMua sám\t-1.000.000 đ\t\tQuỹ 2\t\tMua sám\t-2.000.000 đ",
  "Quỹ 3 – Trả nợ (Gửi tiết kiệm)\t\tQuỹ\t-4.000.000 đ\t\tQuỹ 3 – Trả nợ\t\tQuỹ\t-7.000.000 đ", "Quà A\t\tGia đình\t-1.000.000 đ\t\tQuà B\t\tGia đình\t-4.000.000 đ", "Cửa\t\tNhà ỏ\t-3.000.000 đ\t\tSắm\t\tNhà ỏ\t-5.000.000 đ", "\t\t\t0 đ\t\t\t\t\t0 đ"].join("\n");
let k = 0; const uid = p => `${p}-${++k}`, go = (f, mode = {}) => applyPlan(f, parsePlan(f, text, today), mode, uid);
const row = x => [x.income, x.need, x.left];
test("bảng hai tháng: Thu, Chi, Còn lại khớp; khoản ngoài quỹ cộng riêng; số dư quỹ không đổi", () => {
  const f = base(); assert.ok(isPlanTable(text)); assert.ok(!isBoard(text)); assert.ok(!isPlanTable("01/02/2030\tVàng\t1.000.000 đ"));
  assert.equal(go(f).length, 12); assert.deepEqual(row(forecast(f, "2030-01", today)), [12e6, 12e6, 0]); assert.deepEqual(row(forecast(f, "2030-02", today)), [21e6, 21e6, 0]);
  assert.equal(forecast(f, "2030-03", today).own, false); assert.equal(fundBalance(f, f.funds[0]), 0); assert.equal(f.forecasts[0].category, "Lương"); assert.equal(f.forecasts.at(-1).category, "Nhà ở"); assert.equal(f.forecasts.at(-1).expectedDate, "2030-02-28");
});
test("dán lại không thêm gì; khoản đã hủy được mở lại; đổi số tiền thì sửa đúng dòng đó", () => {
  const f = base(); go(f); assert.equal(go(f).length, 0); assert.equal(f.forecasts.length, 12);
  f.forecasts[0].status = "Hủy"; f.forecasts[1].amount = 5; assert.equal(go(f).length, 2); assert.equal(f.forecasts.length, 12); assert.equal(forecast(f, "2030-01", today).left, 0);
});
test("khoản đang có: giữ thì cộng thêm, thay thì chuyển sang Hủy; khoản đã trả không đổi", () => {
  const mk = () => { const f = base(); f.forecasts = [{ id: "o1", expectedDate: "2030-01-10", content: "Việc cũ", category: "Du lịch", kind: "Chi phát sinh", amount: 2e6, status: "Chưa thanh toán" }, { id: "o2", expectedDate: "2030-01-10", content: "Cửa", category: "Nhà ở", kind: "Chi phát sinh", amount: 3e6, status: "Đã thanh toán", historyId: "t" }]; return f; };
  let f = mk(); go(f); assert.equal(forecast(f, "2030-01", today).left, -1e6, "1 triệu đã có trong Quỹ 2, thiếu 1 triệu");
  f = mk(); go(f, { "2030-01": "replace", "2030-02": "skip" }); assert.equal(forecast(f, "2030-01", today).left, 0); assert.equal(f.forecasts.length, 7); assert.equal(f.forecasts[0].status, "Hủy"); assert.equal(f.forecasts[1].status, "Đã thanh toán");
});
test("khoản lấy từ quỹ đã đóng chỉ tính một lần, khoản ngoài quỹ không bị báo quên trừ quỹ", () => {
  const f = base(); go(f); f.forecasts.push({ id: "e", expectedDate: "2030-01-10", content: "Điện", category: "Sinh hoạt", kind: "Chi cố định", amount: 1e6, status: "Chưa thanh toán", note: "" });
  const x = forecast(f, "2030-01", today); assert.deepEqual([x.covered, x.left], [1e6, 0]);
  f.historyTx = [{ id: "1", date: today, type: "Chi", category: "Nhà ở", amount: -1, note: "[ngoài quỹ]" }, { id: "2", date: today, type: "Chi", category: "Nhà ở", amount: -1, note: "" }]; assert.deepEqual(unassigned(f).map(r => r.t.id), ["2"]);
});
test("tháng không ghi năm lấy năm gần nhất", () => assert.equal(parsePlan(base(), text, "2029-12-20").months[0].ym, "2030-01"));
