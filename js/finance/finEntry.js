// Ô NHẬP THU CHI: ô của Hiếu và ô của Vi. Cùng một ô được dùng ở HISTORY, ở nút "Ghi thu chi" và khi sửa một khoản.
// Nội dung đang gõ dở được giữ khi trang vẽ lại.
import { state } from "../store.js";
import { esc } from "../views.js";
import { vnd, uid, fmtDateVN, ENTRY_CATEGORIES, USERS, SCOPES } from "./finData.js";
import { TX_TYPES, ready, debtLeft, autoFund, scopeFor, defaultPlace, effects, amt, isGiftBack } from "./finCalc.js";
import { places, placeName, fundOptions } from "./finMoney.js";
import { readMoney, showMoney, who } from "./finUi.js";
import { todayStr } from "./engine.js";

const ACC_LABEL = { Chi: "Trả từ", Thu: "Nhận vào", "Chuyển": "Chuyển từ", "Trả nợ": "Trả từ", Vay: "Nhận vào" };
const TYPE_LABEL = { "Chuyển": "Chuyển giữa tài khoản" };
const drafts = {}; // { "Hiếu" | "Vi" | <mã giao dịch đang sửa>: { field: value } }
export const clearDraft = key => { delete drafts[key]; };
export const ownerOf = tx => (tx?.actor === "Vi" ? "Vi" : "Hiếu");

/** Dựng giao dịch từ các ô đang điền. Dùng cho cả dòng xem trước và lúc lưu nên hai nơi luôn khớp. */
export function buildTx(v, person, old) {
  const type = TX_TYPES.includes(v.type) ? v.type : "Chi", raw = Math.abs(readMoney(v.amount)), now = new Date().toISOString(), plain = type === "Chi" || type === "Thu";
  return { id: old ? old.id : uid("TX"), date: v.date, actor: v.actor || person, payer: v.payer || v.actor || person, scope: (plain && v.scope) || old?.scope || "Cá nhân",
    category: plain ? v.category || "Khác" : type === "Chuyển" ? "Chuyển tiền" : type, content: v.content, amount: type === "Chi" || type === "Trả nợ" ? -raw : raw, type, note: v.note || "",
    accountId: v.accountId || "", toAccountId: type === "Chuyển" ? v.toAccountId || "" : "", fundId: type === "Chi" || type === "Trả nợ" ? v.fundId || "" : "", debtId: type === "Trả nợ" || type === "Vay" ? v.debtId || "" : "",
    createdAt: old?.createdAt || old?.updatedAt || now, updatedAt: now };
}
export const effectText = list => list.map(e => (e.skip ? `${e.name} giữ nguyên, vì ngày này trước lúc khai báo số dư` : `${e.name} ${e.value < 0 ? "âm" : "còn"} ${vnd(Math.abs(e.value))}`)).join(" · ");
function hint(v, person, old) {
  const f = state.finance, t = buildTx(v, person, old); if (!amt(t) || !/^\d{4}-\d{2}-\d{2}$/.test(t.date || "")) return "";
  const e = effects(f, t); return e.length ? `Lưu xong: ${effectText(e)}` : "";
}
/** Dòng tóm tắt các ô đang gấp lại: vẫn thấy tiền trừ ở đâu mà không cần mở. */
const moreText = v => [v.date === todayStr() ? "Hôm nay" : fmtDateVN(v.date), v.accountId ? placeName(v.accountId) : "Không ghi tài khoản", ["Chi", "Trả nợ"].includes(v.type) && v.fundId ? String(state.finance.funds.find(x => x.id === v.fundId)?.name || "").split(" – ")[0] : v.type === "Chi" ? "Không trừ quỹ" : ""].filter(Boolean).join(", ");
const valuesOf = box => { const v = {}; box.querySelectorAll("[data-draft]").forEach(el => { v[el.dataset.draft] = el.value.trim(); }); return v; };

