import test from "node:test";
import assert from "node:assert/strict";
import { todayData } from "../js/home/todayData.js";

test("Hôm nay: việc đến hạn, chỗ đau, bước nghề, sinh nhật", () => {
  const d = todayData({
    finance: { historyTx: [] },
    goalsPlanner: { tasks: [{ title: "cũ", date: "2026-12-30" }, { title: "xa", date: "2027-02-01" }, { title: "gần", deadline: "2027-01-05" }, { title: "xong", date: "2027-01-02", done: true }] },
    modules: { health: { pains: [{ who: "vi", zone: "neck", end: "" }, { who: "hieu", zone: "knee", end: "2027-01-01" }] }, career: { roadmap: [{ group: "main", t: "Shopdrawing", s: 0, steps: [{ t: "ISO", s: 2 }, { t: "DCE", s: 0 }] }] } },
    relationships: { people: [{ name: "An", birth: "1990-01-10" }, { name: "Bé", birth: "1990-12-01" }] },
  }, "2027-01-02");
  assert.deepEqual(d.tasks.map(t => t.title), ["cũ", "gần"]); assert.equal(d.overdue, 1);
  assert.deepEqual(d.pains, [{ who: "Vi", zone: "Gáy" }]);
  assert.equal(d.career.next, "DCE");
  assert.deepEqual(d.birthdays.map(b => [b.name, b.left]), [["An", 8]]);
});
