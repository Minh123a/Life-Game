// CỬA SỔ NHẬP + HÀNH ĐỘNG: tài khoản, tài sản, nợ, ngân sách, quỹ, xử lý vượt ngân sách.
import { state } from "../store.js";
import { esc } from "../views.js";
import { vnd, uid, fmtDateVN, USERS, PRIORITIES } from "./finData.js";
import { todayStr } from "./engine.js";
import { OUT_TAG, fcMonth, forecast, isFundPlan, isIncomePlan, isOutside, accountBalance, assetValue, debtLeft, isSaving, kindOf, ready, wealth, fundBalance, budgetLine, baseLimit, quotaOf, isFundSpend, fundIdOf, isGift, isGoal, isOpen, gifts, amt, GIFT_FUND, GIFT_CAT, MOVE_TAG, GROUPS, GROUP_FUNDS, PARENT_FUNDS, FUND_ORDER, DUE_DAY, parentOf, depositOf, depositNote, deposits, unassigned, chiOf, isMetal, fundFor, SPEND_FUNDS, fundMonth, parseAssets, hasAsset, isOldPay, interest, ymOf, LOSS_SHARE, defaultPlace, noAccount, oldItems, binItems, addMonths, shiftMonth } from "./finCalc.js";
import { pushUpsert, pushDelete, pushData, pushFlags } from "./finSheets.js";
import { GOLD } from "./finGold.js";
import { isBoard, parseBoard } from "./finBoardData.js";
import { cloudModal } from "./finCloudUi.js";
import { cloud } from "./finCloud.js";
import { applyPlan, isPlanTable, parsePlan } from "./finPlanPaste.js";
import { goldQuote, refreshGold, whenText } from "./finPrice.js";
import { drill } from "./finDrill.js";
import { fundHistory, fundSetup } from "./finFunds.js";
import { txModal, presetDraft, clearDraft } from "./finEntry.js";
import { openBtn, readMoney, showMoney } from "./finUi.js";

export const moneyUi = { modal: null, open: {} }; // modal: { k, id, ...ngữ cảnh, back: cửa sổ trước đó }
const F = () => state.finance;
const $ = id => document.getElementById(id), val = id => ($(id)?.value || "").trim(), num = id => ($(id)?.dataset.money !== undefined ? readMoney($(id).value) : Number($(id)?.value || 0));
const OWNERS = ["Hiếu", "Vi", "Chung"];
export const ASSET_TYPES = ["Tiết kiệm", "Vàng", "Bạc", "Kinh doanh", "Đầu tư", "Khác"];
const find = (k, id) => (F()[k] || []).find(x => String(x.id) === String(id));
const n = x => Number(x) || 0;

/* ---------- mảnh giao diện dùng chung ---------- */
const field = (label, html, cls = "") => `<label class="fhv-field ${cls}">${label}${html}</label>`;
const input = (id, label, v = "", o = {}) => field(label, `<input id="${id}" class="fhv-in" type="${o.type || "text"}" ${o.type === "number" ? `inputmode="decimal" step="any" ${o.neg ? "" : `min="0"`}` : ""} value="${esc(v ?? "")}" placeholder="${esc(o.ph || "")}"/>`, o.cls);
const money = (id, label, v, o = {}) => field(label, `<input id="${id}" class="fhv-in" type="text" ${o.neg ? "" : `inputmode="numeric"`} autocomplete="off" data-money="${o.neg ? "neg" : ""}" value="${showMoney(v || v === 0 ? Math.round(n(v)) : "")}"/>`, o.cls);
const select = (id, label, list, cur, o = {}) => field(label, `<select id="${id}" class="fhv-in">${list.map(x => { const [v, t] = Array.isArray(x) ? x : [x, x]; return `<option value="${esc(v)}" ${String(v) === String(cur ?? "") ? "selected" : ""}>${esc(t)}</option>`; }).join("")}</select>`, o.cls);
const btn = openBtn;
/** Mua một món trong Quỹ 6 đến 9: lấy tiền riêng của món nếu có, không thì lấy của quỹ chứa nó. */
const payFund = x => (fundBalance(F(), x) > 0 ? x : find("funds", parentOf(x)) || x);
/** Mọi nơi có thể giữ tiền: tài khoản + tài sản đã khai báo. */
export const places = (savingsToo = true) => [...F().accounts.filter(ready).map(a => [a.id, `${a.name} (${a.owner})`]), ...(savingsToo ? F().assets.filter(ready).map(a => [a.id, `${a.name} · ${a.type}`]) : [])];
export const placeName = id => find("accounts", id)?.name || find("assets", id)?.name || "";

// Thứ tự ưu tiên: số người dùng đã xếp (order), chưa xếp thì theo số quỹ.
const rank = x => { const i = FUND_ORDER.indexOf(x.id); return n(x.order) || (i >= 0 ? i + 1 : isGoal(x) ? 199 : 50); };
export const byOrder = (a, b) => rank(a) - rank(b);
const PRI = { Cao: 0, "Trung bình": 1, "Thấp": 2 };
/** Các quỹ trong một khung của tab Tài sản & Quỹ, đúng thứ tự đang hiện. */
export function cardFunds(goal) {
  const inGoal = x => x.id === GIFT_FUND || isGoal(x);
  return F().funds.filter(x => isOpen(x) && inGoal(x) === goal && !parentOf(x)).sort((a, b) => byOrder(a, b) || !!a.hold - !!b.hold || (PRI[a.priority] ?? 1) - (PRI[b.priority] ?? 1) || String(a.deadline || "9").localeCompare(String(b.deadline || "9")));
}
/** Danh sách quỹ để chọn, theo số thứ tự. Món nằm trong Quỹ 6 đến 9 dùng tiền của quỹ đó nên chỉ hiện khi món còn tiền riêng. */
export const fundOptions = (keepId, skip) => F().funds.filter(x => x.id === keepId || (isOpen(x) && x.id !== GIFT_FUND && x.id !== skip && (!parentOf(x) || fundBalance(F(), x) > 0))).sort(byOrder).map(x => [x.id, x.name]);

/** Tháng này đã có lần đóng nào chưa: "old" là lịch sử đã dán, "live" là lần đóng ghi trên trang. */
const payState = r => { const a = F().fundLogs.filter(l => ymOf(l) === r.month && n(l.amount) > 0); return a.some(isOldPay) ? "old" : a.length ? "live" : ""; };
const gainText = d => (d < 0 ? `đang lỗ ${vnd(-d)}` : d > 0 ? `đang lời ${vnd(d)}` : "hòa vốn");

