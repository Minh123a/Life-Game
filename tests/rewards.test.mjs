import test from "node:test";
import assert from "node:assert/strict";
import { GEAR, equipped, unlockedBetween, nextReward } from "../js/game/rewards.js";

test("Trang bị: mỗi ô lấy món cao nhất đã mở", () => {
  assert.deepEqual(equipped(1).map(s => s.item.lv), [1, 1, 1]);
  assert.deepEqual(equipped(10).map(s => s.item.name), ["Thước thủy chuẩn", "Áo phản quang xanh", "Đồng hồ kỷ luật"]);
  assert.deepEqual(unlockedBetween(4, 7).map(x => x.lv), [5, 7]);
  assert.equal(nextReward(1).lv, 3);
  assert.equal(nextReward(99), null);
  assert.deepEqual(GEAR.map(x => x.lv), GEAR.map(x => x.lv).sort((a, b) => a - b));
});
