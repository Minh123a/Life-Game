// Chạy: node --test tests/merge.test.mjs · gộp dữ liệu của hai tab cùng mở, số liệu bịa.
import test from "node:test";
import assert from "node:assert/strict";
import { merge3 } from "../js/utils/merge.js";
const B = { finance: { debts: [{ id: "a", v: 1, note: "" }, { id: "b", v: 2 }], sync: { pending: [{ sheet: "HISTORY", id: "1", at: "x" }] }, tags: ["x"] }, nav: "finance" };
const copy = () => JSON.parse(JSON.stringify(B));
test("mỗi tab thêm một dòng thì giữ cả hai", () => {
  const m = copy(), t = copy(); m.finance.debts.push({ id: "m" }); t.finance.debts.push({ id: "t" });
  assert.deepEqual(merge3(B, m, t).finance.debts.map(x => x.id).sort(), ["a", "b", "m", "t"]);
});
test("sửa ở hai tab: khác ô thì giữ cả hai, cùng ô thì theo tab này", () => {
  const m = copy(), t = copy(); m.finance.debts[0].v = 5; t.finance.debts[0].v = 9; t.finance.debts[0].note = "n"; t.finance.debts[1].v = 7;
  assert.deepEqual(merge3(B, m, t).finance.debts, [{ id: "a", v: 5, note: "n" }, { id: "b", v: 7 }]);
});
test("xóa ở một tab thì xóa hẳn; xóa ở tab này nhưng tab kia vừa sửa thì giữ", () => {
  const m = copy(), t = copy(); m.finance.debts.shift(); t.finance.sync.pending = []; m.finance.tags.push("y"); t.finance.tags.push("z");
  let r = merge3(B, m, t); assert.deepEqual(r.finance.debts.map(x => x.id), ["b"]); assert.deepEqual(r.finance.sync.pending, []); assert.deepEqual(r.finance.tags.sort(), ["x", "y", "z"]);
  t.finance.debts[0].v = 8; r = merge3(B, m, t); assert.equal(r.finance.debts.find(x => x.id === "a").v, 8);
});
