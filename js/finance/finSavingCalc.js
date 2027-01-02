// So sánh lãi gửi tiết kiệm theo kỳ hạn (kiểu billing-toggle + slider của Arc UI).
// Chỉ là máy tính thử: không ghi vào dữ liệu Finance. Lãi suất do người dùng tự nhập, app không tự đặt số.
import { getUi, setUi } from "../ui/prefs.js";
import { vnd } from "./finData.js";
import { readMoney, showMoney } from "./finUi.js";

export const TERMS = [1, 3, 6, 12];
/** Lãi đơn: gửi `months` tháng, lặp lại kỳ hạn, lãi không nhập gốc. */
export const interest = (amount, ratePerYear, months) => Math.round(amount * ratePerYear / 100 * months / 12);
const get = () => ({ amount: 0, months: 12, per: "all", rates: {}, ...getUi().saveCalc });
const num = s => { const n = Number(String(s).replace(",", ".")); return n > 0 && n < 100 ? n : 0; };

function results(c) {
  return TERMS.map(t => {
    const r = num(c.rates[t]);
    return r && c.amount ? vnd(interest(c.amount, r, c.per === "month" ? 1 : c.months)) : "–";
  });
}
export function savingCalc() {
  const c = get(), out = results(c);
  return `<div class="arc-save" data-save>
    <label class="fhv-field">Số tiền gửi (đ)<input class="fhv-in" data-save-k="amount" data-money inputmode="numeric" autocomplete="off" placeholder="0" value="${c.amount ? showMoney(c.amount) : ""}"/></label>
    <label class="fhv-field">Gửi trong <output data-save-months>${c.months} tháng</output><input type="range" class="arc-slider" min="1" max="36" value="${c.months}" data-save-k="months"/></label>
    <div class="arc-toggle" role="group" aria-label="Cách xem lãi">${[["month", "Lãi mỗi tháng"], ["all", "Lãi cả thời gian gửi"]].map(([v, t]) => `<button type="button" class="${c.per === v ? "on" : ""}" aria-pressed="${c.per === v}" data-save-per="${v}">${t}</button>`).join("")}</div>
    <div class="arc-terms">${TERMS.map((t, i) => `<label><span>Kỳ hạn ${t} tháng</span><span class="arc-rate"><input inputmode="decimal" data-save-rate="${t}" value="${c.rates[t] || ""}" placeholder="0" aria-label="Lãi suất năm kỳ hạn ${t} tháng"/>%/năm</span><b data-save-out>${out[i]}</b></label>`).join("")}</div>
    <small>Nhập lãi suất ngân hàng đang đưa ra. Tính theo lãi đơn, lãi không nhập gốc.</small></div>`;
}

function save(box, patch) {
  const c = { ...get(), ...patch }; setUi({ saveCalc: c });
  results(c).forEach((v, i) => { box.querySelectorAll("[data-save-out]")[i].textContent = v; });
  box.querySelector("[data-save-months]").textContent = `${c.months} tháng`;
  box.querySelectorAll("[data-save-per]").forEach(b => { const on = b.dataset.savePer === c.per; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
}
if (typeof document !== "undefined") {
  document.addEventListener("input", e => {
    const box = e.target.closest?.("[data-save]"); if (!box) return;
    const { saveK, saveRate } = e.target.dataset;
    if (saveK === "amount") save(box, { amount: readMoney(e.target.value) });
    else if (saveK === "months") save(box, { months: Number(e.target.value) });
    else if (saveRate) save(box, { rates: { ...get().rates, [saveRate]: e.target.value } });
  });
  document.addEventListener("click", e => { const b = e.target.closest("[data-save-per]"); if (b) save(b.closest("[data-save]"), { per: b.dataset.savePer }); });
}
