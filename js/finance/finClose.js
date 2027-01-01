// CHỐT THÁNG: gom việc đầu tháng (lương, đóng quỹ, trả nợ) vào một màn. Chỉ đọc số và mở đúng cửa sổ sẵn có, nên không ghi trùng.
import { state, gain } from "../store.js";
import { esc } from "../views.js";
import { vnd, fmtDateVN } from "./finData.js";
import { monthSummary, forecast, fundMonth, isOpen, amt } from "./finCalc.js";
import { openBtn } from "./finUi.js";

const EXP = 30;
const qid = ym => `close-${ym}`;
export const closed = ym => (state.modules.finance.quests || []).some(q => q.id === qid(ym));
export function monthTasks(f, ym, today) {
  const inc = monthSummary(f, ym).inc.filter(t => t.category === "Lương");
  const pay = ["Hiếu", "Vi"].map(p => { const got = inc.filter(t => (t.actor === "Vi" ? "Vi" : "Hiếu") === p).reduce((n, t) => n + amt(t), 0); return { done: got > 0, title: `Lương của ${p}`, sub: got ? vnd(got) : "Chưa ghi", btn: ["tx", "Ghi lương", `data-p="${p}" data-t="Thu"`] }; });
  const funds = (f.funds || []).filter(isOpen).map(x => ({ x, ...fundMonth(f, x, ym, today) })).filter(m => m.quota > 0), short = funds.filter(m => m.paid < m.quota);
  const debts = forecast(f, ym, today).due.filter(d => d.k === "debt");
  return [...pay,
    ...(funds.length ? [{ done: !short.length, title: "Đóng quỹ", sub: short.length ? `Còn thiếu ${vnd(short.reduce((n, m) => n + m.quota - m.paid, 0))} ở ${short.length} quỹ` : `Đủ ${funds.length} quỹ`, btn: ["batch", "Đóng quỹ", `data-ym="${ym}"`] }] : []),
    ...debts.map(d => ({ done: false, title: d.text, sub: `${vnd(d.amount)}, hạn ${fmtDateVN(d.date)}`, btn: ["tx", "Ghi trả nợ", `data-t="Trả nợ" data-c="${esc(d.id)}"`] }))];
}
export function closeModal(ym, today) {
  const list = monthTasks(state.finance, ym, today), left = list.filter(x => !x.done).length, name = `${ym.slice(5)}/${ym.slice(0, 4)}`;
  return [`Chốt tháng ${name}`, `${list.map(x => `<div class="pm-line"><span><b>${x.done ? "✓" : "○"} ${esc(x.title)}</b><small>${x.sub}</small></span>${x.done ? "" : openBtn(x.btn[0], "", x.btn[1], "sm", x.btn[2])}</div>`).join("")}
    <div class="pm-btns">${closed(ym) ? `<p class="pm-note">Tháng này đã chốt.</p>` : `<button type="button" class="fhv-btn pri" data-a="hvmCloseMonth" data-ym="${ym}" ${left ? "disabled" : ""}>${left ? `Còn ${left} việc` : `Chốt tháng, nhận ${EXP} EXP`}</button>`}</div>`, null];
}
export function closeMonth(ym, today) {
  if (closed(ym) || monthTasks(state.finance, ym, today).some(x => !x.done)) return false;
  const title = `Chốt tháng ${ym.slice(5)}/${ym.slice(0, 4)}`;
  state.modules.finance.quests.push({ id: qid(ym), title, exp: EXP, done: true });
  gain("finance", EXP, title); return true;
}
