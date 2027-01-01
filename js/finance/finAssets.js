// Ô TỔNG TÀI SẢN, NỢ và các cảnh báo đầu trang tổng quát. Danh sách từng món mở trong finDrill.js.
import { state } from "../store.js";
import { esc } from "../views.js";
import { vnd, fmtDateVN } from "./finData.js";
import { binItems, byOwner, goneItems, oldItems, ready, sales, twins, wealth } from "./finCalc.js";
import { moneyUi } from "./finMoney.js";
import { GOLD } from "./finGold.js";
import { whenText } from "./finPrice.js";
import { lossBox } from "./finPresent.js";
import { getSyncCfg, sharing } from "./finSheets.js";
import { fold, kpi, num, openBtn, who } from "./finUi.js";

export function assetParts() {
  const f = state.finance, w = wealth(f), own = byOwner(f), old = oldItems(f).length, dup = twins(f), gone = goneItems(f).length, NA = `<span class="fx-na">Chưa khai báo</span>`;
  const share = !sharing() && getSyncCfg().scriptUrl ? `<div class="fhv-alert info"><span>Số dư chỉ có trên máy này</span><button type="button" class="fhv-btn sm pri" data-a="hvShare" data-v="1">Bật đồng bộ</button></div>` : "";
  const people = fold(moneyUi.open, "a_own", "Của ai", "", () => `<table class="fhv-tbl fx-tbl fx-own"><thead><tr><th></th><th class="num">Tài khoản</th><th class="num">Tiết kiệm</th><th class="num">Vàng, bạc, khác</th><th class="num">Tổng</th></tr></thead><tbody>${own.map(o => `<tr><td>${o.p === "Chung" ? "<b>Cả hai</b>" : who(o.p)}</td>${[["money", o.money, "Tài khoản"], ["saving", o.saving, "Tiết kiệm"], ["other", o.other, "Vàng, bạc, khác"], ["", o.total, "Tổng"]].map(([c, v, l]) => `<td class="num" data-l="${l}">${v ? num(vnd(v), { t: "own", p: o.p, c }) : "0đ"}</td>`).join("")}</tr>`).join("")}</tbody></table>`, false, "", `<div class="fx-mons">${own.map(o => `<span>${o.p === "Chung" ? "Cả hai" : who(o.p)}<b>${vnd(o.total)}</b></span>`).join("")}</div>`);
  return {
    kpis: `<div class="fx-kpis k3">${kpi("Tổng tài sản", w.known ? vnd(w.total) : NA, w.known && { t: "own" })}${kpi("Nợ", w.debtKnown ? vnd(w.debt) : `<span class="fx-na">Chưa xác nhận</span>`, w.debtKnown && { t: "owe" }, "fhv-neg")}${kpi("Tài sản ròng", w.known && w.debtKnown ? vnd(w.net) : NA, w.known && w.debtKnown && { t: "net" }, w.net < 0 ? "fhv-neg" : "")}</div>`,
    alerts: `${gone ? `<div class="fhv-alert bad"><span>${gone} dòng vừa bị gỡ vì không còn trên Google Sheet</span>${openBtn("gone", "", "Xem, khôi phục")}</div>` : ""}${share}${old ? `<div class="fhv-alert warn"><span>${old} mục cũ chưa cộng vào tổng</span>${openBtn("old", "", "Kiểm tra")}</div>` : ""}
    ${dup.map(x => `<div class="fhv-alert warn"><span>"${esc(x.a.name || x.a.party)}" bị cộng đôi</span>${openBtn(x.k, x.a.id, "Mở")}</div>`).join("")}`,
    people: w.known ? people : ""
  };
}
/** Phần thêm của cửa sổ "Tổng tài sản": nút thêm món, giá vàng, lỗ tạm tính, món đã bán. */
export const ownBtns = f => `<div class="pm-btns">${openBtn("account", "", "+ Tài khoản")}${openBtn("asset", "", "+ Tiết kiệm", "sm", `data-t="Tiết kiệm"`)}${openBtn("asset", "", "+ Vàng, bạc, khác", "sm", `data-t="Vàng"`)}${openBtn("paste", "", "Dán từ bảng")}</div>`;
export function ownMore(f) {
  const live = f.assets.filter(a => ready(a) && GOLD[a.priceSrc]), at = live.map(a => a.priceAt || "").sort()[0], sold = sales(f), bin = binItems(f).length; // lấy món có giá cũ nhất để không báo mới hơn thực tế
  return `${live.length ? `<div class="fx-line"><span><small>Giá mua vào từ vang.today, ${whenText(at)}</small></span><button type="button" class="fhv-btn sm" data-a="hvmGold">Cập nhật giá</button></div>` : ""}${lossBox(f)}
    ${sold.length ? `<h4>Đã bán</h4>${sold.map(x => `<div class="fx-line row"><span><b>${esc(x.a.name)}</b><small>Bán ${fmtDateVN(x.a.soldDate)}${x.diff < 0 ? `, Hiếu chịu ${vnd(x.hieu)}, Vi chịu ${vnd(x.vi)}` : ""}</small></span><span><b>${vnd(x.a.soldPrice)}</b><small class="${x.diff < 0 ? "fhv-neg" : "fhv-pos"}">${x.diff ? (x.diff < 0 ? `lỗ ${vnd(-x.diff)}` : `lời ${vnd(x.diff)}`) : ""}</small></span></div>`).join("")}` : ""}${bin ? `<div class="pm-btns">${openBtn("old", "", `Mục đã xóa (${bin})`)}</div>` : ""}`;
}