document.addEventListener("input", e => {
  const el = e.target, box = el.dataset?.draft && el.closest("[data-box]"); if (!box) return;
  const d = (drafts[box.dataset.box] = drafts[box.dataset.box] || {}), at = k => box.querySelector(`[data-draft="${k}"]`), fresh = box.dataset.box === box.dataset.person, k = el.dataset.draft;
  d[k] = el.value;
  if (k === "type") {
    if (!d.category) at("category").value = el.value === "Thu" ? "Lương" : "Sinh hoạt";
    box.querySelectorAll("[data-for]").forEach(x => { x.hidden = !x.dataset.for.split(",").includes(el.value); });
    box.querySelector("[data-acc]").textContent = ACC_LABEL[el.value];
    if (!["Chi", "Thu"].includes(el.value)) box.querySelector("details").open = true;
  }
  const old = fresh ? null : state.finance.historyTx.find(t => t.id === box.dataset.box);
  // Danh mục tự chọn quỹ và phạm vi, trừ khi người nhập đã tự chọn. Khoản đang sửa giữ nguyên phạm vi.
  if (k === "type" || k === "category") {
    const chi = at("type").value === "Chi", cat = at("category").value;
    if (d.fundId === undefined) at("fundId").value = autoFund(state.finance, at("type").value, cat, old);
    if (fresh && d.scope === undefined) at("scope").value = chi ? scopeFor(cat) : "Cá nhân";
  }
  const h = box.querySelector("[data-hint]"); h.textContent = hint(valuesOf(box), box.dataset.person, old);
  box.querySelector("[data-more]").textContent = moreText(valuesOf(box));
});
/** Đọc toàn bộ giá trị trong ô chứa nút vừa bấm. */
export function readBox(btn) { const box = btn.closest("[data-box]"); return { key: box.dataset.box, person: box.dataset.person, v: valuesOf(box) }; }

