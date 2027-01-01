// Chạy: node --test tests/dayOf.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { dayOf } from "../js/finance/finCalc.js";
test("ngày từ Google Sheet: dạng ISO đổi về ngày Việt Nam, dạng khác giữ nguyên", () => {
  assert.deepEqual(["2026-12-31T17:00:00.000Z", "2027-01-31T17:00:00.000Z", "2027-01-01", "2027-01", "", undefined].map(dayOf), ["2027-01-01", "2027-02-01", "2027-01-01", "2027-01", "", ""]);
});
