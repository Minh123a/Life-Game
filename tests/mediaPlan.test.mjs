import test from "node:test";
import assert from "node:assert/strict";
import { PART, VIDEO_MAX, partCount, partId, refIds, tooBig } from "../js/life/mediaPlan.js";

test("cắt phần và giới hạn dung lượng", () => {
  assert.equal(partCount(0), 1);
  assert.equal(partCount(PART), 1);
  assert.equal(partCount(PART + 1), 2);
  assert.equal(partId("m_1", "thumb", 0), "m_1.t.0");
  assert.equal(partId("m_1", "blob", 2), "m_1.b.2");
  assert.equal(tooBig("video/mp4", VIDEO_MAX), false);
  assert.equal(tooBig("video/mp4", VIDEO_MAX + 1), true);
  assert.equal(tooBig("image/gif", 9e6), true);
});
test("chỉ lấy ảnh đang được dùng, không trùng", () => {
  const s = { experience: { media: [{ id: "a" }, { id: "b" }] }, modules: { knowledge: { items: [{ mediaId: "b" }, { mediaId: "c" }, {}] } } };
  assert.deepEqual(refIds(s), ["a", "b", "c"]);
  assert.deepEqual(refIds({}), []);
});
