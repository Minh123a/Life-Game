// Chạy: node --test tests/finCloudPlan.test.mjs · dữ liệu trong file này là số thử.
import test from "node:test";
import assert from "node:assert/strict";
import * as P from "../js/finance/finCloudPlan.js";
import { ensureOpening } from "../js/finance/finCalc.js";
const T = "2026-01-10T08:00:00.000Z", D = "2026-01-10";
const base = () => {
  const f = { config: { incomeHieu: 1 }, plan: { checklist: [] }, budgets: [], forecasts: [], wishlist: [], sync: { pending: [] },
    accounts: [{ id: "bank", name: "Ngân hàng", type: "bank", owner: "Hiếu", balance: 50e6, openingDate: D, openingTs: T }, { id: "old", name: "Cũ", type: "cash", balance: 7e6 }],
    assets: [{ id: "v", name: "Vàng", type: "Vàng", owner: "Chung", value: 9e6, openingDate: D, openingTs: T }],
    debts: [{ id: "d1", party: "A", owner: "Vi", opening: 20e6, openingDate: D, openingTs: T }],
    funds: [{ id: "fund_chung", name: "Quỹ 1", opening: 0 }],
    fundLogs: [{ id: "l1", date: "2026-01-11", person: "Hiếu", fundId: "fund_chung", amount: 5e6 }],
    historyTx: [{ id: "t1", date: "2026-01-12", actor: "Hiếu", type: "Chi", amount: -1e6, content: "Ăn", category: "Sinh hoạt", fundId: "fund_chung", accountId: "bank", createdAt: "2026-01-12T01:00:00.000Z" }] };
  ensureOpening(f); return f;
};
const copy = x => JSON.parse(JSON.stringify(x));
const up = f => P.split(f).rows; // giả làm cloud đã nhận dữ liệu của f

test("cloud trống: đưa lên rồi dựng lại, mọi con số khớp, bản gốc không đổi", () => {
  const f = base(), raw = JSON.stringify(f), p = P.compare(f, []), r = P.resolve(p);
  assert.equal(r.write.length, r.rows.length); assert.deepEqual(p.held.map(x => x.id), ["old"]);
  assert.ok(!r.write.some(x => x.id === "old"));
  assert.deepEqual(P.diffTotals(P.totals(f), P.totals(P.build(f, r.rows, p.held))), []); assert.equal(JSON.stringify(f), raw);
});
test("chạy lại lần hai: không ghi thêm dòng nào", () => {
  const f = base(), r = P.resolve(P.compare(f, up(f))); assert.equal(r.write.length, 0);
});
test("hai bản khác nhau: bắt buộc chọn, không tự ghi đè", () => {
  const f = base(), g = base(); g.accounts[0].balance = 60e6;
  const p = P.compare(f, up(g)); assert.equal(p.conflict.length, 1); assert.throws(() => P.resolve(p), /chưa chọn/);
  const bal = c => P.build(f, P.resolve(p, { "accounts/bank": c }).rows).accounts[0].balance;
  assert.equal(bal("cloud"), 60e6); assert.equal(bal("local"), 50e6);
});
test("dòng nghi trùng khác mã: gộp thì mã liên kết đổi theo, giữ cả hai thì đủ hai dòng", () => {
  const f = base(), g = base(); g.accounts[0].id = "bank2"; g.historyTx = []; g.fundLogs = [];
  const p = P.compare(f, up(g)); assert.deepEqual(p.twin.map(x => x.id), ["bank"]);
  const one = P.build(f, P.resolve(p, { "accounts/bank": "one" }).rows, p.held);
  assert.equal(one.historyTx[0].accountId, "bank2"); assert.equal(P.totals(one).total, P.totals(f).total);
  assert.equal(P.build(f, P.resolve(p, { "accounts/bank": "both" }).rows).accounts.length, 2);
});
test("hai khoản giống hệt trên một máy không bị gộp", () => {
  const f = base(); f.historyTx.push({ ...f.historyTx[0], id: "t2" });
  const p = P.compare(f, []); assert.equal(p.twin.length, 0); assert.equal(P.build(f, P.resolve(p).rows).historyTx.length, 2);
});
test("dòng máy kia đã xóa: hỏi, không tự đưa lên lại", () => {
  const f = base(), c = up(f).map(x => (x.id === "t1" ? { ...x, deleted: true } : x)), p = P.compare(f, c);
  assert.equal(p.gone.length, 1); assert.throws(() => P.resolve(p));
  assert.equal(P.build(f, P.resolve(p, { "historyTx/t1": "drop" }).rows).historyTx.length, 0);
});
test("dòng thiếu mã thì dừng; danh sách bản cũ được báo ra", () => {
  const f = base(); f.plans = [1, 2]; f.historyTx.push({ date: D });
  const p = P.compare(f, []); assert.deepEqual(p.left, [{ list: "plans", count: 2 }]); assert.throws(() => P.resolve(p), /thiếu mã/);
});
test("lệch số thì diffTotals chỉ ra chỗ lệch", () => {
  const f = base(), g = copy(f); g.assets[0].value += 1; assert.ok(P.diffTotals(P.totals(f), P.totals(g)).some(x => x.at === "assets.v"));
});

test("cấu hình loại chi trừ quỹ nào đi theo lên cloud và về lại", () => {
  const f = base(); f.catFund = { "Di chuyển": "" };
  assert.deepEqual(P.build(base(), up(f)).catFund, { "Di chuyển": "" });
});

test("máy trắng tải về: quỹ đúng số thứ tự, khoản mới nhất nằm trên", () => {
  const R = (col, row) => ({ col, id: row.id, row }), g = P.build({ funds: [], historyTx: [] }, [R("funds", { id: "fund_muncuoi" }), R("funds", { id: "pjx" }), R("funds", { id: "fund_chung" }), R("historyTx", { id: "a", date: "2026-01-01" }), R("historyTx", { id: "b", date: "2026-02-01" })]);
  assert.deepEqual(g.funds.map(x => x.id), ["fund_chung", "fund_muncuoi", "pjx"]); assert.deepEqual(g.historyTx.map(x => x.id), ["b", "a"]);
});
