import { test } from "node:test";
import assert from "node:assert/strict";
import { parseInput, youtubeId, listItems, safeUrl } from "../js/knowledge/knData.js";

test("nhận dạng video YouTube và Facebook", () => {
  for (const u of ["https://youtu.be/abcdefghijk?t=3", "https://www.youtube.com/watch?v=abcdefghijk", "https://m.youtube.com/shorts/abcdefghijk"]) assert.equal(youtubeId(u), "abcdefghijk");
  assert.equal(parseInput("Bài hay youtu.be/abcdefghijk").type, "quote");
  assert.equal(parseInput("youtu.be/abcdefghijk").type, "video");
  assert.equal(parseInput("Xem sau https://fb.watch/abc/").type, "video");
  assert.equal(parseInput("https://www.facebook.com/x/posts/1").type, "link");
});
test("quote có tác giả, link có tên", () => {
  assert.deepEqual(parseInput("Đi chậm mà chắc — Ông bà"), { type: "quote", text: "Đi chậm mà chắc", author: "Ông bà" });
  assert.equal(parseInput("Tài liệu móng https://example.com/a").title, "Tài liệu móng");
  assert.equal(parseInput("  "), null);
});
test("chỉ nhận http/https, giữ link cũ", () => {
  assert.equal(safeUrl("javascript:alert(1)"), "");
  const l = listItems({ items: [{ id: "k1", type: "quote" }], links: [{ title: "cũ", url: "https://example.com" }] });
  assert.deepEqual(l.map(x => x.key), ["k1", "old:0"]);
});
