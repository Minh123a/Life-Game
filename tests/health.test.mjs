import test from "node:test";
import assert from "node:assert/strict";
import { marks, points, zoneById } from "../js/health/healthData.js";

const rec = (o) => ({ who: "hieu", zone: "knee", side: "", level: 2, date: "2026-01-01", end: "", ...o });

test("vùng hai bên: trái/phải theo người trong hình", () => {
  const knee = zoneById("knee"), shoulder = zoneById("shoulder");
  assert.ok(points(knee, "l")[0].x > 60);      // mặt trước: trái của người nằm bên phải
  assert.ok(points(shoulder, "l")[0].x < 60);  // mặt sau: cùng bên
  assert.equal(points(knee, "").length, 2);
});

test("chỗ đã khỏi vẫn hiện, còn bản ghi chưa khỏi thì là đang đau", () => {
  assert.deepEqual(marks([rec({ side: "l", end: "2026-01-02" })]).map(m => m.active), [false]);
  const m = marks([rec({ side: "l", end: "2026-01-02" }), rec({ side: "l", level: 3 })]);
  assert.equal(m.length, 1); assert.equal(m[0].active, true); assert.equal(m[0].level, 3);
});

test("lọc theo người, bỏ qua vùng không biết", () => {
  const all = [rec({ zone: "sinus" }), rec({ who: "vi", zone: "neck" }), rec({ zone: "x" })];
  assert.deepEqual(marks(all, "vi").map(m => m.zone), ["neck"]);
  assert.equal(marks(all).length, 2);
});