export const presetDraft = (key, v) => { drafts[key] = { ...drafts[key], ...v }; };
export function entryBox(person, ed) {
  const f = state.finance, key = ed ? ed.id : person, d = drafts[key] || {}, type = d.type ?? ed?.type ?? "Chi", chi = type === "Chi";
  const g = (k, def) => d[k] ?? ed?.[k] ?? def, cat = g("category", type === "Thu" ? "Lương" : "Sinh hoạt");
  const v = { type, amount: d.amount ?? (ed ? showMoney(Math.abs(ed.amount)) : ""), content: g("content", ""), category: cat, date: g("date", todayStr()), accountId: g("accountId", ed ? "" : defaultPlace(f, person)), toAccountId: g("toAccountId", ""), debtId: g("debtId", ""),
    fundId: d.fundId ?? autoFund(f, type, cat, ed), scope: g("scope", chi ? scopeFor(cat) : "Cá nhân"), actor: g("actor", person), payer: g("payer", person), note: g("note", "") };
  const pair = (k, list) => `<select class="fhv-in" data-draft="${k}">${list.map(x => { const [a, b] = Array.isArray(x) ? x : [x, x]; return `<option value="${esc(a)}" ${a === v[k] ? "selected" : ""}>${esc(b)}</option>`; }).join("")}</select>`;
  const only = types => `data-for="${types}" ${types.split(",").includes(type) ? "" : "hidden"}`, cats = !ed?.category || ENTRY_CATEGORIES.includes(ed.category) || !["Chi", "Thu"].includes(ed.type) ? ENTRY_CATEGORIES : [ed.category, ...ENTRY_CATEGORIES];
  const debts = f.debts.filter(ready), acc = places(type === "Chuyển" || !!ed);
  return `<section class="fe-box ${person === "Vi" ? "fe-v" : "fe-h"}" data-box="${esc(key)}" data-person="${person}" aria-label="Ô nhập của ${person}">
    ${ed ? "" : `<h3 class="fe-name">Ô của ${who(person)}</h3>`}
    <div class="fe-grid">
      <label class="fhv-field">Loại${pair("type", TX_TYPES.map(t => [t, TYPE_LABEL[t] || t]))}</label>
      <label class="fhv-field">Số tiền<input class="fhv-in fe-amt" data-draft="amount" data-money inputmode="numeric" autocomplete="off" placeholder="0" value="${esc(v.amount)}"/></label>
      <label class="fhv-field">Nội dung<input class="fhv-in" data-draft="content" placeholder="VD: Đi chợ" value="${esc(v.content)}"/></label>
      <label class="fhv-field" ${only("Chi,Thu")}>Danh mục${pair("category", cats)}</label>
      <label class="fhv-field" ${only("Trả nợ,Vay")}>Khoản nợ${pair("debtId", [["", debts.length ? "Chọn khoản nợ" : "Chưa có, thêm ở Tài sản & Quỹ"], ...debts.map(x => [x.id, `${x.party} (${x.owner}, còn ${vnd(debtLeft(f, x))})`])])}</label>
      <label class="fhv-field" ${only("Chuyển")}>Chuyển sang${pair("toAccountId", [["", "Chọn nơi nhận"], ...places()])}</label>
    </div>
    <details ${ed || !["Chi", "Thu"].includes(type) || v.payer !== v.actor || v.note ? "open" : ""}><summary data-more>${esc(moreText(v))}</summary><div class="fe-grid">
      <label class="fhv-field">Ngày<input class="fhv-in" data-draft="date" type="date" value="${esc(v.date)}"/></label>
      <label class="fhv-field"><span data-acc>${ACC_LABEL[type]}</span>${pair("accountId", [["", acc.length ? "Không ghi" : "Chưa khai báo tài khoản"], ...acc])}</label>
      <label class="fhv-field" ${only("Chi,Trả nợ")}>Lấy từ quỹ${pair("fundId", [["", "Không lấy từ quỹ"], ...fundOptions(ed?.fundId)])}</label>
      <label class="fhv-field" ${only("Chi,Thu")}>Khoản này của${pair("scope", [["Cá nhân", ed ? "Cá nhân" : `Riêng ${person}`], ["Chung", "Cả hai"]])}</label>
      ${ed ? `<label class="fhv-field">Người ghi${pair("actor", USERS)}</label>` : ""}
      <label class="fhv-field">Người trả tiền${pair("payer", USERS)}</label>
      <label class="fhv-field ${ed ? "" : "fe-wide"}">Ghi chú<input class="fhv-in" data-draft="note" placeholder="Không bắt buộc" value="${esc(v.note)}"/></label>
    </div></details>
    <p class="fe-hint" data-hint aria-live="polite">${esc(hint(v, person, ed))}</p>
    <div class="fe-act"><button type="button" class="fhv-btn pri" data-a="hvSaveTx">${ed ? "Lưu thay đổi" : `Lưu cho ${person}`}</button>${ed ? `<button type="button" class="fhv-btn bad" data-a="hvDelTx" data-id="${esc(ed.id)}">Xóa</button>` : ""}</div>
  </section>`;
}
/** Người dùng máy này nhiều nhất: nhớ lần ghi gần nhất. */
export const lastPerson = () => (state.finance.ui.person === "Vi" ? "Vi" : "Hiếu");
/** Hai ô nằm cạnh nhau. Trên điện thoại hiện một ô, bấm tên để đổi sang ô kia. */
export function renderEntryBoxes() {
  const on = lastPerson();
  return `<div class="fhv-card fe-two" data-on="${on === "Vi" ? "v" : "h"}"><div class="fx-seg fe-pick" role="group">${USERS.map(u => `<button type="button" class="${u === on ? "on" : ""}" aria-pressed="${u === on}" data-a="hvPerson" data-p="${u}">Ô của ${u}</button>`).join("")}</div>${USERS.map(u => entryBox(u, null)).join("")}</div>`;
}
/** Cửa sổ ghi mới hoặc sửa, mở được từ mọi mục. */
export function txModal(m) {
  if (m.id) {
    const t = state.finance.historyTx.find(x => x.id === m.id); if (t && isGiftBack(t)) return ["Đã mừng lại", `<p>${esc(t.content)}: <b>${vnd(amt(t))}</b>. Muốn sửa thì xóa rồi ghi lại ở Tài sản & Quỹ, Quỹ 10.</p><div class="pm-act"><button type="button" class="fhv-btn bad" data-a="hvDelTx" data-id="${esc(t.id)}">Xóa</button></div>`, null];
    return t ? [`Sửa khoản của ${ownerOf(t)}`, entryBox(ownerOf(t), t), null] : ["Không còn khoản này", "<p>Khoản này vừa bị xóa ở máy khác.</p>", null];
  }
  const p = m.p || lastPerson();
  return ["Ghi thu chi", `<div class="fx-seg" role="group">${USERS.map(u => `<button type="button" class="${u === p ? "on" : ""}" aria-pressed="${u === p}" data-a="hvmOpen" data-k="tx" data-p="${u}">Ô của ${u}</button>`).join("")}</div>${entryBox(p, null)}`, null];
}
