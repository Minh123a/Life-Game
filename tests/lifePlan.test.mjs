import test from "node:test";
import assert from "node:assert/strict";
import { ensureIds, split, plan, apply } from "../js/life/lifePlan.js";

const fresh = () => ({ character: { name: "Minh", totalExp: 0, skills: [], equipment: [] }, modules: { health: { exp: 0, quests: [], notes: [], links: [] } }, history: [], relationships: { people: [] }, goalsPlanner: { tasks: [] }, experience: { entries: [] } });
// Kho giả: ghi các dòng plan muốn gửi.
const sync = (state, meta, remote) => {
  ensureIds(state);
  const r = plan(split(state, meta.base, fresh()), meta.base, remote);
  apply(state, r.apply); meta.base = r.base;
  r.push.forEach(x => { remote.set(x.key, { col: "life", id: x.id, row: x.row, rev: x.rev + 1, deleted: !!x.deleted }); if (x.deleted) delete meta.base[x.key]; else meta.base[x.key] = { rev: x.rev + 1, row: x.row }; });
  return r;
};
const dev = () => [fresh(), { base: {} }];

test("hai máy gộp dữ liệu, không nhân đôi, xóa lan đúng", () => {
  const remote = new Map(), [a, ma] = dev(), [b, mb] = dev();
  a.modules.health.quests.push({ title: "Chạy", exp: 10, done: false });
  b.modules.health.quests.push({ title: "Chạy", exp: 10, done: false }, { title: "Bơi", exp: 10, done: false });
  sync(a, ma, remote); sync(b, mb, remote); sync(a, ma, remote);
  assert.deepEqual(a.modules.health.quests.map(q => q.title).sort(), ["Bơi", "Chạy"]);
  assert.equal(b.modules.health.quests.length, 2);
  a.modules.health.quests = a.modules.health.quests.filter(q => q.title !== "Bơi");
  sync(a, ma, remote); sync(b, mb, remote);
  assert.deepEqual(b.modules.health.quests.map(q => q.title), ["Chạy"]);
});
test("máy trống không đè hồ sơ, EXP hai bên cộng lại", () => {
  const remote = new Map(), [a, ma] = dev(), [b, mb] = dev();
  b.character.name = "Vi"; sync(a, ma, remote); sync(b, mb, remote); sync(a, ma, remote);
  assert.equal(a.character.name, "Vi");
  a.character.totalExp = 10; sync(a, ma, remote); sync(b, mb, remote);
  a.character.totalExp += 20; b.character.totalExp += 5; sync(a, ma, remote); sync(b, mb, remote); sync(a, ma, remote);
  assert.equal(a.character.totalExp, 35); assert.equal(b.character.totalExp, 35);
});
test("cùng sửa một ô: giữ bản trên kho, cất bản của máy", () => {
  const remote = new Map(), [a, ma] = dev(), [b, mb] = dev();
  a.relationships.people.push({ id: "p1", name: "An" }); sync(a, ma, remote); sync(b, mb, remote);
  a.relationships.people[0].name = "An A"; b.relationships.people[0].name = "An B";
  sync(a, ma, remote); const r = sync(b, mb, remote);
  assert.equal(b.relationships.people[0].name, "An A"); assert.equal(r.lost[0].local.name, "An B");
});
test("Reset một máy không xóa dữ liệu trên kho", () => {
  const remote = new Map(), [a, ma] = dev();
  for (let i = 0; i < 12; i++) a.history.push({ date: "2027-01-01", text: "t" + i, exp: 1 });
  sync(a, ma, remote);
  a.history = []; const r = sync(a, ma, remote);
  assert.equal(r.restored, 12); assert.equal(a.history.length, 12);
});
