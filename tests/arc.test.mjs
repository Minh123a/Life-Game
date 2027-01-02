import test from "node:test";
import assert from "node:assert/strict";
import { nextTet } from "../js/ui/arc.js";

test("đếm ngược Tết Âm lịch", () => {
  assert.deepEqual(nextTet(new Date(2027, 0, 2, 23, 0)), { date: "2027-02-06", name: "Đinh Mùi", days: 35 });
  assert.equal(nextTet(new Date(2027, 1, 6)).days, 0);
  assert.equal(nextTet(new Date(2027, 1, 7)).name, "Mậu Thân");
});
