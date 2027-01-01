import test from "node:test";
import assert from "node:assert/strict";
import { activity, totals, chest } from "../js/game/expData.js";

test("EXP hoạt động: giới hạn mỗi ngày, bỏ ngày tương lai, chia theo mảng", () => {
  const tx = n => Array.from({ length: n }, () => ({ date: "2027-01-02", actor: "Vi" }));
  const s = { finance: { historyTx: [...tx(5), { date: "2027-02-01", actor: "Vi" }] }, modules: { career: { roadmap: [{ steps: [{ s: 2 }, { s: 0 }] }] }, knowledge: { items: [{ date: "2027-01-01" }], notes: [] } } };
  const t = totals(activity(s, "2027-01-02"));
  assert.deepEqual(t.mods, { finance: 10, career: 20, knowledge: 5 });
  assert.equal(t.total, 35);
  assert.deepEqual(totals(activity({}, "2027-01-02")), { total: 0, mods: {} });
});

test("Rương: đầy theo giờ, tối đa 24 giờ, không hoạt động thì không đầy", () => {
  const now = Date.parse("2027-01-02T12:00:00Z"), ev = [{ mod: "finance", date: "2027-01-02" }, { mod: "knowledge", date: "2027-01-01" }];
  assert.equal(chest(ev, [], now).exp, 12);
  assert.equal(chest(ev, [{ idle: true, at: now - 10 * 36e5 }], now).exp, 5);
  assert.equal(chest(ev, [{ idle: true, at: now }], now).exp, 0);
  assert.equal(chest([], [], now).exp, 0);
});
