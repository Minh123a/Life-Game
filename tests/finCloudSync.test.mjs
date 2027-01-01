// Chạy: node --test tests/finCloudSync.test.mjs · số và tên đều bịa.
import test from "node:test";
import assert from "node:assert/strict";
import { applyRows, fuller, mergeRow, reconcile } from "../js/finance/finCloudSync.js";
const tx = (o = {}) => ({ id: "t", content: "Chợ", amount: -100, category: "Sinh hoạt", ...o }), K = "historyTx/t";
const L = (...a) => a.map(row => ({ col: "historyTx", id: row.id, row })), B = (row, rev = 1) => ({ [`historyTx/${row.id}`]: { rev, row } });
const R = (row, rev = 1, deleted = false) => new Map([[`historyTx/${row.id}`, { col: "historyTx", id: row.id, row, rev, deleted }]]);
const go = (l, b, r) => { const x = reconcile(l, b, r); return { push: x.push.map(p => [p.row.amount, p.rev, p.deleted]), apply: x.apply.map(a => a.row && a.row.amount), ask: x.conflicts.length, base: x.base[K]?.rev }; };
test("không ai sửa: không làm gì; chỉ một bên sửa: đi theo bên đó", () => {
  assert.deepEqual(go(L(tx()), B(tx()), R(tx())), { push: [], apply: [], ask: 0, base: 1 });
  assert.deepEqual(go(L(tx({ amount: -5 })), B(tx()), R(tx())), { push: [[-5, 1, false]], apply: [], ask: 0, base: 1 });
  assert.deepEqual(go(L(tx()), B(tx()), R(tx({ amount: -7 }), 2)), { push: [], apply: [-7], ask: 0, base: 2 });
});
test("cùng sửa: khác ô thì gộp, cùng ô thì hỏi và không gửi gì", () => {
  const x = reconcile(L(tx({ content: "Siêu thị" })), B(tx()), R(tx({ amount: -7 }), 2)); assert.deepEqual([x.push[0].row.content, x.push[0].row.amount, x.push[0].rev], ["Siêu thị", -7, 2]); assert.equal(x.apply[0].row.amount, -7);
  assert.deepEqual(go(L(tx({ amount: -5 })), B(tx()), R(tx({ amount: -7 }), 2)), { push: [], apply: [], ask: 1, base: 1 });
  assert.equal(mergeRow(tx(), tx({ amount: 1 }), tx({ amount: 2 })), null);
});
test("thêm mới, xóa, xóa khi người kia vừa sửa", () => {
  assert.deepEqual(go(L(tx()), {}, new Map()), { push: [[-100, 0, false]], apply: [], ask: 0, base: undefined });
  assert.deepEqual(go([], {}, R(tx())), { push: [], apply: [-100], ask: 0, base: 1 });
  assert.deepEqual(go([], B(tx()), R(tx())), { push: [[-100, 1, true]], apply: [], ask: 0, base: 1 });
  assert.deepEqual(go([], B(tx()), R(tx({ amount: -7 }), 2)), { push: [], apply: [-7], ask: 0, base: 2 });
  assert.deepEqual(go(L(tx()), B(tx()), R(tx(), 2, true)), { push: [], apply: [null], ask: 0, base: undefined });
  assert.equal(go(L(tx({ amount: -5 })), B(tx()), R(tx(), 2, true)).ask, 1);
  assert.deepEqual(go([], {}, R(tx(), 2, true)), { push: [], apply: [], ask: 0, base: undefined });
});
test("tab nhận tin chậm: không lùi về bản cũ", () => {
  assert.deepEqual(go(L(tx({ amount: -9 })), B(tx({ amount: -9 }), 3), R(tx(), 2)), { push: [], apply: [], ask: 0, base: 3 });
});
test("máy bị xóa trắng: dừng lại hỏi", () => {
  const a = Array.from({ length: 12 }, (_, i) => tx({ id: `x${i}` })), base = Object.assign({}, ...a.map(r => B(r))), rem = new Map(a.flatMap(r => [...R(r)]));
  assert.equal(reconcile([], base, rem).big, true); assert.equal(reconcile(L(...a.slice(1)), base, rem).big, false);
});
test("ghi vào dữ liệu: giữ thứ tự, không động dòng khác; bản đủ ô hơn được chọn", () => {
  const f = { historyTx: [tx({ id: "a" }), tx()], config: { incomeHieu: 1, x: 2 } }; applyRows(f, [{ col: "historyTx", id: "t", row: tx({ amount: 3 }) }, { col: "historyTx", id: "b", row: tx({ id: "b" }) }, { col: "historyTx", id: "a", row: null }, { col: "settings", id: "config", row: { incomeHieu: 9 } }]);
  assert.deepEqual(f.historyTx.map(x => [x.id, x.amount]), [["t", 3], ["b", -100]]); assert.deepEqual(f.config, { incomeHieu: 9, x: 2 });
  assert.equal(fuller(tx({ note: "" }), tx({ createdAt: "z" })), "cloud"); assert.equal(fuller(tx({ createdAt: "z" }), tx()), "local"); assert.equal(fuller(tx({ amount: 1 }), tx()), "");
});
