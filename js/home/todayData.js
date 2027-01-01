// DASHBOARD "HÔM NAY": hàm thuần, chỉ đọc dữ liệu các mục, không lưu gì và không có công thức tiền riêng.
import { monthSummary } from "../finance/finCalc.js";
import { zoneById, PEOPLE } from "../health/healthData.js";

const day = k => Date.parse(`${k}T00:00:00Z`) / 864e5;
export function todayData(state, today) {
  const s = monthSummary(state.finance, today.slice(0, 7));
  const open = (state.goalsPlanner?.tasks || []).filter(t => !t.done).map(t => ({ title: t.title, due: t.deadline || t.date || "" })).filter(t => t.due && day(t.due) - day(today) <= 6).sort((a, b) => a.due.localeCompare(b.due));
  const pains = (state.modules.health.pains || []).filter(p => !p.end).map(p => ({ who: PEOPLE.find(x => x[0] === p.who)?.[1] || p.who, zone: zoneById(p.zone)?.name || p.zone }));
  const career = (state.modules.career.roadmap || []).filter(x => x.group === "main").map(x => { const step = (x.steps || []).find(y => y.s !== 2); return step ? { title: x.t, next: step.t } : !(x.steps || []).length && x.s !== 2 ? { title: x.t, next: "" } : null; }).find(Boolean) || null;
  const y = +today.slice(0, 4);
  const birthdays = (state.relationships?.people || []).filter(p => /^\d{4}-\d\d-\d\d$/.test(p.birth || "")).map(p => { let next = `${y}${p.birth.slice(4)}`; if (next < today) next = `${y + 1}${p.birth.slice(4)}`; return { name: p.name, date: next, left: Math.round(day(next) - day(today)) }; }).filter(b => b.left <= 30).sort((a, b) => a.left - b.left);
  return { money: { income: s.income, expense: s.expense, left: s.left }, tasks: open, overdue: open.filter(t => t.due < today).length, pains, career, birthdays };
}
