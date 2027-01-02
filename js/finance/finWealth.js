// TAB TÀI SẢN & QUỸ: một trang tổng quát duy nhất. Bấm vào từng dòng để xem và sửa. Không tính lại tiền (công thức ở finCalc.js).
import { state } from "../store.js";
import { esc } from "../views.js";
import { vnd, fmtDateVN } from "./finData.js";
import { accountBalance, assetValue, fundBalance, isOpen, isSaving, kindOf, ready, wealth } from "./finCalc.js";
import { assetParts } from "./finAssets.js";
import { renderBoard } from "./finBoard.js";
import { moneyUi } from "./finMoney.js";
import { savingCalc } from "./finSavingCalc.js";
import { bar, card, empty, fold, kpi, num, openBtn, pie } from "./finUi.js";

/** Link và nút cũ (#finance/assets, #finance/funds, …) đều mở trang tổng quát. */
export const OLD_TABS = ["assets", "accounts", "debts", "funds", "vaults", "wishlist", "plans"];

const sum = (a, fn) => a.reduce((s, x) => s + fn(x), 0);
/** Tài sản chia theo loại. Tổng các phần luôn bằng wealth().total. */
function byKind(f, w) {
  const as = f.assets.filter(a => ready(a) && !isSaving(a)), of = k => sum(as.filter(a => kindOf(a) === k), a => assetValue(f, a)), gold = of("Vàng"), silver = of("Bạc");
  return [["bank", "Ngân hàng", w.bank, "money"], ["cash", "Tiền mặt", w.cash, "money"], ["sav", "Tiết kiệm", w.saving, "saving"], ["gold", "Vàng", gold, "other"], ["silver", "Bạc", silver, "other"], ["else", "Tài sản khác", w.invest - gold - silver, "other"]].filter(p => Math.round(p[2]));
}
const KIND_COLORS = { bank: "#3b6cf6", cash: "#8aa7f5", sav: "#1fa463", gold: "#d9a92e", silver: "#9aa2b1", else: "#7c5cd6" };
/** Đầu trang: dải bốn chỉ số. */
function strip(w) {
  const NA = `<span class="fx-na">Chưa khai báo</span>`, ok = w.known && w.debtKnown;
  return `<div class="dx-strip">${ok ? kpi("Tài sản ròng", vnd(w.net), { t: "net" }) : kpi("Tài sản ròng", NA)}${w.known ? kpi("Tài sản", vnd(w.total), { t: "own" }) : kpi("Tài sản", NA)}${w.debtKnown ? kpi("Nợ", vnd(w.debt), { t: "owe" }, w.debt ? "fhv-neg" : "") : kpi("Nợ", `<span class="fx-na">Chưa xác nhận</span>`)}${w.known ? kpi("Tiết kiệm", vnd(w.saving), { t: "own", c: "saving" }) : kpi("Tiết kiệm", NA)}</div>`;
}
/** Tài sản đang ở đâu: vòng cơ cấu theo loại. */
function where(f, w) {
  const parts = byKind(f, w), tot = sum(parts, p => Math.max(0, p[2])) || 1;
  return parts.length ? card("Tài sản đang ở đâu", `<div class="dx-where">${pie(parts.map(p => [KIND_COLORS[p[0]], p[2]]))}<div class="bd-kinds">${parts.map(p => `<div><i class="fx-dot" style="background:${KIND_COLORS[p[0]]}"></i><span>${p[1]}</span><small>${Math.round(Math.max(0, p[2]) / tot * 100)}%</small>${num(vnd(p[2]), { t: "own", c: p[3] }, p[2] < 0 ? "fhv-neg" : "")}</div>`).join("")}</div></div>`) : "";
}
function fundChart(f, w) {
  const a = f.funds.filter(isOpen).map(x => ({ x, v: fundBalance(f, x) })).filter(o => Math.round(o.v)).sort((p, q) => q.v - p.v), max = Math.max(1, ...a.map(o => o.v));
  return card("Tiền đã chia vào quỹ", a.length ? `${a.map(({ x, v }) => `<div class="fx-group"><div class="fx-line"><span>${esc(x.name)}</span>${num(vnd(v), { t: "fund", id: x.id }, v < 0 ? "fhv-neg" : "")}</div>${bar(v / max * 100, "fund")}</div>`).join("")}<p class="pm-note">Tiền này đã nằm trong tài sản, không cộng thêm lần nữa.${w.known ? ` Dùng được ngay: ${vnd(w.free)}.` : ""}</p>` : empty("Chưa quỹ nào có tiền."));
}
/** Đường tài sản ròng qua các ngày đã lưu (netLog). Rê chuột hoặc chạm vào điểm để xem số. */
function trend(f) {
  const a = (f.netLog || []).slice(-60); if (a.length < 2) return ""; // chưa đủ hai ngày thì chưa có gì để vẽ
  const v = a.map(o => o.t - o.n), day = o => Date.parse(o.d), t0 = day(a[0]), span = day(a.at(-1)) - t0 || 1, lo = Math.min(...v), hi = Math.max(...v), gap = hi - lo || 1, W = 600, H = 120;
  const x = i => 10 + (day(a[i]) - t0) / span * (W - 20), y = k => 10 + (hi - k) / gap * (H - 20), d = v.at(-1) - v[0];
  return card("Biến động tài sản", `<div class="fx-run"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><polyline points="${v.map((k, i) => `${x(i)},${y(k)}`).join(" ")}"/></svg>
    ${a.map((o, i) => `<span class="fx-pt" tabindex="0" style="left:${x(i) / W * 100}%;top:${y(v[i]) / H * 100}%"><span class="fx-tip"><b>${fmtDateVN(o.d)}</b><span>Tài sản ${vnd(o.t)}</span><span>Nợ ${vnd(o.n)}</span><span>Ròng ${vnd(v[i])}</span></span></span>`).join("")}</div>
    <div class="fx-line"><span>Tài sản ròng từ ${fmtDateVN(a[0].d)}</span><b class="${d < 0 ? "fhv-neg" : "fhv-pos"}">${d > 0 ? "+" : ""}${vnd(d)}</b></div>`);
}
export function renderWealth() {
  const f = state.finance, w = wealth(f), A = assetParts(), charts = [where(f, w), trend(f)].filter(Boolean);
  // Hai phần thu gọn cuối nằm chung danh sách với "Dự án đã xong".
  const extra = `${fold(moneyUi.open, "bd_save", "So sánh lãi gửi tiết kiệm", "", savingCalc)}${fold(moneyUi.open, "bd_chart", "Tiền trong quỹ, của ai", "", () => `<div class="pm-two"><div class="pm-col">${fundChart(f, w)}</div><div class="pm-col">${A.people}</div></div>`)}`;
  return `<div class="fd pm dx-money">${A.alerts}${strip(w)}${charts.length > 1 ? `<div class="dx-one-two">${charts.join("")}</div>` : charts.join("")}${renderBoard(f, extra)}</div>`;
}
