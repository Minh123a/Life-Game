// PHẦN TÍNH GIÁ VÀNG — hàm thuần: đọc trả lời của nguồn và áp giá mới cho từng món.
import { assetValue, chiOf, kindOf, ready } from "./finCalc.js";

/** Các loại vàng theo mã của nguồn. */
export const GOLD = { SJL1L10: "Vàng miếng SJC", SJ9999: "Nhẫn SJC 9999", BT9999NTT: "Bảo Tín 9999", BTSJC: "Bảo Tín SJC", DOHNL: "DOJI Hà Nội", DOHCML: "DOJI TP.HCM", DOJINHTV: "DOJI nữ trang" };

/** Đọc trả lời của nguồn: giá mua vào mỗi chỉ. Giá ngoài khoảng hợp lý thì bỏ, vì có thể nguồn đổi đơn vị. */
export function readQuote(d) {
  const at = Number(d?.timestamp) * 1000, unit = {};
  if (!d?.success || !(at > 0)) return null;
  Object.keys(GOLD).forEach(k => { const p = d.prices?.[k], v = Math.round(Number(p?.buy) / 10); if (p?.currency === "VND" && v > 2e6 && v < 1e8) unit[k] = v; });
  return Object.keys(unit).length ? { at: new Date(at).toISOString(), unit } : null;
}
/** Món vàng đã chọn nguồn giá và có số chỉ. */
export const linked = f => f.assets.filter(a => ready(a) && kindOf(a) === "Vàng" && GOLD[a.priceSrc] && chiOf(a) > 0);
/** Áp giá mới cho các món vàng đã chọn nguồn. Giá lệch hơn một nửa so với lần trước thì bỏ qua món đó. */
export function applyQuote(f, q, today) {
  const done = [], odd = [];
  linked(f).forEach(a => {
    const u = q.unit[a.priceSrc], old = Number(a.unitPrice) || 0; if (!u) return odd.push(a);
    if (old && (u > old * 1.5 || u < old / 1.5)) return odd.push(a);
    if (a.priceAt && q.at < a.priceAt) return;
    const v = Math.round(chiOf(a) * u), cur = Math.round(assetValue(f, a)); a.unitPrice = u; a.priceAt = q.at;
    if (v !== cur) {
      const h = (a.valueHistory || []).filter(x => x.date !== a.openingDate); h.push({ date: a.openingDate, value: cur, owner: a.owner }); // mỗi ngày giữ một số
      Object.assign(a, { value: v, valueHistory: h.slice(-400), openingDate: today, openingTs: new Date().toISOString() });
    }
    done.push(a);
  });
  return { done, odd };
}