/* ---------- từng cửa sổ ---------- */
const SPEND_CATS = GROUPS.flatMap(g => g.cats).filter(c => c !== GIFT_CAT);
const CAT_HINT = { "Sinh hoạt": "ăn uống, thực phẩm, điện nước", "Gia đình": "con cái", "Mua sắm": "quần áo, mỹ phẩm", "Giải trí": "game, sở thích" };
/** Bảng trước và sau khi trừ các khoản chi cũ đang được chọn. */
const applyRows = (rows, on) => [...new Set(rows.map(r => r.fundId))].map(id => { const x = find("funds", id), b = fundBalance(F(), x), v = on.filter(r => r.fundId === id).reduce((s, r) => s + amt(r.t), 0); return `<tr><td>${esc(x.name)}</td><td class="num">${vnd(b)}</td><td class="num">${vnd(v)}</td><td class="num ${b < v ? "fhv-neg" : ""}">${vnd(b - v)}</td></tr>`; }).join("");
document.addEventListener("change", e => {
  const pick = [...document.querySelectorAll(".gf-old input")], all = document.getElementById("m-all");
  if (e.target === all) pick.forEach(i => { i.checked = all.checked; }); else if (all && pick.includes(e.target)) all.checked = pick.every(i => i.checked);
  const box = e.target.closest?.(".gf-apply"), t = document.getElementById("m-apply"); if (!box || !t) return;
  const on = new Set([...box.querySelectorAll("input:checked")].map(i => i.value)), rows = unassigned(F()); t.innerHTML = applyRows(rows, rows.filter(r => on.has(r.t.id)));
});
import { closeModal, closeMonth } from "./finClose.js";
const V = {
  wealth() {
    const f = F(), w = wealth(f), old = oldItems(f).length, bin = binItems(f).length;
    const line = (k, x, v, sub) => `<div class="pm-line"><span><b>${esc(x.name || x.party || "Chưa đặt tên")}</b><small>${sub}</small></span><b>${ready(x) ? vnd(v) : `<span class="fhv-warn">Chưa xác nhận</span>`}</b>${btn(k, x.id, ready(x) ? "Sửa" : "Xác nhận")}</div>`;
    const sec = (t, k, rows, add) => `<h4>${t}</h4>${rows || `<p class="pm-note">Chưa có.</p>`}${btn(k, "", add)}`;
    return ["Tài khoản, tài sản và nợ", `
      ${old ? `<div class="fhv-alert warn"><span>${old} mục cũ chưa cộng vào tổng</span>${btn("old", "", "Kiểm tra")}</div>` : ""}
      ${sec("Tiền mặt và ngân hàng", "account", f.accounts.filter(a => !a.archived).map(a => line("account", a, accountBalance(f, a), `${a.type === "cash" ? "Tiền mặt" : "Ngân hàng"} · ${esc(a.owner || "từ bản cũ")}`)).join(""), "+ Tài khoản")}
      ${sec("Tiết kiệm và tài sản khác", "asset", f.assets.filter(a => !a.archived).map(a => line("asset", a, assetValue(f, a), `${esc(kindOf(a) || "Khác")} · ${esc(a.owner || "từ bản cũ")}${a.qty ? ` · ${esc(a.qty)}` : ""}${!isSaving(a) && n(a.cost) ? ` · mua ${vnd(a.cost)}, ${gainText(assetValue(f, a) - n(a.cost))}` : ""}`)).join(""), "+ Tài sản")}
      ${btn("paste", "", "Dán từ bảng")}
      ${sec("Nợ phải trả", "debt", f.debts.filter(d => !d.archived && d.kind !== "lend").map(d => line("debt", d, debtLeft(f, d), `${esc(d.owner || "từ bản cũ")}${d.due ? ` · hạn ${fmtDateVN(d.due)}` : ""}`)).join(""), "+ Khoản nợ")}
      ${w.giftDebt ? `<div class="pm-line"><span><b>Tiền mừng cưới phải mừng lại</b><small>Xem từng người ở phần Mục tiêu</small></span><b>${vnd(w.giftDebt)}</b></div>` : ""}
      <div class="pm-line pm-total"><span>Tổng tài sản − nợ</span><b>${vnd(w.net)}</b></div>${!old && bin ? btn("old", "", `Mục đã xóa (${bin})`) : ""}`, null];
  },
  old(m) { // mục của bản cũ: xác nhận từng mục để cộng vào tổng, hoặc chọn nhiều rồi xóa; đã xóa thì khôi phục được
    const f = F(), rows = oldItems(f), bin = binItems(f), name = o => esc(o.x.name || o.x.party || "Chưa đặt tên"), kind = o => (o.k === "account" ? (o.x.type === "cash" ? "Tiền mặt" : "Ngân hàng") : o.k === "debt" ? "Nợ phải trả" : esc(kindOf(o.x) || "Khác"));
    const undo = [].concat(m.undo || []).filter(id => bin.some(o => o.x.id === id));
    return ["Mục cũ chưa cộng vào tổng", `${undo.length ? `<div class="fhv-alert info" role="status"><span>Đã xóa ${undo.length} mục</span><button type="button" class="fhv-btn sm pri" data-a="hvmBack" data-id="*">Hoàn tác</button></div>` : ""}
      ${rows.length ? `<label class="gf-all"><input type="checkbox" id="m-all"/> Chọn tất cả ${rows.length} mục</label>
      <div class="gf-apply gf-old">${rows.map(o => `<div><label><input type="checkbox" value="${esc(o.x.id)}"/><span>${name(o)}<small>${kind(o)}</small></span><b>${vnd(o.v)}</b></label>${btn(o.k, o.x.id, "Xác nhận")}</div>`).join("")}</div>
      <p class="pm-note">Xác nhận: kiểm tra số rồi cộng vào tổng. Xóa: bỏ khỏi danh sách, khôi phục được.</p>` : `<p class="pm-note">Không còn mục nào chờ kiểm tra.</p>`}
      ${bin.length ? `<details ${m.bin ? "open" : ""}><summary>Đã xóa (${bin.length})</summary>${bin.map(o => `<div class="pm-line"><span><b>${name(o)}</b><small>${kind(o)}${o.x.owner ? `, ${esc(o.x.owner)}` : ""}</small></span><b>${vnd(o.v)}</b><button type="button" class="fhv-btn sm" data-a="hvmBack" data-id="${esc(o.x.id)}">Khôi phục</button></div>`).join("")}</details>` : ""}`, null, rows.length ? "Xóa mục đã chọn" : ""];
  },
  account(m) {
    const a = find("accounts", m.id) || {}, cur = a.owner ? accountBalance(F(), a) : a.balance;
    return [m.id ? "Tài khoản" : "Thêm tài khoản", `${input("m-name", "Tên", a.name, { ph: "VD: Vietcombank Hiếu" })}<div class="fd-form">${select("m-type", "Loại", [["bank", "Ngân hàng"], ["cash", "Tiền mặt"]], a.type === "cash" ? "cash" : "bank")}${select("m-owner", "Của ai", OWNERS, a.owner || "Hiếu")}</div>
      ${money("m-bal", "Số dư thật hiện tại", cur, { neg: true })}<p class="pm-note">Nhập đúng số đang thấy trong app ngân hàng hoặc trong ví. Từ lúc này, thu chi có chọn tài khoản sẽ tự cộng trừ.</p>`, m.id];
  },
  asset(m) {
    const a = find("assets", m.id) || { type: m.t || "Tiết kiệm", fundId: m.f }, s = isSaving(a), cur = a.owner ? assetValue(F(), a) : s ? a.openingPrincipal : a.value, mt = isMetal(a), gold = mt && kindOf(a) === "Vàng";
    const funds = [["", "Không thuộc quỹ nào"], ...F().funds.filter(x => !x.archived && (!parentOf(x) || x.id === a.fundId)).sort(byOrder).map(x => [x.id, x.name])];
    return [m.id ? "Tài sản" : "Thêm tài sản", `${m.id ? "" : `<div class="pm-seg">${ASSET_TYPES.map(t => `<button type="button" class="fhv-btn sm ${t === a.type ? "pri" : ""}" data-a="hvmOpen" data-k="asset" data-t="${t}">${t}</button>`).join("")}</div>`}
      ${m.id && !s ? select("m-type", "Loại", [...new Set([...ASSET_TYPES.filter(t => t !== "Tiết kiệm"), a.type || "Khác"])].map(t => [t, t]), kindOf({ ...a, type: a.type || "Khác" })) : `<input type="hidden" id="m-type" value="${esc(a.type || "Khác")}"/>`}${input("m-name", "Tên", a.name, { ph: s ? "VD: Sổ tiết kiệm trả nợ" : "VD: Nhẫn vàng" })}
      <div class="fd-form">${select("m-owner", "Của ai", OWNERS, a.owner || "Chung")}${money("m-val", s ? "Tiền gốc đang gửi" : "Giá trị hiện tại", cur)}
      ${s ? input("m-rate", "Lãi suất (%/năm)", a.rate, { type: "number", ph: "VD: 8.9" }) + select("m-method", "Cách tính lãi", [["simple", "Lãi đơn"], ["compound", "Nhập lãi vào gốc hằng tháng"]], a.method) + input("m-start", "Ngày gửi", a.startDate || todayStr(), { type: "date" }) + input("m-end", "Ngày đáo hạn", a.maturityDate, { type: "date" })
        : (mt ? input("m-chi", "Số chỉ (1 lượng = 10 chỉ)", chiOf(a) || "", { type: "number", ph: "VD: 2" }) + (gold ? select("m-src", "Giá lấy theo", [["", "Tự nhập giá"], ...Object.entries(GOLD)], a.priceSrc || "") : "") + money("m-unit", "Giá mua lại mỗi chỉ", a.unitPrice || "") : input("m-qty", "Số lượng", a.qty, { ph: "VD: 1 chiếc" })) + money("m-cost", "Tổng tiền đã mua", a.cost || "") + input("m-buy", "Ngày mua", a.buyDate, { type: "date" }) + input("m-share", "Nếu lỗ, Hiếu chịu (%)", a.shareHieu ?? LOSS_SHARE, { type: "number" })}</div>
      ${mt ? `<p class="pm-note" id="m-price" role="status">${a.unitPrice ? `Giá ${a.priceSrc ? "" : "nhập tay "}lúc ${whenText(a.priceAt)}.` : gold ? "Chọn loại vàng để lấy giá mua vào từ vang.today." : "Chưa có nguồn giá bạc tự động, hãy nhập giá cửa hàng mua lại."}</p>` : ""}
      ${s ? select("m-fund", "Tiền này thuộc quỹ", funds, a.fundId) : ""}${input("m-note", "Ghi chú", a.note)}
      ${s ? `<p class="pm-note">Nếu tiền này lấy từ một tài khoản đã khai báo: để gốc bằng 0, lưu lại, rồi ghi một giao dịch Chuyển ở HISTORY.</p>` : ""}`, m.id];
  },
  setup() { return ["Thiết lập quỹ", fundSetup(F()), null]; },
  flow() { return ["Lịch sử đóng góp", fundHistory(F()), null]; },
  gone() { // dòng bị gỡ khi đồng bộ: khôi phục thì gửi lại lên Sheet
    const a = (F().sync?.removed || []).map((r, i) => ({ r, i })).slice(0, 50), kind = { FUNDS: "Quỹ, mục tiêu", FUND_LOGS: "Đóng quỹ", HISTORY: "Thu chi", FORECAST: "Dự kiến", ACCOUNTS: "Tài khoản", ASSETS: "Tài sản", DEBTS: "Nợ", BUDGETS: "Ngân sách", WISHLIST: "Mua sắm" };
    return ["Dòng bị gỡ khi đồng bộ", `<p class="pm-note">Các dòng này không còn trên Google Sheet, hoặc đã bị xóa ở máy khác. Khôi phục thì dòng hiện lại và được gửi lên Sheet.</p>${a.map(({ r, i }) => { const x = r.row || {}, v = x.amount ?? x.balance ?? x.value ?? x.openingPrincipal ?? x.opening ?? x.saved ?? x.limit; return `<div class="pm-line"><span><b>${esc(x.content || x.name || x.party || x.category || find("funds", x.fundId)?.name || "Không có tên")}</b><small>${[kind[r.sheet] || "", esc(x.person || x.actor || x.owner || ""), x.date ? fmtDateVN(x.date) : ""].filter(Boolean).join(", ")}</small></span><b>${vnd(v)}</b><button type="button" class="fhv-btn sm" data-a="hvRestore" data-i="${i}">Khôi phục</button></div>`; }).join("") || `<p class="pm-note">Không có dòng nào.</p>`}`, null];
  },
  giftdue() { return ["Ngày trả tiền mừng cưới", input("m-date", "Dự kiến mừng lại xong trước ngày", find("funds", GIFT_FUND)?.deadline, { type: "date" }), null]; },
  board(m) { // bảng tổng quát dán từ Google Sheets: xem trước, chọn dòng rồi mới ghi
    const r = parseBoard(F(), m.text, todayStr().slice(0, 4)), pl = [["", "Không ghi"], ...places(false)];
    const row = (key, o, title, sub, v, more = "") => `<div><label><input type="checkbox" value="${key}" ${o.has || o.warn ? "" : "checked"} ${o.has ? "disabled" : ""}/><span>${esc(title)}<small>${sub}</small></span><b>${vnd(v)}</b></label>${more}</div>`;
    const sec = (t, a) => (a.length ? `<h4>${t}</h4>${a.join("")}` : "");
    const note = o => (o.has ? `<b>đã có trên máy${o.paid ? `: ${vnd(o.paid)}` : ""}</b>` : o.warn ? `<b class="fhv-warn">${o.paid ? `tháng này đã ghi ${vnd(o.paid)}, ` : ""}có thể trùng</b>` : "");
    const subs = (...a) => a.filter(Boolean).join(" · ");
    return ["Kiểm tra trước khi thêm", `<div class="gf-apply gf-old gf-board">
      ${sec("Đóng quỹ", r.pays.map((o, i) => row(`p${i}`, o, o.x.name, subs(o.person, `tháng ${+o.date.slice(5, 7)}/${o.date.slice(0, 4)}`, note(o)), o.v)))}
      ${sec("Gửi tiết kiệm", r.deps.map((o, i) => row(`d${i}`, o, o.x.name, subs(o.person, fmtDateVN(o.date), `${String(o.rate).replace(".", ",")}%/năm`, o.end ? `đến ${fmtDateVN(o.end)}` : "", note(o)), o.v)))}
      ${sec("Nợ", r.debts.map((o, i) => row(`n${i}`, o, o.name, subs(o.due ? `trả ${fmtDateVN(o.due)}` : "", o.has ? `<b>đã có trên máy: ${vnd(o.now)}</b>` : o.warn ? `<b class="fhv-warn">có thể trùng với "${esc(o.near)}"</b>` : ""), o.v, o.has ? "" : `<select id="m-o${i}" class="fhv-in" aria-label="Nợ của ai">${OWNERS.map(x => `<option ${x === "Chung" ? "selected" : ""} value="${x}">Của ${x === "Chung" ? "cả hai" : x}</option>`).join("")}</select>`)))}
      ${r.gift ? sec("Mừng cưới", [row("g", { has: !r.gift.due || r.gift.due === r.gift.cur }, `Đặt ngày trả ${r.gift.due ? fmtDateVN(r.gift.due) : ""}`, `Số phải mừng lại lấy từ danh sách người mừng: ${vnd(r.gift.now)}${r.gift.v !== Math.round(r.gift.now) ? `. Bảng ghi ${vnd(r.gift.v)}` : ""}`, r.gift.now)]) : ""}</div>
      ${r.deps.length && pl.length > 1 ? `<div class="fd-form">${select("m-fh", "Tiền Hiếu gửi lấy từ", pl, "")}${select("m-fv", "Tiền Vi gửi lấy từ", pl, "")}</div><p class="pm-note">Nếu số dư tài khoản chưa trừ khoản gửi, hãy chọn tài khoản để tiền không bị cộng hai lần.</p>` : ""}
      <p class="pm-note">Các cột Tổng, Lãi, Đã tiết kiệm do app tự tính nên không lấy từ bảng.</p>${r.skipped.length ? `<p class="pm-note">Chưa đọc được: ${esc(r.skipped.join("; ").slice(0, 200))}</p>` : ""}`, null, "Thêm các dòng đã chọn"];
  },
  paste(m) { // dán bảng tài sản: chỉ thêm vào, không thay dữ liệu đang có
    if (!m.rows) return ["Dán từ bảng", `<p>Chép các dòng từ bảng của bạn rồi dán vào đây. Dán được bảng dự kiến (Tháng 1, Tháng 2 cạnh nhau) và bảng tổng quát (Quỹ, Hiếu đóng, Vi đóng, Nợ). Tài sản: ngày mua, tên, giá mua, lời hoặc lỗ, người mua. Tiền đóng quỹ cũ: tháng, Hiếu, Vi.</p><textarea id="m-text" class="fhv-in" rows="8" aria-label="Bảng cần dán">${esc(m.text || "")}</textarea>${input("m-term", "Kỳ hạn các khoản tiết kiệm (tháng)", 6, { type: "number" })}<p class="pm-note">Số liệu chỉ lưu trên máy này. Bước sau cho xem trước, chưa ghi gì.</p>`, null, "Xem trước"];
    return ["Kiểm tra trước khi thêm", `<div class="gf-apply gf-paste">${m.rows.map((r, i) => { const has = hasAsset(F(), r), s = r.type === "Tiết kiệm"; const out = s && r.end && r.end <= todayStr(), it = s && interest(r.cost, r.rate, r.date, r.end); return `<label><input type="checkbox" value="${i}" ${has || out ? "" : "checked"} ${has ? "disabled" : ""}/><span>${esc(r.name)}<small>${fmtDateVN(r.date)} · ${esc(r.owner)} · ${has ? "đã có trên máy" : s ? (out ? `đã đến hạn ${fmtDateVN(r.end)}, chọn nếu vẫn còn gửi` : `${r.end ? `đáo hạn ${fmtDateVN(r.end)}` : "không kỳ hạn"}, lãi dự kiến ${vnd(it.total)}`) : `giờ còn ${vnd(r.value)}, ${gainText(r.value - r.cost)}`}</small></span><b>${vnd(r.cost)}</b></label>`; }).join("")}
      ${m.months.map((r, i) => { const has = payState(r); return `<label><input type="checkbox" value="m${i}" ${has ? "" : "checked"} ${has === "old" ? "disabled" : ""}/><span>Đóng quỹ tháng ${r.month.slice(5)}/${r.month.slice(0, 4)}<small>Hiếu ${vnd(r.h)} · Vi ${vnd(r.v)}${has === "old" ? " · đã có trên máy" : has ? " · tháng này đã có lần đóng khác, thêm có thể bị trùng" : ""}</small></span><b>${vnd(r.h + r.v)}</b></label>`; }).join("")}</div>
      ${m.months.length ? `<p class="pm-note">Tiền đóng quỹ cũ chỉ là lịch sử trong bảng theo tháng, không cộng vào số dư quỹ hay tài sản.</p>` : ""}
      ${m.skipped.length ? `<p class="pm-note">Bỏ qua ${m.skipped.length} dòng không phải tài sản: ${esc(m.skipped.join("; ").slice(0, 200))}</p>` : ""}<p class="pm-note">Lỗ chưa bán không tính là chi. Phần lỗ tạm chia Hiếu ${LOSS_SHARE}%, Vi ${100 - LOSS_SHARE}%, sửa được ở từng món.</p>`, null, "Thêm các dòng đã chọn"];
  },
  debt(m) {
    const d = find("debts", m.id) || {}, cur = d.owner ? debtLeft(F(), d) : d.principal !== undefined ? n(d.principal) - n(d.paid) : "";
    return [m.id ? "Khoản nợ" : "Thêm khoản nợ", `${input("m-name", "Nợ ai", d.party, { ph: "VD: Ngân hàng, tên người cho vay" })}<div class="fd-form">${select("m-owner", "Nợ của", OWNERS, d.owner || "Hiếu")}${money("m-val", "Còn nợ hiện tại", cur)}${money("m-principal", "Số vay ban đầu (nếu nhớ)", d.principal)}${input("m-due", "Hạn trả", d.due, { type: "date" })}</div>${input("m-note", "Ghi chú", d.note)}
      <p class="pm-note">Mỗi lần trả, ghi giao dịch loại "Trả nợ" ở HISTORY và chọn khoản này. Số còn nợ tự giảm.</p>`, m.id];
  },
  budget(m) {
    const p = m.p || "Hiếu", ym = m.ym || F().filters.month;
    return ["Ngân sách chi tiêu", `<div class="pm-seg">${OWNERS.map(o => `<button type="button" class="fhv-btn sm ${o === p ? "pri" : ""}" data-a="hvmOpen" data-k="budget" data-p="${o}" data-ym="${ym}">${o}</button>`).join("")}</div>
      <p class="pm-note">${p === "Chung" ? "Dành cho khoản chi có phạm vi Chung." : `Dành cho khoản chi cá nhân của ${p}.`} Bỏ trống hoặc 0 là không đặt hạn mức. Lưu trước khi đổi sang người khác.</p>
      <input type="hidden" id="m-p" value="${p}"/><input type="hidden" id="m-ym" value="${ym}"/><div class="fd-form">${GROUPS.flatMap(g => g.cats).map((c, i) => money(`m-b${i}`, c, baseLimit(F(), p, c, ym) || "")).join("")}</div>
      ${select("m-scope", "Áp dụng", [["", "Mọi tháng"], [ym, `Chỉ tháng ${ym.slice(5)}/${ym.slice(0, 4)}`]], "")}`, null, "Lưu ngân sách"];
  },
  log(m) {
    const f = F(), l = find("fundLogs", m.id) || {}, pl = [["", "Không ghi"], ...places()];
    return [m.id ? "Sửa lần đóng quỹ" : "Đóng quỹ", `<div class="fd-form">${select("m-person", "Người đóng", USERS, l.person || m.p || "Hiếu")}${input("m-date", "Ngày đóng", l.date || todayStr(), { type: "date" })}</div>
      ${select("m-fund", "Quỹ", fundOptions(l.fundId, ""), l.fundId || m.f)}${money("m-val", "Số tiền", l.amount)}
      <div class="fd-form">${select("m-from", "Tiền lấy từ", pl, l.accountId)}${select("m-to", "Chuyển sang", [["", "Để nguyên chỗ cũ"], ...places()], l.toAccountId)}</div>${input("m-note", "Ghi chú", l.note)}
      <p class="pm-note">Đóng quỹ không phải là chi: tổng tài sản giữ nguyên, chỉ phần "dùng được ngay" giảm.</p>`, m.id];
  },
  fund(m) {
    const f = F(), x = find("funds", m.id) || {}, goal = m.id ? isGoal(x) : m.t === "goal", fixed = x.fixHieu != null || x.fixVi != null || !m.id;
    const quota = `${select("m-mode", "Cách tính tiền đóng mỗi tháng", [["fixed", "Số tiền cố định"], ["ratio", "Phần trăm thu nhập"]], fixed ? "fixed" : "ratio")}
      <div class="fd-form">${money("m-h", "Hiếu: số tiền mỗi tháng", m.id ? quotaOf(f, x, "Hiếu") || "" : "")}${money("m-v", "Vi: số tiền mỗi tháng", m.id ? quotaOf(f, x, "Vi") || "" : "")}${input("m-rh", "Hiếu: % thu nhập", x.ratioHieu ?? x.ratio ?? 0, { type: "number" })}${input("m-rv", "Vi: % thu nhập", x.ratioVi ?? x.ratio ?? 0, { type: "number" })}</div>
      ${input("m-due", `${goal ? "Hạn đóng: ngày trong tháng (trống là cuối tháng)" : `Hạn đóng: ngày trong tháng (trống là ngày ${DUE_DAY})`}`, x.dueDay, { type: "number" })}
      <p class="pm-note">Theo phần trăm: tính trên thu nhập tham chiếu, Hiếu ${vnd(f.config.incomeHieu)}, Vi ${vnd(f.config.incomeVi)}. ${btn("income", "", "Sửa thu nhập")}</p>`;
    return [`${m.id ? "Sửa" : "Thêm"} ${goal ? "mục tiêu" : "quỹ hằng tháng"}`, `<input type="hidden" id="m-kind" value="${goal ? "goal" : "monthly"}"/>${input("m-name", goal ? "Để dành cho việc gì" : "Tên quỹ", x.name, { ph: goal ? "VD: Mua ô tô" : "VD: Quỹ gia đình" })}
      ${goal ? `<div class="fd-form">${money("m-target", "Cần bao nhiêu (trống nếu chưa biết)", x.target || "")}${input("m-deadline", "Muốn xong trước ngày", x.deadline, { type: "date" })}${select("m-pri", "Ưu tiên", PRIORITIES, x.priority || "Trung bình")}${select("m-hold", "Trạng thái", [["", "Đang gom"], ["x", "Tạm hoãn"]], x.hold ? "x" : "")}</div>${input("m-note", "Ghi chú", x.note)}
        ${GROUP_FUNDS.includes(x.id) ? `<p class="pm-note">Để trống số tiền thì app cộng giá các món bên trong.</p>` : select("m-parent", "Nằm trong", [["none", "Đứng riêng"], ...PARENT_FUNDS.map(id => [id, find("funds", id)?.name]).filter(e => e[1])], m.id ? parentOf(x) || "none" : m.f || "none")}
        <details class="pm-more" ${quotaOf(f, x, "Hiếu") + quotaOf(f, x, "Vi") ? "open" : ""}><summary>Đặt số tiền góp mỗi tháng (không bắt buộc)</summary>${quota}</details>` : `${money("m-target", "Cần đạt tổng cộng (trống nếu không có)", x.target || "")}${quota}${select("m-after", "Bắt đầu đóng", [["", "Ngay bây giờ"], ...f.funds.filter(y => isOpen(y) && !isGoal(y) && y.id !== x.id && y.id !== GIFT_FUND && y.afterId !== x.id && n(y.target) > 0 || y.id === x.afterId).sort(byOrder).map(y => [y.id, `Khi xong ${y.name}`])], x.afterId)}`}`, m.id && x.id !== GIFT_FUND && !x.archived ? m.id : null];
  },
  dep(m) { // khoản gửi tiết kiệm của Quỹ 3, 5, 10
    const f = F(), l = find("fundLogs", m.id) || {}, d = (m.id && depositOf(l)) || {}, id = l.fundId || m.f, x = find("funds", id), gift = id === GIFT_FUND, acc = [["", "Không ghi"], ...places(false)];
    return [`Gửi tiết kiệm: ${x.name}`, `<div class="fd-form">${input("m-date", "Ngày gửi", l.date || todayStr(), { type: "date" })}${money("m-val", "Số tiền gửi", d.p)}${input("m-rate", "Lãi suất (%/năm)", d.r, { type: "number", ph: "VD: 9" })}${input("m-end", "Ngày đáo hạn (nếu có)", d.e, { type: "date" })}
      ${select("m-person", "Người gửi", USERS, l.person || "Hiếu")}${select("m-from", "Tiền lấy từ", acc, l.accountId)}</div>
      ${gift ? "" : select("m-new", "Số tiền này là", [["x", "Tiền mới đóng vào quỹ"], ["", `Tiền đã có sẵn trong quỹ (${vnd(fundBalance(f, x))})`]], m.id && !n(l.amount) ? "" : "x")}
      ${select("m-method", "Cách tính lãi", [["", "Lãi đơn"], ["compound", "Nhập lãi vào gốc hằng tháng"]], d.m)}${input("m-note", "Ghi chú", d.note, { ph: "VD: Ngân hàng, số sổ" })}
      ${m.id ? `<div class="fd-form">${input("m-closed", "Đã rút ngày (trống nếu đang gửi)", d.c, { type: "date" })}${select("m-to", "Tiền gốc về tài khoản", acc, d.to)}</div>` : ""}
      <p class="pm-note">${gift ? "Tiền lấy từ quỹ Mừng cưới, số dư quỹ không đổi." : "Tiền mới đóng thì quỹ tăng thêm và tính là đã đóng tháng đó."} Lãi chỉ là dự kiến, khi nhận hãy ghi một khoản Thu với danh mục Lãi.</p>`, m.id];
  },
  batch(m) { // đầu tháng đóng một lần cho mọi quỹ
    const f = F(), ym = f.filters.month, today = todayStr(), rows = f.funds.filter(isOpen).sort(byOrder).map(x => ({ x, m: fundMonth(f, x, ym, today) })).filter(o => o.m.quota || cardFunds(false).includes(o.x)); // quỹ hằng tháng luôn có ô, kể cả khi chưa đặt mức góp
    return [`Đóng tiền tháng ${+ym.slice(5)}`, rows.length ? `${input("m-date", "Ngày đóng", ym === today.slice(0, 7) ? today : `${ym}-01`, { type: "date" })}
      <div class="fd-form">${rows.map(({ x, m: q }) => USERS.map(u => money(`m-b-${u === "Vi" ? "v" : "h"}-${x.id}`, `${u}: ${esc(x.name)}`, Math.max(0, u === "Vi" ? q.qv - q.v : q.qh - q.h) || "")).join("")).join("")}</div>
      <p class="pm-note">Số điền sẵn là phần còn thiếu theo mức góp. Ô nào chưa đóng thì xóa trống.</p>` : `<p>Chưa quỹ nào có mức góp hằng tháng. Bấm vào từng quỹ, chọn Sửa để đặt.</p>`, null, "Ghi đã đóng"];
  },
  catfund() { // loại chi nào tự trừ quỹ nào
    const f = F(), opts = [...f.funds.filter(x => SPEND_FUNDS.includes(x.id) && isOpen(x)).map(x => [x.id, x.name]), ["", "Tự chọn khi ghi"]];
    return ["Loại chi nào trừ quỹ nào", `<div class="fd-form">${SPEND_CATS.map((c, i) => select(`m-c${i}`, CAT_HINT[c] ? `${c} (${CAT_HINT[c]})` : c, opts, fundFor(f, c))).join("")}</div>
      <p class="pm-note">Chỉ áp dụng cho khoản ghi từ bây giờ. Khoản đã trừ quỹ giữ nguyên.</p>`, null, "Lưu"];
  },
  apply() { // khoản chi cũ chưa trừ quỹ: xem trước rồi mới áp dụng
    const rows = unassigned(F());
    return ["Khoản chi cũ chưa trừ quỹ", `<table class="fhv-tbl pm-tbl"><thead><tr><th>Quỹ</th><th class="num">Đang có</th><th class="num">Sẽ trừ</th><th class="num">Còn</th></tr></thead><tbody id="m-apply">${applyRows(rows, rows.filter(r => !r.dup))}</tbody></table>
      <p class="pm-note">Nếu số dư quỹ đang ghi đã trừ các khoản này rồi thì đừng áp dụng, sẽ bị trừ hai lần. Khoản giống hệt nhau trong cùng tháng được bỏ chọn sẵn vì có thể ghi trùng.</p>
      <div class="gf-apply">${rows.map(({ t, fundId, dup }) => `<label><input type="checkbox" value="${esc(t.id)}" ${dup ? "" : "checked"}/><span>${fmtDateVN(t.date)} · ${esc(t.content)}<small>${esc(t.category)} → ${esc(find("funds", fundId).name)}${dup ? " · có thể trùng" : ""}</small></span><b>${vnd(amt(t))}</b></label>`).join("")}</div>`, null, "Trừ các khoản đã chọn"];
  },
  move(m) {
    const f = F(), x = find("funds", m.id), b = fundBalance(f, x);
    return [`Rút bớt từ ${x.name}`, `<p>Đang có <b>${vnd(b)}</b>.</p>${money("m-val", "Số tiền rút", "")}${select("m-to", "Chuyển sang", [["", "Tiền dùng chung (không thuộc quỹ nào)"], ...fundOptions("", x.id)])}
      <p class="pm-note">Chỉ đổi phần tiền được dành cho việc gì. Số dư tài khoản và tổng tài sản không đổi.</p>`, null, "Chuyển"];
  },
  done(m) {
    const f = F(), x = find("funds", m.id), b = fundBalance(f, payFund(x));
    return [`Hoàn thành: ${x.name}`, `<p>Đang có <b>${vnd(b)}</b> trong ${payFund(x) === x ? "mục tiêu này" : esc(payFund(x).name)}.</p>${money("m-val", "Đã chi thực tế, để 0 nếu không cần ghi chi", x.target || "")}
      <div class="fd-form">${select("m-person", "Người trả", USERS, "Hiếu")}${input("m-date", "Ngày", todayStr(), { type: "date" })}${select("m-cat", "Danh mục", GROUPS.flatMap(g => g.cats).filter(c => c !== GIFT_CAT), "Mua sắm")}${select("m-from", "Trả từ tài khoản", [["", "Không ghi"], ...places(false)], defaultPlace(f, "Hiếu"))}</div>
      <p class="pm-note">Khoản chi được ghi vào HISTORY, lấy tiền từ mục tiêu trước. Nếu chi nhiều hơn số đã gom, phần còn lại là chi thường.</p>`, null, "Hoàn thành"];
  },
  gift(m) {
    const t = find("historyTx", m.id) || {};
    return [m.id ? "Sửa tiền mừng" : "Nhận tiền mừng cưới", `${input("m-name", "Người mừng", t.content, { ph: "VD: Anh Nam, chị Lan" })}<div class="fd-form">${money("m-val", "Số tiền", t.amount ? amt(t) : "")}${input("m-date", "Ngày nhận", t.date || todayStr(), { type: "date" })}
      ${select("m-person", "Khách của", USERS, t.actor || "Hiếu")}${select("m-to", "Tiền đang ở", [["", "Không ghi"], ...places()], t.accountId)}</div>${input("m-note", "Ghi chú", t.note)}
      ${m.id ? select("m-closed", "Trạng thái", [["", "Còn phải mừng lại"], ["x", "Khép lại, không cần mừng nữa"]], t.giftClosed ? "x" : "") : ""}
      <p class="pm-note">Đây là khoản nợ phải mừng lại, không tính vào thu nhập. Tiền nằm trong quỹ Mừng cưới.</p>`, m.id];
  },
  back(m) {
    const g = gifts(F()).find(y => y.t.id === m.id);
    return [`Đi mừng lại ${g.t.content}`, `<p>Đã nhận <b>${vnd(amt(g.t))}</b>${g.back ? `, đã mừng lại ${vnd(g.back)}` : ""}.</p><div class="fd-form">${money("m-val", "Lần này mừng", g.left)}${input("m-date", "Ngày", todayStr(), { type: "date" })}${select("m-person", "Người trả", USERS, g.t.actor)}${select("m-from", "Trả từ tài khoản", [["", "Không ghi"], ...places(false)], defaultPlace(F(), g.t.actor))}</div>
      <p class="pm-note">Nợ và quỹ Mừng cưới cùng giảm. Phần mừng nhiều hơn số đã nhận được ghi là chi.</p>`, null, "Ghi lại"];
  },
  income() { const c = F().config; return ["Thu nhập tham chiếu mỗi tháng", `${money("m-h", "Hiếu", c.incomeHieu)}${money("m-v", "Vi", c.incomeVi)}<p class="pm-note">Chỉ dùng để tính định mức đóng quỹ theo phần trăm. Thu nhập thật vẫn lấy từ HISTORY.</p>`, null]; },
  cover(m) {
    const f = F(), l = budgetLine(f, m.p, m.c, m.ym);
    return ["Bù từ quỹ", `<p>${esc(m.p)} vượt <b class="fhv-neg">${vnd(l.open)}</b> ở mục ${esc(m.c)}, tháng ${m.ym.slice(5)}/${m.ym.slice(0, 4)}.</p>${select("m-fund", "Lấy từ quỹ", fundOptions().map(([id, t]) => [id, `${t}: còn ${vnd(fundBalance(f, find("funds", id)))}`]))}
      <p class="pm-note">Quỹ được chọn sẽ giảm ${vnd(l.open)}. Khoản chi trong HISTORY giữ nguyên và không bị ghi thêm lần nữa.</p>`, null, `Đồng ý, trừ quỹ ${vnd(l.open)}`];
  }
};
V.drill = drill;
V.tx = txModal;
V.logview = m => { const l = find("fundLogs", m.id) || {}; return ["Dòng trong sổ quỹ", `<p>${fmtDateVN(l.date)} · <b>${vnd(l.amount)}</b> · ${esc(find("funds", l.fundId)?.name || "Lịch sử đóng quỹ cũ, không cộng vào quỹ nào")}</p><p>${esc(l.note || "")}</p>`, m.id]; };
V.over = m => { // xử lý khoản vượt ngân sách
  const l = budgetLine(F(), m.p, m.c, m.ym), D = `data-p="${esc(m.p)}" data-c="${esc(m.c)}" data-ym="${m.ym}"`, KIND = { carry: "Đã trừ sang tháng sau", cover: "Đã bù từ quỹ", note: "Đã ghi nhận vượt" }, opt = (b, t) => `<div class="pm-line"><span>${t}</span>${b}</div>`;
  return [`${m.p === "Chung" ? "Chi chung" : m.p}: ${m.c}`, `<p>Tháng ${m.ym.slice(5)}/${m.ym.slice(0, 4)} đã chi <b>${vnd(l.actual)}</b> trên ngân sách ${vnd(l.limit)}.</p>
    ${l.open ? `<p>Còn <b class="fhv-neg">${vnd(l.open)}</b> vượt chưa xử lý. Chọn một cách:</p>${opt(`<button type="button" class="fhv-btn sm" data-a="hvmOver" data-v="carry" ${D}>Trừ tháng sau</button>`, "Tháng sau tiêu ít lại đúng phần vượt")}${opt(btn("cover", "", "Bù từ quỹ", "sm", D), "Lấy tiền của một quỹ khác bù vào")}${opt(`<button type="button" class="fhv-btn sm" data-a="hvmOver" data-v="note" ${D}>Chỉ ghi nhận</button>`, "Chấp nhận vượt, không đổi gì thêm")}` : ""}
    ${l.handled.map(b => opt(`<button type="button" class="fhv-btn sm" data-a="hvmUndo" data-id="${esc(b.id)}">Hoàn tác</button>`, `${KIND[b.kind] || ""}: ${vnd(b.amount)}`)).join("")}
    <div class="pm-btns">${btn("drill", "", "Xem các khoản đã chi", "sm", `data-t="out" ${D}`)}${btn("budget", "", "Sửa ngân sách", "sm", D)}</div>`, null];
};
V.sell = m => { // bán vàng, bạc, đầu tư hoặc rút sổ tiết kiệm
  const f = F(), a = find("assets", m.id), s = isSaving(a), v = assetValue(f, a), i = s && interest(v, a.rate, a.startDate, a.maturityDate, a.method), who = USERS.includes(a.owner) ? a.owner : "Hiếu";
  return [`${s ? "Rút" : "Bán"}: ${a.name}`, `<p>${s ? `Tiền gốc <b>${vnd(v)}</b>${a.maturityDate ? `, đáo hạn ${fmtDateVN(a.maturityDate)}` : ""}.` : `Giá trị đang ghi <b>${vnd(v)}</b>${n(a.cost) ? `, mua ${vnd(a.cost)}` : ""}.`}</p>
    <div class="fd-form">${money("m-val", s ? "Nhận về cả gốc và lãi" : "Bán được bao nhiêu", s ? (a.maturityDate && a.maturityDate <= todayStr() ? i.final : v) : v)}${input("m-date", "Ngày", todayStr(), { type: "date" })}${select("m-to", "Tiền về đâu", [["", "Không ghi"], ...places(false)], defaultPlace(f, who))}${select("m-person", "Người nhận", USERS, who)}</div>
    <p class="pm-note">${s ? "Phần nhiều hơn tiền gốc được ghi là khoản Thu, danh mục Lãi." : `Lời hay lỗ được lưu trong Tài sản & Quỹ, không ghi vào chi.${n(a.cost) ? ` Nếu lỗ: Hiếu chịu ${n(a.shareHieu ?? LOSS_SHARE)}%.` : ""}`}</p>`, null, s ? "Đã rút" : "Đã bán"];
};
V.cloud = () => cloudModal();
V.close = m => closeModal(m.ym || F().filters.month, todayStr());
cloud.open = () => { if (!moneyUi.modal || moneyUi.modal.k === "cloud") moneyUi.modal = { k: "cloud" }; };
V.plan = m => { // bảng dự kiến dán vào: xem trước từng tháng, chọn giữ hay thay khoản đang có
  const f = F(), today = todayStr(), r = parsePlan(f, m.text, today);
  return ["Kiểm tra trước khi ghi", `<div class="fc-prev">${r.months.map((o, i) => { const fresh = o.rows.some(x => !x.has), only = Object.fromEntries(r.months.map(z => [z.ym, "skip"])), at = how => { const g = { ...f, forecasts: f.forecasts.map(x => ({ ...x })) }; applyPlan(g, r, { ...only, [o.ym]: how }, () => "x"); return forecast(g, o.ym, today); }, a = at("keep"), b = at("replace");
    return `<div class="fc-plan"><h4>Tháng ${+o.ym.slice(5)}/${o.ym.slice(0, 4)}</h4>${o.rows.map(x => `<div class="fx-line"><span>${esc(x.content)} <small>${[x.category === "Quỹ" ? "Quỹ" : isIncomePlan(x) ? "Thu" : x.category, x.guess ? "chưa rõ loại" : "", x.paid ? "đã xong, giữ nguyên số" : x.has ? "đã có" : x.off ? "mở lại khoản đã hủy" : x.old && x.now !== x.amount ? `đang là ${vnd(x.now)}` : x.old ? "cập nhật" : ""].filter(Boolean).join(", ")}</small></span><b class="${isIncomePlan(x) ? "fhv-pos" : ""}">${isIncomePlan(x) ? "" : "−"}${vnd(x.amount)}</b></div>`).join("")}
      ${o.rest.length ? `<p class="pm-note">Tháng này đang có thêm: ${o.rest.map(x => `${esc(x.content)} ${vnd(amt(x))}`).join("; ")}</p>` : ""}
      ${fresh || o.rest.length ? select(`m-how${i}`, "Cách ghi", o.rest.length ? [["keep", `Giữ khoản cũ, còn lại ${vnd(a.left)}`], ["replace", `Thay khoản cũ, còn lại ${vnd(b.left)}`], ["skip", "Không ghi tháng này"]] : [["keep", `Ghi, còn lại ${vnd(a.left)}`], ["skip", "Không ghi tháng này"]], "keep") : `<p class="pm-note">Đã có đủ trên máy, còn lại ${vnd(a.left)}.</p>`}</div>`; }).join("")}</div>
    <p class="pm-note">Chỉ là dự kiến, không đổi số dư quỹ hay thu chi thật. Khoản bị thay chuyển sang Đã hủy, mở lại được.</p>${r.skipped.length ? `<p class="pm-note">Chưa đọc được: ${esc(r.skipped.join("; ").slice(0, 200))}</p>` : ""}`, null, "Ghi vào dự kiến"];
};
V.fc = m => { // khoản dự kiến
  const x = find("forecasts", m.id) || {};
  if (isFundPlan(x)) return ["Đóng quỹ dự kiến", `<p><b>${esc(x.content)}</b>, tháng ${+fcMonth(x).slice(5)}/${fcMonth(x).slice(0, 4)}</p><div class="fd-form">${money("m-val", "Số tiền", x.amount || "")}${select("m-st", "Trạng thái", ["Chưa thanh toán", "Hoãn", "Hủy"], x.status)}</div><p class="pm-note">Chỉ đổi dự kiến của tháng này, không đổi mức góp và số dư quỹ.</p>`, m.id];
  const kind = x.kind || m.t || "Chi phát sinh", first = m.ym || shiftMonth(todayStr().slice(0, 7), 1);
  return [m.id ? "Khoản dự kiến" : "Thêm khoản dự kiến", `<div class="fd-form">${select("m-kind", "Loại", [["Thu nhập dự kiến", "Sẽ thu"], ["Chi cố định", "Sẽ chi, cố định"], ["Chi phát sinh", "Sẽ chi, phát sinh"]], kind)}${money("m-val", "Số tiền", x.amount || "")}</div>${input("m-name", "Nội dung", x.content, { ph: "VD: Tiền Tết" })}
    <div class="fd-form">${select("m-cat", "Danh mục", FC_CATS, x.category || (kind === "Thu nhập dự kiến" ? "Lương" : "Khác"))}${input("m-date", "Ngày dự kiến", x.expectedDate || (x.month ? `${x.month}-01` : `${first}-05`), { type: "date" })}${m.id ? select("m-st", "Trạng thái", x.status === "Đã thanh toán" ? [x.status] : ["Chưa thanh toán", "Hoãn", "Hủy"], x.status) : select("m-rep", "Lặp lại", [["1", "Một lần"], ["3", "3 tháng liền"], ["6", "6 tháng liền"], ["12", "12 tháng liền"]], "1")}${select("m-src", "Tiền chi từ", [["", "Trong quỹ"], ["out", "Ngoài quỹ"]], (m.id ? isOutside(x) : forecast(F(), first, todayStr()).own) ? "out" : "")}</div>
    <p class="pm-note">Chỉ là dự kiến, chưa tính vào thu chi. Đến lúc trả hoặc nhận thật thì mở khoản này và bấm nút.</p>${!m.id ? "" : x.historyId ? `<div class="pm-btns">${btn("tx", x.historyId, "Xem khoản đã ghi")}</div>` : x.status === "Chưa thanh toán" ? `<div class="pm-btns">${USERS.map(u => `<button type="button" class="fhv-btn sm" data-a="hvConfirmForecast" data-p="${u}" data-id="${esc(x.id)}">${u} đã ${isIncomePlan(x) ? "nhận" : "trả"}</button>`).join("")}</div>` : ""}`, m.id];
};
V.project = m => { // hồ sơ một việc lớn đã xong: sửa nhà, cưới
  const x = find("funds", m.id) || {};
  return [m.id ? "Dự án đã xong" : "Thêm dự án đã xong", `${input("m-name", "Tên", x.name, { ph: "VD: Sửa nhà" })}<div class="fd-form">${money("m-target", "Ngân sách", x.target || "")}${money("m-val", "Đã chi thật", projectCost(F(), x) || "")}${input("m-date", "Xong ngày", x.done?.length > 1 ? x.done : todayStr(), { type: "date" })}</div>
    <label class="fhv-field">Các hạng mục, mỗi dòng một mục<textarea id="m-items" class="fhv-in" rows="5" placeholder="VD: Sơn tường 5.000.000đ">${esc([].concat(x.details || []).join("\n"))}</textarea></label>
    <p class="pm-note">Đây là hồ sơ để xem lại. Không cộng vào tài sản và không ghi thêm khoản chi nào.</p>`, m.id && !x.historyId ? m.id : null];
};
const FC_CATS = ["Lương", "Thưởng", "Lãi", ...GROUPS.flatMap(g => g.cats)];
/** Chi thật của một việc đã xong: số đã nhập, không có thì cộng các khoản chi gắn với nó. */
export const projectCost = (f, x) => (x.spent !== undefined && x.spent !== "" ? n(x.spent) : f.historyTx.filter(t => String(x.historyId || "").split(",").includes(t.id)).reduce((s, t) => s + amt(t), 0));
const VIEWS = ["close", "wealth", "old", "drill", "over", "setup", "flow", "gone"], NO_ACT = ["close", "cloud", "wealth", "drill", "over", "tx", "setup", "flow", "gone"];
const DELETABLE = { fc: "Xóa", project: "Ẩn", logview: "Xóa", account: "Xóa", asset: "Xóa", debt: "Xóa", log: "Xóa", dep: "Xóa", gift: "Xóa", fund: "Ẩn" };
export function renderMoneyModal() {
  const m = moneyUi.modal; if (!m || !V[m.k]) return "";
  const [title, body, id, save = "Lưu"] = V[m.k](m), act = !NO_ACT.includes(m.k);
  return `<div class="fd-modal pm-modal" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="fhv-card ${["wealth", "old", "budget", "batch", "apply", "paste", "board", "plan", "cloud", "drill", "tx", "setup", "flow", "gone"].includes(m.k) ? "pm-wide" : ""}"><h3 class="fhv-card-title">${esc(title)}<button type="button" class="fhv-btn sm" data-a="hvmClose" aria-label="${m.back ? "Quay lại" : "Đóng"}">${m.back ? "‹ Quay lại" : "✕"}</button></h3>${body}
    ${!act ? "" : `<div class="pm-act">${m.k === "logview" || !save ? "" : `<button type="button" class="fhv-btn ${m.k === "old" ? "bad" : "pri"}" data-a="hvmSave">${esc(save)}</button>`}<button type="button" class="fhv-btn" data-a="hvmClose">${m.k === "logview" || m.k === "old" ? "Đóng" : "Hủy"}</button>${id && DELETABLE[m.k] ? `<button type="button" class="fhv-btn bad" data-a="hvmDel">${DELETABLE[m.k]}</button>` : ""}</div>`}</div></div>`;
}

