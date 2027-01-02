import test from "node:test";
import assert from "node:assert/strict";
import { statsOf, daysToBirthday, RPG_PAGES } from "../js/ui/rpgStats.js";
import { bodyOf } from "../js/health/healthData.js";
import { stepPct } from "../js/knowledge/knData.js";

test("dữ liệu trống không lỗi", () => { RPG_PAGES.forEach(id => assert.equal(statsOf(id, { modules: {} }).length, 4)); });
test("sinh nhật: hôm nay, qua năm, chưa có ngày", () => {
  assert.equal(daysToBirthday("1990-01-02", "2027-01-02"), 0);
  assert.equal(daysToBirthday("1990-01-01", "2027-01-02"), 364);
  assert.equal(daysToBirthday("", "2027-01-02"), null);
});
test("cân nặng lấy lần mới nhất và chênh lệch", () => {
  const b = bodyOf([{ who: "vi", date: "2027-01-01", weight: 50, sleep: 0 }, { who: "vi", date: "2027-01-02", weight: 50.4, sleep: 7 }], "vi");
  assert.deepEqual([b.weight, b.delta, b.sleep], [50.4, 0.4, 7]);
});
test("phần trăm khóa học nằm trong 0-100", () => { assert.equal(stepPct(95, 10), 100); assert.equal(stepPct(0, -10), 0); });
