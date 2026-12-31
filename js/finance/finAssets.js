// ASSETS: những gì Hiếu và Vi đang thật sự có, đang nợ gì, và hồ sơ các việc lớn đã xong. Mục tiêu chưa có trong tay thì nằm ở FUNDS.
import { state } from "../store.js";
import { esc } from "../views.js";
import { vnd, fmtDateVN, fullMoney } from "./finData.js";
import { accountBalance, amt, assetValue, byOwner, debtLeft, fundBalance, interest, isSaving, ready, sales, twins, wealth } from "./finCalc.js";
import { moneyUi, projectCost } from "./finMoney.js";
import { depNow, depLine } from "./finFunds.js";
import { lossBox } from "./finPresent.js";
import { getSyncCfg, sharing } from "./finSheets.js";
import { bar, card, empty, fold, kpi, num, openBtn, who } from "./finUi.js";

const n = x => Number(x) || 0;
export function renderAssets() {
  const f = state.finance, w = wealth(f), own = byOwner(f), acc = f.accounts.filter(ready), as = f.assets.filter(ready), books = as.filter(isSaving), other = as.filter(a => !isSaving(a)), debts = f.debts.filter(ready), owed = debts.filter(d => debtLeft(f, d) > 0);
  const old = [...f.accounts, ...f.assets, ...f.debts].filter(x => !x.owner && !x.archived).length, dup = twins(f), sold = sales(f), done = f.funds.filter(x => x.done && !x.archived), NA = `<span class="fx-na">Chưa khai báo</span>`;
  const line = (name, sub, v, o, side = "") => `<div class="fx-line row"><span><b>${name}</b><small>${sub}</small></span><span>${num(vnd(v), o)}${side}</span></div>`;

  const share = sharing() ? `<div class="fhv-alert ok"><span>Tài khoản, tài sản, nợ và ngân sách đang đồng bộ giữa hai máy.</span><button type="button" class="fhv-btn sm" data-a="hvShare" data-v="0">Ngừng</button></div>`
    : getSyncCfg().scriptUrl ? `<div class="fhv-alert info"><span><b>Phần này mới chỉ có trên máy này.</b> Bật đồng bộ để máy kia cùng thấy. Số dư sẽ nằm trong Google Sheet, nên hãy tắt chia sẻ công khai của Sheet trước khi bật.</span><button type="button" class="fhv-btn sm pri" data-a="hvShare" data-v="1">Bật đồng bộ</button></div>` : "";
  const people = card("Của ai bao nhiêu", `<table class="fhv-tbl fx-tbl fx-own"><thead><tr><th></th><th class="num">Tài khoản</th><th class="num">Tiết kiệm</th><th class="num">Vàng, bạc, khác</th><th class="num">Tổng</th></tr></thead><tbody>${own.map(o => `<tr><td>${o.p === "Chung" ? "<b>Cả hai</b>" : who(o.p)}</td>${[["money", o.money, "Tài khoản"], ["saving", o.saving, "Tiết kiệm"], ["other", o.other, "Vàng, bạc, khác"], ["", o.total, "Tổng"]].map(([c, v, l]) => `<td class="num" data-l="${l}">${v ? num(vnd(v), { t: "own", p: o.p, c }) : "0đ"}</td>`).join("")}</tr>`).join("")}</tbody></table>`);

  const accCard = card("Tiền mặt và ngân hàng", acc.map(a => line(esc(a.name), `${a.type === "cash" ? "Tiền mặt" : "Ngân hàng"}, ${esc(a.owner)}`, accountBalance(f, a), { t: "acc", id: a.id })).join("") || empty("Chưa có tài khoản nào."), openBtn("account", "", "+ Tài khoản", "sm"));
  const dep = depNow(f).list.filter(o => o.k === "dep");
  const savCard = card("Tiết kiệm", books.map(a => { const v = assetValue(f, a), i = interest(v, a.rate, a.startDate, a.maturityDate, a.method), fund = f.funds.find(x => x.id === a.fundId);
    return line(esc(a.name), [esc(a.owner), `${String(n(a.rate)).replace(".", ",")}%/năm`, `lãi ${vnd(i.month)}/tháng, ${vnd(i.day)}/ngày`, a.maturityDate ? `đến ${fmtDateVN(a.maturityDate)} nhận ${vnd(i.final)}` : "", fund ? esc(fund.name) : ""].filter(Boolean).join(", "), v, { t: "acc", id: a.id }, openBtn("sell", a.id, "Rút")); }).join("")
    + dep.map(o => `<div class="fx-dep"><small>${esc(f.funds.find(x => x.id === o.fundId)?.name || "")}</small>${depLine(o)}</div>`).join("") || empty("Chưa có khoản gửi nào."), `${openBtn("asset", "", "+ Sổ tiết kiệm", "sm", `data-t="Tiết kiệm"`)}${openBtn("paste", "", "Dán từ bảng")}`);
  const othCard = card("Vàng, bạc, tài sản khác", (other.map(a => { const v = assetValue(f, a), d = v - n(a.cost); return line(esc(a.name), [esc(a.type), esc(a.owner), esc(a.qty), n(a.cost) ? `mua ${vnd(a.cost)}` : "", n(a.cost) && d ? (d < 0 ? `đang lỗ ${vnd(-d)}` : `đang lời ${vnd(d)}`) : "", `giá ngày ${fmtDateVN(a.openingDate)}`].filter(Boolean).join(", "), v, { t: "acc", id: a.id }, openBtn("sell", a.id, "Bán")); }).join("") || empty("Chưa có món nào.")) + lossBox(f)
    + (sold.length ? `<h4>Đã bán</h4>${sold.map(x => `<div class="fx-line row"><span><b>${esc(x.a.name)}</b><small>Bán ${fmtDateVN(x.a.soldDate)}${x.diff < 0 ? `, Hiếu chịu ${vnd(x.hieu)}, Vi chịu ${vnd(x.vi)}` : ""}</small></span><span><b>${vnd(x.a.soldPrice)}</b><small class="${x.diff < 0 ? "fhv-neg" : "fhv-pos"}">${x.diff ? (x.diff < 0 ? `lỗ ${vnd(-x.diff)}` : `lời ${vnd(x.diff)}`) : ""}</small></span></div>`).join("")}` : ""), openBtn("asset", "", "+ Tài sản", "sm", `data-t="Vàng"`));
  const debtCard = card("Nợ phải trả", owed.map(d => { const left = debtLeft(f, d), all = Math.max(n(d.principal), left), pct = all ? (all - left) / all * 100 : 0; return line(esc(d.party), [esc(d.owner), d.due ? `hạn ${fmtDateVN(d.due)}` : "", all > left ? `đã trả ${vnd(all - left)} / ${vnd(all)}` : ""].filter(Boolean).join(", "), left, { t: "debt", id: d.id }) + (all > left ? bar(pct, "ok") : ""); }).join("")
    + (w.giftDebt ? line("Tiền mừng cưới phải mừng lại", "Xem từng người ở FUNDS, Quỹ 10", w.giftDebt, { t: "owe" }) : "") || empty(w.debtKnown ? "Không còn khoản nợ nào." : "Chưa xác nhận khoản nợ."), openBtn("debt", "", "+ Khoản nợ"));
  const projects = () => `<p class="pm-note">Hồ sơ để xem lại, ví dụ sửa nhà, đám cưới. Không cộng vào tài sản.</p>${done.map(x => { const c = projectCost(f, x), b = fundBalance(f, x), key = "pj_" + x.id;
    return fold(moneyUi.open, key, esc(x.name), `<b>${vnd(c)}</b>${n(x.target) ? `<small> / ${vnd(x.target)}</small>` : ""}`, () => `<div class="fx-line"><span>Ngân sách</span><b>${n(x.target) ? vnd(x.target) : "—"}</b></div><div class="fx-line"><span>Đã chi</span><b>${vnd(c)}</b></div>${n(x.target) ? `<div class="fx-line"><span>${c > x.target ? "Vượt" : "Còn lại"}</span><b class="${c > x.target ? "fhv-neg" : "fhv-pos"}">${vnd(Math.abs(x.target - c))}</b></div>` : ""}${x.done.length > 1 ? `<div class="fx-line"><span>Xong ngày</span><b>${fmtDateVN(x.done)}</b></div>` : ""}${[].concat(x.details || []).map(d => `<div class="fx-line sub"><span>✓ ${esc(fullMoney(d))}</span></div>`).join("")}
      <div class="pm-btns">${openBtn("project", x.id, "Sửa")}${b > 0 ? openBtn("move", x.id, `Còn dư ${vnd(b)}, chuyển đi`) : ""}<button type="button" class="fhv-btn sm" data-a="hvmReopen" data-id="${esc(x.id)}">Mở lại thành mục tiêu</button></div>`, false, "fx-sub"); }).join("")}<div class="pm-btns">${openBtn("project", "", "+ Dự án đã xong")}</div>`;

  return `<div class="pm">
    <div class="fx-kpis k3">${kpi("Tổng tài sản", w.known ? vnd(w.total) : NA, "Tài khoản, tiết kiệm, vàng bạc", w.known && { t: "own" })}${kpi("Nợ phải trả", w.debtKnown ? vnd(w.debt) : `<span class="fx-na">Chưa xác nhận</span>`, `Hiếu ${vnd(w.debtHieu)}, Vi ${vnd(w.debtVi)}${w.giftDebt ? `, tiền mừng ${vnd(w.giftDebt)}` : ""}`, w.debtKnown && { t: "owe" }, "fhv-neg")}${kpi("Tài sản ròng", w.known && w.debtKnown ? vnd(w.net) : NA, "Tổng tài sản trừ nợ", w.known && w.debtKnown && { t: "net" }, w.net < 0 ? "fhv-neg" : "")}</div>
    ${share}${old ? `<div class="fhv-alert warn"><span>Có ${old} mục từ bản Finance cũ chưa được cộng vào tổng.</span>${openBtn("wealth", "", "Kiểm tra")}</div>` : ""}
    ${dup.map(x => `<div class="fhv-alert warn"><span>"${esc(x.a.name || x.a.party)}" được khai báo hai lần nên đang bị cộng đôi. Mở ra và bấm Ẩn nếu đúng là một.</span>${openBtn(x.k, x.a.id, "Mở")}</div>`).join("")}
    ${w.known ? people : ""}
    <div class="pm-two"><div class="pm-col">${accCard}${debtCard}</div><div class="pm-col">${savCard}${othCard}</div></div>
    ${fold(moneyUi.open, "s_done", "Dự án đã hoàn thành", `${done.length || "Chưa có"}`, projects)}</div>`;
}
