// Chạy: node --test tests/finPrice.test.mjs · số liệu thử.
import test from "node:test";
import assert from "node:assert/strict";
import { applyQuote as apply, readQuote } from "../js/finance/finGold.js";
import { chiOf, wealth } from "../js/finance/finCalc.js";
const applyQuote = (f, q) => apply(f, q, "2027-01-01");
const api = (buy, o = {}) => ({ success: true, timestamp: 1798768805, prices: { SJ9999: { buy, sell: buy + 4e6, currency: "VND", ...o } } });
const f = a => ({ accounts: [], debts: [], funds: [], fundLogs: [], historyTx: [], assets: [{ id: "g", name: "Nhẫn vàng", type: "Vàng", owner: "Hiếu", chi: 2, cost: 24e6, value: 24e6, openingDate: "2026-12-01", openingTs: "2026-12-01T00:00:00Z", priceSrc: "SJ9999", ...a }] });
test("giá theo lượng đổi sang chỉ; sai đơn vị, sai tiền tệ hoặc lỗi thì không dùng", () => {
  assert.equal(readQuote(api(130e6)).unit.SJ9999, 13e6);
  assert.equal(readQuote(api(13e6)), null); assert.equal(readQuote(api(130e6, { currency: "USD" })), null); assert.equal(readQuote({ success: false }), null); assert.equal(readQuote(null), null);
});
test("giá trị bằng số chỉ nhân giá mua lại, giữ giá cũ trong lịch sử, áp lại không đổi gì", () => {
  const x = f(), q = readQuote(api(130e6)); applyQuote(x, q); const a = x.assets[0];
  assert.deepEqual([a.value, a.unitPrice, a.priceAt, wealth(x).total], [26e6, 13e6, q.at, 26e6]); assert.deepEqual(a.valueHistory, [{ date: "2026-12-01", value: 24e6, owner: "Hiếu" }]);
  const s = JSON.stringify(x); applyQuote(x, q); assert.equal(JSON.stringify(x), s);
});
test("giá lệch nhiều, món tự nhập giá và bạc: giữ nguyên", () => {
  const q = readQuote(api(130e6));
  for (const o of [{ unitPrice: 5e6 }, { priceSrc: "" }, { name: "Bạc thỏi" }, { priceSrc: "DOHNL" }, { archived: true }]) { const x = f(o), s = JSON.stringify(x); applyQuote(x, q); assert.equal(JSON.stringify(x), s); }
});
test("đọc số chỉ từ chữ của món cũ", () => { assert.deepEqual(["2 chỉ", "1 lượng 2 chỉ", "1,5 cây", "5 phân", "1 chiếc"].map(qty => chiOf({ qty })), [2, 12, 15, 0.5, 0]); });
