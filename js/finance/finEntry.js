// HAI Ô NHẬP THU CHI: ô của Hiếu và ô của Vi. Nội dung đang gõ dở được giữ khi trang vẽ lại.
import { state } from "../store.js";
import { esc } from "../views.js";
import { vnd, calcPeriodSummary, currentMonth, PRESENT_CATEGORIES, USERS, SCOPES } from "./finData.js";
import { todayStr } from "./engine.js";

const drafts = {}; // { "Hiếu" | "Vi" | <id giao dịch đang sửa>: { field: value } }
export const clearDraft = key => { delete drafts[key]; };
export const ownerOf = tx => (tx?.actor === "Vi" ? "Vi" : "Hiếu");

document.addEventListener("input", e => {
  const el = e.target, box = el.dataset?.draft && el.closest("[data-box]"); if (!box) return;
  const d = (drafts[box.dataset.box] = drafts[box.dataset.box] || {});
  d[el.dataset.draft] = el.value;
  if (el.dataset.draft === "type" && !d.category) box.querySelector('[data-draft="category"]').value = el.value === "Thu" ? "Lương" : "Sinh hoạt";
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
  const s = calcPeriodSummary({ periodMode: "month", month: ym, person });
  const payer = g("payer", person), note = g("note", "");
  return `<section class="fhv-card fe-box ${person === "Vi" ? "fe-v" : "fe-h"}" data-box="${esc(key)}" data-person="${person}" aria-label="Ô nhập của ${person}">
    <div class="fe-top"><h3 class="fhv-card-title">${ed ? `Sửa giao dịch của ${person}` : `Ô của ${person}`}</h3>
      <small>Tháng ${+ym.slice(5)}: thu <b class="fhv-pos">${vnd(s.income)}</b> · chi <b class="fhv-neg">${vnd(s.expense)}</b></small></div>
    <div class="fe-grid">
      <label class="fhv-field">Loại<select class="fhv-in" data-draft="type"><option value="Chi" ${type !== "Thu" ? "selected" : ""}>Chi</option><option value="Thu" ${type === "Thu" ? "selected" : ""}>Thu</option></select></label>
      <label class="fhv-field">Số tiền (VND)<input class="fhv-in" data-draft="amount" type="number" inputmode="numeric" min="1" placeholder="VD: 200000" value="${esc(d.amount ?? (ed ? Math.abs(ed.amount) : ""))}"/></label>
      <label class="fhv-field fe-wide">Nội dung<input class="fhv-in" data-draft="content" placeholder="VD: Đi chợ" value="${esc(g("content", ""))}"/></label>
      <label class="fhv-field">Danh mục${sel("category", PRESENT_CATEGORIES, g("category", type === "Thu" ? "Lương" : "Sinh hoạt"))}</label>
      <label class="fhv-field">Ngày<input class="fhv-in" data-draft="date" type="date" value="${esc(g("date", todayStr()))}"/></label>
      <label class="fhv-field">Cho ai${sel("scope", SCOPES, g("scope", "Cá nhân"))}</label>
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
