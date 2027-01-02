// OUR CITY: trạng thái và tiến độ. Dữ liệu trong file này là số giả để kiểm thử.
import test from "node:test";
import assert from "node:assert/strict";
import { cityState, setItem } from "../js/city/cityData.js";
import { split, apply } from "../js/life/lifePlan.js";

const T = "2027-01-02";
const fin = o => ({ config: {}, historyTx: [], assets: [], fundLogs: [], funds: [], accounts: [], debts: [], ...o });
const get = (s, id) => s.list.find(b => b.id === id);

test("chưa có dữ liệu: khu 1 xong, khu 3 và 4 quy hoạch, không bịa %", () => {
  const s = cityState(fin({}), undefined, T);
  assert.deepEqual([s.total, s.done, s.active, s.build, s.plan], [13, 2, 5, 2, 4]);
  assert.equal(get(s, "home").doneAt, "2026-11-24"); assert.equal(get(s, "wedding").doneAt, "2026-12-24");
  assert.equal(get(s, "tower").pct, null); assert.equal(get(s, "rent").pct, null); // không tính theo thời gian
  assert.deepEqual([s.progress, s.scored], [100, 2]);
});
test("có mục tiêu thì tính theo tiền, đủ tiền vẫn chờ người bấm xác nhận", () => {
  const f = fin({ funds: [{ id: "fund_dautu", target: 1000, opening: 250 }, { id: "fund_giadinh", target: 100, opening: 150 }] }), state = {};
  setItem(state, "tower", { pct: 90 });
  let s = cityState(f, state.city, T);
  assert.deepEqual([get(s, "tower").pct, get(s, "tower").source], [25, "money"]);
  assert.deepEqual([get(s, "shop").status, get(s, "shop").waiting], ["plan", false]);
  setItem(state, "shop", { on: true }); s = cityState(f, state.city, T);
  assert.deepEqual([get(s, "shop").status, get(s, "shop").pct, get(s, "shop").waiting], ["build", 100, true]);
  setItem(state, "shop", { done: T }); s = cityState(f, state.city, T);
  assert.deepEqual([get(s, "shop").status, get(s, "shop").doneAt, s.done], ["done", T, 3]);
});
test("không có mục tiêu thì nhập tay, giá trị sai bị chặn", () => {
  const state = {};
  setItem(state, "rent", { pct: "140" }); assert.equal(state.city.items[0].pct, 100);
  setItem(state, "rent", { pct: "" }); assert.equal(get(cityState(fin({}), state.city, T), "rent").source, "none");
  setItem(state, "rent", { pct: 40 }); assert.equal(get(cityState(fin({}), state.city, T), "rent").pct, 40);
});
test("đồng bộ hai máy: dòng của Our City đi cùng kho chung", () => {
  const a = { character: {}, modules: {}, city: { items: [{ id: "rent", pct: 40 }] } }, b = { character: {}, modules: {} , city: { items: [] } };
  const rows = split(a, {}, a).filter(r => r.id.startsWith("city/"));
  assert.deepEqual(rows.map(r => r.id), ["city/rent"]);
  apply(b, rows); assert.deepEqual(b.city.items, [{ id: "rent", pct: 40 }]);
});
