// HAI Ô NHẬP THU CHI: ô của Hiếu và ô của Vi. Nội dung đang gõ dở được giữ khi trang vẽ lại.
import { state } from "../store.js";
import { esc } from "../views.js";
import { vnd, calcPeriodSummary, currentMonth, ENTRY_CATEGORIES, USERS, SCOPES } from "./finData.js";
import { TX_TYPES, ready, debtLeft, fundFor } from "./finCalc.js";
import { places, fundOptions } from "./finMoney.js";
import { todayStr } from "./engine.js";

const ACC_LABEL = { Chi: "Trả từ tài khoản", Thu: "Nhận vào tài khoản", "Chuyển": "Chuyển từ", "Trả nợ": "Trả từ tài khoản", Vay: "Nhận vào tài khoản" };
const drafts = {}; // { "Hiếu" | "Vi" | <id giao dịch đang sửa>: { field: value } }
export const clearDraft = key => { delete drafts[key]; };
export const ownerOf = tx => (tx?.actor === "Vi" ? "Vi" : "Hiếu");

document.addEventListener("input", e => {
  const el = e.target, box = el.dataset?.draft && el.closest("[data-box]"); if (!box) return;
  const d = (drafts[box.dataset.box] = drafts[box.dataset.box] || {});
  d[el.dataset.draft] = el.value;
  // Danh mục tự chọn quỹ cho khoản chi mới, trừ khi người nhập đã tự chọn quỹ. Khoản đang sửa thì giữ nguyên.
  const pickFund = () => { if (box.dataset.box === box.dataset.person && d.fundId === undefined) box.querySelector('[data-draft="fundId"]').value = box.querySelector('[data-draft="type"]').value === "Chi" ? fundFor(state.finance, box.querySelector('[data-draft="category"]').value) : ""; };
  if (el.dataset.draft === "category") pickFund();
  if (el.dataset.draft !== "type") return;
  if (!d.category) box.querySelector('[data-draft="category"]').value = el.value === "Thu" ? "Lương" : "Sinh hoạt";
  pickFund();
  box.querySelectorAll("[data-for]").forEach(x => { x.hidden = !x.dataset.for.split(",").includes(el.value); });
  box.querySelector("[data-acc]").textContent = ACC_LABEL[el.value];
});
/** Đọc toàn bộ giá trị trong ô chứa nút vừa bấm. */
export function readBox(btn) {
  const box = btn.closest("[data-box]"), v = {};
  box.querySelectorAll("[data-draft]").forEach(el => { v[el.dataset.draft] = el.value.trim(); });
  return { key: box.dataset.box, person: box.dataset.person, v };
}

function entryBox(person, ed) {
  const key = ed ? ed.id : person, d = drafts[key] || {}, ym = currentMonth();
  const type = d.type ?? ed?.type ?? "Chi";
  const g = (k, def) => d[k] ?? ed?.[k] ?? def;
  const sel = (k, list, cur) => `<select class="fhv-in" data-draft="${k}">${list.map(x => `<option ${x === cur ? "selected" : ""}>${esc(x)}</option>`).join("")}</select>`;
  const f = state.finance, pair = (k, list, cur) => `<select class="fhv-in" data-draft="${k}">${list.map(([v, t]) => `<option value="${esc(v)}" ${v === cur ? "selected" : ""}>${esc(t)}</option>`).join("")}</select>`;
  const only = types => `data-for="${types}" ${types.split(",").includes(type) ? "" : "hidden"}`, cats = ENTRY_CATEGORIES.includes(ed?.category) || !ed?.category ? ENTRY_CATEGORIES : [ed.category, ...ENTRY_CATEGORIES];
  const s = calcPeriodSummary({ periodMode: "month", month: ym, person });
  const payer = g("payer", person), note = g("note", "");
  return `<section class="fhv-card fe-box ${person === "Vi" ? "fe-v" : "fe-h"}" data-box="${esc(key)}" data-person="${person}" aria-label="Ô nhập của ${person}">
    <div class="fe-top"><h3 class="fhv-card-title">${ed ? `Sửa giao dịch của ${person}` : `Ô của ${person}`}</h3>
      <small>Tháng ${+ym.slice(5)}: thu <b class="fhv-pos">${vnd(s.income)}</b> · chi <b class="fhv-neg">${vnd(s.expense)}</b></small></div>
    <div class="fe-grid">
      <label class="fhv-field">Loại${sel("type", TX_TYPES, type)}</label>
      <label class="fhv-field">Số tiền (VND)<input class="fhv-in" data-draft="amount" type="number" inputmode="numeric" min="1" placeholder="VD: 200000" value="${esc(d.amount ?? (ed ? Math.abs(ed.amount) : ""))}"/></label>
      <label class="fhv-field fe-wide">Nội dung<input class="fhv-in" data-draft="content" placeholder="VD: Đi chợ" value="${esc(g("content", ""))}"/></label>
      <label class="fhv-field" ${only("Chi,Thu")}>Danh mục${sel("category", cats, g("category", type === "Thu" ? "Lương" : "Sinh hoạt"))}</label>
      <label class="fhv-field">Ngày<input class="fhv-in" data-draft="date" type="date" value="${esc(g("date", todayStr()))}"/></label>
      <label class="fhv-field"><span data-acc>${ACC_LABEL[type]}</span>${pair("accountId", [["", "Không ghi"], ...places(type === "Chuyển" || !!ed)], g("accountId", ""))}</label>
      <label class="fhv-field" ${only("Chuyển")}>Chuyển sang${pair("toAccountId", [["", "Chọn nơi nhận"], ...places()], g("toAccountId", ""))}</label>
      <label class="fhv-field" ${only("Trả nợ,Vay")}>Khoản nợ${pair("debtId", [["", f.debts.some(ready) ? "Chọn khoản nợ" : "Chưa có, thêm ở PRESENT"], ...f.debts.filter(ready).map(x => [x.id, `${x.party} (${x.owner}, còn ${vnd(debtLeft(f, x))})`])], g("debtId", ""))}</label>
      <label class="fhv-field" ${only("Chi,Trả nợ")}>Lấy từ quỹ${pair("fundId", [["", "Không lấy từ quỹ"], ...fundOptions(ed?.fundId)], g("fundId", ed || type !== "Chi" ? "" : fundFor(f, g("category", "Sinh hoạt"))))}</label>
      <label class="fhv-field" ${only("Chi,Thu")}>Cho ai${sel("scope", SCOPES, g("scope", "Cá nhân"))}</label>
      ${ed ? `<label class="fhv-field">Giao dịch của${sel("actor", USERS, g("actor", person))}</label>` : ""}
    </div>
    <details ${payer !== person || note ? "open" : ""}><summary>Thêm chi tiết</summary><div class="fe-grid">
      <label class="fhv-field">Người thanh toán${sel("payer", USERS, payer)}</label>
      <label class="fhv-field">Ghi chú<input class="fhv-in" data-draft="note" placeholder="Không bắt buộc" value="${esc(note)}"/></label>
    </div></details>
    <div class="fe-act"><button class="fhv-btn pri" data-a="hvSaveTx">${ed ? "Lưu cập nhật" : `Lưu cho ${person}`}</button>${ed ? `<button class="fhv-btn" data-a="hvCancelEdit">Hủy sửa</button>` : ""}</div>
  </section>`;
}
export function renderEntryBoxes() {
  const f = state.finance, ed = f.editId ? f.historyTx.find(t => t.id === f.editId) : null;
  return `<div class="fe-two">${USERS.map(u => entryBox(u, ed && ownerOf(ed) === u ? ed : null)).join("")}</div>`;
}
