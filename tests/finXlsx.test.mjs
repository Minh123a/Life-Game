// Chạy: node --test tests/finXlsx.test.mjs · số trong file này là số thử.
import test from "node:test";
import assert from "node:assert/strict";
import { rowCount, tables, xlsx } from "../js/finance/finXlsx.js";
const f = { config: {}, sync: { pending: [1] }, accounts: [{ id: "a", name: "=1+1 <&>", type: "bank", owner: "Vi", balance: 5e6 }, { id: "b", type: "cash", balance: 9 }], assets: [], debts: [], budgets: [], forecasts: [], wishlist: [], fundLogs: [], funds: [{ id: "q", name: "Quỹ", opening: 0 }], historyTx: [{ id: "t", date: "2026-01-02", type: "Chi", amount: -1e6, accountId: "a", fundId: "q", content: "Ăn" }] };
test("sao lưu đủ dòng, số đúng, dữ liệu gốc lấy lại được, không kèm trạng thái đồng bộ", () => {
  const raw = JSON.stringify(f), t = Object.fromEntries(tables(f, "x", "BK-1").map(x => [x[0], x[2]]));
  assert.equal(rowCount(f), 4); assert.equal(t["Tài khoản"][0][3], 4e6); assert.match(t["Tài khoản"][1][4], /Chưa xác nhận/); assert.equal(t["Tổng quan"][2][1], 4e6);
  for (const k of ["accounts", "historyTx", "funds"]) assert.deepEqual(t.DATA.filter(r => r[0] === k).map(r => JSON.parse(r.slice(2).join(""))), f[k]);
  assert.ok(!t.DATA.some(r => r[1] === "sync")); assert.equal(JSON.stringify(f), raw);
});
test("file là gói zip, chữ bắt đầu bằng dấu = không thành công thức", () => {
  const b = xlsx(tables(f, "x", "BK-1")), s = new TextDecoder().decode(b);
  assert.equal(s.slice(0, 2), "PK"); assert.ok(s.includes("=1+1 &lt;&amp;&gt;")); assert.ok(!s.includes("<f>"));
});
