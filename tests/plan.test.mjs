import test from "node:test";
import assert from "node:assert/strict";
import * as C from "../js/career/planCalc.js";

test("lịch âm đúng các mốc đã biết", () => {
  for (const d of ["2026-02-17", "2027-02-06", "2028-01-26", "2029-02-13"]) assert.deepEqual([C.lunar(d).day, C.lunar(d).month], [1, 1], d);
  assert.deepEqual(C.lunar("2025-07-25"), { day: 1, month: 6, year: 2025, leap: true });
  assert.deepEqual([C.lunar("2026-09-25").day, C.lunar("2026-09-25").month], [15, 8]);
});
test("việc lặp và việc quá hạn", () => {
  const t = [{ id: "a", date: "2027-01-04", repeat: [0] }, { id: "b", date: "2027-01-01", done: {} }];
  assert.equal(C.weekday("2027-01-04"), 0);
  assert.equal(C.tasksOn(t, "2027-01-11").length, 1);
  assert.equal(C.tasksOn(t, "2026-12-28").length, 0);
  assert.deepEqual(C.missed(t, "2027-01-02").map(x => x.id), ["b"]);
});
