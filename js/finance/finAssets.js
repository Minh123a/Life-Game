// Các khung TÀI SẢN và NỢ của tab Tài sản & Quỹ. Xếp vào phần nào do finWealth.js quyết định.
import { state } from "../store.js";
import { esc } from "../views.js";
import { vnd, fmtDateVN, fullMoney } from "./finData.js";
import { accountBalance, amt, assetValue, byOwner, debtLeft, fundBalance, interest, isSaving, chiOf, isMetal, kindOf, oldItems, binItems, ready, sales, twins, unrealised, wealth } from "./finCalc.js";
import { moneyUi, projectCost } from "./finMoney.js";
import { GOLD } from "./finGold.js";
import { whenText } from "./finPrice.js";
import { depNow, depLine } from "./finFunds.js";
import { lossBox } from "./finPresent.js";
import { getSyncCfg, sharing } from "./finSheets.js";
import { bar, empty, fold, kpi, num, openBtn, who } from "./finUi.js";

const n = x => Number(x) || 0;
export function assetParts() {
  const f = state.finance, w = wealth(f), own = byOwner(f), acc = f.accounts.filter(ready), as = f.assets.filter(ready), books = as.filter(isSaving), other = as.filter(a => !isSaving(a)), debts = f.debts.filter(ready), owed = debts.filter(d => debtLeft(f, d) > 0);
  const old = oldItems(f).length, bin = binItems(f).length, dup = twins(f), sold = sales(f), done = f.funds.filter(x => x.done && !x.archived), NA = `<span class="fx-na">Chưa khai báo</span>`;
  const line = (name, sub, v, o, side = "") => `<div class="fx-line row"><span><b>${name}</b><small>${sub}</small></span><span>${num(vnd(v), o)}${side}</span></div>`;

  const O = moneyUi.open, u = unrealised(f), sum = (a, fn) => a.reduce((s, x) => s + n(fn(x)), 0), tot = (v, c = "") => `<b class="${c}">${vnd(v)}</b>`, btns = b => `<div class="pm-btns">${b}</div>`;
  const share = !sharing() && getSyncCfg().scriptUrl ? `<div class="fhv-alert info"><span>Số dư chỉ có trên máy này</span><button type="button" class="fhv-btn sm pri" data-a="hvShare" data-v="1">Bật đồng bộ</button></div>` : "";
  const people = fold(O, "a_own", "Của ai", "", () => `<table class="fhv-tbl fx-tbl fx-own"><thead><tr><th></th><th class="num">Tài khoản</th><th class="num">Tiết kiệm</th><th class="num">Vàng, bạc, khác</th><th class="num">Tổng</th></tr></thead><tbody>${own.map(o => `<tr><td>${o.p === "Chung" ? "<b>Cả hai</b>" : who(o.p)}</td>${[["money", o.money, "Tài khoản"], ["saving", o.saving, "Tiết kiệm"], ["other", o.other, "Vàng, bạc, khác"], ["", o.total, "Tổng"]].map(([c, v, l]) => `<td class="num" data-l="${l}">${v ? num(vnd(v), { t: "own", p: o.p, c }) : "0đ"}</td>`).join("")}</tr>`).join("")}</tbody></table>`, false, "", `<div class="fx-mons">${own.map(o => `<span>${o.p === "Chung" ? "Cả hai" : who(o.p)}<b>${vnd(o.total)}</b></span>`).join("")}</div>`);

  const accCard = fold(O, "a_acc", "Tài khoản", tot(sum(acc, a => accountBalance(f, a))), () => (acc.map(a => line(esc(a.name), `${a.type === "cash" ? "Tiền mặt" : "Ngân hàng"}, ${esc(a.owner)}`, accountBalance(f, a), { t: "acc", id: a.id })).join("") || empty("Chưa có tài khoản nào.")) + btns(openBtn("account", "", "+ Tài khoản")));
  const dep = depNow(f).list.filter(o => o.k === "dep");
  const savCard = fold(O, "a_sav", "Tiết kiệm", tot(w.saving), () => (books.map(a => { const v = assetValue(f, a), i = interest(v, a.rate, a.startDate, a.maturityDate, a.method), fund = f.funds.find(x => x.id === a.fundId);
    return line(esc(a.name), [esc(a.owner), `${String(n(a.rate)).replace(".", ",")}%/năm`, `lãi ${vnd(i.month)}/tháng, ${vnd(i.day)}/ngày`, a.maturityDate ? `đến ${fmtDateVN(a.maturityDate)} nhận ${vnd(i.final)}` : "", fund ? esc(fund.name) : ""].filter(Boolean).join(", "), v, { t: "acc", id: a.id }, openBtn("sell", a.id, "Rút")); }).join("")
    + dep.map(o => `<div class="fx-dep"><small>${esc(f.funds.find(x => x.id === o.fundId)?.name || "")}</small>${depLine(o)}</div>`).join("") || empty("Chưa có khoản gửi nào.")) + btns(`${openBtn("asset", "", "+ Sổ tiết kiệm", "sm", `data-t="Tiết kiệm"`)}${openBtn("paste", "", "Dán từ bảng")}`));
  // Nguồn và giờ của giá đang dùng: lấy món cũ nhất để không báo mới hơn thực tế
  const live = other.filter(a => GOLD[a.priceSrc]), at = live.map(a => a.priceAt || "").sort()[0];
  const goldBar = live.length ? `<div class="fx-line"><span><small>Giá mua vào từ vang.today, ${whenText(at)}</small></span><button type="button" class="fhv-btn sm" data-a="hvmGold">Cập nhật giá</button></div>` : "";
  const othCard = fold(O, "a_oth", "Tài sản khác", `${u.items.length && u.value < u.cost ? `<small class="fhv-neg">Lỗ ${vnd(u.cost - u.value)}</small> ` : ""}${tot(sum(other, a => assetValue(f, a)))}`, () => (other.map(a => { const v = assetValue(f, a), d = v - n(a.cost); return line(esc(a.name), [esc(kindOf(a)), esc(a.owner), isMetal(a) && chiOf(a) ? `${String(chiOf(a)).replace(".", ",")} chỉ` : esc(a.qty), n(a.cost) ? `mua ${vnd(a.cost)}` : "", n(a.cost) && d ? (d < 0 ? `đang lỗ ${vnd(-d)}` : `đang lời ${vnd(d)}`) : "", n(a.unitPrice) ? `${vnd(a.unitPrice)}/chỉ` : `giá ngày ${fmtDateVN(a.openingDate)}`].filter(Boolean).join(", "), v, { t: "acc", id: a.id }, openBtn("sell", a.id, "Bán")); }).join("") || empty("Chưa có món nào.")) + goldBar + lossBox(f)
    + (sold.length ? `<h4>Đã bán</h4>${sold.map(x => `<div class="fx-line row"><span><b>${esc(x.a.name)}</b><small>Bán ${fmtDateVN(x.a.soldDate)}${x.diff < 0 ? `, Hiếu chịu ${vnd(x.hieu)}, Vi chịu ${vnd(x.vi)}` : ""}</small></span><span><b>${vnd(x.a.soldPrice)}</b><small class="${x.diff < 0 ? "fhv-neg" : "fhv-pos"}">${x.diff ? (x.diff < 0 ? `lỗ ${vnd(-x.diff)}` : `lời ${vnd(x.diff)}`) : ""}</small></span></div>`).join("")}` : "") + btns(openBtn("asset", "", "+ Tài sản", "sm", `data-t="Vàng"`)));
  const debtCard = fold(O, "a_debt", "Nợ", w.debtKnown ? tot(w.debt, w.debt ? "fhv-neg" : "") : "Chưa xác nhận", () => (owed.map(d => { const left = debtLeft(f, d), all = Math.max(n(d.principal), left), pct = all ? (all - left) / all * 100 : 0; return line(esc(d.party), [esc(d.owner), d.due ? `hạn ${fmtDateVN(d.due)}` : "", all > left ? `đã trả ${vnd(all - left)} / ${vnd(all)}` : ""].filter(Boolean).join(", "), left, { t: "debt", id: d.id }) + (all > left ? bar(pct, "ok") : ""); }).join("")
    + (w.giftDebt ? line("Tiền mừng cưới phải mừng lại", "Quỹ 10", w.giftDebt, { t: "owe" }) : "") || empty(w.debtKnown ? "Không còn khoản nợ nào." : "Chưa xác nhận khoản nợ.")) + btns(openBtn("debt", "", "+ Khoản nợ") + (bin ? openBtn("old", "", `Đã xóa (${bin})`) : "")), true);
  const projects = () => `${done.map(x => { const c = projectCost(f, x), b = fundBalance(f, x), key = "pj_" + x.id;
    return fold(moneyUi.open, key, esc(x.name), `<b>${vnd(c)}</b>${n(x.target) ? `<small> / ${vnd(x.target)}</small>` : ""}`, () => `<div class="fx-line"><span>Ngân sách</span><b>${n(x.target) ? vnd(x.target) : "—"}</b></div><div class="fx-line"><span>Đã chi</span><b>${vnd(c)}</b></div>${n(x.target) ? `<div class="fx-line"><span>${c > x.target ? "Vượt" : "Còn lại"}</span><b class="${c > x.target ? "fhv-neg" : "fhv-pos"}">${vnd(Math.abs(x.target - c))}</b></div>` : ""}${x.done.length > 1 ? `<div class="fx-line"><span>Xong ngày</span><b>${fmtDateVN(x.done)}</b></div>` : ""}${[].concat(x.details || []).map(d => `<div class="fx-line sub"><span>✓ ${esc(fullMoney(d))}</span></div>`).join("")}
      <div class="pm-btns">${openBtn("project", x.id, "Sửa")}${b > 0 ? openBtn("move", x.id, `Còn dư ${vnd(b)}, chuyển đi`) : ""}<button type="button" class="fhv-btn sm" data-a="hvmReopen" data-id="${esc(x.id)}">Mở lại thành mục tiêu</button></div>`, false, "fx-sub"); }).join("")}<div class="pm-btns">${openBtn("project", "", "+ Dự án đã xong")}</div>`;

  return {
    kpis: `<div class="fx-kpis k3">${kpi("Tổng tài sản", w.known ? vnd(w.total) : NA, w.known && { t: "own" })}${kpi("Nợ", w.debtKnown ? vnd(w.debt) : `<span class="fx-na">Chưa xác nhận</span>`, w.debtKnown && { t: "owe" }, "fhv-neg")}${kpi("Tài sản ròng", w.known && w.debtKnown ? vnd(w.net) : NA, w.known && w.debtKnown && { t: "net" }, w.net < 0 ? "fhv-neg" : "")}</div>`,
    alerts: `${share}${old ? `<div class="fhv-alert warn"><span>${old} mục cũ chưa cộng vào tổng</span>${openBtn("old", "", "Kiểm tra")}</div>` : ""}
    ${dup.map(x => `<div class="fhv-alert warn"><span>"${esc(x.a.name || x.a.party)}" bị cộng đôi</span>${openBtn(x.k, x.a.id, "Mở")}</div>`).join("")}`,
    accCard, savCard, othCard, debtCard, people: w.known ? people : "", projects: fold(O, "s_done", "Dự án đã xong", String(done.length), projects)
  };
}
