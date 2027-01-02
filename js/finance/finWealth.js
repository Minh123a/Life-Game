// TAB TÀI SẢN & QUỸ: một trang tổng quát duy nhất. Bấm vào từng dòng để xem và sửa. Không tính lại tiền (công thức ở finCalc.js).
import { state } from "../store.js";
import { esc } from "../views.js";
import { vnd, fmtDateVN } from "./finData.js";
import { accountBalance, assetValue, fundBalance, isOpen, isSaving, kindOf, ready, wealth } from "./finCalc.js";
import { assetParts } from "./finAssets.js";
import { renderBoard } from "./finBoard.js";
import { moneyUi } from "./finMoney.js";
import { savingCalc } from "./finSavingCalc.js";
import { bar, card, empty, fold, num, openBtn } from "./finUi.js";

/** Link và nút cũ (#finance/assets, #finance/funds, …) đều mở trang tổng quát. */
export const OLD_TABS = ["assets", "accounts", "debts", "funds", "vaults", "wishlist", "plans"];

const sum = (a, fn) => a.reduce((s, x) => s + fn(x), 0);
/** Tài sản chia theo loại. Tổng các phần luôn bằng wealth().total. */
function byKind(f, w) {
  const as = f.assets.filter(a => ready(a) && !isSaving(a)), of = k => sum(as.filter(a => kindOf(a) === k), a => assetValue(f, a)), gold = of("Vàng"), silver = of("Bạc");
  return [["bank", "Ngân hàng", w.bank, "money"], ["cash", "Tiền mặt", w.cash, "money"], ["sav", "Tiết kiệm", w.saving, "saving"], ["gold", "Vàng", gold, "other"], ["silver", "Bạc", silver, "other"], ["else", "Tài sản khác", w.invest - gold - silver, "other"]].filter(p => Math.round(p[2]));
}
/** Đầu trang: ô đậm là tài sản ròng với đường biến động, ô bên cạnh là tài sản đang ở đâu. */
function hero(f, w) {
  const NA = `<span class="fx-na">Chưa khai báo</span>`, v = (f.netLog || []).slice(-60).map(o => o.t - o.n), lo = Math.min(...v), gap = Math.max(...v) - lo || 1, ok = w.known && w.debtKnown;
  const pts = v.map((k, i) => `${(i / (v.length - 1) * 300).toFixed(1)},${(52 - (k - lo) / gap * 44).toFixed(1)}`).join(" ");
  const parts = byKind(f, w), tot = sum(parts, p => Math.max(0, p[2])) || 1;
  return `<div class="bd-top"><section class="bd-hero"><span>Tài sản ròng</span>${ok ? num(vnd(w.net), { t: "net" }) : NA}
      ${ok && v.length > 1 ? `<svg viewBox="0 0 300 60" preserveAspectRatio="none" aria-hidden="true"><polygon points="0,60 ${pts} 300,60"/><polyline points="${pts}"/></svg>` : ""}
      <div class="bd-hero-in"><span>Tài sản${w.known ? num(vnd(w.total), { t: "own" }) : NA}</span><span>Nợ${w.debtKnown ? num(vnd(w.debt), { t: "owe" }) : `<span class="fx-na">Chưa xác nhận</span>`}</span></div></section>
    ${card("Tài sản đang ở đâu", parts.length ? `<div class="pm-seg4">${parts.filter(p => p[2] > 0).map(p => `<i class="k-${p[0]}" style="flex:${p[2] / tot}" title="${p[1]}: ${vnd(p[2])}"></i>`).join("")}</div>
      <div class="bd-kinds">${parts.map(p => `<div><i class="fx-dot k-${p[0]}"></i><span>${p[1]}</span><small>${Math.round(Math.max(0, p[2]) / tot * 100)}%</small>${num(vnd(p[2]), { t: "own", c: p[3] }, p[2] < 0 ? "fhv-neg" : "")}</div>`).join("")}</div>` : empty("Chưa khai báo tài sản nào.", w.known ? "" : openBtn("wealth", "", "Khai báo", "sm pri")))}</div>`;
}
function fundChart(f, w) {
  const a = f.funds.filter(isOpen).map(x => ({ x, v: fundBalance(f, x) })).filter(o => Math.round(o.v)).sort((p, q) => q.v - p.v), max = Math.max(1, ...a.map(o => o.v));
  return card("Tiền đã chia vào quỹ", a.length ? `${a.map(({ x, v }) => `<div class="fx-group"><div class="fx-line"><span>${esc(x.name)}</span>${num(vnd(v), { t: "fund", id: x.id }, v < 0 ? "fhv-neg" : "")}</div>${bar(v / max * 100, "fund")}</div>`).join("")}<p class="pm-note">Tiền này đã nằm trong tài sản, không cộng thêm lần nữa.${w.known ? ` Dùng được ngay: ${vnd(w.free)}.` : ""}</p>` : empty("Chưa quỹ nào có tiền."));
}
/** Đường tài sản ròng qua các ngày đã lưu (netLog). Rê chuột hoặc chạm vào điểm để xem số. */
function trend(f) {
  const a = (f.netLog || []).slice(-60); if (a.length < 2) return card("Biến động tài sản", empty("App lưu lại tổng tài sản mỗi ngày bạn mở Finance. Từ ngày thứ hai sẽ có biểu đồ."));
  const v = a.map(o => o.t - o.n), day = o => Date.parse(o.d), t0 = day(a[0]), span = day(a.at(-1)) - t0 || 1, lo = Math.min(...v), hi = Math.max(...v), gap = hi - lo || 1, W = 600, H = 120;
  const x = i => 10 + (day(a[i]) - t0) / span * (W - 20), y = k => 10 + (hi - k) / gap * (H - 20), d = v.at(-1) - v[0];
  return card("Biến động tài sản", `<div class="fx-run"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><polyline points="${v.map((k, i) => `${x(i)},${y(k)}`).join(" ")}"/></svg>
    ${a.map((o, i) => `<span class="fx-pt" tabindex="0" style="left:${x(i) / W * 100}%;top:${y(v[i]) / H * 100}%"><span class="fx-tip"><b>${fmtDateVN(o.d)}</b><span>Tài sản ${vnd(o.t)}</span><span>Nợ ${vnd(o.n)}</span><span>Ròng ${vnd(v[i])}</span></span></span>`).join("")}</div>
    <div class="fx-line"><span>Tài sản ròng từ ${fmtDateVN(a[0].d)}</span><b class="${d < 0 ? "fhv-neg" : "fhv-pos"}">${d > 0 ? "+" : ""}${vnd(d)}</b></div>`);
}
export function renderWealth() {
  const f = state.finance, w = wealth(f), A = assetParts();
  return `<div class="fd pm">${A.alerts}${hero(f, w)}${renderBoard(f)}${fold(moneyUi.open, "bd_save", "So sánh lãi gửi tiết kiệm", "", savingCalc)}${fold(moneyUi.open, "bd_chart", "Biểu đồ", "", () => `<div class="pm-two"><div class="pm-col">${fundChart(f, w)}</div><div class="pm-col">${A.people}</div></div>${trend(f)}`)}</div>`;
}