/* ---------- hành động ---------- */
/** Ô "saved" cũ luôn bằng số dư quỹ, để Google Sheet và bản app cũ vẫn đọc đúng. */
export function syncFund(...ids) {
  [...new Set(ids.filter(Boolean))].forEach(id => { const x = find("funds", id); if (x) { x.saved = Math.round(fundBalance(F(), x)); pushUpsert("FUNDS", id); } });
}
const stamp = () => ({ openingDate: todayStr(), openingTs: new Date().toISOString() });
const err = t => { alert(t); return "handled"; };
/** Số chỉ, giá mỗi chỉ và nguồn giá đang điền trong cửa sổ. */
let quote = null; // giá vừa lấy về trong cửa sổ này
function metalOf(a, type) {
  const chi = num("m-chi"), unit = Math.round(num("m-unit")), src = type === "Vàng" ? val("m-src") : "", live = src && quote?.unit[src] === unit, same = a && unit === n(a.unitPrice) && src === (a.priceSrc || "");
  return { chi: chi > 0 ? chi : "", qty: chi > 0 ? `${String(chi).replace(".", ",")} chỉ` : a?.qty || "", unitPrice: unit || "", priceSrc: src, priceAt: !unit ? "" : same ? a.priceAt || new Date().toISOString() : live ? quote.at : new Date().toISOString() };
}
// Số chỉ × giá mỗi chỉ = giá trị. Sửa thẳng giá trị thì giá mỗi chỉ tính ngược lại.
document.addEventListener("input", e => {
  const id = e.target.id; if (!["m-chi", "m-unit", "m-val"].includes(id) || !$("m-chi")) return;
  const chi = num("m-chi"), put = (k, v) => { $(k).value = v ? showMoney(Math.round(v)) : ""; };
  if (id !== "m-chi" && $("m-src")) $("m-src").value = "";
  if (id === "m-val") { if (chi > 0) put("m-unit", num("m-val") / chi); } else if (chi > 0 && num("m-unit") > 0) put("m-val", chi * num("m-unit"));
});
document.addEventListener("change", async e => {
  if (e.target.id !== "m-src" || !e.target.value) return;
  const src = e.target.value, note = $("m-price"); note.textContent = "Đang lấy giá…";
  const q = await goldQuote(); if (!note.isConnected || val("m-src") !== src) return; // đã đóng hoặc đổi lựa chọn
  if (!q?.unit[src]) { e.target.value = ""; note.textContent = "Chưa lấy được giá. Hãy nhập giá mua lại bằng tay."; return; }
  quote = q; $("m-unit").value = showMoney(q.unit[src]); if (num("m-chi") > 0) $("m-val").value = showMoney(Math.round(num("m-chi") * q.unit[src]));
  note.textContent = `${GOLD[src]} mua vào ${vnd(q.unit[src])}/chỉ, vang.today lúc ${whenText(q.at)}.`;
});
function save(m) {
  const f = F(), name = val("m-name"), back = () => { moneyUi.modal = m.back || null; return true; };
  const put = (list, old, o, pre) => { const x = old || { id: uid(pre) }; Object.assign(x, o); if (!old) f[list].push(x); if (list !== "funds") pushData(list, x.id); };
  if (["account", "asset", "debt", "fund"].includes(m.k) && !name) return err("Hãy nhập tên.");
  if (m.k === "account") {
    const a = find("accounts", m.id), bal = Math.round(num("m-bal"));
    if (val("m-bal") === "") return err("Hãy nhập số dư hiện tại.");
    const changed = !a?.owner || bal !== Math.round(accountBalance(f, a));
    put("accounts", a, { name, type: val("m-type"), owner: val("m-owner"), ...(changed ? { balance: bal, ...stamp() } : {}) }, "AC"); return back();
  }
  if (m.k === "asset") {
    const a = find("assets", m.id), type = kindOf({ type: val("m-type"), name }), v = Math.round(num("m-val")), s = type === "Tiết kiệm";
    if ($("m-chi") && num("m-chi") < 0) return err("Số chỉ phải lớn hơn 0.");
    if (type === "Vàng" && val("m-src") && !(num("m-chi") > 0)) return err("Hãy nhập số chỉ để giá tự cập nhật.");
    if (val("m-val") === "") return err(s ? "Hãy nhập tiền gốc (có thể là 0)." : "Hãy nhập giá trị hiện tại.");
    if (s && val("m-end") && val("m-end") <= val("m-start")) return err("Ngày đáo hạn phải sau ngày gửi.");
    const owner = val("m-owner"), changed = !a?.owner || v !== Math.round(assetValue(f, a)), log = [...(a?.valueHistory || [])];
    if (a?.owner && (changed || owner !== a.owner)) log.push({ date: a.openingDate, value: Math.round(assetValue(f, a)), owner: a.owner }); // giữ lịch sử giá trị và chủ sở hữu
    put("assets", a, { name, type, owner, note: val("m-note"), valueHistory: log, ...(s ? { rate: num("m-rate"), method: val("m-method"), startDate: val("m-start"), maturityDate: val("m-end"), fundId: val("m-fund") } : { ...($("m-chi") ? metalOf(a, type) : { qty: val("m-qty") }), cost: Math.round(num("m-cost")), buyDate: val("m-buy"), shareHieu: Math.min(100, num("m-share")) }), ...(changed ? { [s ? "openingPrincipal" : "value"]: v, ...stamp() } : {}) }, "AS");
    return back();
  }
  if (m.k === "paste") {
    if (!m.rows) {
      if (isPlanTable($("m-text").value)) { const t = $("m-text").value; if (!parsePlan(f, t, todayStr()).months.length) return err("Chưa đọc được bảng. Hãy chọn các ô trong Google Sheets, chép rồi dán thẳng vào đây."); moneyUi.modal = { k: "plan", text: t, back: m.back }; return true; }
      if (isBoard($("m-text").value)) { const t = $("m-text").value, b = parseBoard(f, t, todayStr().slice(0, 4)); if (!b.pays.length && !b.deps.length && !b.debts.length && !b.gift) return err("Chưa đọc được bảng. Hãy chọn các ô trong Google Sheets, chép rồi dán thẳng vào đây."); moneyUi.modal = { k: "board", text: t, back: m.back }; return true; }
      const text = $("m-text").value, r = parseAssets(text, Math.round(num("m-term"))); if (!r.rows.length && !r.months.length) return err("Chưa đọc được dòng nào. Mỗi dòng cần ngày dạng 31/03/2026 và số tiền có chữ đ.");
      moneyUi.modal = { ...m, text, ...r }; return true;
    }
    const pick = [...document.querySelectorAll(".gf-paste input:checked")].map(i => i.value), old = pick.filter(v => v[0] === "m").map(v => m.months[+v.slice(1)]).filter(r => payState(r) !== "old"), add = pick.filter(v => v[0] !== "m").map(v => m.rows[+v]).filter(r => !hasAsset(f, r)); if (!add.length && !old.length) return err("Chưa chọn dòng nào.");
    old.forEach(r => [["Hiếu", r.h], ["Vi", r.v]].forEach(([person, v]) => { if (v) addLog("", v, "Lịch sử đóng quỹ", { person, date: `${r.month}-01`, month: r.month }); }));
    add.forEach(r => put("assets", null, { id: uid("AS"), name: r.name, type: r.type, owner: r.owner, note: "", valueHistory: [], cost: r.cost, ...stamp(),
      ...(r.type === "Tiết kiệm" ? { openingPrincipal: r.cost, rate: r.rate, method: "simple", startDate: r.date, maturityDate: r.end, fundId: "" } : { value: r.value, qty: r.qty, buyDate: r.date, shareHieu: LOSS_SHARE }) }, "AS"));
    return back();
  }
  if (m.k === "debt") {
    const d = find("debts", m.id), v = Math.round(num("m-val")); if (val("m-val") === "") return err("Hãy nhập số còn nợ.");
    const changed = !d?.owner || v !== Math.round(debtLeft(f, d));
    put("debts", d, { party: name, owner: val("m-owner"), due: val("m-due"), note: val("m-note"), principal: Math.round(num("m-principal")) || v, ...(changed ? { opening: v, ...stamp() } : {}) }, "DB"); return back();
  }
  if (m.k === "budget") {
    const p = val("m-p"), month = val("m-scope"), ym = val("m-ym");
    GROUPS.flatMap(g => g.cats).forEach((c, i) => {
      const limit = Math.round(num(`m-b${i}`)); if (limit === baseLimit(f, p, c, ym)) return;
      const mine = b => !b.kind && b.person === p && b.category === c;
      const old = f.budgets.find(b => mine(b) && (b.month || "") === month);
      if (!month) f.budgets.filter(b => mine(b) && b.month === ym).forEach(b => { f.budgets = f.budgets.filter(y => y !== b); pushData("budgets", b.id); }); // số riêng của tháng này nhường chỗ cho số chung vừa sửa
      const b = old || { id: ["BD", p, c, month].filter(Boolean).join("-"), person: p, category: c, month }; b.limit = limit; if (!old) f.budgets.push(b); // mã cố định để hai máy không tạo hai dòng cho cùng một ngân sách
      pushData("budgets", b.id);
    });
    return back();
  }
  if (m.k === "log") {
    const old = find("fundLogs", m.id), amount = Math.round(num("m-val")), date = val("m-date"), from = val("m-from"), to = val("m-to");
    if (!date || !(amount > 0)) return err("Nhập ngày đóng và số tiền lớn hơn 0.");
    if (to && !from) return err("Hãy chọn nơi lấy tiền, hoặc để nguyên chỗ cũ.");
    const was = old?.fundId, log = old || { id: uid("FL"), createdAt: new Date().toISOString() };
    Object.assign(log, { date, month: date.slice(0, 7), person: val("m-person"), fundId: val("m-fund"), amount, note: val("m-note"), accountId: from, toAccountId: to === from ? "" : to, synced: false });
    if (!old) f.fundLogs.unshift(log);
    pushUpsert("FUND_LOGS", log.id); syncFund(was, log.fundId); return back();
  }
  if (m.k === "dep") {
    const old = find("fundLogs", m.id), fundId = old?.fundId || m.f, x = find("funds", fundId), date = val("m-date"), p = Math.round(num("m-val")), r = num("m-rate"), e = val("m-end"), c = val("m-closed"), fresh = val("m-new") === "x";
    if (!date || !(p > 0)) return err("Nhập ngày gửi và số tiền lớn hơn 0.");
    if (!(r > 0)) return err("Nhập lãi suất, ví dụ 9.");
    if ((e && e <= date) || (c && c < date)) return err("Ngày đáo hạn và ngày rút phải sau ngày gửi.");
    if (!fresh && !c) {
      const room = fundBalance(f, x) - n(old?.amount) - deposits(f, fundId).filter(o => !o.c && o.id !== m.id).reduce((s, o) => s + n(o.p), 0);
      if (p > room) return err(`${x.name} chỉ còn ${vnd(Math.max(0, room))} chưa gửi.`);
    }
    const now = new Date().toISOString(), was = old && depositOf(old), log = old || { id: uid("FL"), createdAt: now };
    Object.assign(log, { date, month: date.slice(0, 7), person: val("m-person"), fundId, amount: fresh ? p : 0, accountId: val("m-from"), toAccountId: "", synced: false,
      note: depositNote({ p, r, m: val("m-method"), e, c, ct: c && (was?.c === c ? was.ct : now), to: c ? val("m-to") : "", note: val("m-note") }) });
    if (!old) f.fundLogs.unshift(log);
    pushUpsert("FUND_LOGS", log.id); syncFund(fundId); return back();
  }
  if (m.k === "batch") {
    const date = val("m-date"), list = f.funds.filter(isOpen).flatMap(x => USERS.map(u => ({ x, u, v: Math.round(num(`m-b-${u === "Vi" ? "v" : "h"}-${x.id}`)) }))).filter(o => o.v > 0);
    if (!date || !list.length) return err("Chọn ngày và nhập ít nhất một số tiền.");
    list.forEach(o => addLog(o.x.id, o.v, "", { person: o.u, date, month: date.slice(0, 7) }));
    syncFund(...list.map(o => o.x.id)); return back();
  }
  if (m.k === "old") {
    const on = new Set([...document.querySelectorAll(".gf-old input:checked")].map(i => i.value)), rows = oldItems(f).filter(o => on.has(o.x.id)); if (!rows.length) return err("Chưa chọn mục nào.");
    if (!confirm(`Xóa ${rows.length} mục đã chọn? Các mục này chưa cộng vào tổng nên tổng tài sản và nợ không đổi. Khôi phục được trong "Đã xóa".`)) return "handled";
    rows.forEach(o => drop(o.list, o.x)); moneyUi.modal = { ...m, undo: rows.map(o => o.x.id) }; return true;
  }
  if (m.k === "giftdue") { const x = find("funds", GIFT_FUND); if (x) { x.deadline = val("m-date"); pushUpsert("FUNDS", x.id); } return back(); }
  if (m.k === "plan") {
    const r = parsePlan(f, m.text, todayStr()), ids = applyPlan(f, r, Object.fromEntries(r.months.map((o, i) => [o.ym, $(`m-how${i}`) ? val(`m-how${i}`) : "keep"])), uid);
    ids.forEach(id => pushUpsert("FORECAST", id)); return back();
  }
  if (m.k === "board") {
    const on = new Set([...document.querySelectorAll(".gf-board input:checked:not(:disabled)")].map(i => i.value)), r = parseBoard(f, m.text, todayStr().slice(0, 4)), ids = []; if (!on.size) return err("Chưa chọn dòng nào.");
    const pays = r.pays.filter((o, i) => on.has(`p${i}`) && !o.has), deps = r.deps.filter((o, i) => on.has(`d${i}`) && !o.has), owner = new Map(r.debts.map((o, i) => [o, val(`m-o${i}`) || "Chung"])), debts = r.debts.filter((o, i) => on.has(`n${i}`) && !o.has), from = p => val(p === "Vi" ? "m-fv" : "m-fh");
    pays.forEach(o => { addLog(o.x.id, o.v, "", { person: o.person, date: o.date, month: o.date.slice(0, 7) }); ids.push(o.x.id); });
    deps.forEach(o => { addLog(o.x.id, o.v, depositNote({ p: o.v, r: o.rate, e: o.end }), { person: o.person, date: o.date, month: o.date.slice(0, 7), accountId: from(o.person) }); ids.push(o.x.id); });
    debts.forEach(o => put("debts", null, { party: o.name, owner: owner.get(o), due: o.due, note: "", principal: o.v, opening: o.v, ...stamp() }, "DB"));
    if (on.has("g") && r.gift?.due) { const x = find("funds", GIFT_FUND); if (x) { x.deadline = r.gift.due; ids.push(x.id); } }
    syncFund(...ids); return back();
  }
  if (m.k === "catfund") {
    f.catFund = Object.fromEntries(SPEND_CATS.map((c, i) => [c, val(`m-c${i}`)])); pushFlags(); return back();
  }
  if (m.k === "apply") {
    const on = new Set([...document.querySelectorAll(".gf-apply input:checked")].map(i => i.value)), rows = unassigned(f).filter(r => on.has(r.t.id)), ids = [...new Set(rows.map(r => r.fundId))];
    if (!rows.length) return err("Chưa chọn khoản nào.");
    if (!confirm(`Trừ ${rows.length} khoản vào quỹ?\n${ids.map(id => { const x = find("funds", id), b = fundBalance(f, x); return `${x.name}: ${vnd(b)} còn ${vnd(b - rows.filter(r => r.fundId === id).reduce((s, r) => s + amt(r.t), 0))}`; }).join("\n")}`)) return "handled";
    rows.forEach(r => { r.t.fundId = r.fundId; r.t.updatedAt = new Date().toISOString(); pushUpsert("HISTORY", r.t.id); });
    syncFund(...ids); return back();
  }
  if (m.k === "fund") {
    const goal = val("m-kind") === "goal", old = find("funds", m.id), fixed = val("m-mode") === "fixed", rh = num("m-rh"), rv = num("m-rv"), due = Math.min(31, Math.round(num("m-due")));
    const o = { name, target: Math.round(num("m-target")), kind: val("m-kind"), ...(goal ? { deadline: val("m-deadline"), priority: val("m-pri"), hold: val("m-hold"), note: val("m-note"), ...($("m-parent") ? { parent: val("m-parent") } : {}) } : { afterId: val("m-after") }), ratioHieu: rh, ratioVi: rv, ratio: Math.round((rh + rv) / 2), fixHieu: fixed ? Math.round(num("m-h")) : null, fixVi: fixed ? Math.round(num("m-v")) : null, dueDay: due || "" };
    const x = old || { id: uid("FUND"), saved: 0, opening: 0, details: [] };
    Object.assign(x, o); if (!old) f.funds.push(x); pushUpsert("FUNDS", x.id); return back();
  }
  if (m.k === "income") { f.config.incomeHieu = Math.round(num("m-h")); f.config.incomeVi = Math.round(num("m-v")); ["income_hieu", "income_vi"].forEach(k => pushUpsert("CONFIG", k)); return back(); }
  if (m.k === "cover") {
    const x = find("funds", val("m-fund")), l = budgetLine(f, m.p, m.c, m.ym); if (!x || !l.open) return back();
    if (fundBalance(f, x) < l.open) return err(`${x.name} chỉ còn ${vnd(fundBalance(f, x))}, không đủ để bù.`);
    const log = { id: uid("FL"), date: todayStr(), month: todayStr().slice(0, 7), person: m.p === "Chung" ? "Hiếu" : m.p, fundId: x.id, amount: -l.open, note: `Bù vượt ngân sách ${m.c}, ${m.p}, ${m.ym.slice(5)}/${m.ym.slice(0, 4)}`, createdAt: new Date().toISOString(), synced: false };
    f.fundLogs.unshift(log); f.budgets.push({ id: uid("OV"), kind: "cover", person: m.p, category: m.c, month: m.ym, amount: l.open, fundLogId: log.id }); pushData("budgets", f.budgets.at(-1).id);
    pushUpsert("FUND_LOGS", log.id); syncFund(x.id); return back();
  }
  if (m.k === "move") {
    const x = find("funds", m.id), to = find("funds", val("m-to")), v = Math.round(num("m-val")), b = fundBalance(f, x);
    if (!(v > 0)) return err("Nhập số tiền lớn hơn 0."); if (v > b) return err(`${x.name} chỉ có ${vnd(b)}.`);
    addLog(x.id, -v, `${MOVE_TAG} ${to ? `sang ${to.name}` : "về tiền dùng chung"}`); if (to) addLog(to.id, v, `${MOVE_TAG} từ ${x.name}`);
    syncFund(x.id, to?.id); return back();
  }
  if (m.k === "done") {
    const x = find("funds", m.id), src = payFund(x), v = Math.round(num("m-val")), b = Math.max(0, Math.round(fundBalance(f, src))), date = val("m-date"), p = val("m-person");
    if (!date || v < 0) return err("Kiểm tra lại ngày và số tiền.");
    const own = Math.min(v, b), tx = (amount, fundId, extra) => addTx({ date, actor: p, payer: p, scope: "Chung", category: val("m-cat"), content: x.name + extra, amount: -amount, type: "Chi", accountId: val("m-from"), fundId });
    x.historyId = [own > 0 && tx(own, src.id, ""), v > own && tx(v - own, "", own ? " (phần chi thêm)" : "")].filter(Boolean).join(",");
    x.done = date; const rest = b - own;
    if (src === x && rest > 0 && confirm(`Mục tiêu còn dư ${vnd(rest)}. Trả phần này về tiền dùng chung?`)) addLog(x.id, -rest, `${MOVE_TAG} về tiền dùng chung`);
    syncFund(src.id, x.id); return back();
  }
  if (m.k === "gift") {
    const t = find("historyTx", m.id), amount = Math.round(num("m-val")), date = val("m-date"), p = val("m-person");
    if (!name || !date || !(amount > 0)) return err("Nhập tên người mừng, ngày và số tiền.");
    const o = { date, actor: p, payer: p, content: name, amount, note: val("m-note"), accountId: val("m-to"), giftClosed: val("m-closed") === "x" };
    if (t) {
      gifts(f).find(g => g.t === t).mine.forEach(b => { if (b.content !== name) { b.content = name; b.updatedAt = new Date().toISOString(); pushUpsert("HISTORY", b.id); } }); // giữ khớp tên khi Sheet chưa có cột ghi chú
      Object.assign(t, o, { type: "Vay", updatedAt: new Date().toISOString() }); pushUpsert("HISTORY", t.id);
    } else addTx({ ...o, scope: "Chung", category: GIFT_CAT, type: "Vay" });
    syncFund(GIFT_FUND); return back();
  }
  if (m.k === "back") {
    const g = gifts(f).find(y => y.t.id === m.id), v = Math.round(num("m-val")), date = val("m-date"), p = val("m-person");
    if (!date || !(v > 0)) return err("Nhập ngày và số tiền lớn hơn 0.");
    const pay = Math.min(v, g.left), o = { date, actor: p, payer: p, scope: "Chung", category: GIFT_CAT, content: g.t.content, accountId: val("m-from") };
    if (pay > 0) addTx({ ...o, amount: -pay, type: "Trả nợ", giftId: g.t.id });
    if (v > pay) addTx({ ...o, amount: -(v - pay), type: "Chi", content: `${g.t.content} (mừng thêm)` });
    if (v < g.left && confirm(`Bạn mừng ít hơn ${vnd(g.left - v)}. Khép khoản này luôn?\nOK: coi như xong. Hủy: giữ phần còn lại trong sổ.`)) { g.t.giftClosed = true; pushUpsert("HISTORY", g.t.id); }
    syncFund(GIFT_FUND); return back();
  }
  if (m.k === "sell") {
    const a = find("assets", m.id), s = isSaving(a), got = Math.round(num("m-val")), date = val("m-date"), to = val("m-to"), p = val("m-person"), cur = Math.round(assetValue(f, a));
    if (!date || !(got > 0)) return err("Nhập ngày và số tiền nhận về.");
    if (date > todayStr()) return err("Ngày không được ở tương lai.");
    if (!to && !confirm("Chưa chọn tiền về tài khoản nào, nên tổng tài sản sẽ giảm. Vẫn lưu?")) return "handled";
    const back1 = s ? Math.min(got, cur) : got;
    Object.assign(a, { [s ? "openingPrincipal" : "value"]: s ? cur : got, valueHistory: [...(a.valueHistory || []), { date: a.openingDate, value: cur, owner: a.owner }], ...stamp() });
    Object.assign(a, { soldDate: date, soldPrice: got, archived: true }); pushData("assets", a.id);
    if (to) addTx({ date, actor: p, payer: p, scope: "Chung", category: "Chuyển tiền", content: `${s ? "Rút" : "Bán"} ${a.name}`, amount: back1, type: "Chuyển", accountId: a.id, toAccountId: to });
    if (s && got > cur) addTx({ date, actor: p, payer: p, scope: "Cá nhân", category: "Lãi", content: `Lãi ${a.name}`, amount: got - cur, type: "Thu", accountId: to });
    if (m.back?.t === "acc") m.back = m.back.back; return back();
  }
  if (m.k === "fc") {
    const x = find("forecasts", m.id), amount = Math.round(num("m-val")), date = val("m-date");
    if (x && isFundPlan(x)) { if (!(amount > 0)) return err("Nhập số tiền."); Object.assign(x, { amount, status: val("m-st") }); pushUpsert("FORECAST", x.id); return back(); }
    const note = String(x?.note || "").replace(OUT_TAG, "").trim(), out = val("m-src") === "out" && val("m-kind") !== "Thu nhập dự kiến";
    if (!name || !date || !(amount > 0)) return err("Nhập nội dung, ngày và số tiền.");
    const o = { content: name, amount, kind: val("m-kind"), category: val("m-cat"), note: out ? `${OUT_TAG} ${note}`.trim() : note };
    if (x) { Object.assign(x, o, { expectedDate: date, month: date.slice(0, 7), status: val("m-st") }); pushUpsert("FORECAST", x.id); }
    else for (let i = 0; i < (num("m-rep") || 1); i++) { const d = addMonths(date, i), y = { id: uid("FC"), ...o, expectedDate: d, month: d.slice(0, 7), status: "Chưa thanh toán", historyId: "" }; f.forecasts.push(y); pushUpsert("FORECAST", y.id); }
    return back();
  }
  if (m.k === "project") {
    const x = find("funds", m.id) || { id: uid("FUND"), kind: "goal", ratio: 0, ratioHieu: 0, ratioVi: 0, saved: 0, opening: 0, parent: "none", priority: "Trung bình" }; if (!name || !val("m-date")) return err("Nhập tên và ngày xong.");
    Object.assign(x, { name, target: Math.round(num("m-target")), spent: Math.round(num("m-val")), done: val("m-date"), details: $("m-items").value.split("\n").map(t => t.replace(/\|/g, "/").trim()).filter(Boolean) });
    if (!find("funds", x.id)) f.funds.push(x); pushUpsert("FUNDS", x.id); return back();
  }
  return "handled";
}
function addTx(o) {
  const now = new Date().toISOString(), t = { id: uid("TX"), note: "", toAccountId: "", fundId: "", debtId: "", createdAt: now, updatedAt: now, ...o };
  F().historyTx.unshift(t); pushUpsert("HISTORY", t.id); return t.id;
}
function addLog(fundId, amount, note, extra) {
  const l = { id: uid("FL"), date: todayStr(), month: todayStr().slice(0, 7), person: "Hiếu", fundId, amount, note, createdAt: new Date().toISOString(), synced: false, ...extra };
  F().fundLogs.unshift(l); pushUpsert("FUND_LOGS", l.id);
}
/** Mục tiêu viết sẵn trong phần mô tả của một quỹ, dạng "Mua xe: 200tr". */
export function plannedIn(x) {
  return [].concat(x.details || []).map(d => { const m = String(d).match(/^(.+?):\s*([\d.,]+)\s*(tr|triệu|tỷ)$/i); return m && { raw: d, name: m[1].trim(), target: Math.round(parseFloat(m[2].replace(",", ".")) * (/tỷ/i.test(m[3]) ? 1e9 : 1e6)) }; }).filter(Boolean);
}
function dropLog(id) {
  const f = F(), l = find("fundLogs", id); if (!l) return;
  f.fundLogs = f.fundLogs.filter(x => x !== l); f.budgets.filter(b => b.fundLogId === id).forEach(b => { f.budgets = f.budgets.filter(y => y !== b); pushData("budgets", b.id); });
  pushDelete("FUND_LOGS", id); syncFund(l.fundId);
}
/** Đánh dấu đã xóa. Dòng vẫn còn trên máy và trên Sheet nên khôi phục được. */
function drop(list, x) { x.archived = true; x.deletedAt = new Date().toISOString(); pushData(list, x.id); }
function remove(m) {
  const f = F();
  if (m.k === "gift") {
    const g = gifts(f).find(y => y.t.id === m.id); if (g.mine.length) return err("Khoản này đã có lần mừng lại. Hãy xóa lần mừng lại trong HISTORY trước.");
    if (!confirm(`Xóa tiền mừng của "${g.t.content}"?`)) return "handled";
    f.historyTx = f.historyTx.filter(t => t !== g.t); pushDelete("HISTORY", m.id); syncFund(GIFT_FUND);
  } else if (m.k === "fc") { if (!confirm("Xóa khoản dự kiến này?")) return "handled"; f.forecasts = f.forecasts.filter(x => x.id !== m.id); pushDelete("FORECAST", m.id); }
  else if (["log", "dep", "logview"].includes(m.k)) { if (!confirm(m.k === "dep" ? "Xóa khoản gửi này? Nếu đây là tiền mới đóng thì số dư quỹ cũng giảm. Đã rút tiền về thì chỉ cần điền ngày rút." : "Xóa lần đóng quỹ này? Số dư quỹ sẽ giảm tương ứng.")) return "handled"; dropLog(m.id); }
  else {
    const x = find({ account: "accounts", asset: "assets", debt: "debts", fund: "funds", project: "funds" }[m.k], m.id); if (!x) return "handled";
    if ((m.k === "fund" || m.k === "project") && Math.round(fundBalance(f, x)) !== 0) return err(`${x.name} còn ${vnd(fundBalance(f, x))}. Hãy rút hết trước khi ẩn.`);
    const data = { account: "accounts", asset: "assets", debt: "debts" }[m.k];
    if (data) {
      if (!confirm(`Xóa "${x.name || x.party}"?${x.owner ? " Mục này không còn được tính vào tổng." : ""} Khôi phục được trong "Đã xóa".`)) return "handled";
      drop(data, x); moneyUi.modal = m.back?.k === "old" ? { ...m.back, undo: [x.id] } : m.back || null; return true;
    }
    if (!confirm(`Ẩn "${x.name || x.party}"? Mục này không còn được tính vào tổng. Dữ liệu và lịch sử vẫn được giữ.`)) return "handled";
    x.archived = true; pushUpsert("FUNDS", x.id);
  }
  moneyUi.modal = m.back || null; return true;
}
export function moneyAction(a, t) {
  const f = F(), d = t.dataset;
  if (a === "hvmClose") { const m = moneyUi.modal; if (m?.k === "gone" && f.sync?.removed?.[0]) f.sync.seenGone = f.sync.removed[0].at; if (m?.k === "tx" && (m.id || m.t)) clearDraft(m.id || m.p); moneyUi.modal = moneyUi.modal?.back || null; return true; }
  if (a === "hvmOpen") {
    const cur = moneyUi.modal, back = cur?.t === "fc" && d.t === "fc" && !cur.c && !d.c ? cur.back : VIEWS.includes(cur?.k) ? cur : cur?.k === d.k ? cur.back : undefined; // từ cửa sổ chỉ để xem thì đóng lại sẽ quay về đó
    if (d.k === "tx" && d.id) { const x = find("historyTx", d.id); if (x && isGift(x)) { moneyUi.modal = { k: "gift", id: d.id, back }; return true; } }
    if (d.k === "tx" && d.t) presetDraft(d.p, { type: d.t, debtId: d.c || "" });
    moneyUi.modal = { k: d.k, id: d.id || "", p: d.p, c: d.c, ym: d.ym, f: d.f, t: d.t, back }; return true;
  }
  if (a === "hvmSave") return save(moneyUi.modal || {});
  if (a === "hvmDel") return remove(moneyUi.modal || {});
  if (a === "hvmDelLog") { if (!confirm("Xóa dòng này khỏi quỹ?")) return "handled"; dropLog(d.id); return true; }
  if (a === "hvmMove") { // đổi chỗ với quỹ liền trên hoặc dưới trong cùng khung
    const x = find("funds", d.id), goal = !!x && (isGoal(x) || x.id === GIFT_FUND), list = cardFunds(goal), i = list.indexOf(x), j = i + n(d.d); if (i < 0 || !list[j]) return "handled";
    [list[i], list[j]] = [list[j], list[i]];
    list.forEach((y, k) => { const o = (goal ? 100 : 0) + k + 1; if (y.order !== o) { y.order = o; pushUpsert("FUNDS", y.id); } }); return true;
  }
  if (a === "hvmCloseMonth") return closeMonth(d.ym, todayStr()) ? true : "handled";
  if (a === "hvmGold") { refreshGold(); return "handled"; }
  if (a === "hvmBack") { // khôi phục mục đã xóa; "*" là hoàn tác lần xóa vừa rồi
    const m = moneyUi.modal || {}, ids = d.id === "*" ? [].concat(m.undo || []) : [d.id];
    binItems(f).filter(o => ids.includes(o.x.id)).forEach(o => { o.x.archived = false; delete o.x.deletedAt; pushData(o.list, o.x.id); });
    moneyUi.modal = { ...m, undo: [].concat(m.undo || []).filter(id => !ids.includes(id)), bin: d.id !== "*" }; return true;
  }
  if (a === "hvmShow") { const x = find("funds", d.id); if (!x) return "handled"; x.archived = false; x.keep = "x"; pushUpsert("FUNDS", x.id); return true; }
  if (a === "hvmReopen") { const x = find("funds", d.id); if (!x || !confirm(`Mở lại mục tiêu "${x.name}"? Khoản chi trong HISTORY vẫn giữ nguyên.`)) return "handled"; x.done = ""; x.historyId = ""; pushUpsert("FUNDS", x.id); return true; }
  if (a === "hvmSplit") {
    const x = find("funds", d.id), list = plannedIn(x), total = list.reduce((s, p) => s + p.target, 0);
    if (!list.length || !confirm(`Tách thành ${list.length} mục tiêu riêng?\n${list.map(p => `${p.name}: ${vnd(p.target)}`).join("\n")}\n\nTiền đang có vẫn nằm trong ${x.name}, bạn chuyển sang từng mục tiêu sau.`)) return "handled";
    list.forEach((p, i) => { const id = `GOAL_${x.id}_${i + 1}`; if (find("funds", id)) return; f.funds.push({ id, name: p.name, kind: "goal", target: p.target, ratio: 0, ratioHieu: 0, ratioVi: 0, saved: 0, opening: 0, details: [], priority: "Trung bình" }); pushUpsert("FUNDS", id); });
    x.details = [].concat(x.details).filter(r => !list.some(p => p.raw === r)); x.target = Math.max(0, n(x.target) - total); x.kind = x.target ? "goal" : "monthly"; pushUpsert("FUNDS", x.id); return true;
  }
  if (a === "hvmToggle") { moneyUi.open[d.k] = d.v ? d.v === "1" : !moneyUi.open[d.k]; return true; }
  if (a === "hvmFilter") { f.filters[d.k] = d.v; return true; }
  if (a === "hvmAssign") {
    const x = find("accounts", d.id), rows = noAccount(f), diff = rows.reduce((s, t) => s + (t.type === "Thu" ? amt(t) : -amt(t)), 0); if (!x || !rows.length) return "handled";
    if (!confirm(`Gán ${rows.length} khoản vào ${x.name}?\nSố dư sẽ đổi từ ${vnd(accountBalance(f, x))} thành ${vnd(accountBalance(f, x) + diff)}.\nNếu số dư đang hiện đã đúng với app ngân hàng thì đừng gán.`)) return "handled";
    rows.forEach(t => { t.accountId = x.id; t.updatedAt = new Date().toISOString(); pushUpsert("HISTORY", t.id); }); moneyUi.modal = null; return true;
  }
  if (a === "hvmMonth") {
    const [y, mo] = f.filters.month.split("-").map(Number), x = new Date(y, mo - 1 + n(d.d), 1);
    f.filters.month = d.d === "0" ? todayStr().slice(0, 7) : `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}`; f.filters.periodMode = "month"; return true;
  }
  if (a === "hvmDebtOk") {
    if (d.v === "none") { if (!confirm("Xác nhận Hiếu và Vi hiện không còn nợ ai?")) return "handled"; f.debtNone = true; pushFlags(); return true; }
    [["Hiếu", f.config.debtHieu], ["Vi", f.config.debtVi]].forEach(([o, v]) => { if (n(v) > 0) f.debts.push({ id: uid("DB"), party: `Nợ của ${o} (chưa ghi chủ nợ)`, owner: o, principal: n(v), opening: n(v), due: "", note: "", ...stamp() }); });
    f.debts.forEach(x => pushData("debts", x.id)); return true;
  }
  if (a === "hvmOver") { // trừ sang tháng sau, hoặc chỉ ghi nhận
    const l = budgetLine(f, d.p, d.c, d.ym); if (!l.open) return "handled";
    const [y, mo] = d.ym.split("-").map(Number), nx = new Date(y, mo, 1), toMonth = `${nx.getFullYear()}-${String(nx.getMonth() + 1).padStart(2, "0")}`;
    if (d.v === "carry" && !confirm(`Giảm ngân sách ${d.c} của ${d.p} trong tháng ${toMonth.slice(5)}/${toMonth.slice(0, 4)} đi ${vnd(l.open)}?`)) return "handled";
    f.budgets.push({ id: uid("OV"), kind: d.v === "carry" ? "carry" : "note", person: d.p, category: d.c, month: d.ym, ...(d.v === "carry" ? { toMonth } : {}), amount: l.open }); pushData("budgets", f.budgets.at(-1).id); moneyUi.modal = moneyUi.modal?.back || null; return true;
  }
  if (a === "hvmUndo") {
    const b = find("budgets", d.id); if (!b || !confirm("Hoàn tác cách xử lý này?")) return "handled";
    if (b.fundLogId) dropLog(b.fundLogId); f.budgets = f.budgets.filter(x => x !== b); pushData("budgets", b.id); return true;
  }
  return false;
}
/** Sau khi sửa/xóa giao dịch: cập nhật quỹ liên quan và mở lại khoản dự kiến, mục tiêu đã gắn với nó. */
export function afterTxRemoved(tx) {
  const f = F();
  f.forecasts.filter(x => x.historyId === tx.id).forEach(x => { x.historyId = ""; x.status = "Chưa thanh toán"; pushUpsert("FORECAST", x.id); });
  f.funds.filter(x => String(x.historyId || "").split(",").includes(tx.id)).forEach(x => { x.historyId = ""; x.done = ""; pushUpsert("FUNDS", x.id); });
  if (isFundSpend(tx) || isGift(tx)) syncFund(fundIdOf(tx));
  const sold = tx.type === "Chuyển" && f.assets.find(x => x.id === tx.accountId && x.soldDate); // xóa khoản chuyển của lần bán hoặc rút: món đó trở lại
  if (sold) { const h = [...(sold.valueHistory || [])], old = h.pop(); Object.assign(sold, { archived: false, soldDate: "", soldPrice: "", valueHistory: h, ...(old ? { [isSaving(sold) ? "openingPrincipal" : "value"]: old.value } : {}), ...stamp() }); pushData("assets", sold.id); }
}
