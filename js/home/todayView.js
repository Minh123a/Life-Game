import { state } from "../store.js";
import { esc } from "../views.js";
import { vnd } from "../finance/finData.js";
import { todayData } from "./todayData.js";

const short = k => `${k.slice(8)}/${k.slice(5, 7)}`;
const row = (nav, icon, name, main, sub) => `<div class="td-row" data-a="nav" data-n="${nav}" role="button" tabindex="0"><i>${icon}</i><div><small>${name}</small><b>${main}</b>${sub ? `<span>${sub}</span>` : ""}</div><em>›</em></div>`;
export function renderToday() {
  const today = new Date().toLocaleDateString("sv-SE"), d = todayData(state, today), m = d.money;
  const t = d.tasks[0], b = d.birthdays[0];
  return `<section class="td"><h2>Hôm nay</h2>
    ${row("finance", "💰", `Tiền tháng ${+today.slice(5, 7)}`, m.income || m.expense ? `Còn ${vnd(m.left)}` : "Chưa ghi khoản nào", m.income || m.expense ? `Thu ${vnd(m.income)} · Chi ${vnd(m.expense)}` : "")}
    ${row("goals", "🎯", "Việc 7 ngày tới", t ? esc(t.title) : "Không có việc đến hạn", t ? `${short(t.due)}${d.tasks.length > 1 ? ` · và ${d.tasks.length - 1} việc khác` : ""}${d.overdue ? ` · ${d.overdue} việc quá hạn` : ""}` : "")}
    ${row("health", "💪", "Đang đau", d.pains.length ? esc(d.pains.slice(0, 3).map(p => `${p.who}: ${p.zone}`).join(", ")) : "Không ai ghi đang đau", d.pains.length > 3 ? `và ${d.pains.length - 3} chỗ khác` : "")}
    ${d.career ? row("career", "🏗️", "Bước tiếp theo", esc(d.career.next || d.career.title), d.career.next ? esc(d.career.title) : "") : ""}
    ${b ? row("family", "🎂", "Sinh nhật", esc(b.name), b.left ? `${short(b.date)}, còn ${b.left} ngày` : "Hôm nay") : ""}
  </section>`;
}
