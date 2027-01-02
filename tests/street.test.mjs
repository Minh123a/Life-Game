// Số liệu và ánh sáng của khu phố trên Dashboard. Dữ liệu trong file này là số giả để kiểm thử.
import test from "node:test";
import assert from "node:assert/strict";
import { streetData, workOf, savingOf, metalOf } from "../js/street/streetData.js";
import { kindOf } from "../js/finance/finCalc.js";
import { skyLight } from "../js/street/skyLight.js";

const T = "2026-12-20", pay = (id, actor, date, amount, category = "Lương") => ({ id, actor, date, amount, category, type: "Thu" });
const fin = o => ({ config: {}, historyTx: [], assets: [], fundLogs: [], funds: [], accounts: [], debts: [], ...o });

test("tiền công: chỉ Lương và Thưởng, chia 26 ngày công, không lẫn lãi và tiền mừng", () => {
  const f = fin({ historyTx: [pay("1", "Hiếu", "2026-12-05", 2500000), pay("2", "Hiếu", "2026-12-10", 100000, "Thưởng"), pay("3", "Hiếu", "2026-12-11", 777, "Lãi"), pay("4", "Hiếu", "2026-12-11", 888, "Mừng cưới"), pay("5", "Vi", "2026-12-05", 5200000)] });
  const d = streetData(f, T);
  assert.equal(d.hieu.month, 2600000); assert.equal(d.hieu.day, 100000); assert.equal(d.vi.day, 200000);
  assert.deepEqual([d.work.has, d.work.day, d.work.month], [true, 300000, 7800000]);
});
test("tháng này chưa có lương thì lấy tháng gần nhất, quá 3 tháng thì dùng mức tham chiếu, không có gì thì để trống", () => {
  const f = fin({ historyTx: [pay("1", "Vi", "2026-11-05", 2600000), pay("2", "Vi", "2026-12-02", 50000, "Thưởng"), pay("3", "Hiếu", "2026-08-05", 9000000)], config: { incomeHieu: 2600000 } });
  assert.deepEqual([workOf(f, "Vi", T).ym, workOf(f, "Vi", T).day], ["2026-11", 100000]);
  assert.deepEqual([workOf(f, "Hiếu", T).src, workOf(f, "Hiếu", T).day], ["ref", 100000]);
  assert.equal(workOf(fin({ config: { incomeHieu: 30e6, incomeVi: 15e6 } }), "Hiếu", T).src, ""); // số ghi sẵn của bản cũ
  assert.equal(workOf(fin({}), "Vi", T).src, ""); assert.equal(streetData(fin({}), T).work.has, false);
});
test("tiết kiệm: bỏ khoản đã đáo hạn, đã rút, chưa gửi", () => {
  const a = (id, startDate, maturityDate, o = {}) => ({ id, type: "Tiết kiệm", owner: "Vi", openingPrincipal: 36500000, rate: 10, startDate, maturityDate, ...o });
  const s = savingOf(fin({ assets: [a("1", "2026-10-01", "2027-04-01"), a("2", "2026-05-01", "2026-11-01"), a("3", "2026-10-01", "", { archived: true }), a("4", "2027-01-01", "")] }), T);
  assert.deepEqual([s.count, s.due, s.day, s.month, s.principal], [1, 1, 10000, 304167, 73000000]);
  // 1/10 đến 20/12 là 80 ngày; khoản đã đáo hạn dừng ở 184 ngày; khoản đã rút và chưa gửi không tính
  assert.equal(s.sofar, 80 * 10000 + 184 * 10000);
  assert.equal(savingOf(fin({ assets: [a("1", T, "2027-06-20")] }), T).sofar, 0);
});
test("vàng bạc: lời lỗ tạm tính, chưa ghi giá mua thì không đoán", () => {
  const f = fin({ assets: [{ id: "1", type: "Vàng", owner: "Hiếu", value: 9, cost: 10 }, { id: "2", type: "Vàng", owner: "Vi", value: 5 }, { id: "3", type: "Bạc", owner: "Vi", value: 7 }] });
  const g = metalOf(f, "Vàng"); assert.deepEqual([g.diff, g.value, g.noCost], [-1, 14, 1]);
  assert.equal(metalOf(f, "Bạc").diff, null); assert.equal(metalOf(fin({}), "Bạc").has, false);
  assert.equal(streetData(f, T).work.has, false);
});
test("món tên Bạc lưu nhầm loại Vàng vẫn tính vào bạc, không cộng vào vàng", () => {
  const f = fin({ assets: [{ id: "1", type: "Vàng", name: "Vàng 2 chỉ", owner: "Hiếu", value: 9, cost: 10 }, { id: "2", type: "Vàng", name: "Bạc 10 lượng", owner: "Vi", value: 5, cost: 8 }, { id: "3", type: "Vàng", name: "Nhẫn cưới", owner: "Vi", value: 4, cost: 4 }] });
  assert.deepEqual([metalOf(f, "Vàng").value, metalOf(f, "Vàng").diff], [13, -1]); assert.deepEqual([metalOf(f, "Bạc").value, metalOf(f, "Bạc").diff], [5, -3]);
  assert.equal(kindOf({ type: "Khác", name: "Khay bạc" }), "Khác");
});
test("ánh sáng: mọi phút trong ngày và mọi thời tiết đều ra số hợp lệ", () => {
  for (const kind of ["clear", "cloud", "rain"]) for (let m = 0; m < 1440; m += 7) { const s = skyLight(m, { kind, sunrise: 385, sunset: 1040 });
    for (const k of ["top", "mid", "hor", "sun", "amb"]) assert.match(s[k], /^#[0-9a-f]{6}$/); for (const k of ["sunI", "ambI", "dark", "e", "moon"]) assert.ok(Number.isFinite(s[k]), k + m); }
  assert.ok(skyLight(0, null).dark > .9); assert.equal(skyLight(720, null).dark, 0);
});
test("tháng đang xem: thu, chi, còn lại; Quỹ 1 và Quỹ 2 đọc từ quỹ; cho thuê không có số tiền", () => {
  const f = fin({ historyTx: [pay("1", "Hiếu", "2026-12-05", 5000), { id: "2", date: "2026-12-06", type: "Chi", category: "Mua sắm", actor: "Vi", amount: 1200 }], funds: [{ id: "fund_chung", name: "Quỹ 1" }, { id: "fund_rieng", name: "Quỹ 2", archived: true }], fundLogs: [{ id: "l", fundId: "fund_chung", person: "Vi", date: "2026-12-02", amount: 700 }] });
  const d = streetData(f, T); assert.deepEqual(d.total, { ym: "2026-12", income: 5000, expense: 1200, left: 3800 });
  assert.deepEqual([d.f1.has, d.f1.paid, d.f1.balance, d.f2.has], [true, 700, 700, false]); assert.deepEqual([d.rent.from, Object.keys(d.rent).sort()], ["2027-03", ["from", "left", "percent", "progress", "start"]]);
  // tiến độ xây chỉ theo ngày: 1/12 là 0, 1/3 là xong
  assert.deepEqual(["2026-11-01", "2026-12-01", "2027-03-01", "2027-05-01"].map(x => streetData(f, x).rent.progress), [0, 0, 1, 1]);
});
